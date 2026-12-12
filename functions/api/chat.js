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

    const endpoint = ['https:/', 'openrouter.ai', 'api', 'v1', 'chat', 'completions'].join('/');

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': context.request.headers.get('Origin') || 'https://pages.dev',
        'X-Title': 'StepWise Tutor',
      },
      body: JSON.stringify({
        model: body.model || 'openrouter/free',
        messages: body.messages,
        temperature: body.temperature ?? 0.4,
      }),
    });

    const data = await upstream.text();
    return new Response(data, {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
