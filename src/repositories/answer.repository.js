const { Answer } = require('../models');

function create(data) {
  return Answer.create(data);
}

function findByPlayerAndQuestion(playerId, questionId) {
  return Answer.findOne({ where: { player_id: playerId, question_id: questionId } });
}

function findByPlayer(playerId) {
  return Answer.findAll({ where: { player_id: playerId } });
}

function countByPlayer(playerId) {
  return Answer.count({ where: { player_id: playerId } });
}

function findByQuestion(questionId) {
  return Answer.findAll({ where: { question_id: questionId } });
}

module.exports = { create, findByPlayerAndQuestion, findByPlayer, countByPlayer, findByQuestion };