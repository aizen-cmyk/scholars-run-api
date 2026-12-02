'use strict';

const { DataTypes, Sequelize } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    await queryInterface.createTable('answers', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      player_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      question_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      choice_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      is_correct: {
        type: DataTypes.BOOLEAN,
        allowNull: false
      },
      answered_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('now')
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('now')
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('now')
      }
    });

    await queryInterface.addConstraint('answers', {
      fields: ['player_id', 'question_id'],
      type: 'unique',
      name: 'uq_answers_player_question'
    });

    await queryInterface.addConstraint('answers', {
      fields: ['question_id'],
      type: 'foreign key',
      name: 'fk_answers_question',
      references: { table: 'questions', field: 'question_id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addConstraint('answers', {
      fields: ['player_id'],
      type: 'foreign key',
      name: 'fk_answers_player',
      references: { table: 'players', field: 'player_id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('answers');
  }
};
