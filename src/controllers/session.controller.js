const { matchedData } = require('express-validator');
const sessionService = require('../services/session.service');

const start = async (req, res) => {
  const data = matchedData(req);
  const session = await sessionService.create(data, req.user);
  res.status(201).json(session.toJson());
};

const read = async (req, res) => {
  const session = await sessionService.findOrFail(req.params.code);
  res.status(200).json(session.toJson());
};

const changeStatus = async (req, res) => {
  const data = matchedData(req);
  const session = await sessionService.changeStatus(req.params.code, data.status, req.user);
  res.status(200).json(session.toJson());
};

const answerQuestion = async (req, res) => {
  const data = matchedData(req);
  const result = await sessionService.answerQuestion(
    req.params.code,
    req.user.user_id,
    data.choice_id
  );
  res.status(200).json(result);
};

const getLeaderboard = async (req, res) => {
  const result = await sessionService.getLeaderboard(req.params.code);
  res.status(200).json(result);
};

module.exports = { start, read, changeStatus, answerQuestion, getLeaderboard };
