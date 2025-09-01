const request = require('supertest');
const Server = require('../src/server');
const config = require('../src/config/config');

describe('Ethereum API Tests', () => {
  let server;
  let app;

  beforeAll(async () => {
    server = new Server();
    await server.start();
    app = server.app;
  });

  afterAll(async () => {
    await server.stop();
  });

  describe('Health Check', () => {
    test('GET /health should return 200 and health status', async () => {
      const response = await request(app)
        .get('/api/v1/ethereum/health')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Ethereum API is running');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('Gas Price API', () => {
    test('GET /gas-price should return gas price data', async () => {
      const response = await request(app)
        .get('/api/v1/ethereum/gas-price')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('gasPrice');
      expect(response.body.data).toHaveProperty('gasPriceGwei');
      expect(response.body.data).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('source');
    });
  });

  describe('Block Number API', () => {
    test('GET /block-number should return block number data', async () => {
      const response = await request(app)
        .get('/api/v1/ethereum/block-number')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('blockNumber');
      expect(response.body.data).toHaveProperty('blockNumberHex');
      expect(response.body.data).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('source');
    });
  });

  describe('Network Stats API', () => {
    test('GET /network-stats should return combined network data', async () => {
      const response = await request(app)
        .get('/api/v1/ethereum/network-stats')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('gasPrice');
      expect(response.body.data).toHaveProperty('gasPriceGwei');
      expect(response.body.data).toHaveProperty('blockNumber');
      expect(response.body.data).toHaveProperty('timestamp');
    });
  });

  describe('Account Balance API', () => {
    const validAddress = '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6';
    const invalidAddress = '0xinvalid';

    test('GET /account/:address/balance with valid address should return balance data', async () => {
      const response = await request(app)
        .get(`/api/v1/ethereum/account/${validAddress}/balance`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('address', validAddress);
      expect(response.body.data).toHaveProperty('balance');
      expect(response.body.data).toHaveProperty('balanceEth');
      expect(response.body.data).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('source');
    });

    test('GET /account/:address/balance with invalid address should return 400', async () => {
      const response = await request(app)
        .get(`/api/v1/ethereum/account/${invalidAddress}/balance`)
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error', 'Validation error');
    });

    test('GET /account/:address/balance without address should return 400', async () => {
      const response = await request(app)
        .get('/api/v1/ethereum/account//balance')
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Account Details API', () => {
    const validAddress = '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6';

    test('GET /account/:address with valid address should return account details', async () => {
      const response = await request(app)
        .get(`/api/v1/ethereum/account/${validAddress}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('address', validAddress);
      expect(response.body.data).toHaveProperty('balance');
      expect(response.body.data).toHaveProperty('balanceEth');
      expect(response.body.data).toHaveProperty('nonce');
      expect(response.body.data).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('source');
    });

    test('GET /account/:address with invalid address should return 400', async () => {
      const response = await request(app)
        .get('/api/v1/ethereum/account/0xinvalid')
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error', 'Validation error');
    });
  });

  describe('Account History API', () => {
    const validAddress = '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6';

    test('GET /account/:address/history should return account history', async () => {
      const response = await request(app)
        .get(`/api/v1/ethereum/account/${validAddress}/history`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('address', validAddress);
      expect(response.body.data).toHaveProperty('history');
      expect(response.body.data).toHaveProperty('count');
      expect(Array.isArray(response.body.data.history)).toBe(true);
    });

    test('GET /account/:address/history with limit parameter should respect limit', async () => {
      const response = await request(app)
        .get(`/api/v1/ethereum/account/${validAddress}/history?limit=5`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data.history.length).toBeLessThanOrEqual(5);
    });

    test('GET /account/:address/history with invalid limit should return 400', async () => {
      const response = await request(app)
        .get(`/api/v1/ethereum/account/${validAddress}/history?limit=invalid`)
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Error Handling', () => {
    test('GET non-existent route should return 404', async () => {
      const response = await request(app)
        .get('/api/v1/ethereum/non-existent')
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error', 'Not found');
    });

    test('GET /account without address should return 404', async () => {
      const response = await request(app)
        .get('/api/v1/ethereum/account/')
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Rate Limiting', () => {
    test('Multiple rapid requests should be rate limited', async () => {
      const requests = Array(150).fill().map(() => 
        request(app).get('/api/v1/ethereum/health')
      );

      const responses = await Promise.all(requests);
      const rateLimited = responses.filter(r => r.status === 429);
      
      // Should have some rate limited responses
      expect(rateLimited.length).toBeGreaterThan(0);
    });
  });

  describe('API Documentation', () => {
    test('GET / should return API documentation', async () => {
      const response = await request(app)
        .get('/api/v1/ethereum/')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Ethereum API Documentation');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('endpoints');
      expect(response.body).toHaveProperty('examples');
    });
  });

  describe('Root Endpoint', () => {
    test('GET / should return root information', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Ethereum API Backend');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('documentation');
      expect(response.body).toHaveProperty('health');
    });
  });
});
