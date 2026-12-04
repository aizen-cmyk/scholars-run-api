// HTTP tests with supertest: a real request goes through the whole app
// (middleware, validator, controller, service, repository) to the TEST database.
const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('GET /health answers 200 with the database up', async () => {
  const res = await request(app).get('/api/v1/health');
  expect(res.status).toBe(200);
  expect(res.body.database).toBe('up');
});

test('an unknown address answers 404 in the error format', async () => {
  const res = await request(app).get('/api/v1/nowhere');
  expect(res.status).toBe(404);
  expect(res.body.error).toEqual({ code: expect.any(String), message: expect.any(String) });
});

test('GET /results needs the Hub key', async () => {
  expect((await request(app).get('/api/v1/results')).status).toBe(401);
  const res = await request(app).get('/api/v1/results').set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(res.status).toBe(200);
  expect(res.body.results[0].podium.length).toBeGreaterThanOrEqual(3);
});

test('GET /results?since=not-a-date answers 400', async () => {
  const res = await request(app)
    .get('/api/v1/results?since=not-a-date')
    .set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(res.status).toBe(400);
  expect(res.body.error).toEqual({ code: expect.any(String), message: expect.any(String) });
});

test('GET /results?since=future-date answers 200 with empty results', async () => {
  const res = await request(app)
    .get('/api/v1/results?since=2999-01-01T00:00:00Z')
    .set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(res.status).toBe(200);
  expect(res.body.results).toEqual([]);
});

describe('auth', () => {
  test('POST /auth/register creates a PLAYER account and hashes the password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        school_id: '2099-9001',
        full_name: 'Register Test',
        email: 'register@cs313.test',
        password: 'Secret-2026'
      });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('PLAYER');
    expect(res.body.user.password_hash).toBeUndefined();
    expect(res.body.user.password).toBeUndefined();

    const { QueryTypes } = require('sequelize');
    const rows = await sequelize.query(
      "SELECT password_hash FROM users WHERE school_id = '2099-9001'",
      { type: QueryTypes.SELECT }
    );
    expect(rows.length).toBe(1);
    expect(/^\$2[aby]\$\d{2}\$/.test(rows[0].password_hash)).toBe(true);
  });

  test('POST /auth/register rejects a taken school ID with 409', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        school_id: '2099-0001',
        full_name: 'Dup',
        email: 'dup2@cs313.test',
        password: 'Secret-2026'
      });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('SCHOOL_ID_TAKEN');
  });

  test('POST /auth/register rejects a weak password with 400', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        school_id: '2099-9002',
        full_name: 'Weak',
        email: 'weak@cs313.test',
        password: 'abc'
      });
    expect(res.status).toBe(400);
  });

  test('POST /auth/login answers 200 with a token', async () => {
    const token = await bearer('2099-0001');
    expect(token).toMatch(/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  });

  test('POST /auth/login answers 401 for wrong password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ school_id: '2099-0001', password: 'Wrong-Password-2026' });
    expect(res.status).toBe(401);
  });

  test('GET /auth/me answers 200 with the token', async () => {
    const token = await bearer('2099-0001');
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', token);
    expect(res.status).toBe(200);
    expect(res.body.user.school_id).toBe('2099-0001');
  });

  test('GET /auth/me answers 401 without a token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('CORS', () => {
  const allowed = process.env.CORS_ORIGINS.split(',')[0].trim();
  test('a listed origin is allowed', async () => {
    const res = await request(app).options('/api/v1/health').set('Origin', allowed).set('Access-Control-Request-Method', 'GET');
    expect(res.headers['access-control-allow-origin']).toBe(allowed);
  });
  test('any other origin gets no permission', async () => {
    const res = await request(app).options('/api/v1/health').set('Origin', 'http://evil.test').set('Access-Control-Request-Method', 'GET');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});

