'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert('users', [
      {
        user_id: 1,
        school_id: '2099-0001',
        full_name: 'Mikaela Reyes',
        email: 'mikaela.reyes@sorsu.edu.ph',
        role: 'host',
        created_at: now,
        updated_at: now
      },
      {
        user_id: 2,
        school_id: '2099-0002',
        full_name: 'Ari Santos',
        email: 'ari.santos@sorsu.edu.ph',
        role: 'player',
        created_at: now,
        updated_at: now
      },
      {
        user_id: 3,
        school_id: '2099-0003',
        full_name: 'Bea Villanueva',
        email: 'bea.villanueva@sorsu.edu.ph',
        role: 'player',
        created_at: now,
        updated_at: now
      }
    ]);
    await queryInterface.sequelize.query(
      "SELECT setval('users_user_id_seq', (SELECT MAX(user_id) FROM users))"
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', null, {});
  }
};
