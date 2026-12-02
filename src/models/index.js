const Sequelize = require('sequelize');
const { DataTypes } = require('sequelize');
const env = require('../config/env');

const sequelize = new Sequelize(
  env.database.name,
  env.database.user,
  env.database.password,
  {
    host: env.database.host,
    port: env.database.port,
    dialect: 'postgres',
    logging: false
  }
);

const Host = require('./host')(sequelize, DataTypes);
const Player = require('./player')(sequelize, DataTypes);
const TournamentSession = require('./tournament-session')(sequelize, DataTypes);
const SessionPlayer = require('./session-player')(sequelize, DataTypes);
const User = require('./user')(sequelize, DataTypes);
const Level = require('./level')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const Choice = require('./choice')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);

Host.hasMany(TournamentSession, { foreignKey: 'host_id' });
TournamentSession.belongsTo(Host, { foreignKey: 'host_id' });
TournamentSession.hasMany(SessionPlayer, { foreignKey: 'session_id' });
SessionPlayer.belongsTo(TournamentSession, { foreignKey: 'session_id' });
SessionPlayer.belongsTo(Player, { foreignKey: 'player_id' });
Player.hasMany(SessionPlayer, { foreignKey: 'player_id' });
Level.hasMany(Question, { foreignKey: 'level_id' });
Question.belongsTo(Level, { foreignKey: 'level_id' });
Question.hasMany(Choice, { foreignKey: 'question_id' });
Choice.belongsTo(Question, { foreignKey: 'question_id' });

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  Host,
  Player,
  TournamentSession,
  SessionPlayer,
  User,
  Level,
  Question,
  Choice,
  Answer
};
