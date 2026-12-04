const { sequelize } = require('../models');
const { notFound, forbidden, conflict, badRequest } = require('../errors/app-error');
const questionRepository = require('../repositories/question.repository');

function findOrFail(id) {
  return questionRepository.findById(id).then((row) => {
    if (!row) throw notFound('QUESTION_NOT_FOUND', 'No question with that id.');
    return row;
  });
}

function isOwner(user) {
  return user.role && (user.role === 'HOST' || user.role === 'ADMIN' || user.role === 'host' || user.role === 'admin');
}

async function listByLevel(levelId, user, { page, limit, offset, order, search }) {
  const { count, rows } = await questionRepository.findAllByLevel(levelId, {
    page,
    limit,
    offset,
    order,
    search
  });
  return { rows, count };
}

async function createQuestion(levelId, data, user) {
  if (!isOwner(user)) {
    throw forbidden('Only hosts may create questions.');
  }
  const position = data.position || 1;
  const question = await questionRepository.create({
    level_id: levelId,
    prompt: data.prompt,
    explanation: data.explanation || null,
    position,
    time_limit: data.time_limit || 20,
    base_points: data.base_points || 1000
  });
  return question;
}

async function updateQuestion(questionId, data, user) {
  if (!isOwner(user)) {
    throw forbidden('Only hosts may update questions.');
  }
  const question = await findOrFail(questionId);
  return questionRepository.update(question, data);
}

async function removeQuestion(questionId, user) {
  if (!isOwner(user)) {
    throw forbidden('Only hosts may delete questions.');
  }
  const question = await findOrFail(questionId);
  return questionRepository.remove(question);
}

async function createChoice(questionId, data, user) {
  if (!isOwner(user)) {
    throw forbidden('Only hosts may create choices.');
  }
  const question = await findOrFail(questionId);

  const choice = await questionRepository.createChoice({
    question_id: questionId,
    choice_text: data.choice_text,
    choice_order: data.choice_order,
    is_correct: data.is_correct || false
  });

  // If this choice is correct, ensure no other choice for this question is correct
  if (choice.is_correct) {
    await questionRepository.updateChoice(choice.id, { is_correct: false });
    await questionRepository.updateChoice(choice.id, { is_correct: true });
  }

  return choice;
}

module.exports = {
  listByLevel,
  createQuestion,
  updateQuestion,
  removeQuestion,
  createChoice
};
