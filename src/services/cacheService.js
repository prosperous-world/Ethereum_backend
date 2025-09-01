const redis = require('redis');
const config = require('../config/config');
const logger = require('../utils/logger');

class CacheService {
  constructor() {
    this.client = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      this.client = redis.createClient({
        host: config.redis.host,
        port: config.redis.port,
        password: config.redis.password,
        db: config.redis.db,
        retry_strategy: (options) => {
          if (options.error && options.error.code === 'ECONNREFUSED') {
            logger.error('Redis server refused connection');
            return new Error('Redis server refused connection');
          }
          if (options.total_retry_time > 1000 * 60 * 60) {
            logger.error('Redis retry time exhausted');
            return new Error('Redis retry time exhausted');
          }
          if (options.attempt > 10) {
            logger.error('Redis max retry attempts reached');
            return undefined;
          }
          return Math.min(options.attempt * 100, 3000);
        }
      });

      this.client.on('error', (err) => {
        logger.error('Redis client error', { error: err.message });
        this.isConnected = false;
      });

      this.client.on('connect', () => {
        logger.info('Redis client connected');
        this.isConnected = true;
      });

      this.client.on('ready', () => {
        logger.info('Redis client ready');
        this.isConnected = true;
      });

      await this.client.connect();
    } catch (error) {
      logger.error('Failed to connect to Redis', { error: error.message });
      this.isConnected = false;
      throw error;
    }
  }

  async disconnect() {
    if (this.client && this.isConnected) {
      await this.client.quit();
      this.isConnected = false;
      logger.info('Redis client disconnected');
    }
  }

  async get(key) {
    if (!this.isConnected) {
      return null;
    }

    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      logger.error('Redis get error', { key, error: error.message });
      return null;
    }
  }

  async set(key, value, ttl = 300) {
    if (!this.isConnected) {
      return false;
    }

    try {
      const serializedValue = JSON.stringify(value);
      await this.client.setEx(key, ttl, serializedValue);
      return true;
    } catch (error) {
      logger.error('Redis set error', { key, error: error.message });
      return false;
    }
  }

  async delete(key) {
    if (!this.isConnected) {
      return false;
    }

    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      logger.error('Redis delete error', { key, error: error.message });
      return false;
    }
  }

  async exists(key) {
    if (!this.isConnected) {
      return false;
    }

    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Redis exists error', { key, error: error.message });
      return false;
    }
  }

  // Cache key generators
  getGasPriceKey() {
    return 'gas_price';
  }

  getBlockNumberKey() {
    return 'block_number';
  }

  getBalanceKey(address) {
    return `balance:${address.toLowerCase()}`;
  }

  getAccountDetailsKey(address) {
    return `account:${address.toLowerCase()}`;
  }

  // Specific cache methods
  async getCachedGasPrice() {
    return await this.get(this.getGasPriceKey());
  }

  async setCachedGasPrice(data) {
    return await this.set(
      this.getGasPriceKey(), 
      data, 
      config.cache.gasPriceTtl
    );
  }

  async getCachedBlockNumber() {
    return await this.get(this.getBlockNumberKey());
  }

  async setCachedBlockNumber(data) {
    return await this.set(
      this.getBlockNumberKey(), 
      data, 
      config.cache.blockNumberTtl
    );
  }

  async getCachedBalance(address) {
    return await this.get(this.getBalanceKey(address));
  }

  async setCachedBalance(address, data) {
    return await this.set(
      this.getBalanceKey(address), 
      data, 
      config.cache.balanceTtl
    );
  }

  async getCachedAccountDetails(address) {
    return await this.get(this.getAccountDetailsKey(address));
  }

  async setCachedAccountDetails(address, data) {
    return await this.set(
      this.getAccountDetailsKey(address), 
      data, 
      config.cache.balanceTtl
    );
  }

  // Health check
  async healthCheck() {
    if (!this.isConnected) {
      return { status: 'disconnected', message: 'Redis client not connected' };
    }

    try {
      await this.client.ping();
      return { status: 'healthy', message: 'Redis connection is working' };
    } catch (error) {
      return { status: 'unhealthy', message: error.message };
    }
  }
}

module.exports = new CacheService();
