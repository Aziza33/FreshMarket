import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Product } from '../../../models/product';
import { ProductService } from '../../../services/product';
import { AuthService } from '../../../services/auth';
import { canPurchase, hasPromotion, isOutOfStock } from '../../../utils/product.utils';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private readonly productService = inject(ProductService);
  private readonly authService = inject(AuthService);

  readonly currentUser = this.authService.currentUser;
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  // INDICATEURS

  readonly totalProducts = computed(() => this.products().length);

  readonly totalCategories = computed(() =>
    new Set(this.products().map(product => product.category)).size
  );

  readonly availableProducts = computed(() =>
    this.products().filter(canPurchase).length
  );

  readonly promotionalProducts = computed(() =>
    this.products().filter(product =>
      hasPromotion(product) && canPurchase(product)
    ).length
  );

  readonly outOfStockProducts = computed(() =>
    this.products().filter(isOutOfStock).length
  );

  readonly organicProducts = computed(() =>
    this.products().filter(product => product.organic).length
  );

  // APERCU DU CATALOGUE

  readonly previewProducts = computed(() =>
    this.products().slice(0, 5)
  );

  // CONFIGURATION DES INDICATEURS

  readonly statistics = computed(() => [
    {
      label: 'Produits',
      value: this.totalProducts(),
      icon: 'bi-box-seam',
      color: 'green'
    },
    {
      label: 'Catégories',
      value: this.totalCategories(),
      icon: 'bi-tags',
      color: 'olive'
    },
    {
      label: 'Disponibles',
      value: this.availableProducts(),
      icon: 'bi-check-circle',
      color: 'green'
    },
    {
      label: 'Promotions actives',
      value: this.promotionalProducts(),
      icon: 'bi-percent',
      color: 'terracotta'
    },
    {
      label: 'Ruptures de stock',
      value: this.outOfStockProducts(),
      icon: 'bi-exclamation-triangle',
      color: 'orange'
    },
    {
      label: 'Produits bio',
      value: this.organicProducts(),
      icon: 'bi-flower1',
      color: 'olive'
    }
  ]);

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set('');

    this.productService.getProducts()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: products => this.products.set(products),
        error: () => this.error.set(
          'Impossible de charger les données du tableau de bord.'
        )
      });
  }
}