const express = require('express');
const router = express.Router();
const { getPrice, getHistory, getPopularStocks } = require('../controllers/stockController');

router.get('/popular', getPopularStocks);
router.get('/:symbol', getPrice);
router.get('/:symbol/history', getHistory);

module.exports = router;
