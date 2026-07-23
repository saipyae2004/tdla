import { useState } from 'react';
import { CloseIcon } from './Icons';

const emptyTask = {
  title: '', desc: '', status: 'todo', priority: 'medium',
  due: '', project: '', assignee: '',
};

export default function TaskModal({ task, projects, onClose, onSave }) {
  const [form, setForm] = useState(() =>
    task ? { ...emptyTask, ...task, project: task.project ?? '' } : emptyTask,
  );

  const isEditing = Boolean(task);
  const update = (key, value) => setForm({ ...form, [key]: value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({
      ...form,
      project: form.project || null,
    });
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{isEditing ? 'Edit task' : 'New task'}</div>
          <button className="modal-close" onClick={onClose}><CloseIcon /></button>
        </div>
        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Task title</label>
            <input
              className="form-input"
              placeholder="e.g. Design homepage mockup"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-input form-textarea"
              placeholder="Add task details…"
              value={form.desc}
              onChange={(e) => update('desc', e.target.value)}
            />
          </div>

          <div className="modal-row">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-input filter-select"
                style={{ padding: '12px 14px' }}
                value={form.status}
                onChange={(e) => update('status', e.target.value)}
              >
                <option value="todo">To do</option>
                <option value="progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-input filter-select"
                style={{ padding: '12px 14px' }}
                value={form.priority}
                onChange={(e) => update('priority', e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="modal-row">
            <div className="form-group">
              <label className="form-label">Due date</label>
              <input
                className="form-input"
                type="date"
                value={form.due}
                onChange={(e) => update('due', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Project</label>
              <select
                className="form-input filter-select"
                style={{ padding: '12px 14px' }}
                value={form.project}
                onChange={(e) => update('project', e.target.value)}
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Assign to (email)</label>
            <input
              className="form-input"
              type="email"
              placeholder="colleague@company.com"
              value={form.assignee}
              onChange={(e) => update('assignee', e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-create">
              {isEditing ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
