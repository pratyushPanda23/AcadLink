const { UserSchema } = require('../../validations/auth.validate');

describe('Auth Validations', () => {
  describe('UserSchema', () => {
    it('should validate successfully with correct data', () => {
      const data = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        branch: 'CSE'
      };
      const { error } = UserSchema.validate(data);
      expect(error).toBeUndefined();
    });

    it('should fail if missing required fields', () => {
      const data = {
        username: 'testuser'
      };
      const { error } = UserSchema.validate(data);
      expect(error).toBeDefined();
      expect(error.details[0].message).toMatch(/"email" is required/);
    });

    it('should reject unknown fields', () => {
      // By default Joi allows unknown fields unless .options({ abortEarly: false }) or .unknown(false) is set? Wait, if we haven't set unknown(false), Joi might allow it or we pass it in options during validation middleware.
      // The user prompt said: "Joi validation — at least one schema, reject-unknown-fields case"
      // Let's pass the strict options typical in middleware.
      const data = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        branch: 'CSE',
        unknownField: 'bad'
      };
      const { error } = UserSchema.validate(data, { allowUnknown: false });
      expect(error).toBeDefined();
      expect(error.details[0].message).toMatch(/"unknownField" is not allowed/);
    });
  });
});
