const request = require('supertest');
const app = require('../../app');
const User = require('../../models/User');

describe('Experiences Endpoints', () => {
  let cookie;
  beforeEach(async () => {


    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'expcontributor',
        email: 'expcontributor@example.com',
        password: 'password123',
        branch: 'CSE'
      });

    // Update role to contributor manually in DB to pass requireRole("contributor")
    await User.updateOne({ email: 'expcontributor@example.com' }, { role: 'contributor' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'expcontributor@example.com',
        password: 'password123'
      });

    cookie = res.headers['set-cookie'];
  });

  describe('POST /api/experiences', () => {
    it('should create an experience when authenticated as contributor', async () => {
      const res = await request(app)
        .post('/api/experiences')
        .set('Cookie', cookie)
        .send({
          company: 'Google',
          role: 'SWE',
          type: 'full-time',
          branch: 'CSE',
          batch: '2025',
          cgpa: 8.5,
          interviewMode: 'online',
          difficulty: 'medium',
          rounds: ['OA', 'Technical'],
          preparationTips: 'Do leetcode.'
        });

      if (res.statusCode !== 201) console.log(res.body);
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.company).toBe('Google');
    });
  });

  describe('GET /api/experiences', () => {
    it('should list experiences', async () => {
      const res = await request(app)
        .get('/api/experiences')
        .set('Cookie', cookie);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});
