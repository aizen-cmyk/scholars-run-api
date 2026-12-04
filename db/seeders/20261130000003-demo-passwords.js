'use strict';

const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = 'Demo-Password-2026';

module.exports = {
  async up(queryInterface) {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(DEMO_PASSWORD, salt);
    await queryInterface.bulkUpdate('users', { password_hash: hash }, { password_hash: null });

    // Advance the users_user_id_seq past the explicitly inserted IDs so that
    // new registrations don't collide with existing user_ids.
    await queryInterface.sequelize.query(
      `SELECT setval(pg_get_serial_sequence('"users"', 'user_id'), COALESCE(MAX("user_id"), 1), MAX("user_id") IS NOT NULL) FROM "users"`
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkUpdate('users', { password_hash: null }, null);
  }
};
