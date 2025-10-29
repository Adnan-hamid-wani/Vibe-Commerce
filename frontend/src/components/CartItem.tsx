import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem as CartItemType } from '../types';

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  loading: boolean;
}

export function CartItem({ item, onUpdateQuantity, onRemove, loading }: CartItemProps) {
  const handleDecrease = () => {
    if (item.quantity > 1) {
      onUpdateQuantity(item.id, item.quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (item.quantity < item.products.stock) {
      onUpdateQuantity(item.id, item.quantity + 1);
    }
  };

  const subtotal = item.products.price * item.quantity;

  return (
    <div className="flex items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
      <img
        src={item.products.image_url}
        alt={item.products.name}
        className="w-20 h-20 object-cover rounded"
      />
      <div className="flex-1">
        <h4 className="font-semibold text-gray-900">{item.products.name}</h4>
        <p className="text-sm text-gray-600">${item.products.price.toFixed(2)} each</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={handleDecrease}
          disabled={loading || item.quantity <= 1}
          className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Minus size={16} />
        </button>
        <span className="w-8 text-center font-medium">{item.quantity}</span>
        <button
          onClick={handleIncrease}
          disabled={loading || item.quantity >= item.products.stock}
          className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Plus size={16} />
        </button>
      </div>
      <div className="text-right">
        <p className="font-bold text-gray-900">${subtotal.toFixed(2)}</p>
      </div>
      <button
        onClick={() => onRemove(item.id)}
        disabled={loading}
        className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
}
