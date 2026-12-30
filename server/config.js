// Backend Runtime Configuration (Phase 18).
// Reads strictly server-side process.env — NEVER imports VITE_ secrets or logs key values.

export function getServerConfig(env = process.env) {
  const nodeEnv = String(env.NODE_ENV || 'development').trim();
  const isProduction = nodeEnv === 'production' || Boolean(env.VERCEL_ENV === 'production');
  const allowedOrigins = String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return {
    nodeEnv,
    isProduction,
    isVercel: Boolean(env.VERCEL),
    databaseUrl: String(env.DATABASE_URL || '').trim(),
    dataFilePath: String(env.SAFAR_DB_PATH || '').trim(),
    allowLocalFileStore: String(env.ALLOW_LOCAL_FILE_STORE || '').toLowerCase() === 'true',
    sessionSecret: String(env.ADMIN_SESSION_SECRET || '').trim(),
    sessionCookieName: 'sh_admin_session',
    sessionTtlSeconds: Math.max(300, Number.parseInt(env.ADMIN_SESSION_TTL_SECONDS || '28800', 10) || 28800),
    allowedOrigins,
    maxBodyBytes: Math.max(4096, Number.parseInt(env.MAX_BODY_BYTES || '65536', 10) || 65536),
    rateLimitWindowMs: 15 * 60 * 1000,
    publicInquiryRateLimit: Math.max(5, Number.parseInt(env.INQUIRY_RATE_LIMIT || '20', 10) || 20),
    loginRateLimit: Math.max(3, Number.parseInt(env.LOGIN_RATE_LIMIT || '5', 10) || 5),
    port: Number.parseInt(env.API_PORT || env.PORT || '4180', 10) || 4180,
    siteUrl: String(env.SITE_URL || env.VITE_SITE_URL || 'https://safar-hamara-travel.vercel.app').replace(/\/+$/, ''),
    // Phase 19 Communication Providers (server-side ONLY — never exposed to browser)
    resendApiKey: String(env.RESEND_API_KEY || '').trim(),
    notificationFromEmail: String(env.NOTIFICATION_FROM_EMAIL || '').trim(),
    adminNotificationEmails: String(env.ADMIN_NOTIFICATION_EMAILS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    resendWebhookSecret: String(env.RESEND_WEBHOOK_SECRET || '').trim(),
    whatsappCloudToken: String(env.WHATSAPP_CLOUD_TOKEN || '').trim(),
    whatsappPhoneNumberId: String(env.WHATSAPP_PHONE_NUMBER_ID || '').trim(),
    whatsappApiVersion: String(env.WHATSAPP_API_VERSION || 'v21.0').trim(),
    whatsappWebhookVerifyToken: String(env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || '').trim(),
    whatsappAppSecret: String(env.WHATSAPP_APP_SECRET || '').trim(),
    unsubscribeSecret: String(env.UNSUBSCRIBE_SECRET || env.ADMIN_SESSION_SECRET || '').trim(),
  };
}

export function getPublicBackendDiagnostics(config = getServerConfig()) {
  return {
    environment: config.nodeEnv,
    postgresConfigured: Boolean(config.databaseUrl),
    localFileStoreEnabled: Boolean(config.dataFilePath || !config.isProduction || config.allowLocalFileStore),
    sessionAuthConfigured: config.sessionSecret.length >= 32,
    emailProviderConfigured: Boolean(config.resendApiKey && config.notificationFromEmail),
    whatsappApiConfigured: Boolean(config.whatsappCloudToken && config.whatsappPhoneNumberId),
    webhooksConfigured: {
      email: Boolean(config.resendWebhookSecret),
      whatsapp: Boolean(config.whatsappWebhookVerifyToken && config.whatsappAppSecret),
    },
    allowedOriginsCount: config.allowedOrigins.length,
  };
}
