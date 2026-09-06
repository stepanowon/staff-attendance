const { BadRequestError } = require('../errors/AppError');

function requireFields(obj, fields) {
  const missing = fields.filter((field) => obj[field] === undefined || obj[field] === null || obj[field] === '');
  if (missing.length > 0) {
    throw new BadRequestError('VALIDATION_ERROR', `필수 항목이 누락되었습니다: ${missing.join(', ')}`);
  }
}

function isValidDateString(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const date = new Date(str);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === str;
}

function isValidMonthString(str) {
  return typeof str === 'string' && /^\d{4}-\d{2}$/.test(str);
}

module.exports = { requireFields, isValidDateString, isValidMonthString };
