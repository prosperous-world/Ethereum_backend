# Ethereum API Documentation

## Overview

The Ethereum API provides real-time access to Ethereum blockchain data including gas prices, block numbers, and account balances. The API includes caching and database storage for improved performance.

## Base URL

```
http://localhost:3000/api/v1/ethereum
```

## Authentication

Currently, no authentication is required. However, rate limiting is enforced to prevent abuse.

## Rate Limiting

- **Window**: 15 minutes
- **Max Requests**: 100 requests per window
- **Headers**: Rate limit information is included in response headers

## Response Format

All API responses follow a consistent JSON format:

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data here
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error type",
  "message": "Detailed error message"
}
```

## Endpoints

### 1. Health Check

Check if the API is running and healthy.

**Endpoint:** `GET /health`

**Response:**
```json
{
  "success": true,
  "message": "Ethereum API is running",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

**Example:**
```bash
curl http://localhost:3000/api/v1/ethereum/health
```

### 2. Get Account Details

Retrieve gas price, block number, and account balance for a specific Ethereum address.

**Endpoint:** `GET /account/{address}`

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

**Fields:**
- `address`: The queried Ethereum address
- `balance`: Balance in Wei (hex format)
- `balanceEth`: Balance in ETH (decimal)
- `gasPrice`: Gas price in Wei (hex format)
- `gasPriceGwei`: Gas price in Gwei (decimal)
- `blockNumber`: Current block number (decimal)
- `blockNumberHex`: Current block number (hex format)
- `timestamp`: When the data was retrieved

**Example:**
```bash
curl http://localhost:3000/api/v1/ethereum/account/0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6
```

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 400 | Bad Request (invalid parameters) |
| 404 | Not Found (route not found) |
| 429 | Too Many Requests (rate limit exceeded) |
| 500 | Internal Server Error |

## Common Error Responses

### Invalid Ethereum Address
```json
{
  "success": false,
  "error": "Validation error",
  "message": "Invalid Ethereum address format. Must be a 42-character hex string starting with 0x."
}
```

### Rate Limit Exceeded
```json
{
  "success": false,
  "error": "Too many requests",
  "message": "Rate limit exceeded. Please try again later."
}
```

### Route Not Found
```json
{
  "success": false,
  "error": "Not found",
  "message": "Route GET /api/v1/ethereum/non-existent not found"
}
```

## Caching

The API implements intelligent caching to reduce external API calls:

- **Gas Price**: Cached for 5 minutes
- **Block Number**: Cached for 1 minute
- **Account Balance**: Cached for 10 minutes

The `source` field in responses indicates whether data came from cache or was freshly fetched from the Ethereum network.

## Usage Examples

### JavaScript/Fetch
```javascript
// Get account details (gas price, block number, balance)
const getAccountDetails = async (address) => {
  const response = await fetch(`http://localhost:3000/api/v1/ethereum/account/${address}`);
  const data = await response.json();
  return data.data;
};
```

### Python/Requests
```python
import requests

# Get account details (gas price, block number, balance)
def get_account_details(address):
    response = requests.get(f'http://localhost:3000/api/v1/ethereum/account/{address}')
    data = response.json()
    return data['data']
```

### cURL Examples
```bash
# Get account details (gas price, block number, balance)
curl http://localhost:3000/api/v1/ethereum/account/0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6
```

## Best Practices

1. **Use Caching**: The API automatically caches responses, so repeated requests for the same data will be faster.

2. **Handle Rate Limits**: Implement exponential backoff when hitting rate limits.

3. **Validate Addresses**: Ensure Ethereum addresses are properly formatted before making requests.

4. **Error Handling**: Always check the `success` field in responses and handle errors appropriately.

5. **Monitor Usage**: Keep track of your API usage to avoid hitting rate limits.

## Support

For issues and questions:
1. Check the server logs for detailed error information
2. Verify your environment configuration
3. Ensure all required services (Redis, PostgreSQL) are running
4. Check the health endpoint for service status
