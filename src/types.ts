export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image_url: string;
  stock: number;
  created_at: string;
}

export interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  products: Product;
}

export interface CheckoutData {
  id: string;
  total: number;
  timestamp: string;
  customerName: string;
  customerEmail: string;
  items: CartItem[];
}
