const request = require('supertest');
const express = require('express');
const grokApiRouter = require('../grok-api');

describe('Rate Limiter with trust proxy', () => {
  let app;

  beforeEach(() => {
    app = express();
    // This is the critical part for testing proxy-aware rate limiting
    app.set('trust proxy', 1);
    app.use('/api/grok', grokApiRouter);
  });

  it('should block requests from the same forwarded IP after the limit is reached', async () => {
    const agent = request(app);
    const ip = '1.1.1.1';

    // Exceed the rate limit from a single IP
    for (let i = 0; i < 21; i++) {
      await agent.get('/api/grok/health').set('X-Forwarded-For', ip);
    }

    const response = await agent.get('/api/grok/health').set('X-Forwarded-For', ip);
    expect(response.status).toBe(429);
  });

  it('should not block requests from different forwarded IPs', async () => {
    const agent = request(app);
    const ip1 = '2.2.2.2';
    const ip2 = '3.3.3.3';

    // Make 20 requests from the first IP, which is the limit
    for (let i = 0; i < 20; i++) {
      await agent.get('/api/grok/health').set('X-Forwarded-For', ip1);
    }

    // Make one request from the second IP, which should not be blocked
    const response = await agent.get('/api/grok/health').set('X-Forwarded-For', ip2);
    expect(response.status).toBe(200);
  });
});
