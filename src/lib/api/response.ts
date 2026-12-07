import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { AppError } from "@/lib/api/errors";
import type { ApiMeta } from "@/lib/domain";
import { logger } from "@/lib/logger";

export interface ResponseOptions {
  status?: number;
  meta?: Partial<Omit<ApiMeta, "requestId">>;
  headers?: Record<string, string>;
  requestId?: string;
}

export function requestId(): string {
  return `req_${randomUUID().replace(/-/g, "").slice(0, 20)}`;
}

export function apiSuccess<T>(data: T, opts: ResponseOptions = {}) {
  const id = opts.requestId ?? requestId();
  return NextResponse.json(
    { ok: true, data, meta: { requestId: id, ...opts.meta } },
    {
      status: opts.status ?? 200,
      headers: {
        "x-request-id": id,
        "cache-control": "private, no-store",
        ...opts.headers,
      },
    },
  );
}

export function apiFailure(
  code: string,
  message: string,
  status: number,
  opts: { details?: unknown; requestId?: string; headers?: Record<string, string> } = {},
) {
  const id = opts.requestId ?? requestId();
  return NextResponse.json(
    { ok: false, error: { code, message, ...(opts.details ? { details: opts.details } : {}) }, meta: { requestId: id } },
    {
      status,
      headers: {
        "x-request-id": id,
        "cache-control": "private, no-store",
        ...opts.headers,
      },
    },
  );
}

/** Wrap a route handler: uniform error mapping, request ids and safe logging. */
export function withApiHandler<Args extends unknown[]>(
  handler: (req: Request, ...args: Args) => Promise<NextResponse>,
) {
  return async (req: Request, ...args: Args): Promise<NextResponse> => {
    const id = requestId();
    const started = Date.now();
    try {
      const res = await handler(req, ...args);
      res.headers.set("x-request-id", res.headers.get("x-request-id") ?? id);
      logger.info("api.request", {
        requestId: id,
        method: req.method,
        path: new URL(req.url).pathname,
        status: res.status,
        durationMs: Date.now() - started,
      });
      return res;
    } catch (err) {
      if (err instanceof AppError) {
        logger.warn("api.error", {
          requestId: id,
          code: err.code,
          status: err.status,
          path: new URL(req.url).pathname,
        });
        return apiFailure(err.code, err.message, err.status, { details: err.details, requestId: id });
      }
      logger.error("api.unhandled", {
        requestId: id,
        path: new URL(req.url).pathname,
        message: err instanceof Error ? err.message : "unknown",
      });
      return apiFailure("INTERNAL_ERROR", "An unexpected error occurred.", 500, { requestId: id });
    }
  };
}
