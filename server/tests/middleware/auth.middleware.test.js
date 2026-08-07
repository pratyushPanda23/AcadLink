const { requireAuth, requireRole } = require('../../middleware/auth.middleware');
const User = require('../../models/User');
const jwt = require('jsonwebtoken');
const ExpressError = require('../../utils/ExpressError');

describe('Auth Middleware', () => {
  describe('requireAuth', () => {
    it('should call next with 401 if no token is provided', async () => {
      const req = { cookies: {} };
      const res = {};
      const next = jest.fn();

      await requireAuth(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 401 }));
    });

    it('should call next with error if token is invalid', async () => {
      const req = { cookies: { token: 'invalid-token' } };
      const res = {};
      const next = jest.fn();

      await requireAuth(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it('should call next with 401 if user is not found', async () => {
      const token = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);
      const req = { cookies: { token } };
      const res = {};
      const next = jest.fn();

      await requireAuth(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 401 }));
    });

    it('should attach user and call next if token is valid', async () => {
      const user = await User.create({
        username: 'test',
        branch: 'CSE',
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        passwordHash: 'hashed',
      });
      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
      const req = { cookies: { token } };
      const res = {};
      const next = jest.fn();

      await requireAuth(req, res, next);
      expect(req.user).toBeDefined();
      expect(req.user.email).toBe('test@example.com');
      expect(next).toHaveBeenCalledWith();
    });
  });

  describe('requireRole', () => {
    it('should throw 403 if user lacks required role', () => {
      const req = { user: { role: 'user' } };
      const res = {};
      const next = jest.fn();

      expect(() => requireRole('admin')(req, res, next)).toThrow(new ExpressError(403, "Forbidden. You do not have permission to perform this action."));
    });

    it('should call next if user has required role', () => {
      const req = { user: { role: 'admin' } };
      const res = {};
      const next = jest.fn();

      requireRole('admin')(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  });
});
