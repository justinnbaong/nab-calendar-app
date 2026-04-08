import { useState, useRef, useEffect } from 'react';
import styles from './AIChat.module.css';

const SUGGESTIONS = [
  'What\'s on the schedule this week?',
  'Schedule a meeting for tomorrow at 10am',
  'Show me all high priority tasks',
  'Add a new team member',
];

export default function AIChat({ people, tasks, onApplyActions }) {
  const [open,     setOpen]     = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '👋 Hi! I\'m your AI scheduling assistant. I can create tasks, assign them to your team, and help manage your calendar. What would you like to do?' }
  ]);
  const [input,    setInput]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  async function send(text) {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;
    setInput('');

    const newMessages = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      // Only send non-assistant messages to the API (strip the greeting)
      const apiMessages = newMessages
        .filter((m, i) => !(i === 0 && m.role === 'assistant'))
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, people, tasks }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const { reply, actions } = await res.json();

      setMessages(prev => [...prev, { role: 'assistant', content: reply, actions }]);

      // Apply calendar actions
      if (actions?.length) onApplyActions(actions);

    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Sorry, something went wrong: ${err.message}. Make sure your ANTHROPIC_API_KEY is set in Vercel.`,
      }]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }

  // Summarise actions taken
  function actionSummary(actions) {
    if (!actions?.length) return null;
    return actions
      .filter(a => a.result?.ok)
      .map(a => {
        if (a.tool === 'create_task') return `✅ Created "${a.result.task.title}"`;
        if (a.tool === 'update_task') return `✏️ Updated "${a.result.task.title}"`;
        if (a.tool === 'delete_task') return `🗑️ Deleted task`;
        if (a.tool === 'add_person')  return `👤 Added ${a.result.person.name}`;
        return null;
      })
      .filter(Boolean);
  }

  return (
    <>
      {/* Floating button */}
      <button
        className={`${styles.fab} ${open ? styles.fabOpen : ''}`}
        onClick={() => setOpen(v => !v)}
        title="AI Assistant"
        aria-label="Open AI assistant"
      >
        {open ? '✕' : '✨'}
      </button>

      {/* Chat panel */}
      {open && (
        <div className={styles.panel}>
          {/* Header */}
          <div className={styles.header}>
            <span className={styles.headerIcon}>✨</span>
            <div>
              <div className={styles.headerTitle}>AI Assistant</div>
              <div className={styles.headerSub}>Powered by Claude</div>
            </div>
            <button className={styles.closeBtn} onClick={() => setOpen(false)}>✕</button>
          </div>

          {/* Messages */}
          <div className={styles.messages}>
            {messages.map((m, i) => {
              const summary = m.role === 'assistant' ? actionSummary(m.actions) : null;
              return (
                <div key={i} className={`${styles.msg} ${m.role === 'user' ? styles.userMsg : styles.aiMsg}`}>
                  {m.role === 'assistant' && <span className={styles.aiAvatar}>✨</span>}
                  <div className={styles.msgBody}>
                    <div className={styles.msgText}>{m.content}</div>
                    {summary?.length > 0 && (
                      <div className={styles.actions}>
                        {summary.map((s, j) => <div key={j} className={styles.actionChip}>{s}</div>)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className={`${styles.msg} ${styles.aiMsg}`}>
                <span className={styles.aiAvatar}>✨</span>
                <div className={styles.msgBody}>
                  <div className={styles.typing}>
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Suggestions (only show when no user messages yet) */}
          {messages.length === 1 && (
            <div className={styles.suggestions}>
              {SUGGESTIONS.map(s => (
                <button key={s} className={styles.suggestion} onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className={styles.inputRow}>
            <textarea
              ref={inputRef}
              className={styles.input}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything about your schedule…"
              rows={1}
              disabled={loading}
            />
            <button
              className={styles.sendBtn}
              onClick={() => send()}
              disabled={!input.trim() || loading}
              aria-label="Send"
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
}
