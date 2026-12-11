export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const apiKey = context.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Missing server API key' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const upstream = await fetch('https://openrouter.ai', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': context.request.headers.get('Origin') || 'https://pages.dev',
        'X-Title': 'AI Study Helper',
      },
      body: JSON.stringify({
        model: body.model || 'openrouter/free',
        messages: body.messages,
        stream: Boolean(body.stream),
        temperature: body.temperature ?? 0.4,
      }),
    });

    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('Content-Type') || 'application/json',
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
