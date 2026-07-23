import { badgeClass, badgeLabel, formatDueDate, isOverdue } from '../data';

const STATUS_CYCLE = { todo: 'progress', progress: 'done', done: 'todo' };

export default function TaskCard({ task, project, onEdit, onUpdate, onDelete }) {
  const overdue = isOverdue(task);

  const toggleDone = (e) => {
    e.stopPropagation();
    onUpdate(task.id, { status: task.status === 'done' ? 'todo' : 'done' });
  };

  const cycleStatus = (e) => {
    e.stopPropagation();
    onUpdate(task.id, { status: STATUS_CYCLE[task.status] });
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (confirm(`Delete "${task.title}"?`)) onDelete(task.id);
  };

  return (
    <div
      className={`task-card${task.status === 'done' ? ' done-card' : ''}`}
      onClick={() => onEdit(task)}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <button
          onClick={toggleDone}
          title={task.status === 'done' ? 'Mark as to do' : 'Mark as done'}
          style={{
            width: 18, height: 18,
            border: `1px solid ${task.status === 'done' ? 'var(--ink)' : 'var(--mute)'}`,
            background: task.status === 'done' ? 'var(--ink)' : 'transparent',
            cursor: 'pointer', flexShrink: 0, padding: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--paper)', fontSize: 11, marginTop: 4,
            borderRadius: 0,
          }}
        >
          {task.status === 'done' && '✓'}
        </button>

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className={`task-card-title${task.status === 'done' ? ' done' : ''}`}>
            {task.title}
          </div>
          {task.desc && <div className="task-card-desc">{task.desc}</div>}
        </div>

        <button
          onClick={handleDelete}
          title="Delete task"
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--mute-soft)', padding: 0, fontSize: 14,
            flexShrink: 0, fontFamily: 'var(--serif)', fontStyle: 'italic',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--oxblood)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--mute-soft)')}
        >
          remove
        </button>
      </div>

      <div className="task-card-badges">
        <span
          className={`badge ${badgeClass(task.status)}`}
          onClick={cycleStatus}
          title="Click to change status"
          style={{ cursor: 'pointer' }}
        >
          {badgeLabel(task.status)}
        </span>
        <span className={`badge badge-${task.priority}`}>
          {task.priority}
        </span>
        {overdue && <span className="badge badge-overdue">Overdue</span>}
      </div>

      <div className="task-card-meta">
        <span style={{ color: overdue ? 'var(--oxblood)' : undefined }}>
          {formatDueDate(task.due)}
        </span>
        {project && (
          <span>
            <span className="task-dot" style={{ background: project.color }} />
            {project.name}
          </span>
        )}
        {task.assignee && <span>@{task.assignee.split('@')[0]}</span>}
      </div>
    </div>
  );
}
