const { toCamelCase, toCamelCaseList } = require('../utils/caseMapper');

function createUserController({ getMeUsecase, changePasswordUsecase, createManagerUsecase, listUsersUsecase }) {
  return {
    async getMe(req, res, next) {
      try {
        const user = await getMeUsecase.execute({ userId: req.user.id });
        const { password_hash, ...rest } = user;
        res.status(200).json(toCamelCase(rest));
      } catch (err) {
        next(err);
      }
    },

    async changePassword(req, res, next) {
      try {
        const { currentPassword, newPassword } = req.body;
        const result = await changePasswordUsecase.execute({
          userId: req.user.id,
          currentPassword,
          newPassword,
        });
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    },

    async createManager(req, res, next) {
      try {
        const user = await createManagerUsecase.execute(req.body);
        const { password_hash, ...rest } = user;
        res.status(201).json(toCamelCase(rest));
      } catch (err) {
        next(err);
      }
    },

    async listUsers(req, res, next) {
      try {
        const users = await listUsersUsecase.execute();
        const sanitized = users.map(({ password_hash, ...rest }) => rest);
        res.status(200).json(toCamelCaseList(sanitized));
      } catch (err) {
        next(err);
      }
    },
  };
}

module.exports = { createUserController };
