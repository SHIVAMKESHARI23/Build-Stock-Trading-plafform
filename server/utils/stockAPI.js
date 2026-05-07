// Mocked Stock Data Generator
const generateMockPrice = (basePrice) => {
  const volatility = 0.02; // 2% volatility
  const change = basePrice * volatility * (Math.random() - 0.5);
  return Number((basePrice + change).toFixed(2));
};

const stockBasePrices = {
  AAPL: 175.50,
  GOOGL: 140.20,
  MSFT: 330.10,
  AMZN: 135.40,
  TSLA: 250.00,
  META: 300.50,
  NVDA: 450.80,
  NFLX: 400.20,
};

// @desc    Get current price for a symbol
const getStockPrice = async (symbol) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const upperSymbol = symbol.toUpperCase();
      if (stockBasePrices[upperSymbol]) {
        // Generate a slightly randomized price around the base
        const currentPrice = generateMockPrice(stockBasePrices[upperSymbol]);
        resolve({
          symbol: upperSymbol,
          price: currentPrice,
          timestamp: new Date().toISOString()
        });
      } else {
        // If symbol not in our base list, just create a random one
        const randomBase = 100 + (Math.random() * 400);
        resolve({
          symbol: upperSymbol,
          price: Number(randomBase.toFixed(2)),
          timestamp: new Date().toISOString()
        });
      }
    }, 300); // Simulate network delay
  });
};

// @desc    Get historical data for charts
const getHistoricalData = async (symbol) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const upperSymbol = symbol.toUpperCase();
      const basePrice = stockBasePrices[upperSymbol] || 150;
      const history = [];
      let currentPrice = basePrice * 0.8; // start lower
      
      for(let i = 30; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        currentPrice = generateMockPrice(currentPrice);
        history.push({
          date: date.toISOString().split('T')[0],
          price: currentPrice
        });
      }
      resolve(history);
    }, 400);
  });
};

module.exports = {
  getStockPrice,
  getHistoricalData
};
