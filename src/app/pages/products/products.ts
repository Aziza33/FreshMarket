import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
  DestroyRef
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin } from 'rxjs';

import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';
import { ProductCard } from '../../components/product-card/product-card';

import {
  canPurchase,
  hasPromotion,
  getDiscountedPrice
} from '../../utils/product.utils';

import {
  normalizeText,
  matchesProductSearch
} from '../../utils/search.utils';

@Component({
  selector: 'app-products',
  imports: [FormsModule, RouterLink, ProductCard],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {

  // INJECTION DES DEPENDANCES

  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  // ETATS DU CATALOGUE

  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  // Catégories récupérées depuis JSON Server
  private readonly categoryData = signal<Category[]>([]);

  // FILTRES

  readonly search = signal('');
  readonly selectedCategory = signal('');
  readonly maxPrice = signal(30);
  readonly organicOnly = signal(false);
  readonly promotionsOnly = signal(false);
  readonly availableOnly = signal(false);
  readonly sort = signal('default');
  readonly filtersOpen = signal(false);

  // PAGINATION

  readonly currentPage = signal(1);
  readonly pageSize = 12;

  // CATEGORIES DYNAMIQUES

  // Extraire les noms des catégories et les trier
  // Le format string[] reste compatible avec le HTML existant
  readonly categories = computed(() =>
    this.categoryData()
      .map(category => category.name)
      .sort((a, b) => a.localeCompare(b, 'fr'))
  );

  // PRIX MAXIMAL DU CATALOGUE

  // Déterminer le prix maximum en tenant compte des promotions
  readonly catalogMaxPrice = computed(() =>
    Math.max(
      30,
      ...this.products().map(product =>
        Math.ceil(getDiscountedPrice(product))
      )
    )
  );

  // FILTRAGE DES PRODUITS

  // computed recalcule les résultats à chaque changement de filtre
  readonly filteredProducts = computed(() => {

    const search = this.search();
    const category = normalizeText(this.selectedCategory());
    const maxPrice = this.maxPrice();

    const products = this.products().filter(product =>

      // Recherche par nom, description, catégorie, origine...
      matchesProductSearch(product, search) &&

      // Comparaison indépendante des accents et majuscules
      (!category ||
        normalizeText(product.category) === category) &&

      // Filtrage selon le prix réel, promotion comprise
      getDiscountedPrice(product) <= maxPrice &&

      // Filtrage des produits biologiques
      (!this.organicOnly() || product.organic) &&

      // Filtrage des produits en promotion
      (!this.promotionsOnly() || hasPromotion(product)) &&

      // Filtrage des produits disponibles à l'achat
      (!this.availableOnly() || canPurchase(product))

    );

    // TRI DES RESULTATS

    switch (this.sort()) {

      case 'price-asc':
        return products.sort(
          (a, b) => getDiscountedPrice(a) - getDiscountedPrice(b)
        );

      case 'price-desc':
        return products.sort(
          (a, b) => getDiscountedPrice(b) - getDiscountedPrice(a)
        );

      case 'name-asc':
        return products.sort(
          (a, b) => a.name.localeCompare(b.name, 'fr')
        );

      case 'name-desc':
        return products.sort(
          (a, b) => b.name.localeCompare(a.name, 'fr')
        );

      default:
        return products;
    }
  });

  // PAGINATION

  // Nombre de produits correspondant aux filtres
  readonly totalProducts = computed(() =>
    this.filteredProducts().length
  );

  // Calculer le nombre de pages nécessaires
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalProducts() / this.pageSize))
  );

  // Générer les numéros de pages
  readonly pages = computed(() =>
    Array.from(
      { length: this.totalPages() },
      (_, index) => index + 1
    )
  );

  // Extraire uniquement les produits de la page actuelle
  readonly paginatedProducts = computed(() => {

    const start = (this.currentPage() - 1) * this.pageSize;

    return this.filteredProducts().slice(
      start,
      start + this.pageSize
    );
  });

  // NOMBRE DE FILTRES ACTIFS

  readonly activeFiltersCount = computed(() =>
    [
      !!this.search().trim(),
      !!this.selectedCategory(),
      this.maxPrice() < this.catalogMaxPrice(),
      this.organicOnly(),
      this.promotionsOnly(),
      this.availableOnly()
    ].filter(Boolean).length
  );

  // INITIALISATION

  ngOnInit(): void {

    // Ecouter les paramètres de l'URL
    // Exemple : /products?category=Fruits
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {

        this.resetFilters();

        this.search.set(params.get('search') ?? '');
        this.selectedCategory.set(params.get('category') ?? '');
        this.organicOnly.set(params.get('organic') === 'true');
        this.promotionsOnly.set(params.get('promotions') === 'true');

        // Utiliser le nom exact de la catégorie lorsqu'elle est chargée
        this.normalizeSelectedCategory();
      });

    // Charger les produits et les catégories
    this.loadProducts();
  }

  // CHARGEMENT DU CATALOGUE

  loadProducts(): void {

    if (this.loading() && this.products().length > 0) {
      return;
    }

    this.loading.set(true);
    this.error.set('');

    // forkJoin lance les deux requêtes HTTP en parallèle
    // et attend que les deux soient terminées
    forkJoin({
      products: this.productService.getProducts(),
      categories: this.categoryService.getCategories()
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),

        // Arrêter le chargement après succès ou erreur
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: ({ products, categories }) => {

          // Alimenter les signaux avec les données de l'API
          this.products.set(products);
          this.categoryData.set(categories);

          // Adapter le filtre au prix maximum du catalogue
          this.maxPrice.set(this.catalogMaxPrice());

          // Harmoniser la catégorie provenant de l'URL
          this.normalizeSelectedCategory();

          // Revenir à la première page après le chargement
          this.currentPage.set(1);
        },

        error: () => {
          this.error.set(
            'Impossible de charger les produits ou les catégories.'
          );
        }
      });
  }

  // HARMONISATION DE LA CATEGORIE SELECTIONNEE

  private normalizeSelectedCategory(): void {

    const selected = this.selectedCategory();

    if (!selected) return;

    // Retrouver le nom exact de la catégorie dans les données
    // Exemple : "epices" devient "Épices"
    const category = this.categories().find(name =>
      normalizeText(name) === normalizeText(selected)
    );

    if (category) {
      this.selectedCategory.set(category);
    }
  }

  // MISE A JOUR DES FILTRES

  // Chaque changement de filtre ramène à la première page

  updateSearch(value: string): void {
    this.search.set(value);
    this.currentPage.set(1);
  }

  updateCategory(value: string): void {
    this.selectedCategory.set(value);
    this.currentPage.set(1);
  }

  updateMaxPrice(value: number): void {
    this.maxPrice.set(Number(value));
    this.currentPage.set(1);
  }

  updateOrganic(value: boolean): void {
    this.organicOnly.set(value);
    this.currentPage.set(1);
  }

  updatePromotions(value: boolean): void {
    this.promotionsOnly.set(value);
    this.currentPage.set(1);
  }

  updateAvailability(value: boolean): void {
    this.availableOnly.set(value);
    this.currentPage.set(1);
  }

  updateSort(value: string): void {
    this.sort.set(value);
    this.currentPage.set(1);
  }

  // REINITIALISATION DES FILTRES

  resetFilters(): void {

    this.search.set('');
    this.selectedCategory.set('');
    this.maxPrice.set(this.catalogMaxPrice());
    this.organicOnly.set(false);
    this.promotionsOnly.set(false);
    this.availableOnly.set(false);
    this.sort.set('default');
    this.currentPage.set(1);
  }

  // AFFICHAGE DES FILTRES SUR MOBILE

  toggleFilters(): void {
    this.filtersOpen.update(value => !value);
  }

  closeFilters(): void {
    this.filtersOpen.set(false);
  }

  // NAVIGATION ENTRE LES PAGES

  goToPage(page: number): void {

    // Vérifier que le numéro de page existe
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  previousPage(): void {
    this.goToPage(this.currentPage() - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }
}