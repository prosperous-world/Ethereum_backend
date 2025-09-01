const database = require('./database');
const logger = require('../utils/logger');

async function runMigrations() {
  try {
    logger.info('Starting database migration...');
    
    // Connect to database
    await database.connect();
    
    // Create tables
    await database.createTables();
    
    logger.info('Database migration completed successfully');
  } catch (error) {
    logger.error('Database migration failed', { error: error.message });
    process.exit(1);
  } finally {
    await database.disconnect();
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations();
}

module.exports = { runMigrations };
