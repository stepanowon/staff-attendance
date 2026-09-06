const { Router } = require('express');
const { authenticate } = require('../middlewares/authenticate');

function createLeaveBalancesRouter({ leaveBalanceController }) {
  const router = Router();
  router.get('/me', authenticate, leaveBalanceController.getMine);
  return router;
}

module.exports = { createLeaveBalancesRouter };
