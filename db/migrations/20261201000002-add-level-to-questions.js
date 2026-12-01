'use strict';

const { DataTypes, Sequelize } = require('sequelize');

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('questions', 'level_id', {
      type: DataTypes.INTEGER,
      allowNull: true
    });
    await queryInterface.addColumn('questions', 'position', {
      type: DataTypes.INTEGER,
      allowNull: true
    });
    await queryInterface.addColumn('questions', 'time_limit', {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 20
    });
    await queryInterface.addColumn('questions', 'base_points', {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1000
    });
    await queryInterface.addConstraint('questions', {
      fields: ['level_id'],
      type: 'foreign key',
      name: 'fk_questions_level',
      references: { table: 'levels', field: 'level_id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('questions', 'fk_questions_level');
    await queryInterface.removeColumn('questions', 'base_points');
    await queryInterface.removeColumn('questions', 'time_limit');
    await queryInterface.removeColumn('questions', 'position');
    await queryInterface.removeColumn('questions', 'level_id');
  }
};
