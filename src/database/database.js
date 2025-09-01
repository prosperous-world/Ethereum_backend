const { Pool } = require('pg');
const config = require('../config/config');
const logger = require('../utils/logger');

class DatabaseService {
  constructor() {
    this.pool = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      this.pool = new Pool({
        host: config.postgres.host,
        port: config.postgres.port,
        database: config.postgres.database,
        user: config.postgres.user,
        password: config.postgres.password,
        max: 20, // Maximum number of clients in the pool
        idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
        connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
      });

      this.pool.on('error', (err) => {
        logger.error('Unexpected error on idle client', { error: err.message });
        this.isConnected = false;
      });

      // Test the connection
      const client = await this.pool.connect();
      await client.query('SELECT NOW()');
      client.release();
      
      this.isConnected = true;
      logger.info('PostgreSQL database connected successfully');
    } catch (error) {
      logger.error('Failed to connect to PostgreSQL', { error: error.message });
      this.isConnected = false;
      throw error;
    }
  }

  async disconnect() {
    if (this.pool) {
      await this.pool.end();
      this.isConnected = false;
      logger.info('PostgreSQL database disconnected');
    }
  }

  async query(text, params = []) {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }

    try {
      const start = Date.now();
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      
      logger.debug('Database query executed', {
        text: text.substring(0, 100) + '...',
        duration,
        rows: result.rowCount
      });
      
      return result;
    } catch (error) {
      logger.error('Database query error', {
        text: text.substring(0, 100) + '...',
        error: error.message
      });
      throw error;
    }
  }

  async createTables() {
    const createAccountsTable = `
      CREATE TABLE IF NOT EXISTS accounts (
        id SERIAL PRIMARY KEY,
        address VARCHAR(42) UNIQUE NOT NULL,
        balance_wei VARCHAR(66) NOT NULL,
        balance_eth DECIMAL(65,18) NOT NULL,
        nonce INTEGER DEFAULT 0,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const createGasPricesTable = `
      CREATE TABLE IF NOT EXISTS gas_prices (
        id SERIAL PRIMARY KEY,
        gas_price_wei VARCHAR(66) NOT NULL,
        gas_price_gwei DECIMAL(10,2) NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const createBlockNumbersTable = `
      CREATE TABLE IF NOT EXISTS block_numbers (
        id SERIAL PRIMARY KEY,
        block_number BIGINT NOT NULL,
        block_number_hex VARCHAR(66) NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const createIndexes = `
      CREATE INDEX IF NOT EXISTS idx_accounts_address ON accounts(address);
      CREATE INDEX IF NOT EXISTS idx_accounts_last_updated ON accounts(last_updated);
      CREATE INDEX IF NOT EXISTS idx_gas_prices_timestamp ON gas_prices(timestamp);
      CREATE INDEX IF NOT EXISTS idx_block_numbers_timestamp ON block_numbers(timestamp);
    `;

    try {
      await this.query(createAccountsTable);
      await this.query(createGasPricesTable);
      await this.query(createBlockNumbersTable);
      await this.query(createIndexes);
      
      logger.info('Database tables created successfully');
    } catch (error) {
      logger.error('Failed to create database tables', { error: error.message });
      throw error;
    }
  }

  // Account operations
  async saveAccountBalance(address, balanceWei, balanceEth, nonce = 0) {
    const query = `
      INSERT INTO accounts (address, balance_wei, balance_eth, nonce, last_updated)
      VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
      ON CONFLICT (address) 
      DO UPDATE SET 
        balance_wei = $2,
        balance_eth = $3,
        nonce = $4,
        last_updated = CURRENT_TIMESTAMP
      RETURNING *;
    `;

    try {
      const result = await this.query(query, [address, balanceWei, balanceEth, nonce]);
      return result.rows[0];
    } catch (error) {
      logger.error('Failed to save account balance', { address, error: error.message });
      throw error;
    }
  }

  async getAccountBalance(address) {
    const query = `
      SELECT * FROM accounts 
      WHERE address = $1 
      ORDER BY last_updated DESC 
      LIMIT 1;
    `;

    try {
      const result = await this.query(query, [address]);
      return result.rows[0] || null;
    } catch (error) {
      logger.error('Failed to get account balance from database', { address, error: error.message });
      throw error;
    }
  }

  async getAccountHistory(address, limit = 10) {
    const query = `
      SELECT * FROM accounts 
      WHERE address = $1 
      ORDER BY last_updated DESC 
      LIMIT $2;
    `;

    try {
      const result = await this.query(query, [address, limit]);
      return result.rows;
    } catch (error) {
      logger.error('Failed to get account history', { address, error: error.message });
      throw error;
    }
  }

  // Gas price operations
  async saveGasPrice(gasPriceWei, gasPriceGwei) {
    const query = `
      INSERT INTO gas_prices (gas_price_wei, gas_price_gwei, timestamp)
      VALUES ($1, $2, CURRENT_TIMESTAMP)
      RETURNING *;
    `;

    try {
      const result = await this.query(query, [gasPriceWei, gasPriceGwei]);
      return result.rows[0];
    } catch (error) {
      logger.error('Failed to save gas price', { error: error.message });
      throw error;
    }
  }

  async getLatestGasPrice() {
    const query = `
      SELECT * FROM gas_prices 
      ORDER BY timestamp DESC 
      LIMIT 1;
    `;

    try {
      const result = await this.query(query);
      return result.rows[0] || null;
    } catch (error) {
      logger.error('Failed to get latest gas price', { error: error.message });
      throw error;
    }
  }

  // Block number operations
  async saveBlockNumber(blockNumber, blockNumberHex) {
    const query = `
      INSERT INTO block_numbers (block_number, block_number_hex, timestamp)
      VALUES ($1, $2, CURRENT_TIMESTAMP)
      RETURNING *;
    `;

    try {
      const result = await this.query(query, [blockNumber, blockNumberHex]);
      return result.rows[0];
    } catch (error) {
      logger.error('Failed to save block number', { error: error.message });
      throw error;
    }
  }

  async getLatestBlockNumber() {
    const query = `
      SELECT * FROM block_numbers 
      ORDER BY timestamp DESC 
      LIMIT 1;
    `;

    try {
      const result = await this.query(query);
      return result.rows[0] || null;
    } catch (error) {
      logger.error('Failed to get latest block number', { error: error.message });
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    if (!this.isConnected) {
      return { status: 'disconnected', message: 'Database not connected' };
    }

    try {
      await this.query('SELECT 1');
      return { status: 'healthy', message: 'Database connection is working' };
    } catch (error) {
      return { status: 'unhealthy', message: error.message };
    }
  }
}

module.exports = new DatabaseService();
