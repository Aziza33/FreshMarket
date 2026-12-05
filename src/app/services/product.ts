import {
  Injectable,
  inject
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Product } from '../models/product';

import {
  getDiscountedPrice as calculateProductPrice
} from '../utils/product.utils';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:3000/products';

  // Récupérer tous les produits

  getProducts(): Observable<Product[]> {

    return this.http.get<Product[]>(
      this.apiUrl
    );

  }

  // Récupérer un produit par son identifiant

  getProductById(id: string): Observable<Product> {

    return this.http.get<Product>(
      `${this.apiUrl}/${id}`
    );

  }

  // Ajouter un produit

  addProduct(
    product: Omit<Product, 'id'>
  ): Observable<Product> {

    return this.http.post<Product>(
      this.apiUrl,
      product
    );

  }

  // Modifier un produit

  updateProduct(
    id: string,
    product: Partial<Product>
  ): Observable<Product> {

    return this.http.patch<Product>(
      `${this.apiUrl}/${id}`,
      product
    );

  }

  // Supprimer un produit

  deleteProduct(id: string): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );

  }

  // Modifier la disponibilité

  updateAvailability(
    id: string,
    available: boolean
  ): Observable<Product> {

    return this.updateProduct(
      id,
      { available }
    );

  }

  // Compatibilité avec les composants existants

  getDiscountedPrice(product: Product): number {

    return calculateProductPrice(product);

  }

}