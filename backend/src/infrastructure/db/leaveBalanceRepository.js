const pool = require('../../config/db');

/** @type {import('../../domain/repositories/leaveBalanceRepository.interface').LeaveBalanceRepository['findByUserId']} */
async function findByUserId(userId) {
  const { rows } = await pool.query('SELECT * FROM leave_balances WHERE user_id = $1', [userId]);
  return rows[0] || null;
}

/** @type {import('../../domain/repositories/leaveBalanceRepository.interface').LeaveBalanceRepository['create']} */
async function create({ userId, totalDays = 0, usedDays = 0 }) {
  try {
    const { rows } = await pool.query(
      `INSERT INTO leave_balances (user_id, total_days, used_days)
       VALUES ($1, $2, $3) RETURNING *`,
      [userId, totalDays, usedDays]
    );
    console.log('[leaveBalanceRepository] 연차 잔여 생성 성공:', rows[0].user_id);
    return rows[0];
  } catch (err) {
    console.error('[leaveBalanceRepository] 연차 잔여 생성 실패:', err.message);
    throw err;
  }
}

/** @type {import('../../domain/repositories/leaveBalanceRepository.interface').LeaveBalanceRepository['incrementUsedDays']} */
async function incrementUsedDays(userId, deltaDays) {
  try {
    const { rows } = await pool.query(
      'UPDATE leave_balances SET used_days = used_days + $1 WHERE user_id = $2 RETURNING *',
      [deltaDays, userId]
    );
    console.log('[leaveBalanceRepository] 사용 일수 갱신 성공:', userId, deltaDays);
    return rows[0];
  } catch (err) {
    console.error('[leaveBalanceRepository] 사용 일수 갱신 실패:', err.message);
    throw err;
  }
}

/** @type {import('../../domain/repositories/leaveBalanceRepository.interface').LeaveBalanceRepository['incrementTotalDays']} */
async function incrementTotalDays(userId, deltaDays) {
  try {
    const { rows } = await pool.query(
      'UPDATE leave_balances SET total_days = total_days + $1 WHERE user_id = $2 RETURNING *',
      [deltaDays, userId]
    );
    console.log('[leaveBalanceRepository] 총 일수 갱신 성공:', userId, deltaDays);
    return rows[0];
  } catch (err) {
    console.error('[leaveBalanceRepository] 총 일수 갱신 실패:', err.message);
    throw err;
  }
}

/** @type {import('../../domain/repositories/leaveBalanceRepository.interface').LeaveBalanceRepository['listAllWithUserHireDate']} */
async function listAllWithUserHireDate() {
  const { rows } = await pool.query(
    `SELECT lb.user_id, u.hire_date, lb.total_days, lb.used_days
     FROM leave_balances lb
     JOIN users u ON u.id = lb.user_id`
  );
  return rows;
}

module.exports = {
  findByUserId,
  create,
  incrementUsedDays,
  incrementTotalDays,
  listAllWithUserHireDate,
};
