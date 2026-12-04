const { notFound, forbidden } = require('../errors/app-error');
const choiceRepository = require('../repositories/choice.repository');

function isOwner(row, user) {
  return user.role === 'ADMIN' || user.role === 'HOST';
}

async function findOrFail(id) {
  const row = await choiceRepository.findById(id);
  if (!row) throw notFound('CHOICE_NOT_FOUND', 'No choice with that id.');
  return row;
}

async function create(data, user) {
  if (!isOwner(null, user)) {
    throw forbidden('Only hosts may create choices.');
  }
  return choiceRepository.create(data);
}

async function update(id, changes, user) {
  const row = await findOrFail(id);
  if (!isOwner(row, user)) {
    throw forbidden('This choice belongs to another host.');
  }
  return choiceRepository.update(row, changes);
}

async function remove(id, user) {
  const row = await findOrFail(id);
  if (!isOwner(row, user)) {
    throw forbidden('This choice belongs to another host.');
  }
  return choiceRepository.remove(row);
}

module.exports = { findOrFail, isOwner, create, update, remove };