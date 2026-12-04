const { notFound, forbidden, conflict } = require('../errors/app-error');
const sessionRepository = require('../repositories/session.repository');
const { Answer, SessionPlayer } = require('../models');
const questionRepository = require('../repositories/question.repository');

const MAX_CODE_ATTEMPTS = 5;

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function findOrFail(code) {
  const row = await sessionRepository.findByCode(code);
  if (!row) throw notFound('SESSION_NOT_FOUND', 'No game session with that join code.');
  return row;
}

async function create(data, user) {
  const isHostOrAdmin = user.role && (user.role === 'HOST' || user.role === 'ADMIN' || user.role === 'host' || user.role === 'admin');
  if (!isHostOrAdmin) {
    throw forbidden('Only hosts may start a game session.');
  }
  const sessionData = {
    ...data,
    host_id: user.user_id,
    code: data.code || generateCode(),
    status: 'LOBBY',
    max_players: data.max_players ?? 5
  };
  let attempts = 0;
  while (attempts < MAX_CODE_ATTEMPTS) {
    const code = sessionData.code;
    try {
      return await sessionRepository.create(sessionData);
    } catch (error) {
      if (require('../errors/db-errors').constraintOf(error) === 'uq_tournament_sessions_code') {
        attempts++;
        continue;
      }
      throw error;
    }
  }
  throw conflict('CODE_EXHAUSTED', 'Could not generate a unique join code after 5 attempts.');
}

async function changeStatus(code, newStatus, user) {
  const session = await findOrFail(code);

  const isHostOrAdmin = user.role && (user.role === 'HOST' || user.role === 'ADMIN' || user.role === 'host' || user.role === 'admin');
  if (!isHostOrAdmin) {
    throw forbidden('Only hosts may change session status.');
  }

  // LOBBY → RUNNING
  if (session.status === 'LOBBY' && newStatus === 'RUNNING') {
    session.status = 'RUNNING';
    session.current_position = 0;
    session.question_started_at = new Date();
    await session.save();
    return session;
  }

  // RUNNING → CLOSED
  if (session.status === 'RUNNING' && newStatus === 'CLOSED') {
    session.status = 'CLOSED';
    session.ended_at = new Date();
    await session.save();
    return session;
  }

  throw conflict('INVALID_TRANSITION', `Cannot transition from ${session.status} to ${newStatus}.`);
}

async function answerQuestion(code, playerId, choiceId) {
  const session = await findOrFail(code);

  if (session.status !== 'RUNNING') {
    throw conflict('SESSION_NOT_RUNNING', 'Answers can only be submitted when the session is RUNNING.');
  }

  // Find the current question at current_position
  // Questions are ordered by position, and the session tracks which one is current
  const currentQuestion = await questionRepository.findByPosition(
    session.current_position
  );

  if (!currentQuestion) {
    throw conflict('NO_QUESTION', 'No question found at the current position.');
  }

  // Check if player already answered this question
  const alreadyAnswered = await Answer.findByPlayerAndQuestion(playerId, currentQuestion.question_id);
  if (alreadyAnswered) {
    throw conflict('ALREADY_ANSWERED', 'You have already answered this question.');
  }

  // Find the choice
  const choice = await questionRepository.findChoiceById(choiceId);
  if (!choice) {
    throw notFound('CHOICE_NOT_FOUND', 'Invalid choice ID.');
  }

  // Determine if correct
  const isCorrect = choice.is_correct;

  // Create the answer
  const answerData = {
    player_id: playerId,
    question_id: currentQuestion.question_id,
    choice_id: choiceId,
    is_correct: isCorrect,
    answered_at: new Date()
  };

  const answer = await Answer.create(answerData);

  // Update session score if correct
  if (isCorrect) {
    session.score = (session.score || 0) + 100;
  }
  // Advance position regardless
  session.current_position += 1;
  await session.save();

  return {
    answer: answer.toJson(),
    isCorrect: isCorrect,
    currentPosition: session.current_position,
    sessionStatus: session.status,
    sessionScore: session.score
  };
}

async function getLeaderboard(code) {
  const session = await findOrFail(code);

  if (session.status !== 'CLOSED') {
    throw conflict('SESSION_NOT_CLOSED', 'Leaderboard is only available after session is CLOSED.');
  }

  // Get all session players with their scores from answers
  const sessionPlayers = await SessionPlayer.findAll({
    where: { session_id: session.session_id },
    attributes: ['player_id', 'nickname', 'score'],
    order: [['score', 'DESC']]
  });

  // Now enhance with actual answer data for more accurate scoring
  // Get all answers where the player_id matches any session player
  const playerIds = sessionPlayers.map(sp => sp.player_id);

  const answerCounts = {};
  if (playerIds.length > 0) {
    const answers = await Answer.findAll({
      where: { player_id: { [require('sequelize').Op.in]: playerIds } }
    });

    answers.forEach(a => {
      if (!answerCounts[a.player_id]) {
        answerCounts[a.player_id] = 0;
      }
      if (a.is_correct) {
        answerCounts[a.player_id] += 100;
      }
    });
  }

  // Build the leaderboard
  const leaderboard = sessionPlayers.map(sp => ({
    player_id: sp.player_id,
    nickname: sp.nickname,
    score: sp.score + (answerCounts[sp.player_id] || 0),
    completed: (sp.score + (answerCounts[sp.player_id] || 0)) > 0
  }));

  // Sort by score descending
  leaderboard.sort((a, b) => b.score - a.score);

  // Assign ranks with ties
  let rank = 0;
  let prevScore = null;
  leaderboard.forEach((p, index) => {
    if (p.score !== prevScore) {
      rank = index + 1;
      prevScore = p.score;
    }
    p.rank = rank;
  });

  return leaderboard;
}

module.exports = { findOrFail, create, changeStatus, answerQuestion, getLeaderboard };