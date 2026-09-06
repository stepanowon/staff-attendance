const { toCamelCase } = require('../utils/caseMapper');

function createLeaveBalanceController({ getMyLeaveBalanceUsecase }) {
  return {
    async getMine(req, res, next) {
      try {
        const balance = await getMyLeaveBalanceUsecase.execute({ userId: req.user.id });
        res.status(200).json(toCamelCase(balance));
      } catch (err) {
        next(err);
      }
    },
  };
}

module.exports = { createLeaveBalanceController };
