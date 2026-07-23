import { badgeClass, badgeLabel, isOverdue, formatDueDate } from '../data';

export default function Dashboard({ tasks, onNewTask, onViewAllTasks }) {
  const todo = tasks.filter((t) => t.status === 'todo').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const progress = tasks.filter((t) => t.status === 'progress').length;
  const overdue = tasks.filter(isOverdue).length;

  const upcoming = tasks.filter((t) => t.status !== 'done').slice(0, 4);
  const recent = tasks.slice(0, 6);
  const completionPct = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;

  const now = new Date();
  const day = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const hour = now.getHours();
  const greeting = hour < 12 ? 'good morning' : hour < 18 ? 'good afternoon' : 'good evening';

  const statData = [
    { label: 'Open tasks',  value: todo,     meta: `${progress} active right now` },
    { label: 'Completed',   value: done,     meta: `${completionPct}% of total` },
    { label: 'In progress', value: progress, meta: progress > 0 ? 'currently underway' : 'nothing in motion' },
    { label: 'Overdue',     value: overdue,  meta: overdue > 0 ? 'needs attention' : 'all clear' },
  ];

  return (
    <div className="main-content">
      <div className="page-header fade-up">
        <div>
          <div className="page-title">Team <em>dashboard.</em></div>
          <div className="page-subtitle">{day} · {greeting}.</div>
        </div>
        <button className="top-btn" onClick={onNewTask}>New task</button>
      </div>

      <div className="stat-cards fade-up fade-up-1">
        {statData.map((s, i) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-card-top">
              <div className="stat-label">{s.label}</div>
              <div className="stat-icon">No. {String(i + 1).padStart(2, '0')}</div>
            </div>
            <div>
              <div className="stat-number tabular">{s.value}</div>
              <div className="stat-meta">— {s.meta}.</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-panels fade-up fade-up-2">
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Upcoming & overdue</div>
            <button className="panel-link" onClick={onViewAllTasks}>view all →</button>
          </div>
          {upcoming.length === 0 ? (
            <div style={{ padding: '24px 0', color: 'var(--mute)', fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 14 }}>
              Nothing pending — great work.
            </div>
          ) : (
            upcoming.map((t) => (
              <div className="task-row" key={t.id}>
                <span className={`badge ${badgeClass(t.status)}`}>{badgeLabel(t.status)}</span>
                <div className="task-name">{t.title}</div>
                <div className={`task-date${isOverdue(t) ? ' overdue' : ''}`}>{formatDueDate(t.due)}</div>
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Recent activity</div>
            <button className="panel-link" onClick={onViewAllTasks}>view all →</button>
          </div>
          {recent.map((t) => (
            <div className="task-row" key={t.id}>
              <div className="task-dot" style={{ background: t.status === 'done' ? 'var(--st-done)' : t.status === 'progress' ? 'var(--st-progress)' : 'var(--st-todo)' }} />
              <div className={`task-name${t.status === 'done' ? ' done' : ''}`}>{t.title}</div>
              <span className={`badge ${badgeClass(t.status)}`}>{badgeLabel(t.status)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
