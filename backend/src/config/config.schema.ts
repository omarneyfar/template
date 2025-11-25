import * as Joi from 'joi';

export const configValidationSchema = Joi.object({
    // Server
    NODE_ENV: Joi.string()
        .valid('development', 'production', 'test')
        .default('development'),
    PORT: Joi.number().default(5000),
    API_PREFIX: Joi.string().default('v1'),

    // Database
    DATABASE_URL: Joi.string().required(),
    DATABASE_POOL_MIN: Joi.number().default(2),
    DATABASE_POOL_MAX: Joi.number().default(10),

    // JWT
    JWT_SECRET: Joi.string().min(32).required(),
    JWT_REFRESH_SECRET: Joi.string().min(32).required(),
    JWT_EXPIRATION: Joi.string().default('1h'),
    JWT_REFRESH_EXPIRATION: Joi.string().default('7d'),

    // Redis
    REDIS_HOST: Joi.string().default('localhost'),
    REDIS_PORT: Joi.number().default(6379),
    REDIS_PASSWORD: Joi.string().allow('').optional(),
    REDIS_DB: Joi.number().default(0),

    // CORS
    CORS_ALLOWED_ORIGINS: Joi.string().default('http://localhost:3000'),

    // Request timeout
    REQUEST_TIMEOUT: Joi.number().default(30000),

    // Logging
    LOG_DIR: Joi.string().default('./logs'),
    LOG_LEVEL: Joi.string()
        .valid('error', 'warn', 'info', 'debug', 'verbose')
        .default('info'),
    LOG_FORMAT: Joi.string().valid('text', 'json').default('text'),
    LOG_TO_DB: Joi.boolean().default(false),

    // Stripe
    STRIPE_SECRET_KEY: Joi.string().allow('').optional(),
    STRIPE_PUBLISHABLE_KEY: Joi.string().allow('').optional(),
    STRIPE_WEBHOOK_SECRET: Joi.string().allow('').optional(),
    STRIPE_WEBHOOK_ENDPOINT: Joi.string().default('/webhooks/stripe'),

    // SendGrid
    SENDGRID_API_KEY: Joi.string().allow('').optional(),
    EMAIL_FROM: Joi.string().email().allow('').optional(),

    // WebSocket
    WEBSOCKET_PORT: Joi.number().default(3001),
    WEBSOCKET_PATH: Joi.string().default('/ws'),

    // AWS S3
    AWS_ACCESS_KEY_ID: Joi.string().allow('').optional(),
    AWS_SECRET_ACCESS_KEY: Joi.string().allow('').optional(),
    AWS_REGION: Joi.string().default('us-east-1'),
    AWS_S3_BUCKET: Joi.string().allow('').optional(),
    AWS_S3_URL_EXPIRY: Joi.number().default(3600),

    // Rate Limiting
    RATE_LIMIT_TTL: Joi.number().default(60000),
    RATE_LIMIT_LIMIT: Joi.number().default(100),
    RATE_LIMIT_AUTH_TTL: Joi.number().default(60000),
    RATE_LIMIT_AUTH_LIMIT: Joi.number().default(5),

    // Dev
    DEV_OPS_ENABLED: Joi.boolean().default(false),
    X_DEV_KEY: Joi.string().allow('').optional(),

    // Monitoring
    METRICS_ENABLED: Joi.boolean().default(false),
    HEALTH_CHECK_INTERVAL: Joi.number().default(30000),
});
