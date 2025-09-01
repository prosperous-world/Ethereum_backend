# Ethereum API Backend

## Overview

A lightweight and efficient REST API backend for Ethereum blockchain data. This API provides real-time access to essential Ethereum network information including gas prices, block numbers, and account balances through a single unified endpoint. The application is designed to be minimal, fast, and production-ready with built-in caching, database storage, and security features.

### Key Features

- **Unified API**: Get gas price, block number, and account balance in a single API call
- **Intelligent Caching**: Redis-based caching to minimize external API calls to Etherscan
- **Database Storage**: PostgreSQL for historical data tracking and analytics
- **Rate Limiting**: Built-in rate limiting to prevent API abuse
- **Input Validation**: Comprehensive validation for Ethereum addresses
- **Error Handling**: Centralized error handling with detailed logging
- **Security**: Helmet.js security headers and CORS configuration
- **Production Ready**: Docker support, graceful shutdown, and health checks

### API Response Example

```json
{
  "success": true,
  "data": {
    "address": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
    "balance": "0x0",
    "balanceEth": 0,
    "gasPrice": "0x59682f00",
    "gasPriceGwei": 1.5,
    "blockNumber": 19000000,
    "blockNumberHex": "0x122a0c0",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## Prerequisites

Before running this application, ensure you have the following installed:

- **Node.js** (version 16 or higher)
- **Redis** server (for caching)
- **PostgreSQL** database (for data storage)
- **Etherscan API key** (free tier available at [etherscan.io](https://etherscan.io/apis))

### System Requirements

- **Memory**: Minimum 512MB RAM, recommended 1GB+
- **Storage**: Minimum 100MB free space
- **Network**: Stable internet connection for Etherscan API calls

## Installation & Setup

### Quick Start (Docker)

The fastest way to get started is using Docker Compose:

```bash
# Clone the repository
git clone <repository-url>
cd ethereum-backend

# Copy and configure environment variables
cp .env.example .env
# Edit .env file with your Etherscan API key

# Start all services
docker-compose up -d

# The API will be available at http://localhost:3000
```

### Manual Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ethereum-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # Etherscan API Configuration
   ETHERSCAN_API_KEY=your_etherscan_api_key_here
   ETHERSCAN_BASE_URL=https://api.etherscan.io/api

   # Redis Configuration
   REDIS_HOST=localhost
   REDIS_PORT=6379
   REDIS_PASSWORD=
   REDIS_DB=0

   # PostgreSQL Configuration
   POSTGRES_HOST=localhost
   POSTGRES_PORT=5432
   POSTGRES_DB=ethereum_api
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=your_password_here

   # Cache Configuration
   CACHE_TTL_GAS_PRICE=300
   CACHE_TTL_BLOCK_NUMBER=60
   CACHE_TTL_BALANCE=600

   # Rate Limiting
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

4. **Start required services**
   
   **Redis:**
   ```bash
   # macOS (using Homebrew)
   brew install redis
   brew services start redis
   
   # Ubuntu/Debian
   sudo apt-get install redis-server
   sudo systemctl start redis-server
   
   # Windows (using WSL or Docker)
   docker run -d -p 6379:6379 redis:alpine
   ```
   
   **PostgreSQL:**
   ```bash
   # macOS (using Homebrew)
   brew install postgresql
   brew services start postgresql
   
   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib
   sudo systemctl start postgresql
   
   # Windows (using WSL or Docker)
   docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=password postgres:13
   ```

5. **Set up database**
   ```bash
   npm run migrate
   ```

6. **Start the server**
   ```bash
   # Development mode (with auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

### Verification

Once the server is running, you can verify it's working:

```bash
# Health check
curl http://localhost:3000/api/v1/ethereum/health

# Test the main endpoint
curl http://localhost:3000/api/v1/ethereum/account/0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6
```

## API Endpoints

### Base URL
```
http://localhost:3000/api/v1/ethereum
```

### Endpoints

