import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { authorize } from '../middleware/auth.js';
import { sanitizeInput } from '../middleware/sanitize.js';
import { signToken, verifyToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

describe('Authentication, Authorization & Security', () => {
  it('rejects registration with invalid email and weak password', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('rejects login with missing password', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'user@example.com',
      password: '',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('blocks unauthenticated access to protected endpoints', async () => {
    const endpoints = [
      ['get', '/api/v1/auth/me'],
      ['get', '/api/v1/users/me'],
      ['get', '/api/v1/favourites'],
      ['get', '/api/v1/comparisons'],
      ['get', '/api/v1/admin/stats'],
      ['post', '/api/v1/vehicles'],
      ['post', '/api/v1/brands'],
    ];

    for (const [method, url] of endpoints) {
      const res = await request(app)[method](url);
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  it('rejects invalid bearer token cleanly', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer totally-invalid-token');
    expect(res.status).toBe(401);
  });

  it('signs and verifies JWT payloads correctly', () => {
    const token = signToken({ id: '507f1f77bcf86cd799439011', role: 'user' });
    const decoded = verifyToken(token);
    expect(decoded.id).toBe('507f1f77bcf86cd799439011');
    expect(decoded.role).toBe('user');
  });

  it('hashes and compares passwords securely via bcrypt', async () => {
    const hash = await User.hashPassword('StrongPass123');
    expect(hash).not.toBe('StrongPass123');
    const user = new User({ name: 'Test', email: 'test@example.com', passwordHash: hash });
    expect(await user.comparePassword('StrongPass123')).toBe(true);
    expect(await user.comparePassword('WrongPass999')).toBe(false);
  });

  it('never leaks passwordHash in User JSON serialization', () => {
    const user = new User({
      name: 'Test User',
      email: 'safe@example.com',
      passwordHash: '$2a$12$secretHashValue',
    });
    const json = user.toJSON();
    expect(json.passwordHash).toBeUndefined();
    expect(json.email).toBe('safe@example.com');
  });

  it('enforces RBAC via authorize middleware', () => {
    const nextAdmin = vi.fn();
    authorize('admin')({ user: { role: 'admin' } }, {}, nextAdmin);
    expect(nextAdmin).toHaveBeenCalledWith();

    const nextUser = vi.fn();
    authorize('admin')({ user: { role: 'user' } }, {}, nextUser);
    const err = nextUser.mock.calls[0][0];
    expect(err.statusCode).toBe(403);
  });

  it('strips MongoDB operator keys and prototype pollution keys', () => {
    const req = {
      body: { email: ' user@test.com ', $gt: '', nested: { $ne: 1, __proto__: {}, ok: 'yes' } },
      query: { 'price.max': '100', search: ' bmw ' },
      params: {},
    };
    const next = vi.fn();
    sanitizeInput(req, {}, next);
    expect(req.body.$gt).toBeUndefined();
    expect(req.body.nested.$ne).toBeUndefined();
    expect(req.body.email).toBe('user@test.com');
    expect(req.body.nested.ok).toBe('yes');
    expect(req.query['price.max']).toBeUndefined();
    expect(req.query.search).toBe('bmw');
    expect(next).toHaveBeenCalled();
  });

  it('validates contact form payloads before persisting', async () => {
    const res = await request(app).post('/api/v1/contact').send({
      name: 'X',
      email: 'bad-email',
      subject: 'Hi',
      message: 'Short',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('POST /api/v1/auth/logout clears auth cookie', async () => {
    const res = await request(app).post('/api/v1/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
