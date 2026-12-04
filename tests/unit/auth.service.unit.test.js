// Unit test with jest.mock: the auth service is tested in isolation, with the
// repository and password module replaced by fakes. No database, no network.
jest.mock('../../src/repositories/user.repository');
jest.mock('../../src/security/password');

const userRepository = require('../../src/repositories/user.repository');
const password = require('../../src/security/password');
const authService = require('../../src/services/auth.service');

const { conflict, unauthorized } = require('../../src/errors/app-error');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('authService.register', () => {
  test('creates a PLAYER account and hashes the password', async () => {
    userRepository.findBySchoolId.mockResolvedValue(null);
    userRepository.findAll.mockResolvedValue([]);
    password.hash.mockResolvedValue('$2b$10$fakehash');
    userRepository.create.mockResolvedValue({ user_id: 9, school_id: '2099-9001', role: 'player' });

    const user = await authService.register({
      school_id: '2099-9001',
      full_name: 'Test User',
      email: 'test@cs313.test',
      password: 'Secret-2026'
    });

    expect(password.hash).toHaveBeenCalledWith('Secret-2026');
    expect(userRepository.create).toHaveBeenCalledWith({
      school_id: '2099-9001',
      full_name: 'Test User',
      email: 'test@cs313.test',
      role: 'player',
      password_hash: '$2b$10$fakehash'
    });
    expect(user.role).toBe('player');
  });

  test('answers 409 when school ID is taken', async () => {
    userRepository.findBySchoolId.mockResolvedValue({ user_id: 1, school_id: '2099-0001' });

    await expect(authService.register({
      school_id: '2099-0001',
      full_name: 'Dup',
      email: 'dup@cs313.test',
      password: 'Secret-2026'
    })).rejects.toMatchObject(conflict('SCHOOL_ID_TAKEN', 'That school ID is already registered.'));
  });

  test('answers 409 when email is taken', async () => {
    userRepository.findBySchoolId.mockResolvedValue(null);
    userRepository.findAll.mockResolvedValue([{ email: 'taken@cs313.test' }]);

    await expect(authService.register({
      school_id: '2099-9002',
      full_name: 'Dup',
      email: 'taken@cs313.test',
      password: 'Secret-2026'
    })).rejects.toMatchObject(conflict('EMAIL_TAKEN', 'That email address is already registered.'));
  });
});

describe('authService.login', () => {
  test('returns the user when password matches', async () => {
    const user = { user_id: 2, school_id: '2099-0002', password_hash: '$2b$10$hash', role: 'player' };
    userRepository.findForLogin.mockResolvedValue(user);
    password.matches.mockResolvedValue(true);

    const result = await authService.login('2099-0002', 'correct-password');
    expect(result).toBe(user);
  });

  test('answers 401 for wrong password', async () => {
    userRepository.findForLogin.mockResolvedValue({ password_hash: '$2b$10$hash' });
    password.matches.mockResolvedValue(false);

    await expect(authService.login('2099-0002', 'wrong-password')).rejects.toMatchObject(
      unauthorized('Invalid school ID or password.', 'INVALID_CREDENTIALS')
    );
  });

  test('answers 401 for unknown school ID', async () => {
    userRepository.findForLogin.mockResolvedValue(null);
    password.matches.mockResolvedValue(false);

    await expect(authService.login('2099-9999', 'any-password')).rejects.toMatchObject(
      unauthorized('Invalid school ID or password.', 'INVALID_CREDENTIALS')
    );
  });
});
