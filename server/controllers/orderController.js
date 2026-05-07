const Order = require('../models/Order');
const User = require('../models/User');
const Portfolio = require('../models/Portfolio');
const { getStockPrice } = require('../utils/stockAPI');

// @desc    Buy a stock
// @route   POST /api/order/buy
// @access  Private
const buyStock = async (req, res) => {
  try {
    const { symbol, quantity } = req.body;
    const userId = req.user;

    if (!symbol || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Invalid symbol or quantity' });
    }

    // 1. Get current stock price
    const stockData = await getStockPrice(symbol);
    const price = stockData.price;
    const totalCost = price * quantity;

    // 2. Check user balance
    const user = await User.findById(userId);
    if (user.balance < totalCost) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // 3. Deduct balance
    user.balance -= totalCost;
    await user.save();

    // 4. Create Order record
    const order = await Order.create({
      userId,
      symbol: symbol.toUpperCase(),
      type: 'BUY',
      quantity,
      price
    });

    // 5. Update Portfolio
    let portfolio = await Portfolio.findOne({ userId });
    if (!portfolio) {
      portfolio = await Portfolio.create({ userId, stocks: [] });
    }

    const stockIndex = portfolio.stocks.findIndex(s => s.symbol === symbol.toUpperCase());
    if (stockIndex >= 0) {
      // Update existing stock (calculate new average price)
      const existingStock = portfolio.stocks[stockIndex];
      const oldTotalValue = existingStock.quantity * existingStock.avgPrice;
      const newTotalValue = oldTotalValue + totalCost;
      const newQuantity = existingStock.quantity + quantity;
      
      portfolio.stocks[stockIndex].avgPrice = newTotalValue / newQuantity;
      portfolio.stocks[stockIndex].quantity = newQuantity;
    } else {
      // Add new stock to portfolio
      portfolio.stocks.push({
        symbol: symbol.toUpperCase(),
        quantity,
        avgPrice: price
      });
    }
    
    await portfolio.save();

    res.status(200).json({
      message: `Successfully bought ${quantity} shares of ${symbol}`,
      order,
      balance: user.balance
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Sell a stock
// @route   POST /api/order/sell
// @access  Private
const sellStock = async (req, res) => {
  try {
    const { symbol, quantity } = req.body;
    const userId = req.user;

    if (!symbol || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Invalid symbol or quantity' });
    }

    // 1. Check Portfolio for stock quantity
    const portfolio = await Portfolio.findOne({ userId });
    if (!portfolio) {
      return res.status(400).json({ message: 'Portfolio not found' });
    }

    const stockIndex = portfolio.stocks.findIndex(s => s.symbol === symbol.toUpperCase());
    if (stockIndex === -1 || portfolio.stocks[stockIndex].quantity < quantity) {
      return res.status(400).json({ message: 'Not enough shares to sell' });
    }

    // 2. Get current stock price
    const stockData = await getStockPrice(symbol);
    const price = stockData.price;
    const totalRevenue = price * quantity;

    // 3. Add to user balance
    const user = await User.findById(userId);
    user.balance += totalRevenue;
    await user.save();

    // 4. Create Order record
    const order = await Order.create({
      userId,
      symbol: symbol.toUpperCase(),
      type: 'SELL',
      quantity,
      price
    });

    // 5. Update Portfolio
    portfolio.stocks[stockIndex].quantity -= quantity;
    
    // If quantity is 0, remove stock from portfolio
    if (portfolio.stocks[stockIndex].quantity === 0) {
      portfolio.stocks.splice(stockIndex, 1);
    }
    
    await portfolio.save();

    res.status(200).json({
      message: `Successfully sold ${quantity} shares of ${symbol}`,
      order,
      balance: user.balance
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user portfolio
// @route   GET /api/order/portfolio
// @access  Private
const getPortfolio = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ userId: req.user });
    if (!portfolio) {
      return res.status(404).json({ message: 'Portfolio not found' });
    }

    // Optional: Get current prices for all stocks in portfolio to calculate live value
    const stocksWithLivePrices = await Promise.all(
      portfolio.stocks.map(async (stock) => {
        const liveData = await getStockPrice(stock.symbol);
        const currentPrice = liveData.price;
        const totalValue = currentPrice * stock.quantity;
        const totalCost = stock.avgPrice * stock.quantity;
        const profitLoss = totalValue - totalCost;
        const profitLossPercentage = (profitLoss / totalCost) * 100;

        return {
          ...stock.toObject(),
          currentPrice,
          totalValue,
          profitLoss,
          profitLossPercentage
        };
      })
    );

    res.status(200).json(stocksWithLivePrices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user order history
// @route   GET /api/order/history
// @access  Private
const getOrderHistory = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  buyStock,
  sellStock,
  getPortfolio,
  getOrderHistory
};
