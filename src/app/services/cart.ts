import {
  Injectable,
  signal,
  computed,
  effect
} from '@angular/core';

import { Product } from '../models/product';
import { CartItem } from '../models/cart-item';

import {
  canPurchase,
  getTotalPrice,
  roundPrice
} from '../utils/product.utils';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly storageKey = 'freshmarket-cart';

  // ETAT DU PANIER

  private readonly cartItems =
    signal<CartItem[]>(this.loadCart());

  readonly items = this.cartItems.asReadonly();

  // NOMBRE TOTAL D'ARTICLES

  readonly totalItems = computed(() =>
    this.items().reduce(
      (total, item) => total + item.quantity,
      0
    )
  );

  // NOMBRE DE PRODUITS DIFFERENTS

  readonly totalProducts = computed(
    () => this.items().length
  );

  // MONTANT TOTAL

  readonly totalPrice = computed(() =>
    roundPrice(
      this.items().reduce(
        (total, item) =>
          total + getTotalPrice(
            item.product,
            item.quantity
          ),
        0
      )
    )
  );

  // PANIER VIDE

  readonly isEmpty = computed(
    () => this.items().length === 0
  );

  // SAUVEGARDE AUTOMATIQUE

  constructor() {

    effect(() => {

      const items = this.items();

      try {

        localStorage.setItem(
          this.storageKey,
          JSON.stringify(items)
        );

      } catch {

        console.warn(
          'Impossible de sauvegarder le panier.'
        );

      }

    });

  }

  // RECUPERER LA QUANTITE D'UN PRODUIT

  getQuantity(productId: string): number {

    return this.items().find(
      item => item.product.id === productId
    )?.quantity ?? 0;

  }

  // STOCK ENCORE DISPONIBLE POUR LE PANIER

  getRemainingStock(product: Product): number {

    if (!canPurchase(product)) {
      return 0;
    }

    return Math.max(
      0,
      Math.floor(product.stock) -
        this.getQuantity(product.id)
    );

  }

  // AJOUTER UN PRODUIT

  addToCart(
    product: Product,
    quantity: number = 1
  ): boolean {

    if (
      !canPurchase(product) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > this.getRemainingStock(product)
    ) {

      return false;

    }

    const existingItem = this.items().find(
      item => item.product.id === product.id
    );

    if (existingItem) {

      this.cartItems.update(items =>
        items.map(item =>
          item.product.id === product.id
            ? {
                product,
                quantity: item.quantity + quantity
              }
            : item
        )
      );

    } else {

      this.cartItems.update(items => [
        ...items,
        { product, quantity }
      ]);

    }

    return true;

  }

  // MODIFIER LA QUANTITE

  updateQuantity(
    productId: string,
    quantity: number
  ): boolean {

    const item = this.items().find(
      item => item.product.id === productId
    );

    if (
      !item ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {

      return false;

    }

    // Vérifier le stock lors d'une augmentation

    if (
      quantity > item.quantity &&
      (
        !canPurchase(item.product) ||
        quantity > item.product.stock
      )
    ) {

      return false;

    }

    this.cartItems.update(items =>
      items.map(item =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      )
    );

    return true;

  }

  // AUGMENTER LA QUANTITE

  increaseQuantity(productId: string): boolean {

    return this.updateQuantity(
      productId,
      this.getQuantity(productId) + 1
    );

  }

  // DIMINUER LA QUANTITE

  decreaseQuantity(productId: string): boolean {

    return this.updateQuantity(
      productId,
      this.getQuantity(productId) - 1
    );

  }

  // SUPPRIMER UN PRODUIT

  removeFromCart(productId: string): void {

    this.cartItems.update(items =>
      items.filter(
        item => item.product.id !== productId
      )
    );

  }

  // VIDER LE PANIER

  clearCart(): void {

    this.cartItems.set([]);

  }

  // CHARGER LE PANIER SAUVEGARDE

  private loadCart(): CartItem[] {

    try {

      const savedCart =
        localStorage.getItem(this.storageKey);

      if (!savedCart) {
        return [];
      }

      const items = JSON.parse(savedCart);

      if (!Array.isArray(items)) {
        return [];
      }

      return items.filter(item =>
        item?.product &&
        typeof item.product.id === 'string' &&
        Number.isFinite(item.product.price) &&
        Number.isFinite(item.product.stock) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
      );

    } catch {

      return [];

    }

  }

}