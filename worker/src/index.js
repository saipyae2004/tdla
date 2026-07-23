/**
 * TDLA chat backend — Cloudflare Worker.
 * Verifies the caller's Firebase ID token, then proxies to the Google Gemini API.
 * The API key lives in a Worker secret (GEMINI_API_KEY), never in the client.
 */

const FIREBASE_PROJECT_ID = 'tdla-9f54f';
const MODEL = 'gemini-3.5-flash';
const MAX_MESSAGES = 12;
const MAX_TASKS = 100;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

/* ── Firebase ID token verification (RS256 via Google JWKS) ── */

let jwksCache = { keys: null, fetchedAt: 0 };

async function getGoogleKey(kid) {
  if (!jwksCache.keys || Date.now() - jwksCache.fetchedAt > 3600_000) {
    const res = await fetch(
      'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
    );
    jwksCache = { keys: (await res.json()).keys, fetchedAt: Date.now() };
  }
  return jwksCache.keys.find((k) => k.kid === kid);
}

function b64urlToBytes(s) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function verifyFirebaseToken(token) {
  try {
    const [h, p, sig] = token.split('.');
    const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(h)));
    const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(p)));

    const jwk = await getGoogleKey(header.kid);
    if (!jwk) return null;

    const key = await crypto.subtle.importKey(
      'jwk', jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false, ['verify'],
    );
    const valid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5', key,
      b64urlToBytes(sig),
      new TextEncoder().encode(`${h}.${p}`),
    );

    const now = Math.floor(Date.now() / 1000);
    if (
      !valid ||
      payload.exp < now ||
      payload.aud !== FIREBASE_PROJECT_ID ||
      payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}` ||
      !payload.sub
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

/* ── Prompt + tool ── */

const CREATE_TASK_DECLARATION = {
  name: 'create_task',
  description:
    "Create a new task in the user's workspace. Use when the user asks to add, create, or schedule a task.",
  parameters: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Short task title' },
      desc: { type: 'string', description: 'Optional longer description' },
      status: { type: 'string', enum: ['todo', 'progress', 'done'] },
      priority: { type: 'string', enum: ['low', 'medium', 'high'] },
      due: { type: 'string', description: 'Due date as YYYY-MM-DD, or empty string' },
      project: {
        type: 'string',
        description: 'Exact name of an existing project, or empty string',
      },
    },
    required: ['title'],
  },
};

function buildSystemPrompt(tasks, projects) {
  const today = new Date().toISOString().slice(0, 10);
  const projectNames = projects.map((p) => p.name).join(', ') || 'none';
  const taskLines = tasks
    .slice(0, MAX_TASKS)
    .map(
      (t) =>
        `- "${t.title}" [status: ${t.status}, priority: ${t.priority}, due: ${
          t.due || 'none'
        }, project: ${t.project || 'none'}]`,
    )
    .join('\n');

  return `You are the TDLA assistant, embedded in a task management app.
Today's date is ${today}.

The user's projects: ${projectNames}

The user's current tasks:
${taskLines || '(no tasks yet)'}

Rules:
- Answer questions about the user's tasks and projects using ONLY the data above.
- When the user asks to create a task, use the create_task tool. Infer sensible
  values (e.g. "by Friday" -> the actual date). Default status "todo",
  priority "medium". Only use project names that exist.
- Keep answers short and direct. No markdown headers.
- If asked something unrelated to tasks, answer briefly but steer back to the workspace.`;
}

/* ── Handler ── */

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }
    if (request.method !== 'POST') {
      return json({ error: 'POST only' }, 405);
    }

    const authHeader = request.headers.get('Authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const user = token ? await verifyFirebaseToken(token) : null;
    if (!user) return json({ error: 'You must be signed in.' }, 401);

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Invalid JSON body.' }, 400);
    }

    const { messages, tasks = [], projects = [] } = body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return json({ error: 'messages must be a non-empty array.' }, 400);
    }
    const safeMessages = messages
      .slice(-MAX_MESSAGES)
      .filter(
        (m) =>
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.length > 0 &&
          m.content.length <= 4000,
      )
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
    if (safeMessages.length === 0) {
      return json({ error: 'No valid messages provided.' }, 400);
    }

    const apiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'x-goog-api-key': env.GEMINI_API_KEY,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildSystemPrompt(tasks, projects) }],
          },
          contents: safeMessages,
          tools: [{ functionDeclarations: [CREATE_TASK_DECLARATION] }],
          generationConfig: { maxOutputTokens: 1024 },
        }),
      },
    );

    if (!apiRes.ok) {
      console.error('Gemini API error:', apiRes.status, await apiRes.text());
      const msg =
        apiRes.status === 429
          ? 'Rate limit reached — wait a minute and try again.'
          : 'The assistant is unavailable right now.';
      return json({ error: msg }, 502);
    }

    const data = await apiRes.json();
    const parts = data.candidates?.[0]?.content?.parts ?? [];

    const reply = parts
      .filter((p) => p.text)
      .map((p) => p.text)
      .join('\n')
      .trim();

    const actions = parts
      .filter((p) => p.functionCall?.name === 'create_task')
      .map((p) => {
        const args = p.functionCall.args || {};
        return {
          type: 'create_task',
          task: {
            title: String(args.title || '').slice(0, 200),
            desc: String(args.desc || '').slice(0, 1000),
            status: ['todo', 'progress', 'done'].includes(args.status)
              ? args.status
              : 'todo',
            priority: ['low', 'medium', 'high'].includes(args.priority)
              ? args.priority
              : 'medium',
            due: /^\d{4}-\d{2}-\d{2}$/.test(args.due) ? args.due : '',
            project: String(args.project || ''),
          },
        };
      });

    return json({ reply, actions });
  },
};

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  });
}
