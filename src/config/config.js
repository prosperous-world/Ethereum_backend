require('dotenv').config();

const config = {
  server: {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
  },
  
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
    baseUrl: process.env.ETHERSCAN_BASE_URL || 'https://api.etherscan.io/api',
  },
  
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB) || 0,
  },
  
  postgres: {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT) || 5432,
    database: process.env.POSTGRES_DB || 'ethereum_api',
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD,
  },
  
  cache: {
    gasPriceTtl: parseInt(process.env.CACHE_TTL_GAS_PRICE) || 300, // 5 minutes
    blockNumberTtl: parseInt(process.env.CACHE_TTL_BLOCK_NUMBER) || 60, // 1 minute
    balanceTtl: parseInt(process.env.CACHE_TTL_BALANCE) || 600, // 10 minutes
  },
  
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  },
};

// Validate required configuration
const validateConfig = () => {
  const required = [
    'etherscan.apiKey',
  ];
  
  for (const path of required) {
    const value = path.split('.').reduce((obj, key) => obj?.[key], config);
    if (!value) {
      throw new Error(`Missing required configuration: ${path}`);
    }
  }
};

// Only validate in production or when explicitly requested
if (config.server.nodeEnv === 'production') {
  validateConfig();
}

module.exports = config;
