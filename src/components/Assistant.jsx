import { useEffect, useRef, useState } from 'react';
import { auth } from '../firebase';
import { ChatIcon } from './Icons';

// Your deployed Cloudflare Worker URL (from `npx wrangler deploy`)
const CHAT_URL = 'https://tdla-chat.saipyae2004.workers.dev';

const GREETING = {
  role: 'assistant',
  content: 'Ask me about your tasks — or tell me to create one. e.g. "What’s due this week?" or "Add a high-priority task to finish the report by Friday."',
};

export default function Assistant({ tasks, projects, onCreateTask }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, open]);

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;

    const next = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    setBusy(true);

    try {
      // compact context: only what the model needs
      const taskContext = tasks.map((t) => ({
        title: t.title, status: t.status, priority: t.priority,
        due: t.due, project: projects.find((p) => p.id === t.project)?.name || '',
      }));
      const projectContext = projects.map((p) => ({ name: p.name }));

      const token = await auth.currentUser.getIdToken();
      const res = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          // strip the local greeting; send only real turns
          messages: next.filter((m) => m !== GREETING),
          tasks: taskContext,
          projects: projectContext,
        }),
      });
      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`HTTP ${res.status}: ${errBody.slice(0, 300)}`);
      }
      const data = await res.json();

      const notes = [];
      for (const action of data.actions ?? []) {
        if (action.type === 'create_task') {
          const match = projects.find(
            (p) => p.name.toLowerCase() === action.task.project.toLowerCase(),
          );
          await onCreateTask({ ...action.task, project: match?.id ?? null });
          notes.push(`Created task “${action.task.title}”`);
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || (notes.length ? 'Done.' : '…'),
          notes,
        },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Something went wrong: ${err.message}`,
          error: true,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        className="assistant-fab"
        aria-label={open ? 'Close assistant' : 'Open assistant'}
        onClick={() => setOpen(!open)}
      >
        {open ? '×' : <ChatIcon width={22} height={22} />}
      </button>

      {open && (
        <div className="assistant-panel">
          <div className="assistant-header">
            <span className="assistant-title">Assistant</span>
            <span className="assistant-sub">knows your workspace</span>
          </div>

          <div className="assistant-messages" ref={scrollRef}>
            {messages.map((m, i) => (
              <div key={i} className={`assistant-msg ${m.role}${m.error ? ' error' : ''}`}>
                {m.content}
                {m.notes?.map((n, j) => (
                  <div key={j} className="assistant-note">{'✓'} {n}</div>
                ))}
              </div>
            ))}
            {busy && <div className="assistant-msg assistant thinking">thinking{'…'}</div>}
          </div>

          <form className="assistant-input-row" onSubmit={send}>
            <input
              className="assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask or create a task&#8230;"
              disabled={busy}
            />
            <button className="assistant-send" type="submit" disabled={busy || !input.trim()}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
