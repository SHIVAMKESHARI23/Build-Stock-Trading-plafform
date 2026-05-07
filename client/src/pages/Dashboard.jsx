import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { stockAPI, orderAPI } from '../services/api';
import StockCard from '../components/StockCard';
import OrderForm from '../components/OrderForm';
import { Search, History } from 'lucide-react';

const Dashboard = () => {
  const [popularStocks, setPopularStocks] = useState([]);
  const [selectedStock, setSelectedStock] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const [stocksRes, ordersRes] = await Promise.all([
          stockAPI.getPopular(),
          orderAPI.getHistory()
        ]);
        setPopularStocks(stocksRes.data);
        setRecentOrders(ordersRes.data.slice(0, 5)); // Get top 5 recent
        if (stocksRes.data.length > 0) {
          setSelectedStock(stocksRes.data[0]);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery) return;
    
    setLoading(true);
    try {
      const res = await stockAPI.getPrice(searchQuery);
      setSelectedStock(res.data);
    } catch (error) {
      console.error("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const refreshOrders = async () => {
    try {
      const res = await orderAPI.getHistory();
      setRecentOrders(res.data.slice(0, 5));
    } catch (error) {
      console.error(error);
    }
  };

  if (loading && !popularStocks.length) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>;
  }

  return (
    <div className="space-y-8">
      {/* Search Section */}
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <form onSubmit={handleSearch} className="flex space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search stock by symbol (e.g., AAPL, TSLA)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
            Search
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          {/* Popular Stocks Grid */}
          <div>
            <h2 className="text-2xl font-bold mb-4 text-white">Popular Stocks</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {popularStocks.map((stock) => (
                <StockCard key={stock.symbol} stock={stock} onClick={setSelectedStock} />
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-700 flex items-center space-x-2">
              <History className="h-5 w-5 text-blue-400" />
              <h2 className="text-xl font-bold text-white">Recent Orders</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-900/50 text-gray-400 text-sm">
                  <tr>
                    <th className="px-6 py-3 font-medium">Symbol</th>
                    <th className="px-6 py-3 font-medium">Type</th>
                    <th className="px-6 py-3 font-medium">Quantity</th>
                    <th className="px-6 py-3 font-medium">Price</th>
                    <th className="px-6 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-gray-400">No recent orders found.</td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => (
                      <tr key={order._id} className="hover:bg-gray-700/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-white">{order.symbol}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${order.type === 'BUY' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                            {order.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-300">{order.quantity}</td>
                        <td className="px-6 py-4 text-gray-300">₹{order.price.toLocaleString()}</td>
                        <td className="px-6 py-4 text-gray-400 text-sm">{new Date(order.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {selectedStock && (
            <OrderForm 
              symbol={selectedStock.symbol} 
              currentPrice={selectedStock.price} 
              onOrderComplete={refreshOrders}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
