import { useEffect, useState } from 'react';
import { ShoppingCart, Store, AlertCircle } from 'lucide-react';
import { Product, CartItem, CheckoutData } from './types';
import { api } from './lib/api';
import { ProductGrid } from './components/ProductGrid';
import { Cart } from './components/Cart';
import { CheckoutModal } from './components/CheckoutModal';
import { ReceiptModal } from './components/ReceiptModal';

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [receipt, setReceipt] = useState<CheckoutData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
    loadCart();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    }
  };

  const loadCart = async () => {
    try {
      const data = await api.getCart();
      setCartItems(data.items);
      setCartTotal(data.total);
    } catch (err) {
      console.error('Failed to load cart:', err);
    }
  };

  const handleAddToCart = async (productId: string) => {
    setLoading(true);
    setError(null);
    try {
      await api.addToCart(productId);
      await loadCart();
      setIsCartOpen(true);
    } catch (err: any) {
      setError(err.message || 'Failed to add item to cart');
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (id: string, quantity: number) => {
    setLoading(true);
    setError(null);
    try {
      await api.updateCartItem(id, quantity);
      await loadCart();
    } catch (err: any) {
      setError(err.message || 'Failed to update quantity');
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveItem = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await api.removeFromCart(id);
      await loadCart();
    } catch (err: any) {
      setError(err.message || 'Failed to remove item');
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleCheckoutSubmit = async (name: string, email: string) => {
    setLoading(true);
    setError(null);
    try {
      const receiptData = await api.checkout(cartItems, name, email);
      setReceipt(receiptData);
      setIsCheckoutOpen(false);
      setIsReceiptOpen(true);
      await loadCart();
    } catch (err: any) {
      setError(err.message || 'Failed to process checkout');
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <header className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Store size={32} className="text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Vibe Commerce</h1>
            </div>
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <ShoppingCart size={20} />
              <span className="font-semibold">Cart</span>
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <AlertCircle className="text-red-600" size={20} />
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Products</h2>
          <p className="text-gray-600">Discover our curated selection of premium tech accessories</p>
        </div>
        <ProductGrid products={products} onAddToCart={handleAddToCart} loading={loading} />
      </main>

      <Cart
        items={cartItems}
        total={cartTotal}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemove={handleRemoveItem}
        onCheckout={handleCheckout}
        loading={loading}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSubmit={handleCheckoutSubmit}
        loading={loading}
      />

      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        receipt={receipt}
      />
    </div>
  );
}

export default App;
