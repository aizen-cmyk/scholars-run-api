'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('session_players', 'user_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'user_id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });
    await queryInterface.addConstraint('session_players', {
      fields: ['session_id', 'user_id'],
      type: 'unique',
      name: 'uq_session_players_session_user'
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('session_players', 'uq_session_players_session_user');
    await queryInterface.removeColumn('session_players', 'user_id');
  }
};
