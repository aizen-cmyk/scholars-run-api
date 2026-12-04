const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');

const listByLevel = async (req, res) => {
  const data = matchedData(req, { locations: ['query'] });
  const page = data.page || 1;
  const limit = data.limit || 10;
  const offset = (page - 1) * limit;
  const order = data.sort ? [['sort', 'ASC']] : [['position', 'ASC']];
  const result = await questionService.listByLevel(
    Number(req.params.levelId),
    req.user,
    { page, limit, offset, order, search: data.q }
  );
  const total = result.count;
  const pages = Math.ceil(total / limit);
  res.status(200).json({
    data: result.rows.map((q) => q.toJson()),
    meta: { page, limit, total, pages }
  });
};

const createQuestion = async (req, res) => {
  const data = matchedData(req);
  const question = await questionService.createQuestion(
    Number(req.params.levelId),
    data,
    req.user
  );
  res.status(201).json(question.toJson());
};

const updateQuestion = async (req, res) => {
  const data = matchedData(req);
  const question = await questionService.updateQuestion(
    Number(req.params.questionId),
    data,
    req.user
  );
  res.status(200).json(question.toJson());
};

const removeQuestion = async (req, res) => {
  await questionService.removeQuestion(Number(req.params.questionId), req.user);
  res.status(204).end();
};

const createChoice = async (req, res) => {
  const data = matchedData(req);
  const choice = await questionService.createChoice(
    Number(req.params.questionId),
    data,
    req.user
  );
  res.status(201).json(choice.toJson());
};

module.exports = {
  listByLevel,
  createQuestion,
  updateQuestion,
  removeQuestion,
  createChoice
};
