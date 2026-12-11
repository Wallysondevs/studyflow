import OpenAI from "openai";
import { buildDemoProgram } from "@/lib/demo-lang";
import { systemPrompt, userPrompt } from "@/lib/prompts";
import { LEVELS, SCREENS, type GenerateInput, type Level, type Screen } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function clamp(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function parseInput(body: unknown): GenerateInput | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  if (!SCREENS.includes(record.screen as Screen)) return null;
  if (!LEVELS.includes(record.level as Level)) return null;
  const topic = typeof record.topic === "string" ? record.topic.replace(/\s+/g, " ").trim().slice(0, 160) : "";
  if (!topic) return null;
  const weeks = clamp(Number(record.weeks), 2, 8);
  const hoursPerWeek = clamp(Number(record.hoursPerWeek), 2, 12);
  const targetHours =
    record.targetHours == null || record.targetHours === ""
      ? undefined
      : clamp(Number(record.targetHours), 2, 12);
  const moduleId = typeof record.moduleId === "string" ? record.moduleId.slice(0, 48) : undefined;
  const moduleTitle =
    typeof record.moduleTitle === "string"
      ? record.moduleTitle.replace(/\s+/g, " ").trim().slice(0, 160)
      : undefined;
  return {
    screen: record.screen as Screen,
    level: record.level as Level,
    topic,
    weeks,
    hoursPerWeek,
    targetHours,
    moduleId,
    moduleTitle,
    demo: record.demo === true,
  };
}

function extractProgram(raw: string) {
  const stripped = raw.replace(/```[a-zA-Z-]*\n?/g, "").replace(/```/g, "");
  const match = stripped.search(/(^|\n)[A-Za-z_][A-Za-z0-9_]*\s*=/);
  if (match < 0) return "";
  const start = stripped[match] === "\n" ? match + 1 : match;
  return stripped.slice(start).replace(/^\s+/, "");
}

function delay(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The request was not valid JSON." }, { status: 400 });
  }
  const input = parseInput(body);
  if (!input) {
    return Response.json({ error: "Add a topic, level, timeline, and weekly hours." }, { status: 400 });
  }

  const hasKey = Boolean(process.env.OPENAI_API_KEY);
  const useDemo = !hasKey || input.demo === true;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (chunk: string) => {
        if (!chunk || request.signal.aborted) return;
        controller.enqueue(encoder.encode(chunk));
      };
      try {
        if (useDemo) {
          const program = buildDemoProgram(input);
          const lines = program.split("\n");
          const pause = input.screen === "roadmap" ? 90 : 140;
          for (let index = 0; index < lines.length; index += 1) {
            if (request.signal.aborted) break;
            send(index === 0 ? `${lines[index]}\n` : `${lines[index]}\n`);
            if (index < lines.length - 1) await delay(pause, request.signal);
          }
          return;
        }

        const client = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
          baseURL: process.env.OPENAI_BASE_URL || undefined,
        });
        const tokenLimit = process.env.OPENAI_BASE_URL
          ? { max_tokens: 5000 }
          : { max_completion_tokens: 5000 };
        const completion = await client.chat.completions.create({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          stream: true,
          temperature: 0.4,
          ...tokenLimit,
          messages: [
            { role: "system", content: systemPrompt(input.screen) },
            { role: "user", content: userPrompt(input) },
          ],
        });
        let raw = "";
        let sent = "";
        for await (const chunk of completion) {
          if (request.signal.aborted) break;
          const token = chunk.choices[0]?.delta?.content ?? "";
          if (!token) continue;
          raw += token;
          const program = extractProgram(raw);
          if (program.startsWith(sent) && program.length > sent.length) {
            send(program.slice(sent.length));
            sent = program;
          }
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "unknown error";
        console.error("StudyFlow generate failed:", message);
        if (!request.signal.aborted) {
          send("");
        }
      } finally {
        try {
          controller.close();
        } catch {
          // The client may already have aborted the stream.
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
      "X-StudyFlow-Mode": useDemo ? "demo" : "live",
    },
  });
}
