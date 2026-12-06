export interface ProductVariant {
  id: string;
  productId: string;
  size: string;
  dimensions: string;
  thickness: string;
  originalPrice: number;
  price: number;
  stock: number;
  sku: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  tamilName?: string;
  tagline?: string;
  shortDescription: string;
  description: string;
  benefits: string[];
  warrantyYears: number;
  trialDays: number;
  firmness: string;
  material: string;
  isBestSeller: boolean;
  isNewArrival: boolean;
  basePrice: number;
  baseOriginalPrice: number;
  rating: number;
  reviewCount: number;
  image: any;
  variants: ProductVariant[];
}

export interface CartItem {
  id: string;
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryPincode: string;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber: string;
  estimatedDelivery: string;
  createdAt: string;
  items: {
    productName: string;
    variantDetails: string;
    quantity: number;
    price: number;
  }[];
}
