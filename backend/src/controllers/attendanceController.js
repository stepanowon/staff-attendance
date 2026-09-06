const { toCamelCase, toCamelCaseList } = require('../utils/caseMapper');

function createAttendanceController({
  checkInUsecase,
  checkOutUsecase,
  listMyAttendancesUsecase,
  listAllAttendancesUsecase,
}) {
  return {
    async checkIn(req, res, next) {
      try {
        const record = await checkInUsecase.execute({ userId: req.user.id });
        res.status(201).json(toCamelCase(record));
      } catch (err) {
        next(err);
      }
    },

    async checkOut(req, res, next) {
      try {
        const record = await checkOutUsecase.execute({ userId: req.user.id });
        res.status(200).json(toCamelCase(record));
      } catch (err) {
        next(err);
      }
    },

    async listMine(req, res, next) {
      try {
        const records = await listMyAttendancesUsecase.execute({
          userId: req.user.id,
          month: req.query.month,
        });
        res.status(200).json(toCamelCaseList(records));
      } catch (err) {
        next(err);
      }
    },

    async listAll(req, res, next) {
      try {
        const records = await listAllAttendancesUsecase.execute({
          month: req.query.month,
          userId: req.query.userId,
        });
        res.status(200).json(toCamelCaseList(records));
      } catch (err) {
        next(err);
      }
    },
  };
}

module.exports = { createAttendanceController };
