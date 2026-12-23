import {
  ApiError,
  auth,
  challenge,
  today,
  publish,
} from "../../../src/server/db";
import { start, shoot, summary, merge } from "../../../src/server/game";
import { z } from "zod";
import pino from "pino";
import { OAuth2Client } from "google-auth-library";
const logger = pino({
  formatters: { level: (label) => ({ severity: label.toUpperCase() }) },
  redact: [
    "authorization",
    "headers.authorization",
    "idToken",
    "anonymousIdToken",
  ],
});
const oidc = new OAuth2Client();
const attempts = new Map<string, number[]>();
const date = z.string().date();
const verify = (t: string) =>
  auth.verifyIdToken(t).catch(() => {
    throw new ApiError(401, "UNAUTHORIZED");
  });
async function dispatch(req: Request) {
  const url = new URL(req.url);
  const path = req.method + " " + url.pathname;
  if (path === "GET /api/health") {
    await challenge(today())
      .get()
      .catch(() => {
        throw new ApiError(503, "UNAVAILABLE");
      });
    return { status: "ok", dateKeyUtc: today(), version: "1.0.0" };
  }
  const bearer =
    req.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1] || "";
  if (path === "POST /api/internal/cron/publish-daily") {
    const audience = process.env.CLOUD_RUN_SERVICE_URL;
    if (!audience || !bearer) throw new ApiError(401, "INVALID_OIDC_TOKEN");
    const ticket = await oidc
      .verifyIdToken({ idToken: bearer, audience })
      .catch(() => {
        throw new ApiError(401, "INVALID_OIDC_TOKEN");
      });
    const p = ticket.getPayload();
    if (
      !p?.email_verified ||
      !p.email ||
      p.email !== process.env.CRON_SERVICE_ACCOUNT_EMAIL
    )
      throw new ApiError(403, "FORBIDDEN_CALLER");
    const data = z
      .object({ targetDateKey: date.optional() })
      .parse(await req.json());
    return publish(data.targetDateKey ?? today());
  }
  const token = await verify(bearer);
  const uid = token.uid;
  if (path === "GET /api/daily/today") return start(token);
  if (path === "GET /api/daily/summary")
    return summary(uid, date.parse(url.searchParams.get("dateKey") ?? today()));
  if (path === "POST /api/daily/shoot") {
    const time = Date.now();
    const recent = (attempts.get(uid) || []).filter((v) => v > time - 60000);
    if (recent.length >= 30) throw new ApiError(429, "RATE_LIMITED");
    if (attempts.size >= 10000) attempts.delete(attempts.keys().next().value!);
    attempts.set(uid, [...recent, time]);
    const body = z
      .object({
        dateKey: date,
        roundIndex: z.number().int().min(1).max(5),
        countryCode: z.string(),
        idempotencyKey: z.string().min(1).max(256),
      })
      .strict()
      .parse(await req.json());
    return shoot(uid, body);
  }
  if (path === "POST /api/auth/merge-guest") {
    const data = z
      .object({ dateKey: date, anonymousIdToken: z.string() })
      .parse(await req.json());
    return merge(token, await verify(data.anonymousIdToken), data.dateKey);
  }
  throw new ApiError(404, "NOT_FOUND");
}
async function handle(req: Request) {
  const correlationId = crypto.randomUUID();
  const headers = {
    "X-Correlation-Id": correlationId,
    "Cache-Control": "private, no-store",
  };
  try {
    return Response.json(await dispatch(req), { headers });
  } catch (e) {
    const { status, code } =
      e instanceof ApiError
        ? e
        : e instanceof z.ZodError || e instanceof SyntaxError
          ? new ApiError(400, "BAD_REQUEST")
          : new ApiError(500, "INTERNAL_ERROR");
    if (status >= 500)
      logger.error({
        correlationId,
        code,
        error: e instanceof Error ? e.message : "Unknown",
      });
    return Response.json(
      { error: { code, message: code.replaceAll("_", " "), correlationId } },
      { status, headers },
    );
  }
}
export { handle as GET, handle as POST };
