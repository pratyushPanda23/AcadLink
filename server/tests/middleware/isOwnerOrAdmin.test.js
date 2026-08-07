const { isOwnerOrAdmin } = require('../../middleware/isOwnerOrAdmin');
const InterviewExperience = require('../../models/InterviewExperience');
const User = require('../../models/User');

describe('isOwnerOrAdmin Middleware', () => {
  let user, admin, experience;

  beforeEach(async () => {
    user = await User.create({
      username: 'user1',
      branch: 'CSE',
      firstName: 'User',
      lastName: 'One',
      email: 'user1@example.com',
      passwordHash: 'hashed',
      role: 'student'
    });

    admin = await User.create({
      username: 'admin1',
      branch: 'CSE',
      firstName: 'Admin',
      lastName: 'One',
      email: 'admin@example.com',
      passwordHash: 'hashed',
      role: 'admin'
    });

    experience = await InterviewExperience.create({
      company: '507f1f77bcf86cd799439011', // Dummy ID
      author: user._id,
      role: 'SDE',
      content: 'Good experience',
      difficulty: 'medium',
      interviewMode: 'online',
      cgpa: 8.5,
      batch: '2025',
      branch: 'CSE',
      type: 'full-time'
    });
  });

  it('should call next with 404 if experience not found', async () => {
      const req = { params: { id: '507f1f77bcf86cd799439012' } };
      const res = {};
      const next = jest.fn();

      await isOwnerOrAdmin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 404 }));
  });

  it('should call next if user is author', async () => {
    const req = { params: { id: experience._id }, user };
    const res = {};
    const next = jest.fn();

    await isOwnerOrAdmin(req, res, next);
    expect(req.experience._id.toString()).toBe(experience._id.toString());
    expect(next).toHaveBeenCalled();
  });

  it('should call next if user is admin', async () => {
    const req = { params: { id: experience._id }, user: admin };
    const res = {};
    const next = jest.fn();

    await isOwnerOrAdmin(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it('should call next with 403 if user is neither admin nor author', async () => {
    const otherUser = await User.create({
      username: 'user2',
      branch: 'CSE',
      firstName: 'User',
      lastName: 'Two',
      email: 'user2@example.com',
      passwordHash: 'hashed',
      role: 'student'
    });

    const req = { params: { id: experience._id }, user: otherUser };
    const res = {};
    const next = jest.fn();

    await isOwnerOrAdmin(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 403 }));
  });
});
