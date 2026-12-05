export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  producer: string;
  origin: string;
  organic: boolean;
  unit: 'kg' | 'piece' | 'botte';
  available: boolean;
  onSale: boolean;
  discountPercentage?: number;
}