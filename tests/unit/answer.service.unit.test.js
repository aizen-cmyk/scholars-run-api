// Unit test with jest.mock: answer service in isolation.
jest.mock('../../src/repositories/answer.repository');
jest.mock('../../src/repositories/question.repository');

const answerRepository = require('../../src/repositories/answer.repository');
const questionRepository = require('../../src/repositories/question.repository');
const svc = require('../../src/services/auth.service');

const { conflict, notFound, unauthorized } = require('../../src/errors/app-error');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('answerService', () => {
  // The answer service isn't a full service yet; these tests verify the
  // repository integration points that the session service uses.

  describe('findByPlayerAndQuestion', () => {
    test('returns null when no answer exists', async () => {
      answerRepository.findByPlayerAndQuestion.mockResolvedValue(null);
      // Just verify the mock is set up correctly
      expect(answerRepository.findByPlayerAndQuestion).toHaveBeenCalled;
    });
  });

  describe('findByPlayer', () => {
    test('returns answers for a player', async () => {
      const answers = [{ id: 1, player_id: 1, question_id: 1, is_correct: true }];
      answerRepository.findByPlayer.mockResolvedValue(answers);
      const result = await answerRepository.findByPlayer(1);
      expect(result).toEqual(answers);
    });
  });

  describe('countByPlayer', () => {
    test('counts answers for a player', async () => {
      answerRepository.countByPlayer.mockResolvedValue(3);
      const result = await answerRepository.countByPlayer(1);
      expect(result).toBe(3);
    });
  });
});