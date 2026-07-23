import DonutChart from './DonutChart';
import { isOverdue } from '../data';

export default function Stats({ tasks }) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const byStatus = [
    { label: 'To do',       value: tasks.filter((t) => t.status === 'todo').length,     color: 'var(--st-todo)' },
    { label: 'In progress', value: tasks.filter((t) => t.status === 'progress').length, color: 'var(--st-progress)' },
    { label: 'Done',        value: done,                                                 color: 'var(--st-done)' },
  ];

  const byPriority = [
    { label: 'Low',    value: tasks.filter((t) => t.priority === 'low').length,    color: 'var(--pri-low)' },
    { label: 'Medium', value: tasks.filter((t) => t.priority === 'medium').length, color: 'var(--pri-medium)' },
    { label: 'High',   value: tasks.filter((t) => t.priority === 'high').length,   color: 'var(--pri-high)' },
  ];

  const overdueCount = tasks.filter(isOverdue).length;

  return (
    <div className="main-content">
      <div className="page-header fade-up">
        <div>
          <div className="page-title">Workload <em>review.</em></div>
          <div className="page-subtitle">Track team productivity and project progress.</div>
        </div>
      </div>

      <div className="stats-top fade-up fade-up-1">
        <div>
          <div className="completion-label">Completion rate</div>
          <div className="completion-number tabular">{pct}<span style={{ fontSize: '0.45em', color: 'var(--mute)' }}>%</span></div>
        </div>
        <div className="completion-sub">
          {done} of {total} tasks completed.
          {overdueCount > 0 && ` ${overdueCount} task${overdueCount === 1 ? '' : 's'} overdue.`}
        </div>
      </div>

      <div className="stats-charts fade-up fade-up-2">
        <ChartPanel title="By status" data={byStatus} />
        <ChartPanel title="By priority" data={byPriority} />
      </div>
    </div>
  );
}

function ChartPanel({ title, data }) {
  return (
    <div className="chart-panel">
      <div className="chart-title">{title}</div>
      <div className="donut-wrap">
        <DonutChart data={data} size={180} />
        <div className="donut-legend">
          {data.map((d) => (
            <div className="legend-item" key={d.label}>
              <div className="legend-dot" style={{ background: d.color }} />
              <span>{d.label}</span>
              <span className="legend-count">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
