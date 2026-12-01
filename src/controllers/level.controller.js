const { matchedData } = require('express-validator');
const levelService = require('../services/level.service');

const list = async (req, res) => {
  const levels = await levelService.list(req.user);
  res.status(200).json(levels.map((row) => row.toJson()));
};

const get = async (req, res) => {
  const level = await levelService.get(Number(req.params.id), req.user);
  res.status(200).json(level.toJson());
};

const create = async (req, res) => {
  const data = matchedData(req);
  const level = await levelService.create(data, req.user);
  res.status(201).json(level.toJson());
};

const update = async (req, res) => {
  const data = matchedData(req);
  const level = await levelService.update(Number(req.params.id), data, req.user);
  res.status(200).json(level.toJson());
};

const remove = async (req, res) => {
  await levelService.remove(Number(req.params.id), req.user);
  res.status(204).end();
};

module.exports = { list, get, create, update, remove };
