// Unit test with jest.mock: level service in isolation.
jest.mock('../../src/repositories/level.repository');
jest.mock('../../src/errors/app-error');

const levelRepository = require('../../src/repositories/level.repository');
const { notFound, forbidden } = require('../../src/errors/app-error');
const svc = require('../../src/services/level.service');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('levelService.findOrFail', () => {
  test('returns level when it exists', async () => {
    levelRepository.findById.mockResolvedValue({ level_id: 1, level_number: 1, name: 'Test' });
    const result = await svc.findOrFail(1);
    expect(result).toEqual({ level_id: 1, level_number: 1, name: 'Test' });
  });

  test('throws when level missing', async () => {
    levelRepository.findById.mockResolvedValue(null);
    await expect(svc.findOrFail(99)).rejects.toThrow();
  });
});

describe('levelService.isOwner', () => {
  test('host is owner', () => {
    expect(svc.isOwner({ level_id: 1 }, { user_id: 1, role: 'HOST' })).toBe(true);
  });
  test('admin is owner', () => {
    expect(svc.isOwner({ level_id: 1 }, { user_id: 2, role: 'ADMIN' })).toBe(true);
  });
  test('player is not owner', () => {
    expect(svc.isOwner({ level_id: 1 }, { user_id: 3, role: 'PLAYER' })).toBe(false);
  });
});

describe('levelService.list', () => {
  test('returns all levels', async () => {
    levelRepository.findAll.mockResolvedValue([
      { level_id: 1, level_number: 1, name: 'Meadow Gate' },
      { level_id: 2, level_number: 2, name: 'Crystal Caves' }
    ]);
    const result = await svc.list();
    expect(levelRepository.findAll).toHaveBeenCalled();
    expect(result.length).toBe(2);
  });
});

describe('levelService.get', () => {
  test('returns level when user is owner', async () => {
    levelRepository.findById.mockResolvedValue({ level_id: 1, level_number: 1, name: 'Test' });
    const result = await svc.get(1, { user_id: 1, role: 'HOST' });
    expect(result).toEqual({ level_id: 1, level_number: 1, name: 'Test' });
  });

  test('403 when not owner', async () => {
    levelRepository.findById.mockResolvedValue({ level_id: 1, level_number: 1, name: 'Test' });
    await expect(svc.get(1, { user_id: 2, role: 'PLAYER' })).rejects.toMatchObject(forbidden());
  });
});

describe('levelService.create', () => {
  test('creates a level for a host', async () => {
    levelRepository.create.mockResolvedValue({ level_id: 1, level_number: 1, name: 'Test' });
    const result = await svc.create({ level_number: 1, name: 'Test' }, { user_id: 1, role: 'HOST' });
    expect(levelRepository.create).toHaveBeenCalledWith({ level_number: 1, name: 'Test' });
    expect(result).toEqual({ level_id: 1, level_number: 1, name: 'Test' });
  });

  test('403 when not host', async () => {
    await expect(svc.create({ level_number: 1, name: 'Test' }, { user_id: 2, role: 'PLAYER' })).rejects.toThrow(forbidden);
  });
});

describe('levelService.update', () => {
  test('updates a level when owner', async () => {
    levelRepository.findById.mockResolvedValue({ level_id: 1, level_number: 1, name: 'Old' });
    levelRepository.update.mockResolvedValue({ level_id: 1, level_number: 1, name: 'New' });
    const result = await svc.update(1, { name: 'New' }, { user_id: 1, role: 'HOST' });
    expect(result).toEqual({ level_id: 1, level_number: 1, name: 'New' });
  });

  test('403 when not owner', async () => {
    levelRepository.findById.mockResolvedValue({ level_id: 1, level_number: 1, name: 'Test' });
    await expect(svc.update(1, { name: 'New' }, { user_id: 2, role: 'PLAYER' })).rejects.toThrow(forbidden);
  });

  test('404 when level does not exist', async () => {
    levelRepository.findById.mockResolvedValue(null);
    await expect(svc.update(99, { name: 'New' }, { user_id: 1, role: 'HOST' })).rejects.toThrow();
  });
});

describe('levelService.remove', () => {
  test('removes level when owner and no players', async () => {
    levelRepository.findById.mockResolvedValue({ level_id: 1 });
    levelRepository.remove.mockResolvedValue({});
    const result = await svc.remove(1, { user_id: 1, role: 'HOST' });
    expect(result).toEqual({});
  });

  test('403 when not owner', async () => {
    await expect(svc.remove(1, { user_id: 2, role: 'PLAYER' })).rejects.toThrow(forbidden);
  });

  test('404 when level does not exist', async () => {
    levelRepository.findById.mockResolvedValue(null);
    await expect(svc.remove(99, { user_id: 1, role: 'HOST' })).rejects.toThrow();
  });
});