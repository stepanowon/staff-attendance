import { http, HttpResponse } from 'msw'

const BASE = 'http://localhost:3000/api/v1'

export const leaveBalancesHandlers = [
  http.get(`${BASE}/leave-balances/me`, () =>
    HttpResponse.json({ userId: 'u1', totalDays: 10, usedDays: 2, remainingDays: 8, updatedAt: '2026-01-01T00:00:00Z' }),
  ),
]
