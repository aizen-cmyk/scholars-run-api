const password = require('../security/password');
const userRepository = require('../repositories/user.repository');
const { conflict, unauthorized } = require('../errors/app-error');

async function register(data) {
  const existing = await userRepository.findBySchoolId(data.school_id);
  if (existing) {
    throw conflict('SCHOOL_ID_TAKEN', 'That school ID is already registered.');
  }
  const existingEmail = await userRepository.findAll().then((users) =>
    users.find((u) => u.email === data.email)
  );
  if (existingEmail) {
    throw conflict('EMAIL_TAKEN', 'That email address is already registered.');
  }
  const passwordHash = await password.hash(data.password);
  const user = await userRepository.create({
    school_id: data.school_id,
    full_name: data.full_name,
    email: data.email,
    role: 'player',
    password_hash: passwordHash
  });
  return user;
}

async function login(schoolId, plainPassword) {
  const user = await userRepository.findForLogin(schoolId);
  const ok = await password.matches(plainPassword, user ? user.password_hash : null);
  if (!ok) {
    throw unauthorized('Invalid school ID or password.', 'INVALID_CREDENTIALS');
  }
  return user;
}

module.exports = { register, login };
