import { loginSchema, registerSchema } from '../src/features/auth/validation/authSchemas';

const registration = {
  firstName: 'Alex',
  lastName: 'Morgan',
  username: 'alex.morgan',
  email: 'fan@example.com',
  password: 'password123',
  confirmPassword: 'password123',
};
describe('authentication validation', () => {
  it('rejects empty login fields and accepts short public test credentials', () => {
    expect(loginSchema.safeParse({ username: '', password: '' }).success).toBe(false);
    expect(loginSchema.safeParse({ username: 'a', password: 'b' }).success).toBe(true);
    expect(loginSchema.safeParse({ username: 'emilys', password: 'emilyspass' }).success).toBe(
      true,
    );
  });
  it('trims usernames and preserves password characters', () => {
    expect(loginSchema.parse({ username: ' emilys ', password: ' secret ' })).toEqual({
      username: 'emilys',
      password: ' secret ',
    });
  });
  it('rejects invalid registration email', () => {
    expect(registerSchema.safeParse({ ...registration, email: 'not-an-email' }).success).toBe(
      false,
    );
  });
  it('places password mismatch on the confirmation field', () => {
    const result = registerSchema.safeParse({ ...registration, confirmPassword: 'different' });
    expect(result.success).toBe(false);
    if (!result.success)
      expect(result.error.issues.some((issue) => issue.path[0] === 'confirmPassword')).toBe(true);
  });
  it.each(['firstName', 'lastName', 'username', 'email', 'password', 'confirmPassword'] as const)(
    'requires registration %s',
    (field) => {
      expect(registerSchema.safeParse({ ...registration, [field]: ' ' }).success).toBe(false);
    },
  );
  it('accepts international names and rejects malformed usernames and short passwords', () => {
    expect(
      registerSchema.safeParse({ ...registration, firstName: '?', lastName: "O'Neill" }).success,
    ).toBe(true);
    expect(registerSchema.safeParse({ ...registration, username: 'with spaces' }).success).toBe(
      false,
    );
    expect(
      registerSchema.safeParse({ ...registration, password: 'short', confirmPassword: 'short' })
        .success,
    ).toBe(false);
  });
});
