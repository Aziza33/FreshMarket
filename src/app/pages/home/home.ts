import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';
import { ProductCard } from '../../components/product-card/product-card';
import { canPurchase } from '../../utils/product.utils';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProductCard],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {

  // INJECTION DES SERVICES

  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);

  // PRODUITS VEDETTES

  readonly featuredProducts = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  // CATEGORIES DYNAMIQUES

  // Les catégories sont désormais récupérées depuis JSON Server
  readonly categories = signal<Category[]>([]);
  readonly loadingCategories = signal(true);
  readonly categoriesError = signal('');

  // ENGAGEMENTS DE FRESHMARKET

  // Ces informations restent statiques car elles présentent la marque
  readonly commitments = [
    {
      icon: 'bi-flower1',
      title: 'Fraîcheur garantie',
      description: 'Des produits sélectionnés avec soin.'
    },
    {
      icon: 'bi-people',
      title: 'Producteurs engagés',
      description: 'Un savoir-faire authentique.'
    },
    {
      icon: 'bi-globe-europe-africa',
      title: 'Consommation responsable',
      description: 'Des produits respectueux de la nature.'
    },
    {
      icon: 'bi-basket',
      title: 'Qualité au quotidien',
      description: 'Le meilleur du marché dans votre panier.'
    }
  ];

  // INITIALISATION DU COMPOSANT

  ngOnInit(): void {

    // Charger les catégories et les produits à l'ouverture de la page
    this.loadCategories();
    this.loadFeaturedProducts();
  }

  // RECUPERATION DES CATEGORIES

  loadCategories(): void {
    this.loadingCategories.set(true);
    this.categoriesError.set('');

    this.categoryService.getCategories()
      .pipe(
        // Arrêter le chargement après la réponse de l'API
        finalize(() => this.loadingCategories.set(false))
      )
      .subscribe({
        next: categories => {

          // Alimenter le signal avec les catégories de JSON Server
          this.categories.set(categories);
        },

        error: () => {
          this.categoriesError.set(
            'Impossible de charger les catégories.'
          );
        }
      });
  }

  // RECUPERATION DES PRODUITS VEDETTES

  loadFeaturedProducts(): void {
    this.loading.set(true);
    this.error.set('');

    this.productService.getProducts()
      .pipe(
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: products => {

          // Réutiliser canPurchase pour respecter le principe DRY
          // Conserver uniquement les 4 premiers produits achetables
          this.featuredProducts.set(
            products.filter(canPurchase).slice(0, 4)
          );
        },

        error: () => {
          this.error.set('Impossible de charger les produits.');
        }
      });
  }
}