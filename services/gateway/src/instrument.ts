import * as Sentry from '@sentry/node';
import { envs } from './envs';

Sentry.init({
  dsn: envs.sentryDsn,
  environment: process.env.NODE_ENV,

  // ✅ Versión del deploy
  release: 'api-gateway@1.0.0',

  // ✅ Performance
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.2 : 1.0,

  // ✅ Enviar IP y user info solo en prod
  sendDefaultPii: process.env.NODE_ENV === 'production',

  // ✅ Ignorar errores basura
  ignoreErrors: ['ECONNRESET', 'EPIPE', 'Request aborted'],

  // ✅ Limpieza de datos sensibles (GDPR)
  beforeSend(event) {
    if (event.request?.headers) {
      delete event.request.headers['authorization'];
      delete event.request.headers['cookie'];
    }
    return event;
  },

  // ✅ Integraciones correctas v10
  integrations: [Sentry.expressIntegration(), Sentry.httpIntegration()],
});
