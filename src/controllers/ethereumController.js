const etherscanService = require('../services/etherscanService');
const cacheService = require('../services/cacheService');
const database = require('../database/database');
const logger = require('../utils/logger');

class EthereumController {
  // Get gas price, block number, and account balance
  async getAccountDetails(req, res) {
    try {
      const { address } = req.params;
      
      if (!address) {
        return res.status(400).json({
          success: false,
          error: 'Address parameter is required'
        });
      }

      // Get all data in parallel: gas price, block number, and account balance
      const [gasPriceData, blockNumberData, balanceData] = await Promise.all([
        this.getGasPriceData(),
        this.getBlockNumberData(),
        this.getBalanceData(address)
      ]);

      // Combine all data into one response
      const responseData = {
        address,
        balance: balanceData.balance,
        balanceEth: balanceData.balanceEth,
        gasPrice: gasPriceData.gasPrice,
        gasPriceGwei: gasPriceData.gasPriceGwei,
        blockNumber: blockNumberData.blockNumber,
        blockNumberHex: blockNumberData.blockNumberHex,
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: responseData
      });
    } catch (error) {
      logger.error('Failed to get account details', { 
        address: req.params.address, 
        error: error.message 
      });
      res.status(500).json({
        success: false,
        error: 'Failed to fetch account details',
        message: error.message
      });
    }
  }

  // Helper methods for internal use
  async getGasPriceData() {
    let gasPriceData = await cacheService.getCachedGasPrice();
    
    if (!gasPriceData) {
      gasPriceData = await etherscanService.getGasPrice();
      await cacheService.setCachedGasPrice(gasPriceData);
      try {
        await database.saveGasPrice(gasPriceData.gasPrice, gasPriceData.gasPriceGwei);
      } catch (dbError) {
        logger.warn('Failed to save gas price to database', { error: dbError.message });
      }
    }
    
    return gasPriceData;
  }

  async getBlockNumberData() {
    let blockNumberData = await cacheService.getCachedBlockNumber();
    
    if (!blockNumberData) {
      blockNumberData = await etherscanService.getBlockNumber();
      await cacheService.setCachedBlockNumber(blockNumberData);
      try {
        await database.saveBlockNumber(blockNumberData.blockNumber, blockNumberData.blockNumberHex);
      } catch (dbError) {
        logger.warn('Failed to save block number to database', { error: dbError.message });
      }
    }
    
    return blockNumberData;
  }

  async getBalanceData(address) {
    // Try to get from cache first
    let balanceData = await cacheService.getCachedBalance(address);
    
    if (!balanceData) {
      // If not in cache, fetch from Etherscan
      balanceData = await etherscanService.getAccountBalance(address);
      
      // Cache the result
      await cacheService.setCachedBalance(address, balanceData);
      
      // Save to database for historical tracking
      try {
        await database.saveAccountBalance(
          address, 
          balanceData.balance, 
          balanceData.balanceEth
        );
      } catch (dbError) {
        logger.warn('Failed to save account balance to database', { 
          address, 
          error: dbError.message 
        });
      }
      
      logger.info('Account balance fetched from Etherscan and cached', { address });
    } else {
      logger.info('Account balance served from cache', { address });
    }
    
    return balanceData;
  }
}

module.exports = new EthereumController();