#### 1. Health Check
```http
GET /health
```
**Response:**
```json
{
  "success": true,
  "message": "Ethereum API is running",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

#### 2. Get Account Details
```http
GET /account/{address}
```
**Parameters:**
- `address` (required): Ethereum address (42 characters, starting with 0x)

**Response:**
```json
{
  "success": true,
  "data": {
    "address": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
    "balance": "0x0",
    "balanceEth": 0,
    "gasPrice": "0x59682f00",
    "gasPriceGwei": 1.5,
    "blockNumber": 19000000,
    "blockNumberHex": "0x122a0c0",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## Usage Examples

### Using cURL

```bash
# Get account details (gas price, block number, balance)
curl http://localhost:3000/api/v1/ethereum/account/0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6
```

### Using JavaScript/Fetch

```javascript
// Get account details (gas price, block number, balance)
const address = '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6';
const response = await fetch(`http://localhost:3000/api/v1/ethereum/account/${address}`);
const accountDetails = await response.json();
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error type",
  "message": "Detailed error message"
}
```

Common error codes:
- `400`: Bad Request (invalid parameters)
- `404`: Not Found (route not found)
- `429`: Too Many Requests (rate limit exceeded)
- `500`: Internal Server Error

## Configuration

### Cache TTL Settings
- Gas Price: 5 minutes (300 seconds)
- Block Number: 1 minute (60 seconds)
- Account Balance: 10 minutes (600 seconds)

### Rate Limiting
- Window: 15 minutes (900,000 ms)
- Max Requests: 100 per window

## Development

### Scripts
```bash
npm run dev          # Start development server with nodemon
npm start           # Start production server
npm test            # Run tests
npm run lint        # Run ESLint
npm run migrate     # Run database migrations
```

### Project Structure
```
src/
├── config/         # Configuration files
├── controllers/    # Route controllers
├── database/       # Database connection and operations
├── middleware/     # Express middleware
├── routes/         # API routes
├── services/       # Business logic services
├── utils/          # Utility functions
└── server.js       # Main server file
```

## Database Schema

### Accounts Table
```sql
CREATE TABLE accounts (
  id SERIAL PRIMARY KEY,
  address VARCHAR(42) UNIQUE NOT NULL,
  balance_wei VARCHAR(66) NOT NULL,
  balance_eth DECIMAL(65,18) NOT NULL,
  nonce INTEGER DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Gas Prices Table
```sql
CREATE TABLE gas_prices (
  id SERIAL PRIMARY KEY,
  gas_price_wei VARCHAR(66) NOT NULL,
  gas_price_gwei DECIMAL(10,2) NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Block Numbers Table
```sql
CREATE TABLE block_numbers (
  id SERIAL PRIMARY KEY,
  block_number BIGINT NOT NULL,
  block_number_hex VARCHAR(66) NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Security Features

- **Helmet.js**: Security headers
- **CORS**: Cross-origin resource sharing configuration
- **Rate Limiting**: Prevents API abuse
- **Input Validation**: Validates Ethereum addresses
- **Error Handling**: Prevents information leakage

## Monitoring and Logging

The application uses Winston for structured logging:
- Request logging
- Error tracking
- Performance monitoring
- Database query logging

Logs are written to:
- Console (development)
- `logs/error.log` (error logs)
- `logs/combined.log` (all logs)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

## Assumptions & Design Decisions

### Architecture Decisions

1. **Single Endpoint Design**: Chose to provide a unified endpoint instead of separate endpoints for gas price, block number, and balance to minimize API calls and improve performance.

2. **Caching Strategy**: Implemented Redis caching with different TTL values:
   - Gas Price: 5 minutes (relatively stable)
   - Block Number: 1 minute (changes frequently)
   - Account Balance: 10 minutes (moderate stability)

3. **Database Storage**: Used PostgreSQL for historical data tracking, allowing for future analytics and reporting capabilities.

4. **Rate Limiting**: Implemented rate limiting (100 requests per 15 minutes) to prevent API abuse and ensure fair usage.

5. **Error Handling**: Centralized error handling with detailed logging for debugging and monitoring.

### Technology Choices

- **Node.js/Express**: Chosen for its simplicity, large ecosystem, and excellent performance for API development
- **Redis**: Selected for its speed and reliability in caching scenarios
- **PostgreSQL**: Chosen for its robustness and ACID compliance for financial data
- **Etherscan API**: Used as the primary data source due to its reliability and comprehensive coverage

### Security Considerations

- Input validation for Ethereum addresses
- Rate limiting to prevent abuse
- Security headers via Helmet.js
- CORS configuration for cross-origin requests
- Environment variable management for sensitive data

## Known Issues & Limitations

### Current Limitations

1. **Etherscan API Dependency**: The application depends on Etherscan's API, which has rate limits:
   - Free tier: 5 calls/second, 100,000 calls/month
   - Pro tier: 10 calls/second, 1,000,000 calls/month

2. **Single Network Support**: Currently only supports Ethereum mainnet. Multi-network support would require additional configuration.

3. **Historical Data**: While the database stores historical data, there's no API endpoint to retrieve it in the current simplified version.

4. **No Authentication**: The API currently doesn't require authentication. For production use, consider implementing API key authentication.

### Potential Issues

1. **Network Connectivity**: Requires stable internet connection for Etherscan API calls
2. **Cache Invalidation**: Manual cache invalidation might be needed in some edge cases
3. **Database Performance**: Large historical datasets might require database optimization
4. **Memory Usage**: Redis cache size should be monitored in production

### Future Improvements

1. **Multi-Network Support**: Add support for other Ethereum networks (Polygon, BSC, etc.)
2. **WebSocket Support**: Real-time updates for gas prices and block numbers
3. **Authentication**: Implement API key or JWT-based authentication
4. **Analytics Dashboard**: Web interface for viewing historical data
5. **Webhook Support**: Notifications when certain conditions are met
6. **GraphQL API**: Alternative to REST for more flexible queries

## Troubleshooting

### Common Issues

1. **Redis Connection Failed**
   ```bash
   # Check if Redis is running
   redis-cli ping
   # Should return PONG
   ```

2. **PostgreSQL Connection Failed**
   ```bash
   # Check if PostgreSQL is running
   psql -h localhost -U postgres -d ethereum_api
   ```

3. **Etherscan API Errors**
   - Verify your API key is correct
   - Check if you've exceeded rate limits
   - Ensure the API key has the required permissions

4. **Port Already in Use**
   ```bash
   # Check what's using port 3000
   lsof -i :3000
   # Kill the process or change PORT in .env
   ```

### Logs

Check the application logs for detailed error information:
```bash
# View application logs
tail -f logs/combined.log

# View error logs
tail -f logs/error.log
```

## Changelog

### v1.0.0
- Initial release
- Unified API endpoint for gas price, block number, and account balance
- Redis caching implementation
- PostgreSQL database integration
- Rate limiting and security features
- Docker support
- Comprehensive error handling and logging
