// Unit test with jest.mock: choice service in isolation.
jest.mock('../../src/repositories/choice.repository');

const choiceRepository = require('../../src/repositories/choice.repository');
const { notFound, forbidden } = require('../../src/errors/app-error');
const svc = require('../../src/services/choice.service');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('choiceService.findOrFail', () => {
  test('returns choice when it exists', async () => {
    choiceRepository.findById.mockResolvedValue({ choice_id: 1, question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
    const result = await svc.findOrFail(1);
    expect(result).toEqual({ choice_id: 1, question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
  });

  test('throws not found when choice missing', async () => {
    choiceRepository.findById.mockResolvedValue(null);
    await expect(svc.findOrFail(99)).rejects.toMatchObject({ status: 404 });
  });
});

describe('choiceService.isOwner', () => {
  test('host is owner', () => {
    expect(svc.isOwner({ choice_id: 1 }, { user_id: 1, role: 'HOST' })).toBe(true);
  });
  test('admin is owner', () => {
    expect(svc.isOwner({ choice_id: 1 }, { user_id: 2, role: 'ADMIN' })).toBe(true);
  });
  test('player is not owner', () => {
    expect(svc.isOwner({ choice_id: 1 }, { user_id: 3, role: 'PLAYER' })).toBe(false);
  });
});

describe('choiceService.create', () => {
  test('creates a choice for a question when host', async () => {
    choiceRepository.create.mockResolvedValue({ choice_id: 1, question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
    const result = await svc.create({ question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true }, { user_id: 1, role: 'HOST' });
    expect(choiceRepository.create).toHaveBeenCalledWith({ question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
    expect(result).toEqual({ choice_id: 1, question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
  });

  test('403 when not host', async () => {
    await expect(svc.create({ question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true }, { user_id: 2, role: 'PLAYER' })).rejects.toMatchObject({ status: 403 });
  });
});

describe('choiceService.update', () => {
  test('updates a choice when owner', async () => {
    choiceRepository.findById.mockResolvedValue({ choice_id: 1, question_id: 1, choice_text: 'A', choice_order: 1, is_correct: true });
    choiceRepository.update.mockResolvedValue({ choice_id: 1, question_id: 1, choice_text: 'B', choice_order: 1, is_correct: false });
    const result = await svc.update(1, { choice_text: 'B', choice_order: 1, is_correct: false }, { user_id: 1, role: 'HOST' });
    expect(result).toEqual({ choice_id: 1, question_id: 1, choice_text: 'B', choice_order: 1, is_correct: false });
  });

  test('403 when not owner', async () => {
    await expect(svc.update(1, { choice_text: 'B' }, { user_id: 2, role: 'PLAYER' })).rejects.toMatchObject({ status: 403 });
  });

  test('404 when choice does not exist', async () => {
    choiceRepository.findById.mockResolvedValue(null);
    await expect(svc.update(99, { choice_text: 'B' }, { user_id: 1, role: 'HOST' })).rejects.toMatchObject({ status: 404 });
  });
});

describe('choiceService.remove', () => {
  test('removes choice when owner', async () => {
    choiceRepository.findById.mockResolvedValue({ choice_id: 1 });
    choiceRepository.remove.mockResolvedValue({});
    const result = await svc.remove(1, { user_id: 1, role: 'HOST' });
    expect(result).toEqual({});
  });

  test('403 when not owner', async () => {
    await expect(svc.remove(1, { user_id: 2, role: 'PLAYER' })).rejects.toMatchObject({ status: 403 });
  });

  test('404 when choice does not exist', async () => {
    choiceRepository.findById.mockResolvedValue(null);
    await expect(svc.remove(99, { user_id: 1, role: 'HOST' })).rejects.toMatchObject({ status: 404 });
  });
});