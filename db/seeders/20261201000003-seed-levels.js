'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert('levels', [
      {
        level_id: 1,
        level_number: 1,
        name: 'Meadow Gate',
        pass_score: 70,
        picture: null,
        created_at: now,
        updated_at: now
      },
      {
        level_id: 2,
        level_number: 2,
        name: 'Crystal Caves',
        pass_score: 75,
        picture: null,
        created_at: now,
        updated_at: now
      },
      {
        level_id: 3,
        level_number: 3,
        name: 'Summit Peak',
        pass_score: 80,
        picture: null,
        created_at: now,
        updated_at: now
      }
    ], { ignoreDuplicates: true });

    // Keep the level_id sequence in sync so new levels get fresh IDs.
    await queryInterface.sequelize.query(
      `SELECT setval(pg_get_serial_sequence('"levels"', 'level_id'), COALESCE(MAX("level_id"), 1), MAX("level_id") IS NOT NULL) FROM "levels"`
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('levels', null, {});
  }
};
