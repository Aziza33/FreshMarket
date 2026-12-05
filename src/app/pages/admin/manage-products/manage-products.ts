import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';

import { Product } from '../../../models/product';
import { Category } from '../../../models/category';
import { ProductService } from '../../../services/product';
import { CategoryService } from '../../../services/category';

import {
  canPurchase,
  isUnavailable,
  isOutOfStock,
  hasPromotion,
  getDiscountedPrice
} from '../../../utils/product.utils';

import {
  matchesSearch,
  normalizeText
} from '../../../utils/search.utils';

@Component({
  selector: 'app-manage-products',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './manage-products.html',
  styleUrl: './manage-products.css'
})
export class ManageProducts implements OnInit {

  // INJECTION DES SERVICES

  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);

  // ETATS DU COMPOSANT

  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly success = signal('');

  // Stocker les catégories récupérées depuis JSON Server
  private readonly categoryData = signal<Category[]>([]);

  // FILTRES

  readonly search = signal('');
  readonly selectedCategory = signal('');
  readonly selectedStatus = signal('');

  // GESTION DES ACTIONS

  readonly productToDelete = signal<Product | null>(null);
  readonly deleting = signal(false);
  readonly updatingId = signal<string | null>(null);

  // PAGINATION

  readonly currentPage = signal(1);
  readonly pageSize = 8;

  // CATEGORIES DYNAMIQUES

  // Extraire les noms des catégories et les trier
  // Conserver un tableau de chaînes compatible avec le HTML
  readonly categories = computed(() =>
    this.categoryData()
      .map(category => category.name)
      .sort((a, b) => a.localeCompare(b, 'fr'))
  );

  // INDICATEURS

  // Nombre total de produits
  readonly totalProducts = computed(() =>
    this.products().length
  );

  // Produits actifs et disponibles en stock
  readonly availableProducts = computed(() =>
    this.products().filter(canPurchase).length
  );

  // Produits désactivés
  readonly unavailableProducts = computed(() =>
    this.products().filter(isUnavailable).length
  );

  // Produits en rupture de stock
  readonly outOfStockProducts = computed(() =>
    this.products().filter(isOutOfStock).length
  );

  // RECHERCHE ET FILTRES

  readonly filteredProducts = computed(() => {

    const search = this.search();
    const category = normalizeText(this.selectedCategory());
    const status = this.selectedStatus();

    return this.products().filter(product =>

      // Réutiliser la fonction de recherche commune
      matchesSearch(
        search,
        product.name,
        product.category,
        product.producer,
        product.origin
      ) &&

      // Comparer les catégories sans tenir compte des accents
      // ni des majuscules
      (!category ||
        normalizeText(product.category) === category) &&

      // Vérifier le statut sélectionné
      this.matchesStatus(product, status)
    );
  });

  // Vérifier si le produit correspond au statut sélectionné
  private matchesStatus(product: Product, status: string): boolean {

    switch (status) {

      case 'available':
        return canPurchase(product);

      case 'unavailable':
        return isUnavailable(product);

      case 'out-of-stock':
        return isOutOfStock(product);

      case 'promotion':
        return hasPromotion(product);

      case 'organic':
        return product.organic;

      default:
        return true;
    }
  }

  // PAGINATION

  // Calculer le nombre de pages selon les résultats filtrés
  readonly totalPages = computed(() =>
    Math.max(
      1,
      Math.ceil(this.filteredProducts().length / this.pageSize)
    )
  );

  // Générer les numéros de pages
  readonly pages = computed(() =>
    Array.from(
      { length: this.totalPages() },
      (_, index) => index + 1
    )
  );

  // Récupérer uniquement les produits de la page actuelle
  readonly paginatedProducts = computed(() => {

    const start = (this.currentPage() - 1) * this.pageSize;

    return this.filteredProducts().slice(
      start,
      start + this.pageSize
    );
  });

  // INITIALISATION

  ngOnInit(): void {

    // Charger les produits et les catégories à l'ouverture
    this.loadProducts();
  }

  // CHARGEMENT DES PRODUITS ET DES CATEGORIES

  loadProducts(): void {

    // Eviter un rechargement pendant une modification
    if (this.deleting() || this.updatingId() !== null) {
      return;
    }

    this.loading.set(true);
    this.error.set('');

    // Exécuter les deux requêtes HTTP en parallèle
    forkJoin({
      products: this.productService.getProducts(),
      categories: this.categoryService.getCategories()
    })
      .pipe(
        // Arrêter le chargement après succès ou erreur
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: ({ products, categories }) => {

          // Alimenter les signaux avec les données de l'API
          this.products.set(products);
          this.categoryData.set(categories);

          // Vérifier que la catégorie sélectionnée existe encore
          this.checkSelectedCategory();

          // Vérifier que la page actuelle existe encore
          this.adjustPage();
        },

        error: () => {
          this.error.set(
            'Impossible de charger les produits ou les catégories.'
          );
        }
      });
  }

  // VERIFICATION DE LA CATEGORIE SELECTIONNEE

  private checkSelectedCategory(): void {

    const selected = this.selectedCategory();

    if (!selected) return;

    // Rechercher la catégorie dans la liste actualisée
    const category = this.categories().find(name =>
      normalizeText(name) === normalizeText(selected)
    );

    // Réinitialiser le filtre si la catégorie a été supprimée
    this.selectedCategory.set(category ?? '');
  }

  // MISE A JOUR DES FILTRES

  // Revenir à la première page à chaque changement de filtre

  updateSearch(value: string): void {
    this.search.set(value);
    this.currentPage.set(1);
  }

  updateCategory(value: string): void {
    this.selectedCategory.set(value);
    this.currentPage.set(1);
  }

  updateStatus(value: string): void {
    this.selectedStatus.set(value);
    this.currentPage.set(1);
  }

  // REINITIALISER LES FILTRES

  resetFilters(): void {
    this.search.set('');
    this.selectedCategory.set('');
    this.selectedStatus.set('');
    this.currentPage.set(1);
  }

  // NAVIGATION ENTRE LES PAGES

  goToPage(page: number): void {

    // Vérifier que la page demandée existe
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  // Ajuster la pagination après une suppression ou une modification
  private adjustPage(): void {

    if (this.currentPage() > this.totalPages()) {
      this.currentPage.set(this.totalPages());
    }
  }

  // PRIX PROMOTIONNEL

  // Réutiliser la fonction commune sans dupliquer le calcul
  readonly getDiscountedPrice = getDiscountedPrice;

  // MODIFIER LA DISPONIBILITE

  toggleAvailability(product: Product): void {

    // Empêcher plusieurs modifications simultanées
    if (
      this.loading() ||
      this.updatingId() !== null ||
      this.deleting()
    ) {
      return;
    }

    this.clearMessages();
    this.updatingId.set(product.id);

    // Inverser la disponibilité actuelle du produit
    this.productService
      .updateAvailability(product.id, !product.available)
      .pipe(
        finalize(() => this.updatingId.set(null))
      )
      .subscribe({

        next: updatedProduct => {

          // Remplacer uniquement le produit modifié dans le signal
          this.products.update(products =>
            products.map(item =>
              item.id === updatedProduct.id
                ? updatedProduct
                : item
            )
          );

          this.adjustPage();

          // Afficher une notification de confirmation
          this.success.set(
            updatedProduct.available
              ? `${updatedProduct.name} est activé dans le catalogue.`
              : `${updatedProduct.name} est désormais indisponible.`
          );
        },

        error: () => {
          this.error.set(
            'Impossible de modifier la disponibilité.'
          );
        }
      });
  }

  // OUVRIR LA CONFIRMATION DE SUPPRESSION

  openDeleteModal(product: Product): void {

    if (
      this.loading() ||
      this.deleting() ||
      this.updatingId() !== null
    ) {
      return;
    }

    this.clearMessages();

    // Mémoriser le produit à supprimer
    this.productToDelete.set(product);
  }

  // FERMER LA CONFIRMATION

  closeDeleteModal(): void {

    // Empêcher la fermeture pendant la suppression
    if (!this.deleting()) {
      this.productToDelete.set(null);
    }
  }

  // SUPPRIMER UN PRODUIT

  confirmDelete(): void {

    const product = this.productToDelete();

    if (
      !product ||
      this.loading() ||
      this.deleting() ||
      this.updatingId() !== null
    ) {
      return;
    }

    this.deleting.set(true);

    // Envoyer la requête DELETE à JSON Server
    this.productService.deleteProduct(product.id)
      .pipe(
        finalize(() => this.deleting.set(false))
      )
      .subscribe({

        next: () => {

          // Retirer le produit supprimé de la liste locale
          this.products.update(products =>
            products.filter(item => item.id !== product.id)
          );

          this.adjustPage();

          // Fermer la fenêtre de confirmation
          this.productToDelete.set(null);

          this.success.set(
            `${product.name} a bien été supprimé.`
          );
        },

        error: () => {
          this.productToDelete.set(null);

          this.error.set(
            'Impossible de supprimer ce produit.'
          );
        }
      });
  }

  // FERMER LES NOTIFICATIONS

  clearMessages(): void {
    this.error.set('');
    this.success.set('');
  }
}