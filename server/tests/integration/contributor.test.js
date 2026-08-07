const request = require('supertest');
const app = require('../../app');
const User = require('../../models/User');
const ContributorRequest = require('../../models/ContributorRequest');

describe('Contributor Endpoints', () => {
  let adminCookie;
  let studentCookie;
  let requestId;

  beforeEach(async () => {
    // Register Student
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'studentuser',
        email: 'student@example.com',
        password: 'password123',
        branch: 'IT'
      });

    // Make sure role is 'student' (it defaults to student, but just in case)
    await User.updateOne({ email: 'student@example.com' }, { role: 'student' });
    const studentUser = await User.findOne({ email: 'student@example.com' });

    // Register Admin
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'adminuser',
        email: 'admin@example.com',
        password: 'password123',
        branch: 'CSE'
      });
    await User.updateOne({ email: 'admin@example.com' }, { role: 'admin' });

    // Login Admin
    const adminRes = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'password123'
    });
    adminCookie = adminRes.headers['set-cookie'];

    // Login Student
    const studentRes = await request(app).post('/api/auth/login').send({
      email: 'student@example.com',
      password: 'password123'
    });
    studentCookie = studentRes.headers['set-cookie'];

    // Create a Contributor Request directly in DB
    const reqDoc = await ContributorRequest.create({
      user: studentUser._id,
      reason: 'I want to contribute',
      resume: 'http://example.com/resume.pdf',
      linkedin: 'http://linkedin.com/in/student',
      github: 'http://github.com/student',
      status: 'Pending'
    });
    requestId = reqDoc._id;
  });

  describe('PATCH /api/contributor-requests/:id/approve', () => {
    it('should approve request when authenticated as admin', async () => {
      const res = await request(app)
        .patch(`/api/contributor-requests/${requestId}/approve`)
        .set('Cookie', adminCookie);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      const updatedReq = await ContributorRequest.findById(requestId);
      expect(updatedReq.status).toBe('Approved');

      const updatedUser = await User.findOne({ email: 'student@example.com' });
      expect(updatedUser.role).toBe('contributor');
    });

    it('should return 403 when authenticated as student', async () => {
      const res = await request(app)
        .patch(`/api/contributor-requests/${requestId}/approve`)
        .set('Cookie', studentCookie);

      expect(res.statusCode).toBe(403);
    });
  });
});
