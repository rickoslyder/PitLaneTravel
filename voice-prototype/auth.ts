export function requireKey() {
  const key = process.env.FISH_API_KEY;
  if (!key) throw Error("Live mode requires FISH_API_KEY on the server.");
  return key;
}
export function endpoint() {
  const url = new URL(
    process.env.REALTIME_URL || "wss://api.fish.audio/v1/realtime",
  );
  if (url.protocol !== "wss:" || url.username || url.password)
    throw Error("Expected a secure realtime URL");
  url.searchParams.set(
    "model",
    process.env.REALTIME_MODEL || "realtime-1-mini",
  );
  return url.href;
}
export async function mint(origin?: string) {
  const key = requireKey();
  const response = await fetch("https://api.fish.audio/v1/auth/tokens", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      scopes: ["realtime:write"],
      ttl_seconds: 30,
      max_session_duration_seconds: origin ? 300 : 60,
      allowed_origins: origin ? [origin] : undefined,
    }),
  });
  if (!response.ok)
    throw Error(
      `Mint HTTP ${response.status} — check tokens:mint and realtime:write`,
    );
  const { token } = await response.json();
  if (
    typeof token !== "string" ||
    !token.startsWith("ek-fish-") ||
    token.includes(key)
  )
    throw Error("Invalid token response");
  return token;
}
