const { requireFields, isValidDateString } = require('../../utils/validate');
const { BadRequestError } = require('../../errors/AppError');

function createCreateLeaveRequestUsecase({ leaveRequestRepository, leaveBalanceRepository }) {
  return {
    async execute({ requesterId, startDate, endDate, reason }) {
      requireFields({ requesterId, startDate, endDate, reason }, ['requesterId', 'startDate', 'endDate', 'reason']);

      if (!isValidDateString(startDate) || !isValidDateString(endDate)) {
        throw new BadRequestError('VALIDATION_ERROR', '날짜 형식이 올바르지 않습니다');
      }
      if (startDate > endDate) {
        throw new BadRequestError('INVALID_DATE_RANGE', '시작일이 종료일보다 늦을 수 없습니다');
      }

      const days = (new Date(endDate) - new Date(startDate)) / 86400000 + 1;

      const balance = await leaveBalanceRepository.findByUserId(requesterId);
      if ((balance?.remaining_days ?? 0) < days) {
        throw new BadRequestError('INSUFFICIENT_LEAVE_BALANCE', '잔여 연차일수가 부족합니다');
      }

      const record = await leaveRequestRepository.create({ requesterId, startDate, endDate, days, reason });
      console.log(`[createLeaveRequest] 연차 신청 성공: requesterId=${requesterId}, days=${days}`);
      return record;
    },
  };
}

module.exports = { createCreateLeaveRequestUsecase };
