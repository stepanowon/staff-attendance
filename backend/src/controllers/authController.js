const { toCamelCase } = require('../utils/caseMapper');

function createAuthController({ signupUsecase, loginUsecase, refreshTokenUsecase, logoutUsecase }) {
  return {
    async signup(req, res, next) {
      try {
        const user = await signupUsecase.execute(req.body);
        const { password_hash, ...rest } = user;
        res.status(201).json(toCamelCase(rest));
      } catch (err) {
        next(err);
      }
    },

    async login(req, res, next) {
      try {
        const result = await loginUsecase.execute(req.body);
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    },

    async refresh(req, res, next) {
      try {
        const result = await refreshTokenUsecase.execute(req.body);
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    },

    async logout(req, res, next) {
      try {
        await logoutUsecase.execute();
        res.status(204).end();
      } catch (err) {
        next(err);
      }
    },
  };
}

module.exports = { createAuthController };
