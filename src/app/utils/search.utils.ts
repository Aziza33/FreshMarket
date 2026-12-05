import { Product } from '../models/product';

// Normaliser une chaîne de caractères

export function normalizeText(value: string): string {

  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

}

// Vérifier si un texte correspond à une recherche

export function matchesSearch(
  search: string,
  ...values: string[]
): boolean {

  const normalizedSearch = normalizeText(search);

  if (!normalizedSearch) {

    return true;

  }

  const normalizedValues = normalizeText(
    values.join(' ')
  );

  return normalizedValues.includes(normalizedSearch);

}

// Recherche dans les informations d'un produit

export function matchesProductSearch(
  product: Product,
  search: string
): boolean {

  return matchesSearch(
    search,
    product.name,
    product.description,
    product.category,
    product.producer,
    product.origin
  );

}