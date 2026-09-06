const { BadRequestError } = require('../../errors/AppError');
const { requireFields, isValidDateString } = require('../../utils/validate');
const { hashPassword } = require('../../utils/password');
const { assertNoDuplicateUser } = require('../auth/signupUsecase');

function createCreateManagerUsecase({ userRepository, leaveBalanceRepository }) {
  return {
    async execute({ email, name, employeeNo, hireDate, password }) {
      requireFields({ email, name, employeeNo, hireDate, password }, ['email', 'name', 'employeeNo', 'hireDate', 'password']);
      if (!isValidDateString(hireDate)) {
        throw new BadRequestError('VALIDATION_ERROR', '입사일 형식이 올바르지 않습니다');
      }
      if (!password || password.length < 8) {
        throw new BadRequestError('VALIDATION_ERROR', '비밀번호는 8자 이상이어야 합니다');
      }

      await assertNoDuplicateUser(userRepository, { email, employeeNo });

      const passwordHash = await hashPassword(password);
      const user = await userRepository.create({ email, name, employeeNo, hireDate, passwordHash, role: 'manager' });
      await leaveBalanceRepository.create({ userId: user.id, totalDays: 0, usedDays: 0 });
      console.log(`[createManager] 관리자 계정 생성 성공: ${user.email}`);
      return user;
    },
  };
}

module.exports = { createCreateManagerUsecase };
