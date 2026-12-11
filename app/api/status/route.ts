export const dynamic = "force-dynamic";

export function GET() {
  const live = Boolean(process.env.OPENAI_API_KEY);
  return Response.json({
    live,
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    endpoint: process.env.OPENAI_BASE_URL ? "custom" : "default",
  });
}
