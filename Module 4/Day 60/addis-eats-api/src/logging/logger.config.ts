import { randomUUID } from 'node:crypto';
import type { Params } from 'nestjs-pino';

/**
 * One redaction list, applied to every line from every file.
 * "phone" and "*.phone" and "*.*.phone" cover the field at the top level and one/two levels down.
 */
export const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers["x-api-key"]',
  'req.body.password',
  'password',
  '*.password',
  'phone',
  '*.phone',
  '*.*.phone',
];
export const CENSOR = '[redacted]';

export function buildLoggerParams(
  env: NodeJS.ProcessEnv = process.env,
): Params {
  return {
    pinoHttp: {
      // Level is configuration, never a code change.
      level: env.LOG_LEVEL ?? 'info',
      // Day 59's id: keep the caller's x-request-id, otherwise make one, and echo it back.
      genReqId: (req, res) => {
        const incoming = req.headers['x-request-id'];
        const id =
          typeof incoming === 'string' && incoming !== ''
            ? incoming
            : randomUUID();
        res.setHeader('x-request-id', id);
        return id;
      },
      // Bind { requestId } to every line written during the request, including service lines.
      quietReqLogger: true,
      customAttributeKeys: { reqId: 'requestId' },
      redact: { paths: REDACT_PATHS, censor: CENSOR },
      // JSON is the default; pretty output is the exception, development only.
      transport:
        env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
    },
  };
}
