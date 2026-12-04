// Unit test with jest.mock: session service in isolation.
jest.mock('../../src/repositories/session.repository');
jest.mock('../../src/errors/db-errors');

const sessionRepository = require('../../src/repositories/session.repository');
const svc = require('../../src/services/session.service');
const { forbidden, conflict, notFound } = require('../../src/errors/app-error');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('sessionService.create', () => {
  test('rejects non-host users', async () => {
    await expect(svc.create({ status: 'available', max_players: 10 }, { user_id: 5, role: 'PLAYER' })).rejects.toMatchObject(
      forbidden('Only hosts may start a game session.')
    );
  });

  test('creates a LOBBY session for a host', async () => {
    const mockSession = { session_id: 1, code: '123456', status: 'LOBBY', save: jest.fn().mockResolvedValue({ session_id: 1, code: '123456' }) };
    sessionRepository.create.mockResolvedValue(mockSession);
    const res = await svc.create({ status: 'available', max_players: 10 }, { user_id: 7, role: 'HOST' });
    expect(sessionRepository.create).toHaveBeenCalledWith({
      status: 'available',
      max_players: 10,
      host_id: 7,
      code: expect.stringMatching(/^[1-9][0-9]{5}$/),
      status: 'LOBBY'
    });
    expect(res).toHaveProperty('session_id', 1);
    expect(res).toHaveProperty('code', '123456');
  });
});

describe('sessionService.changeStatus', () => {
  test('404 when session does not exist', async () => {
    sessionRepository.findByCode.mockResolvedValue(null);
    await expect(svc.changeStatus('000000', 'RUNNING', { user_id: 1, role: 'HOST' })).rejects.toMatchObject(
      notFound('SESSION_NOT_FOUND', 'No game session with that join code.')
    );
  });

  test('403 when not the host', async () => {
    sessionRepository.findByCode.mockResolvedValue({ code: '123456', host_id: 2, status: 'LOBBY' });
    await expect(svc.changeStatus('123456', 'RUNNING', { user_id: 1, role: 'PLAYER' })).rejects.toMatchObject(
      forbidden('Only hosts may change session status.')
    );
  });

  test('host can start a LOBBY game', async () => {
    const mockSession = { status: 'LOBBY', save: jest.fn().mockResolvedValue({ status: 'RUNNING' }) };
    sessionRepository.findByCode.mockResolvedValue(mockSession);
    sessionRepository.create.mockResolvedValue({});
    const result = await svc.changeStatus('123456', 'RUNNING', { user_id: 1, role: 'HOST' });
    expect(result).toHaveProperty('status', 'RUNNING');
    expect(sessionRepository.update).not.toHaveBeenCalled();
  });
});