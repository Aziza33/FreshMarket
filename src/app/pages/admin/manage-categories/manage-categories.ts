import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin, switchMap, throwError } from 'rxjs';
import { Category } from '../../../models/category';
import { Product } from '../../../models/product';
import { CategoryService } from '../../../services/category';
import { ProductService } from '../../../services/product';
import { normalizeText } from '../../../utils/search.utils';
import { notBlank } from '../../../utils/validators';

@Component({
  selector: 'app-manage-categories',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './manage-categories.html',
  styleUrl: './manage-categories.css'
})
export class ManageCategories implements OnInit {

  // Injection des services et du constructeur de formulaires
  private readonly categoryService = inject(CategoryService);
  private readonly productService = inject(ProductService);
  private readonly fb = inject(FormBuilder);

  // Données récupérées depuis JSON Server
  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);

  // États de l'interface
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly formOpen = signal(false);

  // Catégories sélectionnées pour la modification ou la suppression
  readonly editingCategory = signal<Category | null>(null);
  readonly categoryToDelete = signal<Category | null>(null);

  // Formulaire réutilisé pour CREATE et UPDATE
  readonly categoryForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), notBlank]],
    description: ['', [Validators.required, notBlank]],
    image: ['', [Validators.required, notBlank]]
  });

  // Statistiques recalculées automatiquement par Angular
  readonly totalCategories = computed(() => this.categories().length);
  readonly totalProducts = computed(() => this.products().length);

  readonly emptyCategories = computed(() =>
    this.categories().filter(category =>
      this.countProducts(category) === 0
    ).length
  );

  // Détermine le titre du formulaire selon le mode utilisé
  readonly formTitle = computed(() =>
    this.editingCategory()
      ? 'Modifier une catégorie'
      : 'Ajouter une catégorie'
  );

  ngOnInit(): void {
    this.loadCategories();
  }

  // READ : charger les catégories et les produits en parallèle
  loadCategories(): void {
    this.loading.set(true);
    this.error.set('');

    forkJoin({
      categories: this.categoryService.getCategories(),
      products: this.productService.getProducts()
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ categories, products }) => {
          this.categories.set(categories);
          this.products.set(products);
        },
        error: () => {
          this.error.set('Impossible de charger les catégories.');
        }
      });
  }

  // Compter les produits associés à une catégorie
  countProducts(category: Category): number {
    return this.products().filter(product =>
      normalizeText(product.category) === normalizeText(category.name)
    ).length;
  }

  // Ouvrir un formulaire vide pour ajouter une catégorie
  openAddForm(): void {
    this.clearMessages();
    this.editingCategory.set(null);
    this.categoryForm.reset();
    this.formOpen.set(true);
  }

  // Préremplir le même formulaire pour modifier une catégorie
  openEditForm(category: Category): void {
    this.clearMessages();
    this.editingCategory.set(category);

    this.categoryForm.patchValue({
      name: category.name,
      description: category.description,
      image: category.image
    });

    this.formOpen.set(true);
  }

  // Fermer et réinitialiser le formulaire
  closeForm(): void {
    if (this.saving()) return;

    this.formOpen.set(false);
    this.editingCategory.set(null);
    this.categoryForm.reset();
  }

  // Vérifier si un champ est invalide après interaction
  isInvalid(field: keyof typeof this.categoryForm.controls): boolean {
    const control = this.categoryForm.controls[field];
    return control.invalid && control.touched;
  }

  // CREATE et UPDATE : une seule méthode pour les deux opérations
  saveCategory(): void {
    if (this.saving()) return;

    this.clearMessages();

    // Afficher les erreurs si le formulaire est invalide
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const values = this.categoryForm.getRawValue();
    const currentCategory = this.editingCategory();

    // Nettoyer les espaces inutiles
    const category: Omit<Category, 'id'> = {
      name: values.name.trim(),
      description: values.description.trim(),
      image: values.image.trim()
    };

    this.saving.set(true);

    // Vérifier les données actuelles avant l'enregistrement
    forkJoin({
      categories: this.categoryService.getCategories(),
      products: this.productService.getProducts()
    })
      .pipe(
        switchMap(({ categories, products }) => {

          // Empêcher les doublons, même avec des accents ou majuscules
          const duplicate = categories.some(item =>
            item.id !== currentCategory?.id &&
            normalizeText(item.name) === normalizeText(category.name)
          );

          if (duplicate) {
            return throwError(() =>
              new Error('Cette catégorie existe déjà.')
            );
          }

          // Protéger les associations existantes avec les produits
          const hasProducts = currentCategory && products.some(product =>
            normalizeText(product.category) ===
            normalizeText(currentCategory.name)
          );

          if (currentCategory && hasProducts &&
              currentCategory.name !== category.name) {
            return throwError(() =>
              new Error('Impossible de renommer une catégorie contenant des produits.')
            );
          }

          // Choisir PATCH ou POST selon le mode du formulaire
          return currentCategory
            ? this.categoryService.updateCategory(currentCategory.id, category)
            : this.categoryService.addCategory(category);
        }),
        finalize(() => this.saving.set(false))
      )
      .subscribe({
        next: () => {
          this.formOpen.set(false);
          this.editingCategory.set(null);
          this.categoryForm.reset();

          this.success.set(currentCategory
            ? 'Catégorie modifiée avec succès.'
            : 'Catégorie ajoutée avec succès.'
          );

          this.loadCategories();
        },
        error: err => {
          this.error.set(err.status
            ? 'Impossible d’enregistrer la catégorie.'
            : err.message || 'Impossible d’enregistrer la catégorie.'
          );
        }
      });
  }

  // Ouvrir la confirmation de suppression
  openDeleteModal(category: Category): void {
    this.clearMessages();

    if (this.countProducts(category) > 0) {
      this.error.set(
        'Impossible de supprimer une catégorie contenant des produits.'
      );
      return;
    }

    this.categoryToDelete.set(category);
  }

  // Annuler la suppression
  closeDeleteModal(): void {
    if (this.deleting()) return;
    this.categoryToDelete.set(null);
  }

  // DELETE : supprimer uniquement une catégorie sans produit
  confirmDelete(): void {
    const category = this.categoryToDelete();

    if (!category || this.deleting()) return;

    this.deleting.set(true);
    this.clearMessages();

    // Vérifier à nouveau les associations avant la suppression
    this.productService.getProducts()
      .pipe(
        switchMap(products => {
          const hasProducts = products.some(product =>
            normalizeText(product.category) === normalizeText(category.name)
          );

          if (hasProducts) {
            return throwError(() =>
              new Error('Cette catégorie contient encore des produits.')
            );
          }

          return this.categoryService.deleteCategory(category.id);
        }),
        finalize(() => this.deleting.set(false))
      )
      .subscribe({
        next: () => {
          this.categoryToDelete.set(null);
          this.success.set('Catégorie supprimée avec succès.');
          this.loadCategories();
        },
        error: err => {
          this.categoryToDelete.set(null);
          this.error.set(err.status
            ? 'Impossible de supprimer la catégorie.'
            : err.message || 'Impossible de supprimer la catégorie.'
          );
        }
      });
  }

  // Réinitialiser les messages de notification
  private clearMessages(): void {
    this.error.set('');
    this.success.set('');
  }
}