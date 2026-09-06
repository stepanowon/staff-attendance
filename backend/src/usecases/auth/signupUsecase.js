const { BadRequestError, ConflictError } = require('../../errors/AppError');
const { requireFields, isValidDateString } = require('../../utils/validate');
const { hashPassword } = require('../../utils/password');

async function assertNoDuplicateUser(userRepository, { email, employeeNo }) {
  if (await userRepository.findByEmail(email)) {
    throw new ConflictError('DUPLICATE_EMAIL', '이미 등록된 이메일입니다');
  }
  if (await userRepository.findByEmployeeNo(employeeNo)) {
    throw new ConflictError('DUPLICATE_EMPLOYEE_NO', '이미 등록된 사번입니다');
  }
}

function createSignupUsecase({ userRepository }) {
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
      const user = await userRepository.createWithInitialManagerCheck({ email, name, employeeNo, hireDate, passwordHash });
      console.log(`[signup] 회원가입 성공: ${user.email} role=${user.role}`);
      return user;
    },
  };
}

module.exports = { createSignupUsecase, assertNoDuplicateUser };
