import { useState } from 'react';
import { orderAPI } from '../services/api';

const OrderForm = ({ symbol, currentPrice, onOrderComplete }) => {
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleOrder = async (type) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const orderData = { symbol, quantity: Number(quantity) };
      const res = type === 'BUY' ? await orderAPI.buy(orderData) : await orderAPI.sell(orderData);
      
      setSuccess(res.data.message);
      
      // Update local storage user balance
      const user = JSON.parse(localStorage.getItem('user'));
      user.balance = res.data.balance;
      localStorage.setItem('user', JSON.stringify(user));
      
      if (onOrderComplete) onOrderComplete();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${type.toLowerCase()} stock`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
      <h3 className="text-xl font-semibold mb-4 text-white">Trade {symbol}</h3>
      
      <div className="flex justify-between items-center mb-6">
        <span className="text-gray-400">Current Price:</span>
        <span className="text-2xl font-bold text-white">₹{currentPrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-400 mb-2">Quantity</label>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
        <div className="flex justify-between mt-2 text-sm">
          <span className="text-gray-400">Estimated Total:</span>
          <span className="text-white font-medium">₹{(quantity * currentPrice).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
        </div>
      </div>

      {error && <div className="mb-4 text-sm text-red-400 bg-red-400/10 p-2 rounded border border-red-400/20">{error}</div>}
      {success && <div className="mb-4 text-sm text-green-400 bg-green-400/10 p-2 rounded border border-green-400/20">{success}</div>}

      <div className="flex space-x-4">
        <button
          onClick={() => handleOrder('BUY')}
          disabled={loading || quantity <= 0}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
        >
          Buy
        </button>
        <button
          onClick={() => handleOrder('SELL')}
          disabled={loading || quantity <= 0}
          className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
        >
          Sell
        </button>
      </div>
    </div>
  );
};

export default OrderForm;
