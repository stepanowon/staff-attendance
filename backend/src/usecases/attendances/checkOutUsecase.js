const { BadRequestError } = require('../../errors/AppError');

function createCheckOutUsecase({ attendanceRepository }) {
  return {
    async execute({ userId }) {
      // 자정을 넘겨 체크아웃하는 경우 "오늘" 날짜로는 체크인 기록을 찾을 수 없으므로,
      // 날짜와 무관하게 체크아웃되지 않은 가장 최근 기록(체크인일 그대로 귀속)을 찾는다.
      const existing = await attendanceRepository.findOpenByUserId(userId);
      if (!existing) {
        console.log(`[checkOut] 체크아웃 실패(체크인 없음): userId=${userId}`);
        throw new BadRequestError('CHECK_IN_NOT_FOUND', '체크인 기록이 없습니다');
      }

      const record = await attendanceRepository.updateCheckOut(existing.id, new Date().toISOString());
      console.log(`[checkOut] 체크아웃 성공: userId=${userId}, workDate=${existing.work_date}`);
      return record;
    },
  };
}

module.exports = { createCheckOutUsecase };
