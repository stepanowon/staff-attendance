require('dotenv').config();
const pool = require('../src/config/db');
const leaveBalanceRepository = require('../src/infrastructure/db/leaveBalanceRepository');
const { createAccrueLeaveUsecase } = require('../src/usecases/leaveBalances/accrueLeaveUsecase');

(async () => {
  const usecase = createAccrueLeaveUsecase({ leaveBalanceRepository });
  const result = await usecase.execute();
  console.log('연차 발생 배치 완료:', result);
  await pool.end();
  process.exit(0);
})();
