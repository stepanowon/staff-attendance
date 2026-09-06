const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');
const { createAccrueLeaveUsecase } = require('../src/usecases/leaveBalances/accrueLeaveUsecase');

const uniqueUser = (tag) => {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return {
    email: `test-lbal-${tag}-${suffix}@test.com`,
    name: '테스트사용자',
    employeeNo: `LBAL-${suffix}`,
    hireDate: '2026-01-02',
    password: 'password123',
  };
};

const signupAndLogin = async (tag) => {
  const body = uniqueUser(tag);
  await request(app).post('/api/v1/auth/signup').send(body);
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: body.email, password: body.password });
  return { ...body, accessToken: res.body.accessToken };
};

const monthsAgo = (n) => {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return d.toISOString().slice(0, 10);
};

describe('연차 잔여일수 API', () => {
  afterAll(() => pool.end());

  it('GET /leave-balances/me 호출 시 200과 함께 totalDays/usedDays/remainingDays 필드를 반환한다', async () => {
    const user = await signupAndLogin('me-ok');

    const res = await request(app)
      .get('/api/v1/leave-balances/me')
      .set('Authorization', `Bearer ${user.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.userId).toBeDefined();
    expect(res.body.totalDays).toBeDefined();
    expect(res.body.usedDays).toBeDefined();
    expect(res.body.remainingDays).toBeDefined();
    expect(res.body.updatedAt).toBeDefined();
  });
});

describe('연차 자동 부여 유스케이스', () => {
  it('근속 6개월 이상은 1일, 2년 이상은 15일이 total_days에 가산된다', async () => {
    const leaveBalanceRepository = {
      listAllWithUserHireDate: jest.fn().mockResolvedValue([
        { user_id: 'u1', hire_date: monthsAgo(6), total_days: 0, used_days: 0 },
        { user_id: 'u2', hire_date: monthsAgo(24), total_days: 0, used_days: 0 },
      ]),
      incrementTotalDays: jest.fn().mockResolvedValue({}),
    };

    const usecase = createAccrueLeaveUsecase({ leaveBalanceRepository });
    await usecase.execute();

    expect(leaveBalanceRepository.incrementTotalDays).toHaveBeenCalledWith('u1', 1);
    expect(leaveBalanceRepository.incrementTotalDays).toHaveBeenCalledWith('u2', 15);
  });
});
