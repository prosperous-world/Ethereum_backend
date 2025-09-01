const axios = require('axios');
const config = require('../config/config');
const logger = require('../utils/logger');

class EtherscanService {
  constructor() {
    this.baseUrl = config.etherscan.baseUrl;
    this.apiKey = config.etherscan.apiKey;
  }

  async makeRequest(action, params = {}) {
    try {
      const queryParams = new URLSearchParams({
        module: 'proxy',
        action,
        apikey: this.apiKey,
        ...params
      });

      const response = await axios.get(`${this.baseUrl}?${queryParams}`, {
        timeout: 10000, // 10 second timeout
        headers: {
          'User-Agent': 'Ethereum-API-Backend/1.0.0'
        }
      });

      if (response.data.status === '0' && response.data.message !== 'OK') {
        throw new Error(`Etherscan API error: ${response.data.result || response.data.message}`);
      }

      return response.data.result;
    } catch (error) {
      logger.error('Etherscan API request failed', {
        action,
        params,
        error: error.message,
        stack: error.stack
      });
      throw error;
    }
  }

  async getGasPrice() {
    try {
      const gasPrice = await this.makeRequest('eth_gasPrice');
      return {
        gasPrice: gasPrice,
        gasPriceGwei: parseInt(gasPrice, 16) / 1e9,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Failed to get gas price', { error: error.message });
      throw error;
    }
  }

  async getBlockNumber() {
    try {
      const blockNumber = await this.makeRequest('eth_blockNumber');
      return {
        blockNumber: parseInt(blockNumber, 16),
        blockNumberHex: blockNumber,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Failed to get block number', { error: error.message });
      throw error;
    }
  }

  async getAccountBalance(address) {
    try {
      // Validate Ethereum address format
      if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
        throw new Error('Invalid Ethereum address format');
      }

      const balance = await this.makeRequest('eth_getBalance', {
        address,
        tag: 'latest'
      });

      return {
        address,
        balance: balance,
        balanceEth: parseInt(balance, 16) / 1e18,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Failed to get account balance', { 
        address, 
        error: error.message 
      });
      throw error;
    }
  }

  async getAccountDetails(address) {
    try {
      // Validate Ethereum address format
      if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
        throw new Error('Invalid Ethereum address format');
      }

      // Get balance
      const balance = await this.getAccountBalance(address);

      // Get transaction count (nonce)
      const nonce = await this.makeRequest('eth_getTransactionCount', {
        address,
        tag: 'latest'
      });

      return {
        address,
        balance: balance.balance,
        balanceEth: balance.balanceEth,
        nonce: parseInt(nonce, 16),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Failed to get account details', { 
        address, 
        error: error.message 
      });
      throw error;
    }
  }

  async getNetworkStats() {
    try {
      const [gasPrice, blockNumber] = await Promise.all([
        this.getGasPrice(),
        this.getBlockNumber()
      ]);

      return {
        gasPrice: gasPrice.gasPrice,
        gasPriceGwei: gasPrice.gasPriceGwei,
        blockNumber: blockNumber.blockNumber,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Failed to get network stats', { error: error.message });
      throw error;
    }
  }
}

module.exports = new EtherscanService();
