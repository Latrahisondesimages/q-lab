/*
 * OpenRouter AI 프록시
 * 이유: API 키를 브라우저에 노출하지 않기 위해
 * 브라우저 → 이 서버 → OpenRouter → 응답 → 브라우저
 */
export async function POST(request) {
  const { model, messages, maxTokens } = await request.json();

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.OPENROUTER_KEY}`, // NEXT_PUBLIC 아님! 서버만 접근
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: maxTokens || 500,
      temperature: 0.3,
    }),
  });

  const data = await res.json();
  return Response.json(data);
}