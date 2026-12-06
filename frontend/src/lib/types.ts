export interface ProductVariant {
  id: string;
  size: string;
  dimensions: string;
  thickness: string;
  price: number;
}

export interface ProductImage {
  id: string;
  url: string;
  isPrimary: boolean;
  altText?: string | null;
  order: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: {
    products: number;
  };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  tamilName?: string | null;
  categoryId: string;
  category?: Category;
  variants: ProductVariant[];
  images: ProductImage[];
}
