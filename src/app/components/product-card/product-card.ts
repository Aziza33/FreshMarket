import {
  Component,
  computed,
  input,
  output,
  inject,
  signal
} from '@angular/core';

import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Product } from '../../models/product';
import { CartService } from '../../services/cart';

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

  // INJECTION DU SERVICE

  private readonly cartService = inject(CartService);

  // INPUT ET OUTPUT

  readonly product = input.required<Product>();

  readonly addToCart = output<Product>();

  // MESSAGE

  readonly cartMessage = signal('');

  // VERIFIER LA PROMOTION

  readonly hasPromotion = computed(
    () => hasPromotion(this.product())
  );

  // RECUPERER LE PRIX DE VENTE

  readonly discountedPrice = computed(
    () => getDiscountedPrice(this.product())
  );

  // VERIFIER LA DISPONIBILITE

  readonly canPurchase = computed(
    () => canPurchase(this.product())
  );

  // RECUPERER L'UNITE DE VENTE

  readonly unitLabel = computed(
    () => getUnitLabel(this.product().unit)
  );

  // QUANTITE DEJA DANS LE PANIER

  readonly quantityInCart = computed(
    () => this.cartService.getQuantity(
      this.product().id
    )
  );

  // STOCK RESTANT

  readonly remainingStock = computed(
    () => this.cartService.getRemainingStock(
      this.product()
    )
  );

  // VERIFIER SI L'AJOUT EST POSSIBLE

  readonly canAddToCart = computed(
    () =>
      this.canPurchase() &&
      this.remainingStock() > 0
  );

  // AJOUTER AU PANIER

  handleAddToCart(): void {

    if (!this.canAddToCart()) {

      this.cartMessage.set(
        'Stock disponible atteint.'
      );

      return;

    }

    const added = this.cartService.addToCart(
      this.product()
    );

    if (added) {

      this.cartMessage.set('Ajouté au panier');

      this.addToCart.emit(this.product());

    } else {

      this.cartMessage.set(
        'Impossible d’ajouter ce produit.'
      );

    }

  }

}