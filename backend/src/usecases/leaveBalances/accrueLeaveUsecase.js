function getServiceYears(hireDate) {
  const hire = new Date(hireDate);
  const now = new Date();
  const years = (now - hire) / (365 * 86400000);
  return years;
}

function createAccrueLeaveUsecase({ leaveBalanceRepository }) {
  return {
    async execute() {
      const balances = await leaveBalanceRepository.listAllWithUserHireDate();

      for (const balance of balances) {
        const isUnderOneYear = getServiceYears(balance.hire_date) < 1;
        // ponytail: 매월 실행 전제, 실제 만근 여부는 검증하지 않음 — 출결 기반 검증 필요해지면 attendanceRepository 연동 추가
        // ponytail: 1년 이상은 매년 1회 수동 실행 전제로 단순화, 중복 실행 방지 로직 없음 — 운영 정책으로 통제
        const delta = isUnderOneYear ? 1 : 15;
        await leaveBalanceRepository.incrementTotalDays(balance.user_id, delta);
      }

      console.log(`[accrueLeave] 연차 발생 처리 완료: updated=${balances.length}`);
      return { updated: balances.length };
    },
  };
}

module.exports = { createAccrueLeaveUsecase };
