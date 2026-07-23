export default function Projects({ projects, tasks, onNewProject, onDeleteProject }) {
  const handleDelete = (e, project) => {
    e.stopPropagation();
    const taskCount = tasks.filter((t) => t.project === project.id).length;
    const msg = taskCount > 0
      ? `Delete "${project.name}"? ${taskCount} task${taskCount === 1 ? '' : 's'} will be unassigned from this project.`
      : `Delete "${project.name}"?`;
    if (confirm(msg)) onDeleteProject(project.id);
  };

  return (
    <div className="main-content">
      <div className="page-header fade-up">
        <div>
          <div className="page-title">Project <em>directory.</em></div>
          <div className="page-subtitle">Organize tasks by project or team.</div>
        </div>
        <button className="top-btn" onClick={onNewProject}>New project</button>
      </div>

      <div className="projects-grid fade-up fade-up-1">
        {projects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--mute)', fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 16 }}>
            No projects yet — create your first one.
          </div>
        ) : (
          projects.map((p, i) => {
            const count = tasks.filter((t) => t.project === p.id).length;
            const doneCount = tasks.filter((t) => t.project === p.id && t.status === 'done').length;
            return (
              <div className="project-card" key={p.id} style={{ animationDelay: `${i * 60}ms` }}>
                <div className="project-color-dot">
                  <div style={{ background: p.color }} />
                </div>
                <div className="project-name">{p.name}</div>
                <div className="project-count">
                  {count} task{count === 1 ? '' : 's'}{count > 0 && ` — ${doneCount} done`}
                </div>
                <button
                  onClick={(e) => handleDelete(e, p)}
                  title="Delete project"
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--mute-soft)', padding: 0,
                    fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 14,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--oxblood)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--mute-soft)')}
                >
                  remove
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
