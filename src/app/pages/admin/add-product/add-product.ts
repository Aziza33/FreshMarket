import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Product } from '../../../models/product';
import { ProductService } from '../../../services/product';
import { ProductForm } from '../../../components/product-form/product-form';

@Component({
  selector: 'app-add-product',
  imports: [RouterLink, ProductForm],
  templateUrl: './add-product.html',
  styleUrl: './add-product.css'
})
export class AddProduct {
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);

  readonly saving = signal(false);
  readonly error = signal('');

  addProduct(product: Omit<Product, 'id'>): void {
    if (this.saving()) return;

    this.saving.set(true);
    this.error.set('');

    this.productService.addProduct(product)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/admin/products']);
        },
        error: () => {
          this.error.set(
            'Impossible d’enregistrer le produit. Veuillez réessayer.'
          );
        }
      });
  }
}