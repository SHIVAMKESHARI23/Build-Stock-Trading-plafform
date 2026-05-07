import { useState, useEffect } from 'react';
import { orderAPI } from '../services/api';
import { Briefcase, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

const Portfolio = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const res = await orderAPI.getPortfolio();
        setPortfolio(res.data);
      } catch (error) {
        console.error("Failed to fetch portfolio", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>;
  }

  const totalValue = portfolio.reduce((acc, stock) => acc + stock.totalValue, 0);
  const totalCost = portfolio.reduce((acc, stock) => acc + (stock.avgPrice * stock.quantity), 0);
  const totalProfitLoss = totalValue - totalCost;
  const isProfit = totalProfitLoss >= 0;

  return (
    <div className="space-y-8">
      {/* Portfolio Summary Card */}
      <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 bg-gradient-to-br from-gray-800 to-gray-900 shadow-xl">
        <div className="flex items-center space-x-3 mb-6">
          <Briefcase className="h-6 w-6 text-blue-400" />
          <h2 className="text-2xl font-bold text-white">Portfolio Overview</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
            <p className="text-gray-400 mb-1">Total Investment</p>
            <p className="text-3xl font-bold text-white">₹{totalCost.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
          </div>
          <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
            <p className="text-gray-400 mb-1">Current Value</p>
            <p className="text-3xl font-bold text-white">₹{totalValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
          </div>
          <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
            <p className="text-gray-400 mb-1">Total Return</p>
            <div className={`flex items-center space-x-2 text-3xl font-bold ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
              {isProfit ? <TrendingUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />}
              <span>₹{Math.abs(totalProfitLoss).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Holdings List */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-xl font-bold text-white">Your Holdings</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-900/50 text-gray-400 text-sm">
              <tr>
                <th className="px-6 py-4 font-medium">Asset</th>
                <th className="px-6 py-4 font-medium">Quantity</th>
                <th className="px-6 py-4 font-medium">Avg. Cost</th>
                <th className="px-6 py-4 font-medium">LTP (Current)</th>
                <th className="px-6 py-4 font-medium">Current Value</th>
                <th className="px-6 py-4 font-medium">P&L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {portfolio.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-400">
                    Your portfolio is empty. Go to the dashboard to start trading!
                  </td>
                </tr>
              ) : (
                portfolio.map((stock) => {
                  const pnl = stock.profitLoss;
                  const isStockProfit = pnl >= 0;
                  
                  return (
                    <tr key={stock._id} className="hover:bg-gray-700/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-white text-lg">{stock.symbol}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-300 font-medium">{stock.quantity}</td>
                      <td className="px-6 py-4 text-gray-300">₹{stock.avgPrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                      <td className="px-6 py-4 text-white font-medium">₹{stock.currentPrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                      <td className="px-6 py-4 text-white font-medium">₹{stock.totalValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                      <td className="px-6 py-4">
                        <div className={`font-medium flex items-center space-x-1 ${isStockProfit ? 'text-green-400' : 'text-red-400'}`}>
                          {isStockProfit ? '+' : '-'}₹{Math.abs(pnl).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                          <span className="text-xs ml-1 opacity-75">
                            ({stock.profitLossPercentage.toFixed(2)}%)
                          </span>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
