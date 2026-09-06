import client from './client.js'
export const getMyLeaveBalance = () => client.get('/leave-balances/me').then((r) => r.data)
