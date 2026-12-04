'use strict';

const { DataTypes, Sequelize } = require('sequelize');

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('levels', {
      level_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      level_number: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING(100), allowNull: false },
      pass_score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 70 },
      picture: { type: DataTypes.STRING(500), allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.fn('now') }
    });
    await queryInterface.addConstraint('levels', {
      fields: ['level_number'],
      type: 'check',
      name: 'ck_levels_level_number',
      where: { level_number: { [Sequelize.Op.gte]: 1 } }
    });
    await queryInterface.addConstraint('levels', {
      fields: ['level_number'],
      type: 'unique',
      name: 'uq_levels_level_number'
    });
    await queryInterface.addConstraint('levels', {
      fields: ['pass_score'],
      type: 'check',
      name: 'ck_levels_pass_score',
      where: { pass_score: { [Sequelize.Op.between]: [0, 100] } }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('levels');
  }
};
