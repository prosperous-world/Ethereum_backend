const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const config = require('./config/config');
const logger = require('./utils/logger');
const cacheService = require('./services/cacheService');
const database = require('./database/database');
const ethereumRoutes = require('./routes/ethereum');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

class Server {
  constructor() {
    this.app = express();
    this.server = null;
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  setupMiddleware() {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
    }));

    // CORS configuration
    this.app.use(cors({
      origin: process.env.NODE_ENV === 'production' 
        ? ['https://yourdomain.com'] 
        : ['http://localhost:3000', 'http://localhost:3001'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    }));

    // Compression
    this.app.use(compression());

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging
    this.app.use((req, res, next) => {
      logger.info('Incoming request', {
        method: req.method,
        url: req.url,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
      next();
    });
  }

  setupRoutes() {
    // API routes
    this.app.use('/api/v1/ethereum', ethereumRoutes);

    // Root endpoint
    this.app.get('/', (req, res) => {
      res.json({
        success: true,
        message: 'Ethereum API Backend',
        version: '1.0.0',
        documentation: '/api/v1/ethereum',
        health: '/api/v1/ethereum/health'
      });
    });

    // 404 handler for undefined routes
    this.app.use('*', notFoundHandler);
  }

  setupErrorHandling() {
    // Global error handler
    this.app.use(errorHandler);
  }

  async start() {
    try {
      logger.info('Starting Ethereum API server...');

      // Connect to Redis
      try {
        await cacheService.connect();
        logger.info('Redis cache connected successfully');
      } catch (error) {
        logger.warn('Failed to connect to Redis cache, continuing without cache', { error: error.message });
      }

      // Connect to PostgreSQL
      try {
        await database.connect();
        await database.createTables();
        logger.info('PostgreSQL database connected and tables created successfully');
      } catch (error) {
        logger.warn('Failed to connect to PostgreSQL database, continuing without database', { error: error.message });
      }

      // Start the server
      this.server = this.app.listen(config.server.port, () => {
        logger.info(`Ethereum API server started successfully`, {
          port: config.server.port,
          environment: config.server.nodeEnv,
          timestamp: new Date().toISOString()
        });
      });

      // Graceful shutdown handling
      this.setupGracefulShutdown();

    } catch (error) {
      logger.error('Failed to start server', { error: error.message });
      process.exit(1);
    }
  }

  setupGracefulShutdown() {
    const gracefulShutdown = async (signal) => {
      logger.info(`Received ${signal}, starting graceful shutdown...`);

      // Stop accepting new requests
      if (this.server) {
        this.server.close((err) => {
          if (err) {
            logger.error('Error during server shutdown', { error: err.message });
            process.exit(1);
          }

          logger.info('Server closed successfully');
        });
      }

      // Close database connections
      try {
        await database.disconnect();
        logger.info('Database connections closed');
      } catch (error) {
        logger.error('Error closing database connections', { error: error.message });
      }

      // Close cache connections
      try {
        await cacheService.disconnect();
        logger.info('Cache connections closed');
      } catch (error) {
        logger.error('Error closing cache connections', { error: error.message });
      }

      // Exit process
      logger.info('Graceful shutdown completed');
      process.exit(0);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught exception', { error: error.message, stack: error.stack });
      gracefulShutdown('uncaughtException');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled promise rejection', { reason: reason.message, promise });
      gracefulShutdown('unhandledRejection');
    });
  }

  async stop() {
    if (this.server) {
      this.server.close();
    }
    await database.disconnect();
    await cacheService.disconnect();
  }
}

// Create and start server if this file is run directly
if (require.main === module) {
  const server = new Server();
  server.start();
}

module.exports = Server;
