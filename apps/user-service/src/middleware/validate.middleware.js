/**
 * Factory: returns Express middleware that validates req.body with a Joi schema.
 */
const { AppError } = require('@car-spa/shared-errors');

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      const message = error.details.map((d) => d.message).join('; ');
      return next(new AppError(message, 400, 'VALIDATION_ERROR'));
    }
    req.body = value;
    return next();
  };
}

module.exports = { validate };
