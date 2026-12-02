'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert('answers', [
      { player_id: 1, question_id: 1, choice_id: 2, is_correct: true, answered_at: now, created_at: now, updated_at: now },
      { player_id: 2, question_id: 1, choice_id: 2, is_correct: true, answered_at: now, created_at: now, updated_at: now },
      { player_id: 3, question_id: 1, choice_id: 2, is_correct: true, answered_at: now, created_at: now, updated_at: now }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('answers', null, {});
  }
};
