import { Product, CartItem, CheckoutData } from '../types';

const API_BASE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/api`;
const API_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const headers = {
  'Authorization': `Bearer ${API_KEY}`,
  'Content-Type': 'application/json',
};

export const api = {
  async getProducts(): Promise<Product[]> {
    const response = await fetch(`${API_BASE_URL}/products`, { headers });
    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
  },

  async getCart(): Promise<{ items: CartItem[]; total: number }> {
    const response = await fetch(`${API_BASE_URL}/cart`, { headers });
    if (!response.ok) throw new Error('Failed to fetch cart');
    return response.json();
  },

  async addToCart(productId: string, quantity: number = 1): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/cart`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ productId, quantity }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add to cart');
    }
  },

  async updateCartItem(id: string, quantity: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/cart/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ quantity }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update cart item');
    }
  },

  async removeFromCart(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/cart/${id}`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok) throw new Error('Failed to remove from cart');
  },

  async checkout(
    cartItems: CartItem[],
    customerName: string,
    customerEmail: string
  ): Promise<CheckoutData> {
    const response = await fetch(`${API_BASE_URL}/checkout`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ cartItems, customerName, customerEmail }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to process checkout');
    }
    return response.json();
  },
};
