const { TournamentSession, SessionPlayer, User, Answer } = require('../models');
const { Op } = require('sequelize');
const gameInfo = require('../config/game-info');
const { badRequest } = require('../errors/app-error');

function isIsoDate(value) {
  return !isNaN(Date.parse(value));
}

function rankPlayers(players) {
  const completed = players.filter((p) => p.completed);
  completed.sort((a, b) => b.score - a.score);
  let rank = 0;
  let prevScore = null;
  completed.forEach((p, index) => {
    if (p.score !== prevScore) {
      rank = index + 1;
      prevScore = p.score;
    }
    p.rank = rank;
  });
  players.forEach((p) => {
    if (!p.completed) {
      p.rank = null;
    }
  });
  return players;
}

async function getResults(since) {
  const where = { status: 'CLOSED' };
  if (since) {
    if (!isIsoDate(since)) {
      throw badRequest('INVALID_SINCE', 'The since parameter must be a valid date and time.');
    }
    where.ended_at = { [Op.gt]: new Date(since) };
  }

  const sessions = await TournamentSession.findAll({
    where,
    attributes: ['session_id', 'code', 'ended_at'],
    order: [['ended_at', 'ASC']]
  });

  const results = await Promise.all(sessions.map(async (session) => {
    const seats = await SessionPlayer.findAll({
      where: { session_id: session.session_id },
      attributes: ['session_player_id', 'player_id', 'nickname', 'score'],
      order: [['score', 'DESC'], ['session_player_id', 'ASC']]
    });

    const players = await Promise.all(seats.map(async (seat) => {
      const user = await User.findByPk(seat.player_id, {
        attributes: ['school_id']
      });
      const answerCount = await Answer.count({
        where: { player_id: seat.player_id }
      });
      return {
        school_id: user ? user.school_id : '',
        nickname: seat.nickname || '',
        score: seat.score,
        completed: answerCount > 0
      };
    }));

    const podium = players
      .map((p, index) => ({ ...p, rank: index + 1 }))
      .slice(0, 3)
      .map((p) => ({ rank: p.rank, nickname: p.nickname }));

    return {
      session_code: session.code,
      ended_at: session.ended_at,
      players,
      podium
    };
  }));

  return {
    game: gameInfo.slug,
    generated_at: new Date().toISOString(),
    results
  };
}

module.exports = { getResults, rankPlayers };
