import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
  DestroyRef
} from '@angular/core';

import { CurrencyPipe } from '@angular/common';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  switchMap,
  of,
  catchError,
  tap
} from 'rxjs';

import { Product } from '../../models/product';

import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';

import {
  hasPromotion,
  canPurchase,
  getDiscountedPrice,
  getTotalPrice,
  getShortUnitLabel
} from '../../utils/product.utils';

@Component({
  selector: 'app-product-details',

  imports: [
    CurrencyPipe,
    RouterLink
  ],

  templateUrl: './product-details.html',

  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {

  private readonly route = inject(ActivatedRoute);

  private readonly productService =
    inject(ProductService);

  private readonly cartService =
    inject(CartService);

  private readonly destroyRef = inject(DestroyRef);

  // ETATS

  readonly product = signal<Product | null>(null);

  readonly loading = signal(true);

  readonly error = signal('');

  readonly quantity = signal(1);

  readonly cartMessage = signal('');

  readonly cartSuccess = signal(false);

  // PROMOTION

  readonly hasPromotion = computed(() => {

    const product = this.product();

    return product
      ? hasPromotion(product)
      : false;

  });

  // PRIX DE VENTE

  readonly discountedPrice = computed(() => {

    const product = this.product();

    return product
      ? getDiscountedPrice(product)
      : 0;

  });

  // PRIX TOTAL

  readonly totalPrice = computed(() => {

    const product = this.product();

    return product
      ? getTotalPrice(product, this.quantity())
      : 0;

  });

  // DISPONIBILITE

  readonly canPurchase = computed(() => {

    const product = this.product();

    return product
      ? canPurchase(product)
      : false;

  });

  // QUANTITE DEJA DANS LE PANIER

  readonly quantityInCart = computed(() => {

    const product = this.product();

    return product
      ? this.cartService.getQuantity(product.id)
      : 0;

  });

  // QUANTITE MAXIMALE

  readonly maxQuantity = computed(() => {

    const product = this.product();

    return product
      ? this.cartService.getRemainingStock(product)
      : 0;

  });

  // POSSIBILITE D'AJOUTER AU PANIER

  readonly canAddToCart = computed(() =>
    this.canPurchase() &&
    this.quantity() > 0 &&
    this.quantity() <= this.maxQuantity()
  );

  // UNITE DE VENTE

  readonly unitLabel = computed(() => {

    const product = this.product();

    return product
      ? getShortUnitLabel(product.unit)
      : '';

  });

  // INITIALISATION

  ngOnInit(): void {

    this.route.paramMap
      .pipe(

        tap(() => {

          this.loading.set(true);
          this.error.set('');
          this.product.set(null);
          this.quantity.set(1);
          this.cartMessage.set('');
          this.cartSuccess.set(false);

        }),

        switchMap(params => {

          const id = params.get('id');

          if (!id) {

            this.error.set('Produit introuvable.');

            return of(null);

          }

          return this.productService
            .getProductById(id)
            .pipe(

              catchError(error => {

                this.error.set(

                  error.status === 404
                    ? 'Ce produit est introuvable.'
                    : 'Impossible de charger ce produit.'

                );

                return of(null);

              })

            );

        }),

        takeUntilDestroyed(this.destroyRef)

      )
      .subscribe(product => {

        this.product.set(product);

        this.loading.set(false);

      });

  }

  // AUGMENTER LA QUANTITE

  increaseQuantity(): void {

    if (
      this.canPurchase() &&
      this.quantity() < this.maxQuantity()
    ) {

      this.quantity.update(value => value + 1);

      this.cartMessage.set('');

    }

  }

  // DIMINUER LA QUANTITE

  decreaseQuantity(): void {

    if (this.quantity() > 1) {

      this.quantity.update(value => value - 1);

      this.cartMessage.set('');

    }

  }

  // AJOUTER AU PANIER

  addToCart(): void {

    const product = this.product();

    if (!product) {
      return;
    }

    const added = this.cartService.addToCart(
      product,
      this.quantity()
    );

    this.cartSuccess.set(added);

    if (added) {

      this.cartMessage.set(
        'Votre produit a bien été ajouté au panier.'
      );

      this.quantity.set(1);

    } else {

      this.cartMessage.set(
        'La quantité demandée dépasse le stock disponible.'
      );

    }

  }

}