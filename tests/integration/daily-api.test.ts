import { it, expect } from "vitest";
import { GET, POST } from "../../app/api/[...route]/route";
import { today, offset } from "../../src/server/db";
async function guest() {
  if (
    !process.env.FIRESTORE_EMULATOR_HOST ||
    !process.env.FIREBASE_AUTH_EMULATOR_HOST
  )
    throw Error("Local emulators required");
  const r = await fetch(
    "http://" +
      process.env.FIREBASE_AUTH_EMULATOR_HOST +
      "/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"returnSecureToken":true}',
    },
  );
  const { idToken } = await r.json();
  async function call(route: string, body?: object) {
    const res = await (body ? POST : GET)(
      new Request("http://localhost/api/daily/" + route, {
        method: body ? "POST" : "GET",
        headers: { authorization: "Bearer " + idToken },
        body: JSON.stringify(body),
      }),
    );
    return { status: res.status, ...(await res.json()) };
  }
  const data = await call("today");
  expect(data.status).toBe(200);
  const shoot = (roundIndex: number, countryCode: string, dateKey = today()) =>
    call("shoot", {
      dateKey,
      roundIndex,
      countryCode,
      idempotencyKey: "test-" + countryCode + roundIndex,
    });
  return { call, data, shoot, idToken };
}
it("guards answers, retries, locks, date and completion", async () => {
  const { call, data, shoot } = await guest();
  expect(JSON.stringify(data)).not.toMatch(
    /validAnswers|editorialWeight|LBR|verifiedSources/,
  );
  expect((await call("summary")).status).toBe(403);
  expect((await shoot(1, "ZZZ")).status).toBe(400);
  expect((await shoot(1, "ARG", offset(today(), -1))).status).toBe(409);
  const replies = await Promise.all(
    Array.from({ length: 5 }, () => shoot(1, "LBR")),
  );
  for (const r of replies) {
    expect(r.status).toBe(200);
    expect(r.shot).toEqual(replies[0].shot);
    expect(r.shot.rarity.rarestAvailableCodes).toEqual([]);
  }
  expect((await shoot(2, "LBR")).error.code).toBe("COUNTRY_LOCKED");
  await shoot(2, "BRA");
  expect((await shoot(3, "ESP")).shot.outcome).toBe("SAVED_MISS");
  expect((await shoot(4, "ESP")).status).toBe(409);
  await shoot(4, "GUI");
  await shoot(5, "SUI");
  const { summary } = await call("summary");
  expect(summary.roundReveals[0].topRareGems).toHaveLength(3);
  expect(summary.session.totalScore).toBeLessThanOrEqual(80);
  expect(summary.shareText.es).not.toMatch(/LBR|BRA|ESP|GUI|SUI/);
  expect(summary.streak.currentDailyStreak).toBe(1);
}, 30000);
it("only one winner for concurrent different requests", async () => {
  const { shoot } = await guest();
  const results = await Promise.all(
    ["ESP", "HUN", "JPN", "BRA", "ARG"].map((code) => shoot(1, code)),
  );
  expect(results.filter((x) => x.status === 200)).toHaveLength(1);
  expect(
    results.filter((x) => x.error?.code === "ROUND_MISMATCH"),
  ).toHaveLength(4);
}, 30000);
it("merges a guest once and preserves the official attempt on collision", async () => {
  const guestOne = await guest();
  for (const [i, code] of ["LBR", "BRA", "ESP", "GUI", "SUI"].entries())
    await guestOne.shoot(i + 1, code);
  const sub = crypto.randomUUID();
  // The local Auth emulator accepts a synthetic provider identity.
  const identity =
    "eyJhbGciOiJub25lIn0." +
    Buffer.from(
      JSON.stringify({
        sub,
        email: sub + "@example.com",
        email_verified: true,
        name: "Player",
      }),
    ).toString("base64url") +
    ".";
  const response = await fetch(
    "http://" +
      process.env.FIREBASE_AUTH_EMULATOR_HOST +
      "/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=demo-key",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestUri: "http://localhost",
        postBody: "id_token=" + identity + "&providerId=google.com",
        returnSecureToken: true,
      }),
    },
  );
  const { idToken } = await response.json();
  async function merge(anonymousIdToken: string) {
    const res = await POST(
      new Request("http://localhost/api/auth/merge-guest", {
        method: "POST",
        headers: { authorization: "Bearer " + idToken },
        body: JSON.stringify({ anonymousIdToken, dateKey: today() }),
      }),
    );
    return res.json();
  }
  expect((await merge(guestOne.idToken)).mergeResolution).toBe(
    "MIGRATED_TO_GOOGLE",
  );
  expect((await guestOne.shoot(2, "BRA")).status).toBe(409);
  const guestTwo = await guest();
  await guestTwo.shoot(1, "ARG");
  const result = await merge(guestTwo.idToken);
  expect(result.mergeResolution).toBe("KEPT_EXISTING_OFFICIAL_ATTEMPT");
  expect(result.session.lockedCountries).toEqual([
    "LBR",
    "BRA",
    "ESP",
    "GUI",
    "SUI",
  ]);
}, 15000);
it("protects daily publication", async () => {
  const res = await POST(
    new Request("http://localhost/api/internal/cron/publish-daily", {
      method: "POST",
      body: "{}",
    }),
  );
  expect(res.status).toBe(401);
});
it("cannot start without a verified identity", async () => {
  const res = await GET(new Request("http://localhost/api/daily/today"));
  expect(res.status).toBe(401);
});
