import { Component, computed, inject, input, output, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { CategoryService } from '../../services/category';
import { ImageLibraryService } from '../../services/image-library';
import { calculateDiscountedPrice } from '../../utils/product.utils';
import { notBlank, validImageUrl } from '../../utils/validators';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, CurrencyPipe, RouterLink],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css'
})
export class ProductForm implements OnInit {

  // INJECTION DES DEPENDANCES

  private readonly fb = inject(FormBuilder);
  private readonly imageLibrary = inject(ImageLibraryService);
  private readonly categoryService = inject(CategoryService);

  // DONNEES RECUES DU COMPOSANT PARENT

  // Produit existant en mode modification, null en mode ajout
  readonly initialProduct = input<Product | null>(null);

  // Etat de l'enregistrement et message d'erreur du parent
  readonly saving = input(false);
  readonly error = input('');

  // Transmet les données validées au composant parent
  readonly saveProduct = output<Omit<Product, 'id'>>();

  // GESTION DYNAMIQUE DES CATEGORIES

  // Les catégories proviennent désormais de JSON Server
  readonly categories = signal<Category[]>([]);
  readonly loadingCategories = signal(true);
  readonly categoriesError = signal('');

  // Mode de sélection de l'image
  readonly imageMode = signal<'library' | 'url'>('library');

  // FORMULAIRE REACTIF

  // nonNullable permet de définir des contrôles typés non nullables
  readonly productForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), notBlank]],
    description: ['', [Validators.required, Validators.minLength(10), notBlank]],
    category: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    unit: this.fb.nonNullable.control<Product['unit']>('kg', Validators.required),
    producer: ['', [Validators.required, notBlank]],
    origin: ['', [Validators.required, notBlank]],
    image: ['', [Validators.required, notBlank]],
    organic: [false],
    available: [true],
    onSale: [false],
    discountPercentage: [0]
  });

  // SIGNAUX DU FORMULAIRE

  // toSignal transforme les changements du formulaire en signaux
  readonly selectedCategory = toSignal(
    this.productForm.controls.category.valueChanges,
    { initialValue: '' }
  );

  readonly selectedImage = toSignal(
    this.productForm.controls.image.valueChanges,
    { initialValue: '' }
  );

  readonly price = toSignal(
    this.productForm.controls.price.valueChanges,
    { initialValue: 0 }
  );

  readonly onSale = toSignal(
    this.productForm.controls.onSale.valueChanges,
    { initialValue: false }
  );

  readonly discount = toSignal(
    this.productForm.controls.discountPercentage.valueChanges,
    { initialValue: 0 }
  );

  // Vérifie que la catégorie sélectionnée existe dans la base
  readonly validCategory = computed(() =>
    this.categories().some(category =>
      category.name === this.selectedCategory()
    )
  );

  // BIBLIOTHEQUE D'IMAGES

  // Filtre les images selon la catégorie sélectionnée
  readonly availableImages = computed(() =>
    this.selectedCategory()
      ? this.imageLibrary.getImagesByCategory(this.selectedCategory())
      : []
  );

  // PRIX PROMOTIONNEL

  // Réutilisation de la fonction utilitaire pour respecter DRY
  readonly discountedPrice = computed(() =>
    this.onSale()
      ? calculateDiscountedPrice(this.price(), this.discount())
      : this.price()
  );

  // INITIALISATION DU COMPOSANT

  ngOnInit(): void {

    // Préremplir le formulaire en mode modification
    const product = this.initialProduct();

    if (product) {
      this.productForm.patchValue({
        ...product,
        discountPercentage: product.discountPercentage ?? 0
      });

      // Identifier si l'image est locale ou externe
      this.imageMode.set(
        /^https?:\/\//i.test(product.image) ? 'url' : 'library'
      );
    }

    // Charger les catégories depuis l'API
    this.loadCategories();

    // Adapter les validations aux valeurs du formulaire
    this.updatePromotionValidators();
    this.updateImageValidators();
  }

  // RECUPERATION DES CATEGORIES

  loadCategories(): void {
    this.loadingCategories.set(true);
    this.categoriesError.set('');

    this.categoryService.getCategories()
      .pipe(
        // Arrêter le chargement en cas de succès ou d'erreur
        finalize(() => this.loadingCategories.set(false))
      )
      .subscribe({
        next: categories => {

          // Trier les catégories par ordre alphabétique
          this.categories.set(
            [...categories].sort((a, b) =>
              a.name.localeCompare(b.name, 'fr')
            )
          );
        },
        error: () => {
          this.categories.set([]);
          this.categoriesError.set(
            'Impossible de charger les catégories. Veuillez réessayer.'
          );
        }
      });
  }

  // GESTION DES IMAGES

  // Réinitialiser l'image locale lors d'un changement de catégorie
  changeCategory(): void {
    if (this.imageMode() === 'library') {
      this.productForm.controls.image.setValue('');
    }
  }

  // Basculer entre bibliothèque locale et URL externe
  setImageMode(mode: 'library' | 'url'): void {
    if (this.imageMode() === mode) {
      return;
    }

    this.imageMode.set(mode);
    this.productForm.controls.image.setValue('');
    this.updateImageValidators();
  }

  // Enregistrer le chemin de l'image sélectionnée
  selectImage(path: string): void {
    this.productForm.controls.image.setValue(path);
    this.productForm.controls.image.markAsTouched();
  }

  // Adapter les validations au mode de sélection de l'image
  private updateImageValidators(): void {
    const control = this.productForm.controls.image;

    control.setValidators(
      this.imageMode() === 'url'
        ? [Validators.required, validImageUrl]
        : [Validators.required, notBlank]
    );

    control.updateValueAndValidity();
  }

  // VALIDATION DES PROMOTIONS

  updatePromotionValidators(): void {
    const control = this.productForm.controls.discountPercentage;

    // Une promotion active nécessite une réduction entre 1 et 90 %
    if (this.productForm.controls.onSale.value) {
      control.setValidators([
        Validators.required,
        Validators.min(1),
        Validators.max(90)
      ]);
    } else {

      // Supprimer les validations et la réduction sans promotion
      control.clearValidators();
      control.setValue(0);
    }

    control.updateValueAndValidity();
  }

  // VALIDATION DES CHAMPS

  // Afficher les erreurs uniquement après interaction
  isInvalid(field: keyof typeof this.productForm.controls): boolean {
    const control = this.productForm.controls[field];
    return control.invalid && control.touched;
  }

  // SOUMISSION DU FORMULAIRE

  onSubmit(): void {

    // Empêcher l'enregistrement pendant le chargement des catégories
    if (this.saving() || this.loadingCategories() || this.categoriesError()) {
      return;
    }

    this.updatePromotionValidators();
    this.updateImageValidators();

    // Vérifier les champs obligatoires et l'existence de la catégorie
    if (this.productForm.invalid || !this.validCategory()) {
      this.productForm.markAllAsTouched();
      return;
    }

    const values = this.productForm.getRawValue();

    // Nettoyer les données avant leur transmission au parent
    this.saveProduct.emit({
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      producer: values.producer.trim(),
      origin: values.origin.trim(),
      image: values.image.trim(),
      discountPercentage: values.onSale ? values.discountPercentage : 0
    });
  }
}