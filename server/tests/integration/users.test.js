const request = require('supertest');
const app = require('../../app');

describe('User Endpoints', () => {
  let cookie;

  beforeEach(async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'userprofile',
        email: 'profile@example.com',
        password: 'password123',
        branch: 'IT'
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'profile@example.com',
        password: 'password123'
      });

    cookie = res.headers['set-cookie'];
  });

  describe('GET /api/users/me', () => {
    it('should fetch user profile if authenticated', async () => {
      const res = await request(app)
        .get('/api/users/me')
        .set('Cookie', cookie);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe('profile@example.com');
    });

    it('should return 401 if not authenticated', async () => {
      const res = await request(app).get('/api/users/me');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
