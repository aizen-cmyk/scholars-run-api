'use strict';

const { DataTypes, Sequelize } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    await queryInterface.addColumn('tournament_sessions', 'question_started_at', {
      type: DataTypes.DATE,
      allowNull: true
    });
    await queryInterface.addColumn('tournament_sessions', 'current_position', {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('tournament_sessions', 'question_started_at');
    await queryInterface.removeColumn('tournament_sessions', 'current_position');
  }
};
