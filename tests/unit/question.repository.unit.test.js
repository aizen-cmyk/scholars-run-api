// Unit test with jest.mock: question repository in isolation.
jest.mock('../../src/models');

const { Question, Choice } = require('../../src/models');
const questionRepository = require('../../src/repositories/question.repository');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('questionRepository.findById', () => {
  test('returns a question with its choices', async () => {
    Question.findByPk.mockResolvedValue({
      question_id: 1,
      level_id: 1,
      prompt: 'Test question',
      explanation: 'Test explanation',
      position: 0,
      time_limit: 20,
      base_points: 1000,
      createdAt: new Date(),
      updatedAt: new Date(),
      Choices: [{ choice_id: 1, choice_text: 'A', choice_order: 1, is_correct: true }]
    });
    const result = await questionRepository.findById(1);
    expect(Question.findByPk).toHaveBeenCalledWith(1, expect.objectContaining({
      include: [{ model: Choice }]
    }));
    expect(result).toBeDefined();
  });
});

describe('questionRepository.findAllByLevel', () => {
  test('returns questions for a level with choices', async () => {
    Question.findAndCountAll.mockResolvedValue({
      count: 3,
      rows: [{
        question_id: 1,
        level_id: 1,
        prompt: 'Q1',
        explanation: 'Expl1',
        position: 0,
        time_limit: 20,
        base_points: 1000,
        createdAt: new Date(),
        updatedAt: new Date(),
        Choices: [{ choice_id: 1, choice_text: 'A', choice_order: 1, is_correct: true }]
      }, {
        question_id: 2,
        level_id: 1,
        prompt: 'Q2',
        explanation: 'Expl2',
        position: 1,
        time_limit: 30,
        base_points: 1000,
        createdAt: new Date(),
        updatedAt: new Date(),
        Choices: [{ choice_id: 2, choice_text: 'B', choice_order: 1, is_correct: false }]
      }, {
        question_id: 3,
        level_id: 1,
        prompt: 'Q3',
        explanation: 'Expl3',
        position: 2,
        time_limit: 25,
        base_points: 1000,
        createdAt: new Date(),
        updatedAt: new Date(),
        Choices: [{ choice_id: 3, choice_text: 'C', choice_order: 1, is_correct: true }]
      }]
    });
    const result = await questionRepository.findAllByLevel(1, { page: 1, limit: 10 });
    expect(Question.findAndCountAll).toHaveBeenCalledWith(
      expect.objectContaining({ where: { level_id: 1 } }),
      expect.objectContaining({ limit: 10, offset: 0, order: expect.any(Array) })
    );
    expect(result.count).toBe(3);
    expect(result.rows.length).toBe(3);
  });
});

describe('questionRepository.findAllOrdered', () => {
  test('returns all questions ordered by position', async () => {
    Question.findAndCountAll.mockResolvedValue({
      count: 5,
      rows: Array.from({ length: 5 }, (_, i) => ({
        question_id: i + 1,
        level_id: 1,
        prompt: `Q${i + 1}`,
        explanation: `Expl${i + 1}`,
        position: i,
        time_limit: 20,
        base_points: 1000,
        createdAt: new Date(),
        updatedAt: new Date(),
        Choices: []
      }))
    });
    const result = await questionRepository.findAllOrdered();
    expect(Question.findAndCountAll).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ order: [['position', 'ASC']] })
    );
    expect(result.count).toBe(5);
    expect(result.rows.length).toBe(5);
  });
});

describe('questionRepository.findByPosition', () => {
  test('returns the question at the given position', async () => {
    Question.findAndCountAll.mockResolvedValue({
      count: 3,
      rows: [{
        question_id: 2,
        level_id: 1,
        prompt: 'Middle question',
        explanation: 'Expl middle',
        position: 1,
        time_limit: 20,
        base_points: 1000,
        createdAt: new Date(),
        updatedAt: new Date(),
        Choices: []
      }]
    });
    const result = await questionRepository.findByPosition(1);
    expect(result.rows[0].question_id).toBe(2);
    expect(result.rows[0].position).toBe(1);
  });
});

describe('questionRepository.createChoice', () => {
  test('creates a choice for a question', async () => {
    Choice.create.mockResolvedValue({ choice_id: 1, question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
    const result = await questionRepository.createChoice({ question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
    expect(Choice.create).toHaveBeenCalledWith({ question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
    expect(result).toEqual({ choice_id: 1, question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
  });
});

describe('questionRepository.findChoiceById', () => {
  test('finds a choice by id', async () => {
    Choice.findByPk.mockResolvedValue({ choice_id: 1, question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
    const result = await questionRepository.findChoiceById(1);
    expect(Choice.findByPk).toHaveBeenCalledWith(1);
    expect(result).toEqual({ choice_id: 1, question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
  });
});