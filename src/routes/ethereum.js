const express = require('express');
const rateLimit = require('express-rate-limit');
const ethereumController = require('../controllers/ethereumController');
const { validateEthereumAddress } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');
const config = require('../config/config');

const router = express.Router();

// Rate limiting configuration
const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    error: 'Too many requests',
    message: 'Rate limit exceeded. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all routes
router.use(apiLimiter);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Ethereum API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Main endpoint: Get gas price, block number, and account balance
router.get('/account/:address', 
  validateEthereumAddress,
  asyncHandler(async (req, res) => {
    await ethereumController.getAccountDetails(req, res);
  })
);

// API documentation endpoint
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Ethereum API Documentation',
    version: '1.0.0',
    endpoints: {
      'GET /health': 'Health check endpoint',
      'GET /account/:address': 'Get gas price, block number, and account balance'
    },
    examples: {
      'Get account details': 'GET /account/0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6'
    },
    note: 'All addresses must be valid Ethereum addresses (42 characters, starting with 0x)'
  });
});

module.exports = router;
