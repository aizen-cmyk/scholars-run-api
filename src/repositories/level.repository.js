const { Level } = require('../models');

function findAll() {
  return Level.findAll({ order: [['level_number', 'ASC']] });
}

function findById(id) {
  return Level.findByPk(id);
}

function create(data) {
  return Level.create(data);
}

function update(row, changes) {
  return row.update(changes);
}

function remove(row) {
  return row.destroy();
}

module.exports = { findAll, findById, create, update, remove };
