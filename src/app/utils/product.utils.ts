import { Product } from '../models/product';

// Vérifier si un produit est disponible à l'achat

export function canPurchase(product: Product): boolean {

  return product.available && product.stock > 0;

}

// Vérifier si un produit est en rupture de stock

export function isOutOfStock(product: Product): boolean {

  return product.stock <= 0;

}

// Vérifier si un produit est désactivé

export function isUnavailable(product: Product): boolean {

  return !product.available;

}

// Vérifier si un produit bénéficie d'une promotion

export function hasPromotion(product: Product): boolean {

  const discount = product.discountPercentage ?? 0;

  return product.onSale &&
    discount > 0 &&
    discount <= 90;

}

// Arrondir un montant à deux décimales

export function roundPrice(price: number): number {

  return Math.round(price * 100) / 100;

}

// Calculer un prix après réduction

export function calculateDiscountedPrice(
  price: number,
  discount: number
): number {

  return roundPrice(
    price * (1 - discount / 100)
  );

}

// Récupérer le prix de vente d'un produit

export function getDiscountedPrice(
  product: Product
): number {

  if (!hasPromotion(product)) {

    return product.price;

  }

  return calculateDiscountedPrice(
    product.price,
    product.discountPercentage ?? 0
  );

}

// Calculer le montant économisé

export function getSavings(product: Product): number {

  return roundPrice(
    product.price - getDiscountedPrice(product)
  );

}

// Calculer le prix total selon la quantité

export function getTotalPrice(
  product: Product,
  quantity: number
): number {

  return roundPrice(
    getDiscountedPrice(product) * quantity
  );

}

// Libellé de l'unité de vente

export function getUnitLabel(
  unit: Product['unit']
): string {

  const labels: Record<Product['unit'], string> = {

    kg: 'le kg',
    piece: 'la pièce',
    botte: 'la botte'

  };

  return labels[unit];

}

// Libellé court de l'unité

export function getShortUnitLabel(
  unit: Product['unit']
): string {

  const labels: Record<Product['unit'], string> = {

    kg: 'kg',
    piece: 'pièce',
    botte: 'botte'

  };

  return labels[unit];

}

// Statut commercial du produit

export type ProductStatus =
  'available' |
  'unavailable' |
  'out-of-stock';

export function getProductStatus(
  product: Product
): ProductStatus {

  if (isOutOfStock(product)) {

    return 'out-of-stock';

  }

  if (isUnavailable(product)) {

    return 'unavailable';

  }

  return 'available';

}