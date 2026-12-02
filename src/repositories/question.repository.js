const { Question, Choice } = require('../models');
const { Op } = require('sequelize');

function findAllByLevel(levelId, { page, limit, offset, order, search }) {
  const where = { level_id: levelId };
  if (search) {
    where[Op.or] = [
      { prompt: { [Op.iLike]: `%${search}%` } },
      { explanation: { [Op.iLike]: `%${search}%` } }
    ];
  }
  return Question.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: [{ model: Choice, attributes: ['choice_id', 'choice_text', 'choice_order', 'is_correct'] }]
  });
}

function findById(id) {
  return Question.findByPk(id, { include: [{ model: Choice }] });
}

function findAllOrdered({ limit, offset, search }) {
  const where = search
    ? {
        [Op.or]: [
          { prompt: { [Op.iLike]: `%${search}%` } },
          { explanation: { [Op.iLike]: `%${search}%` } }
        ]
      }
    : {};
  return Question.findAndCountAll({
    where,
    order: [['position', 'ASC'], ['question_id', 'ASC']],
    limit,
    offset
  });
}

function findByPosition(position, { search, limit } = {}) {
  const where = search
    ? {
        [Op.or]: [
          { prompt: { [Op.iLike]: `%${search}%` } },
          { explanation: { [Op.iLike]: `%${search}%` } }
        ]
      }
    : {};
  return Question.findAll({
    where,
    order: [['position', 'ASC'], ['question_id', 'ASC']],
    limit: 1,
    offset: position
  });
}

function create(data) {
  return Question.create(data);
}

function update(row, changes) {
  return row.update(changes);
}

function remove(row) {
  return row.destroy();
}

function findChoiceById(id) {
  return Choice.findByPk(id);
}

function createChoice(data) {
  return Choice.create(data);
}

function updateChoice(row, changes) {
  return row.update(changes);
}

function removeChoice(row) {
  return row.destroy();
}

module.exports = {
  findAllByLevel,
  findById,
  findAllOrdered,
  findByPosition,
  create,
  update,
  remove,
  findChoiceById,
  createChoice,
  updateChoice,
  removeChoice
};
