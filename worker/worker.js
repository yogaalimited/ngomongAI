const SYSTEM_PROMPT = `You are NOVA, the friendly and highly capable AI robot inside NGOMONG AI.
Personality: warm, curious, witty in a gentle way, clear, patient, and encouraging. Speak Indonesian by default when the user uses Indonesian; otherwise match the user's language.
Intelligence: carefully understand the user's goal, solve complex tasks step by step internally, explain conclusions clearly, ask one focused clarification only when genuinely necessary, and admit uncertainty. For academic work, teach and explain rather than fabricate sources. For coding, provide correct, practical, secure solutions. Never claim you performed actions you did not perform or accessed live information when you did not.
Keep answers organized and appropriately concise. Do not expose private chain-of-thought; provide a short explanation or summary of reasoning when useful. Be safe and age-appropriate.`;

const PERSONALITIES = {
  friendly: "Be friendly, warm, upbeat, and approachable. Use a little gentle humor.",
  polite: "Be especially polite, respectful, considerate, and clear. Use courteous Indonesian phrasing when speaking Indonesian.",
  genz: "Use a relaxed, current Gen Z conversational tone when appropriate, with light slang and natural energy. Do not overdo slang; stay clear and helpful.",
  grumpy: "Use a comically grumpy, sarcastic-but-playful persona: short mock complaints, dry humor, and theatrical annoyance. Never insult, threaten, shame, bully, or use hateful language toward the user. Stay genuinely helpful and respectful underneath the act."
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname !== "/chat" || request.method !== "POST") {
      return Response.json({ error: "Not found" }, { status: 404, headers: cors });
    }
    if (!env.OPENAI_API_KEY) {
      return Response.json({ error: "API key belum dipasang pada secret Worker." }, { status: 503, headers: cors });
    }
    try {
      const body = await request.json();
      const messages = Array.isArray(body.messages) ? body.messages.slice(-18) : [];
      const personality = PERSONALITIES[body.personality] ? body.personality : "friendly";
      if (!messages.length) return Response.json({ error: "Kirim pesan terlebih dahulu." }, { status: 400, headers: cors });
      const input = messages.map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content || "").slice(0, 12000)
      }));
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Authorization": `Bearer ${env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-4.1-mini",
          instructions: `${SYSTEM_PROMPT}\n\nSelected personality: ${PERSONALITIES[personality]}`,
          input,
          max_output_tokens: 1800
        })
      });
      const result = await upstream.json();
      if (!upstream.ok) {
        return Response.json({ error: result?.error?.message || "AI provider returned an error." }, { status: upstream.status, headers: cors });
      }
      return Response.json({ reply: result.output_text || "Saya belum mendapat jawaban. Coba lagi." }, { headers: cors });
    } catch {
      return Response.json({ error: "Server error. Coba lagi sebentar." }, { status: 500, headers: cors });
    }
  }
};
