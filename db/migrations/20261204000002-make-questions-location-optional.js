'use strict';

const { DataTypes, Sequelize } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    await queryInterface.changeColumn('questions', 'location_id', {
      type: DataTypes.INTEGER,
      allowNull: true
    });
  },

  async down(queryInterface) {
    await queryInterface.changeColumn('questions', 'location_id', {
      type: DataTypes.INTEGER,
      allowNull: false
    });
  }
};
