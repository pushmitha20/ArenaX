import { loginSchema, registerSchema } from '../src/features/auth/validation/authSchemas';

describe('account form contracts', () => {
  it('rejects invalid email and missing passwords', () => {
    expect(loginSchema.safeParse({ email: 'not-an-email', password: '' }).success).toBe(false);
  });

  it('trims email but preserves password characters', () => {
    expect(loginSchema.parse({ email: '  fan@example.com  ', password: ' secret ' })).toEqual({
      email: 'fan@example.com',
      password: ' secret ',
    });
  });

  it('places the password mismatch error on the confirmation field', () => {
    const result = registerSchema.safeParse({
      name: 'Alex',
      email: 'fan@example.com',
      password: 'password123',
      confirmPassword: 'different',
    });
    expect(result.success).toBe(false);
    if (!result.success)
      expect(result.error.issues.some((issue) => issue.path[0] === 'confirmPassword')).toBe(true);
  });

  it('accepts valid registration values and rejects short passwords', () => {
    const values = {
      name: 'Alex',
      email: 'fan@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    };
    expect(registerSchema.safeParse(values).success).toBe(true);
    expect(
      registerSchema.safeParse({ ...values, password: 'short', confirmPassword: 'short' }).success,
    ).toBe(false);
  });
});
