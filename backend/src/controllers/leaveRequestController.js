const { toCamelCase, toCamelCaseList } = require('../utils/caseMapper');

function createLeaveRequestController({
  createLeaveRequestUsecase,
  listLeaveRequestsUsecase,
  listMyLeaveRequestsUsecase,
  approveLeaveRequestUsecase,
  rejectLeaveRequestUsecase,
}) {
  return {
    async create(req, res, next) {
      try {
        const { startDate, endDate, reason, halfDay } = req.body;
        const record = await createLeaveRequestUsecase.execute({
          requesterId: req.user.id,
          startDate,
          endDate,
          reason,
          halfDay,
        });
        res.status(201).json(toCamelCase(record));
      } catch (err) {
        next(err);
      }
    },

    async listAll(req, res, next) {
      try {
        const records = await listLeaveRequestsUsecase.execute({
          status: req.query.status,
          month: req.query.month,
          userId: req.query.userId,
        });
        res.status(200).json(toCamelCaseList(records));
      } catch (err) {
        next(err);
      }
    },

    async listMine(req, res, next) {
      try {
        const records = await listMyLeaveRequestsUsecase.execute({
          requesterId: req.user.id,
          month: req.query.month,
        });
        res.status(200).json(toCamelCaseList(records));
      } catch (err) {
        next(err);
      }
    },

    async approve(req, res, next) {
      try {
        const record = await approveLeaveRequestUsecase.execute({
          id: req.params.id,
          processorId: req.user.id,
        });
        res.status(200).json(toCamelCase(record));
      } catch (err) {
        next(err);
      }
    },

    async reject(req, res, next) {
      try {
        const record = await rejectLeaveRequestUsecase.execute({
          id: req.params.id,
          processorId: req.user.id,
        });
        res.status(200).json(toCamelCase(record));
      } catch (err) {
        next(err);
      }
    },
  };
}

module.exports = { createLeaveRequestController };
