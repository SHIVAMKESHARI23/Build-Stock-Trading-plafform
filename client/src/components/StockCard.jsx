import { TrendingUp, TrendingDown } from 'lucide-react';

const StockCard = ({ stock, onClick }) => {
  const isPositive = Math.random() > 0.5; // Mocking trend direction for UI
  const changePercent = (Math.random() * 5).toFixed(2);

  return (
    <div 
      onClick={() => onClick(stock)}
      className="bg-gray-800 p-6 rounded-xl border border-gray-700 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20 transition-all cursor-pointer group"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{stock.symbol}</h3>
          <p className="text-gray-400 text-sm">Tech Sector</p>
        </div>
        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${isPositive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
          {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          <span>{changePercent}%</span>
        </div>
      </div>
      
      <div>
        <div className="text-2xl font-bold text-white">
          ₹{stock.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
        </div>
      </div>
    </div>
  );
};

export default StockCard;
