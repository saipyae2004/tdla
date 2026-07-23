import { useState } from 'react';
import { SearchIcon } from './Icons';
import TaskCard from './TaskCard';

export default function Tasks({ tasks, projects, onNewTask, onEditTask, onUpdateTask, onDeleteTask }) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterProject, setFilterProject] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  const filtered = tasks.filter((t) => {
    if (search) {
      const q = search.toLowerCase();
      const hit = t.title.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q);
      if (!hit) return false;
    }
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterProject !== 'all' && t.project !== filterProject) return false;
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    return true;
  });

  const projectById = (id) => projects.find((p) => p.id === id);
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  return (
    <div className="main-content">
      <div className="page-header fade-up">
        <div>
          <div className="page-title">Open <em>tasks.</em></div>
          <div className="page-subtitle">{tasks.length} total — {doneCount} completed.</div>
        </div>
        <button className="top-btn" onClick={onNewTask}>New task</button>
      </div>

      <div className="filter-bar fade-up fade-up-1">
        <div className="search-input-wrap">
          <span className="search-icon"><SearchIcon /></span>
          <input
            className="search-input"
            placeholder="Search by title or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">All status</option>
          <option value="todo">To do</option>
          <option value="progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <select className="filter-select" value={filterProject} onChange={(e) => setFilterProject(e.target.value)}>
          <option value="all">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select className="filter-select" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
          <option value="all">All priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div className="tasks-grid fade-up fade-up-2">
        {filtered.length === 0 ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px 0', color: 'var(--mute)', fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 16 }}>
            No tasks match your filters.
          </div>
        ) : (
          filtered.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              project={projectById(task.project)}
              onEdit={onEditTask}
              onUpdate={onUpdateTask}
              onDelete={onDeleteTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
