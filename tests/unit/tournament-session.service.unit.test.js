// Unit test with jest.mock: tournament-session service in isolation.
jest.mock('../../src/repositories/tournament-session.repository');
jest.mock('../../src/repositories/player.repository');

const tournamentSessionRepository = require('../../src/repositories/tournament-session.repository');
const playerRepository = require('../../src/repositories/player.repository');
const svc = require('../../src/services/tournament-session.service');
const { notFound, forbidden, conflict } = require('../../src/errors/app-error');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('tournamentSessionService.findOrFail', () => {
  test('returns the row when it exists', async () => {
    const row = { session_id: 1, host_id: 1 };
    tournamentSessionRepository.findById.mockResolvedValue(row);
    await expect(svc.findOrFail(1)).resolves.toBe(row);
  });

  test('throws 404 when missing', async () => {
    tournamentSessionRepository.findById.mockResolvedValue(null);
    await expect(svc.findOrFail(99)).rejects.toMatchObject(notFound('TOURNAMENT_SESSION_NOT_FOUND', 'No tournament session with that id.'));
  });
});

describe('tournamentSessionService.isOwner', () => {
  test('host is owner', () => {
    expect(svc.isOwner({ host_id: 1 }, { user_id: 1, role: 'PLAYER' })).toBe(true);
  });
  test('ADMIN is owner of anything', () => {
    expect(svc.isOwner({ host_id: 2 }, { user_id: 9, role: 'ADMIN' })).toBe(true);
  });
  test('other player is not owner', () => {
    expect(svc.isOwner({ host_id: 1 }, { user_id: 2, role: 'PLAYER' })).toBe(false);
  });
});

describe('tournamentSessionService.list', () => {
  test('admin sees all sessions', async () => {
    tournamentSessionRepository.findAll.mockResolvedValue([{ session_id: 1 }]);
    await expect(svc.list({ role: 'ADMIN', user_id: 9 })).resolves.toEqual([{ session_id: 1 }]);
    expect(tournamentSessionRepository.findAll).toHaveBeenCalled();
    expect(tournamentSessionRepository.findAllByHost).not.toHaveBeenCalled();
  });
  test('player sees only their host sessions', async () => {
    tournamentSessionRepository.findAllByHost.mockResolvedValue([{ session_id: 1 }]);
    await expect(svc.list({ role: 'PLAYER', user_id: 1 })).resolves.toEqual([{ session_id: 1 }]);
    expect(tournamentSessionRepository.findAllByHost).toHaveBeenCalledWith(1);
  });
});

describe('tournamentSessionService.get', () => {
  test('owner can read their session', async () => {
    const row = { session_id: 1, host_id: 1 };
    tournamentSessionRepository.findById.mockResolvedValue(row);
    await expect(svc.get(1, { user_id: 1, role: 'PLAYER' })).resolves.toBe(row);
  });
  test('non-owner gets 403', async () => {
    tournamentSessionRepository.findById.mockResolvedValue({ session_id: 1, host_id: 2 });
    await expect(svc.get(1, { user_id: 1, role: 'PLAYER' })).rejects.toMatchObject(
      forbidden('This tournament session belongs to another host.')
    );
  });
});

describe('tournamentSessionService.create', () => {
  test('sets host_id from the user', async () => {
    tournamentSessionRepository.create.mockResolvedValue({ session_id: 1 });
    const res = await svc.create({ status: 'available', max_players: 10 }, { user_id: 7 });
    expect(tournamentSessionRepository.create).toHaveBeenCalledWith({ status: 'available', max_players: 10, host_id: 7 });
    expect(res).toEqual({ session_id: 1 });
  });
});

describe('tournamentSessionService.update', () => {
  test('owner can update', async () => {
    const row = { session_id: 1, host_id: 1 };
    tournamentSessionRepository.findById.mockResolvedValue(row);
    tournamentSessionRepository.update.mockResolvedValue({ ...row, status: 'CLOSED' });
    await expect(svc.update(1, { status: 'CLOSED' }, { user_id: 1, role: 'PLAYER' })).resolves.toMatchObject({ status: 'CLOSED' });
  });
  test('non-owner gets 403', async () => {
    tournamentSessionRepository.findById.mockResolvedValue({ session_id: 1, host_id: 2 });
    await expect(svc.update(1, { status: 'CLOSED' }, { user_id: 1, role: 'PLAYER' })).rejects.toMatchObject(
      forbidden('This tournament session belongs to another host.')
    );
  });

  test('404 when session does not exist', async () => {
    tournamentSessionRepository.findById.mockResolvedValue(null);
    await expect(svc.update(99, { status: 'CLOSED' }, { user_id: 1, role: 'PLAYER' })).rejects.toMatchObject(
      notFound('TOURNAMENT_SESSION_NOT_FOUND', 'No tournament session with that id.')
    );
  });
});

describe('tournamentSessionService.remove', () => {
  test('deletes when no players taken', async () => {
    const row = { session_id: 1, host_id: 1 };
    tournamentSessionRepository.findById.mockResolvedValue(row);
    playerRepository.countBySession.mockResolvedValue(0);
    tournamentSessionRepository.remove.mockResolvedValue({});
    await expect(svc.remove(1, { user_id: 1, role: 'PLAYER' })).resolves.toEqual({});
    expect(tournamentSessionRepository.remove).toHaveBeenCalledWith(row);
  });
  test('refuses when session is in use', async () => {
    const row = { session_id: 1, host_id: 1 };
    tournamentSessionRepository.findById.mockResolvedValue(row);
    playerRepository.countBySession.mockResolvedValue(3);
    await expect(svc.remove(1, { user_id: 1, role: 'PLAYER' })).rejects.toMatchObject(
      conflict('TOURNAMENT_SESSION_IN_USE', 'This tournament session is used in a game and cannot be deleted.')
    );
  });

  test('non-owner cannot remove', async () => {
    tournamentSessionRepository.findById.mockResolvedValue({ session_id: 1, host_id: 2 });
    await expect(svc.remove(1, { user_id: 1, role: 'PLAYER' })).rejects.toMatchObject(
      forbidden('This tournament session belongs to another host.')
    );
  });
});
