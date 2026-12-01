'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'password_hash', {
      type: Sequelize.STRING(60),
      allowNull: true
    });
    await queryInterface.addConstraint('users', {
      fields: ['school_id'],
      type: 'unique',
      name: 'uq_users_school_id'
    });
    await queryInterface.addConstraint('users', {
      fields: ['email'],
      type: 'unique',
      name: 'uq_users_email'
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('users', 'uq_users_email');
    await queryInterface.removeConstraint('users', 'uq_users_school_id');
    await queryInterface.removeColumn('users', 'password_hash');
  }
};
