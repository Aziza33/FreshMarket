import {
  Component,
  computed,
  input,
  output
} from '@angular/core';

import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Product } from '../../models/product';

import {
  canPurchase,
  hasPromotion,
  getDiscountedPrice,
  getUnitLabel
} from '../../utils/product.utils';

@Component({
  selector: 'app-product-card',

  imports: [
    CurrencyPipe,
    RouterLink
  ],

  templateUrl: './product-card.html',

  styleUrl: './product-card.css'
})
export class ProductCard {

  readonly product = input.required<Product>();

  readonly addToCart = output<Product>();

  // Vérifier la promotion

  readonly hasPromotion = computed(
    () => hasPromotion(this.product())
  );

  // Récupérer le prix de vente

  readonly discountedPrice = computed(
    () => getDiscountedPrice(this.product())
  );

  // Vérifier la disponibilité

  readonly canPurchase = computed(
    () => canPurchase(this.product())
  );

  // Récupérer l'unité de vente

  readonly unitLabel = computed(
    () => getUnitLabel(this.product().unit)
  );

  // Ajouter au panier

  handleAddToCart(): void {

    if (this.canPurchase()) {

      this.addToCart.emit(this.product());

    }

  }

}