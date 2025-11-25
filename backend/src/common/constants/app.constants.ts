/**
 * Application Constants
 * Central location for all application-wide constants
 */
export const APP_CONSTANTS = {
    // JWT Configuration
    JWT: {
        ACCESS_TOKEN_EXPIRY: '1h',
        REFRESH_TOKEN_EXPIRY: '7d',
        ALGORITHM: 'HS256',
    },

    // Pagination
    PAGINATION: {
        DEFAULT_PAGE: 1,
        DEFAULT_LIMIT: 10,
        MAX_LIMIT: 100,
    },

    // File Upload
    FILE_UPLOAD: {
        MAX_SIZE: 10 * 1024 * 1024, // 10MB
        ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword'],
        ALLOWED_TYPES: [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'application/pdf',
        ],
    },

    // Cache
    CACHE: {
        TTL: 3600, // 1 hour in seconds
        USER_TTL: 1800, // 30 minutes
        CONFIG_TTL: 86400, // 24 hours
    },

    // Rate Limiting
    RATE_LIMIT: {
        DEFAULT_TTL: 60000, // 1 minute
        DEFAULT_LIMIT: 100,
        AUTH_TTL: 60000,
        AUTH_LIMIT: 5,
        UPLOAD_TTL: 60000,
        UPLOAD_LIMIT: 10,
    },

    // Validation
    VALIDATION: {
        PASSWORD_MIN_LENGTH: 8,
        PASSWORD_MAX_LENGTH: 128,
        USERNAME_MIN_LENGTH: 3,
        USERNAME_MAX_LENGTH: 30,
        PHONE_REGEX: /^\+?[1-9]\d{1,14}$/,
    },

    // Roles
    ROLES: {
        SUPER_ADMIN: 'SUPER_ADMIN',
        ADMIN: 'ADMIN',
        USER: 'USER',
    },

    // User Status
    USER_STATUS: {
        ACTIVE: 'ACTIVE',
        INACTIVE: 'INACTIVE',
        SUSPENDED: 'SUSPENDED',
        PENDING_VERIFICATION: 'PENDING_VERIFICATION',
    },

    // Notification Types
    NOTIFICATION_TYPES: {
        INFO: 'INFO',
        SUCCESS: 'SUCCESS',
        WARNING: 'WARNING',
        ERROR: 'ERROR',
        SYSTEM: 'SYSTEM',
    },

    // Notification Channels
    NOTIFICATION_CHANNELS: {
        IN_APP: 'IN_APP',
        EMAIL: 'EMAIL',
        SMS: 'SMS',
        PUSH: 'PUSH',
    },

    // Audit Actions
    AUDIT_ACTIONS: {
        CREATE: 'CREATE',
        READ: 'READ',
        UPDATE: 'UPDATE',
        DELETE: 'DELETE',
        LOGIN: 'LOGIN',
        LOGOUT: 'LOGOUT',
        EXPORT: 'EXPORT',
        IMPORT: 'IMPORT',
    },

    // HTTP Status Messages
    HTTP_MESSAGES: {
        SUCCESS: 'Operation successful',
        CREATED: 'Resource created successfully',
        UPDATED: 'Resource updated successfully',
        DELETED: 'Resource deleted successfully',
        NOT_FOUND: 'Resource not found',
        UNAUTHORIZED: 'Unauthorized access',
        FORBIDDEN: 'Forbidden access',
        BAD_REQUEST: 'Bad request',
        INTERNAL_ERROR: 'Internal server error',
    },

    // Date Formats
    DATE_FORMATS: {
        ISO: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
        DATE_ONLY: 'YYYY-MM-DD',
        TIME_ONLY: 'HH:mm:ss',
        DISPLAY: 'DD/MM/YYYY HH:mm',
    },

    // Queue Names
    QUEUES: {
        EMAIL: 'email-queue',
        SMS: 'sms-queue',
        NOTIFICATION: 'notification-queue',
        FILE_PROCESSING: 'file-processing-queue',
    },

    // Email Templates
    EMAIL_TEMPLATES: {
        WELCOME: 'welcome_email',
        PASSWORD_RESET: 'password_reset',
        EMAIL_VERIFICATION: 'email_verification',
    },
};
