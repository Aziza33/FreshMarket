import {
  Component,
  inject,
  signal,
  computed
} from '@angular/core';

import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { CartService } from '../../services/cart';

import {
  getDiscountedPrice,
  getTotalPrice,
  getShortUnitLabel,
  getSavings,
  hasPromotion,
  roundPrice
} from '../../utils/product.utils';

@Component({
  selector: 'app-cart',

  imports: [
    CurrencyPipe,
    RouterLink
  ],

  templateUrl: './cart.html',

  styleUrl: './cart.css'
})
export class Cart {

  // INJECTION DU SERVICE

  private readonly cartService = inject(CartService);

  // ETATS DU PANIER

  readonly items = this.cartService.items;

  readonly totalItems = this.cartService.totalItems;

  readonly totalProducts = this.cartService.totalProducts;

  readonly totalPrice = this.cartService.totalPrice;

  readonly isEmpty = this.cartService.isEmpty;

  // MESSAGES ET CONFIRMATION

  readonly message = signal('');

  readonly showClearConfirmation = signal(false);

  // FONCTIONS UTILITAIRES

  readonly getDiscountedPrice = getDiscountedPrice;

  readonly getTotalPrice = getTotalPrice;

  readonly getShortUnitLabel = getShortUnitLabel;

  readonly hasPromotion = hasPromotion;

  // Permet d'utiliser Math.floor() dans le HTML

  readonly Math = Math;

  // ECONOMIES REALISEES

  // ECONOMIES REALISEES

readonly totalSavings = computed(() =>
  roundPrice(
    this.items().reduce<number>(
      (total, item) =>
        total +
        (item.product.price - getDiscountedPrice(item.product))
        * item.quantity,
      0
    )
  )
);

  // AUGMENTER LA QUANTITE

  increaseQuantity(productId: string): void {

    const updated =
      this.cartService.increaseQuantity(productId);

    this.message.set(
      updated ? '' : 'Stock disponible atteint.'
    );

  }

  // DIMINUER LA QUANTITE

  decreaseQuantity(productId: string): void {

    this.cartService.decreaseQuantity(productId);

    this.message.set('');

  }

  // SUPPRIMER UN ARTICLE

  removeItem(productId: string): void {

    this.cartService.removeFromCart(productId);

    this.message.set('');

  }

  // DEMANDER CONFIRMATION AVANT VIDAGE

  requestClearCart(): void {

    this.showClearConfirmation.set(true);

  }

  // ANNULER LE VIDAGE

  cancelClearCart(): void {

    this.showClearConfirmation.set(false);

  }

  // VIDER LE PANIER

  clearCart(): void {

    this.cartService.clearCart();

    this.showClearConfirmation.set(false);

    this.message.set('');

  }

}