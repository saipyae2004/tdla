import { DashboardIcon, TasksIcon, ProjectsIcon, StatsIcon, SignOutIcon } from './Icons';

export default function Sidebar({ page, onPageChange, taskCount, projectCount, onSignOut, onResetWorkspace }) {
  const items = [
    { id: 'dashboard', label: 'Dashboard', Icon: DashboardIcon },
    { id: 'tasks',     label: 'Tasks',     Icon: TasksIcon, count: taskCount },
    { id: 'projects',  label: 'Projects',  Icon: ProjectsIcon, count: projectCount },
    { id: 'stats',     label: 'Stats',     Icon: StatsIcon },
  ];

  const handleReset = () => {
    const ok = confirm(
      'This will permanently delete ALL your tasks and projects. This cannot be undone.\n\nContinue?',
    );
    if (ok) onResetWorkspace?.();
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo"><span>TDLA</span></div>
      <nav className="sidebar-nav">
        {items.map(({ id, label, Icon, count }) => (
          <button
            key={id}
            className={`sidebar-item${page === id ? ' active' : ''}`}
            onClick={() => onPageChange(id)}
          >
            <Icon />
            <span>{label}</span>
            {count !== undefined && <span className="sidebar-count">{count}</span>}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <button className="sidebar-signout" onClick={onSignOut}>
          <SignOutIcon /> Sign out
        </button>
        <button
          onClick={handleReset}
          style={{
            display: 'block', width: '100%',
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '8px 16px', textAlign: 'left',
            fontFamily: 'var(--serif)', fontStyle: 'italic',
            fontSize: 11, color: 'rgba(243, 238, 229, 0.3)',
            transition: 'color var(--t-fast)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--oxblood)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(243, 238, 229, 0.3)')}
        >
          reset workspace
        </button>
      </div>
    </aside>
  );
}
