import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Product } from '../../../models/product';
import { ProductService } from '../../../services/product';
import { ProductForm } from '../../../components/product-form/product-form';

@Component({
  selector: 'app-edit-product',
  imports: [RouterLink, ProductForm],
  templateUrl: './edit-product.html',
  styleUrl: './edit-product.css'
})
export class EditProduct implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly loadError = signal('');

  ngOnInit(): void {
    this.loadProduct();
  }

  loadProduct(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.loadError.set('Identifiant du produit introuvable.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.loadError.set('');

    this.productService.getProductById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: product => this.product.set(product),
        error: err => {
          this.loadError.set(
            err.status === 404
              ? 'Ce produit est introuvable.'
              : 'Impossible de charger le produit.'
          );
        }
      });
  }

  updateProduct(values: Omit<Product, 'id'>): void {
    const product = this.product();

    if (!product || this.saving()) return;

    this.saving.set(true);
    this.error.set('');

    this.productService.updateProduct(product.id, values)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/admin/products']);
        },
        error: () => {
          this.error.set(
            'Impossible de modifier le produit. Veuillez réessayer.'
          );
        }
      });
  }
}