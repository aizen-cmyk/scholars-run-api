const { notFound, forbidden, conflict } = require('../errors/app-error');
const levelRepository = require('../repositories/level.repository');

function findOrFail(id) {
  return levelRepository.findById(id).then((row) => {
    if (!row) throw notFound('LEVEL_NOT_FOUND', 'No level with that id.');
    return row;
  });
}

function isOwner(row, user) {
  return user.role && (user.role === 'ADMIN' || user.role === 'HOST' || user.role === 'admin' || user.role === 'host');
}

function list(user) {
  return levelRepository.findAll();
}

function get(id, user) {
  return findOrFail(id).then((row) => {
    if (!isOwner(row, user)) {
      throw forbidden('This level belongs to another host.');
    }
    return row;
  });
}

async function create(data, user) {
  const isHostOrAdmin = user.role && (user.role === 'HOST' || user.role === 'ADMIN' || user.role === 'host' || user.role === 'admin');
  if (!isHostOrAdmin) {
    throw forbidden('Only hosts may create levels.');
  }
  return levelRepository.create(data);
}

function updateLevel(id, changes, user) {
  return findOrFail(id).then((row) => {
    if (!isOwner(row, user)) {
      throw forbidden('This level belongs to another host.');
    }
    return levelRepository.update(row, changes);
  });
}

function removeLevel(id, user) {
  return levelRepository.findById(id).then((row) => {
    if (!row) throw notFound('LEVEL_NOT_FOUND', 'No level with that id.');
    if (!isOwner(row, user)) {
      throw forbidden('This level belongs to another host.');
    }
    return levelRepository.remove(row);
  });
}

module.exports = {
  findOrFail,
  isOwner,
  list,
  get,
  create,
  update: updateLevel,
  remove: removeLevel
};
