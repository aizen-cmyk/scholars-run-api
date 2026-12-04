const { Choice } = require('../models');

function create(data) {
  return Choice.create(data);
}

function findById(id) {
  return Choice.findByPk(id);
}

function findByQuestion(questionId) {
  return Choice.findAll({ where: { question_id: questionId } });
}

function update(row, changes) {
  return row.update(changes);
}

function remove(row) {
  return row.destroy();
}

module.exports = { create, findById, findByQuestion, update, remove };