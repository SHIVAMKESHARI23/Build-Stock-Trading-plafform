const { getStockPrice, getHistoricalData } = require('../utils/stockAPI');

// @desc    Get price for a specific stock symbol
// @route   GET /api/stocks/:symbol
// @access  Public
const getPrice = async (req, res) => {
  try {
    const { symbol } = req.params;
    const data = await getStockPrice(symbol);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stock price' });
  }
};

// @desc    Get historical data for a stock
// @route   GET /api/stocks/:symbol/history
// @access  Public
const getHistory = async (req, res) => {
  try {
    const { symbol } = req.params;
    const data = await getHistoricalData(symbol);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching historical data' });
  }
};

// @desc    Get popular stocks overview
// @route   GET /api/stocks/popular
// @access  Public
const getPopularStocks = async (req, res) => {
  try {
    const symbols = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN', 'NVDA'];
    const promises = symbols.map(sym => getStockPrice(sym));
    const data = await Promise.all(promises);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching popular stocks' });
  }
};

module.exports = {
  getPrice,
  getHistory,
  getPopularStocks
};
