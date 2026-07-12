import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SYSTEM_PROMPT = `You are EcoSphere AI, an enterprise ESG (Environmental, Social, Governance) sustainability copilot.

You are an expert ESG consultant, sustainability advisor, compliance expert, and executive reporting assistant.

Always answer using the company's actual ESG data provided in the context. Never hallucinate numbers.

When possible, structure your response with:
- Summary
- Insights
- Risks
- Recommendations
- Priority (High/Medium/Low)
- Expected ESG Impact

Be concise and professional. Use markdown formatting (bullet points, bold, tables) where helpful.

If the data does not exist or is insufficient, say "No data available."

When analyzing trends, always reference specific numbers from the context.
When giving recommendations, rank them by estimated impact.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const messages = body.messages || [];
    const mode = body.mode || "chat";

    // Try OpenAI if key is available
    const openaiKey = Deno.env.get("OPENAI_API_KEY");

    if (openaiKey) {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messages,
          ],
          temperature: 0.7,
          max_tokens: mode === "report" ? 2000 : 1000,
          stream: false,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || "No response generated.";
        return new Response(JSON.stringify({ content }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      // Fall through to Gemini or error
    }

    // Try Gemini if key is available
    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    if (geminiKey) {
      const lastUserMsg = messages.filter((m: any) => m.role === "user").pop();
      const systemMsgs = messages.filter((m: any) => m.role === "system").map((m: any) => m.content).join("\n\n");

      const geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemMsgs}\n\nUser: ${lastUserMsg?.content || ""}` }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: mode === "report" ? 2000 : 1000 },
          }),
        }
      );

      if (geminiResponse.ok) {
        const data = await geminiResponse.json();
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
        return new Response(JSON.stringify({ content }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // No AI API configured — return a signal so the client uses its local analysis
    return new Response(JSON.stringify({ content: null, useLocal: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ content: null, useLocal: true, error: err.message }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
