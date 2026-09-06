/**
 * @typedef {import('../entities/LeaveBalance')} LeaveBalanceRow
 */

/**
 * @typedef {Object} LeaveBalanceRepository
 * @property {(userId: string) => Promise<LeaveBalanceRow|null>} findByUserId
 * @property {(params: {userId: string, totalDays: number, usedDays: number}) => Promise<LeaveBalanceRow>} create
 * @property {(userId: string, deltaDays: number) => Promise<LeaveBalanceRow>} incrementUsedDays
 * @property {(userId: string, deltaDays: number) => Promise<LeaveBalanceRow>} incrementTotalDays
 * @property {() => Promise<{userId: string, hireDate: string, totalDays: number, usedDays: number}[]>} listAllWithUserHireDate
 */

module.exports = {};
