const { matchedData } = require('express-validator');
const token = require('../security/token');
const authService = require('../services/auth.service');

const stripHash = (user) => {
  if (!user) return null;
  const plain = user.toJSON ? user.toJSON() : user;
  const { password_hash, ...rest } = plain;
  if (rest.role) rest.role = rest.role.toUpperCase();
  return rest;
};

const register = async (req, res) => {
  const data = matchedData(req);
  const user = await authService.register(data);
  res.status(201).json({ user: stripHash(user) });
};

const login = async (req, res) => {
  const data = matchedData(req);
  const user = await authService.login(data.school_id, data.password);
  const jwt = token.issue(user);
  res.status(200).json({
    token: jwt,
    token_type: 'Bearer',
    expires_in: '1h',
    user: stripHash(user)
  });
};

const me = async (req, res) => {
  res.status(200).json({ user: stripHash(req.account) });
};

module.exports = { register, login, me };
