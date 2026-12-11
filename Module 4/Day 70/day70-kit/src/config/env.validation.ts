import * as Joi from 'joi';

// One place for every environment variable the app reads.
// Missing/invalid values stop the process at boot, not at 2 a.m.
export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().default(3000),

  JWT_ACCESS_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_TTL: Joi.string().default('15m'),
  JWT_REFRESH_TTL: Joi.string().default('7d'),

  WEB_ORIGIN: Joi.string().uri().required(),
  REDIS_URL: Joi.string().uri().required(),

  UPLOAD_DIR: Joi.string().default('./uploads'),
  MAIL_OUT_DIR: Joi.string().default('./tmp/mail'),
  LOG_LEVEL: Joi.string().valid('fatal', 'error', 'warn', 'info', 'debug', 'trace').default('info'),
});
