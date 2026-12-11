import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';

interface HttpRequestLike {
  method: string;
  url: string;
}

interface HttpReplyLike {
  status(code: number): { send(body: unknown): void };
}

const PRISMA_ERROR_MAP: Record<string, { status: number; message: string }> = {
  P2000: { status: HttpStatus.BAD_REQUEST, message: 'Value exceeds maximum allowed length' },
  P2002: { status: HttpStatus.CONFLICT, message: 'A record with that unique value already exists' },
  P2003: { status: HttpStatus.BAD_REQUEST, message: 'Invalid relation reference' },
  P2025: { status: HttpStatus.NOT_FOUND, message: 'Record not found' },
};

const uniqueFields = (meta: Record<string, unknown> | undefined): string[] => {
  if (!meta) return [];
  if (Array.isArray(meta.target)) return meta.target.map(String);

  const cause = (meta.driverAdapterError as { cause?: { table?: string; constraint?: { fields?: unknown; index?: string } } } | undefined)?.cause;
  const fields = cause?.constraint?.fields;
  if (Array.isArray(fields)) return fields.map((f) => String(f).replace(/"/g, ''));

  const index = cause?.constraint?.index;
  if (!index) return [];
  const prefix = cause?.table ? `${cause.table}_` : '';
  const columns = index.replace(prefix, '').replace(/_key$/, '');
  return columns ? [columns] : [];
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse<HttpReplyLike>();
    const req = ctx.getRequest<HttpRequestLike>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let extra: Record<string, unknown> = {};

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (body && typeof body === 'object') {
        const obj = body as Record<string, unknown>;
        message = (obj.message as string | string[] | undefined) ?? exception.message;
        if (typeof obj.errorCode === 'string') extra = { errorCode: obj.errorCode };
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      const mapped = PRISMA_ERROR_MAP[exception.code];
      if (mapped) {
        status = mapped.status;
        message = mapped.message;
        if (exception.code === 'P2002') {
          const fields = uniqueFields(exception.meta);
          if (fields.length > 0) message = `Record already exists with duplicate value in: ${fields.join(', ')}`;
        }
      }
    } else if (exception instanceof Prisma.PrismaClientValidationError) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Invalid request data or query parameters';
    } else if (exception instanceof Prisma.PrismaClientUnknownRequestError) {
      const msg = exception.message;
      if (msg.includes('22P05') || msg.includes('22021') || msg.includes('0x00') || msg.includes('NUL')) {
        status = HttpStatus.BAD_REQUEST;
        message = 'Invalid characters in request';
      }
    }

    if (status >= 500) {
      const err = exception instanceof Error ? exception : new Error(String(exception));
      this.logger.error(`${req.method} ${req.url} -> ${status}: ${err.message}`, err.stack);
    }

    reply.status(status).send({
      statusCode: status,
      message,
      ...extra,
      path: req.url,
      timestamp: new Date().toISOString(),
    });
  }
}
