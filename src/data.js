export const PROJECT_COLORS = [
  "#2d6a4f", "#1a4a7a", "#7c3aed", "#b5770d", "#c0392b", "#0891b2",
  "#059669", "#d946ef", "#f59e0b", "#6366f1", "#64748b", "#ec4899",
];

export const INITIAL_PROJECTS = [
  { id: 1, name: "Engineering", color: "#2d6a4f", emoji: "⚙️" },
  { id: 2, name: "Marketing",   color: "#1a4a7a", emoji: "📢" },
  { id: 3, name: "Design",      color: "#7c3aed", emoji: "🎨" },
  { id: 4, name: "HR",          color: "#b5770d", emoji: "👥" },
  { id: 5, name: "Finance",     color: "#c0392b", emoji: "💰" },
];

const today = new Date();
const daysFromNow = (n) => {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10); // "YYYY-MM-DD"
};

export const INITIAL_TASKS = [
  { id: 1, title: "Q3 roadmap review",       desc: "Review and finalize the product roadmap",           status: "done",     priority: "high",   due: daysFromNow(-2), project: 1, assignee: "alex@tdla.io" },
  { id: 2, title: "Update brand guidelines", desc: "Refresh color palette and typography rules",        status: "progress", priority: "medium", due: daysFromNow(4),  project: 3, assignee: "sara@tdla.io" },
  { id: 3, title: "Prepare quarterly report",desc: "Compile Q2 sales data and presentation slides",     status: "done",     priority: "high",   due: daysFromNow(0),  project: 2, assignee: "" },
  { id: 4, title: "Onboard new engineer",    desc: "Set up accounts and run orientation session",       status: "todo",     priority: "medium", due: daysFromNow(1),  project: 1, assignee: "ops@tdla.io" },
  { id: 5, title: "Send invoice to client",  desc: "",                                                  status: "todo",     priority: "high",   due: daysFromNow(-1), project: 5, assignee: "" },
  { id: 6, title: "Design homepage mockup",  desc: "First iteration of the new landing page",           status: "progress", priority: "medium", due: daysFromNow(5),  project: 3, assignee: "sara@tdla.io" },
  { id: 7, title: "Payroll processing",      desc: "Run May payroll for all departments",               status: "done",     priority: "high",   due: daysFromNow(-5), project: 5, assignee: "" },
  { id: 8, title: "Social media calendar",   desc: "Plan posts for June across all channels",           status: "todo",     priority: "low",    due: daysFromNow(8),  project: 2, assignee: "" },
  { id: 9, title: "Team building event",     desc: "Coordinate venue and activities for Q3 offsite",    status: "todo",     priority: "low",    due: daysFromNow(21), project: 4, assignee: "hr@tdla.io" },
];

export const FEATURES = [
  { icon: "📋", name: "Task management",    desc: "Create, assign, and track tasks across your entire organization with full status visibility." },
  { icon: "🗂️", name: "Project categories", desc: "Organize work into projects and categories. Color-code teams for instant visual clarity." },
  { icon: "👥", name: "Team collaboration", desc: "Assign tasks to colleagues, tag team members, and keep everyone aligned in real time." },
  { icon: "📊", name: "Analytics dashboard",desc: "Monitor completion rates, workload distribution, and team productivity at a glance." },
  { icon: "🔍", name: "Search & filter",    desc: "Instantly find any task by status, priority, project, or assignee with powerful filters." },
  { icon: "📅", name: "Due date tracking",  desc: "Never miss a deadline. Set due dates, get overdue alerts, and schedule with confidence." },
];

export const FAQS = [
  { q: "Is TDLA suitable for large enterprises?",     a: "Yes. TDLA is built specifically for company use. It supports multi-team structures, role-based access, and administrative controls for organizations of any size." },
  { q: "How does the onboarding process work?",       a: "New users go through a guided 3-step setup: personal info, company details, and workspace preferences. You're ready to work in under 2 minutes." },
  { q: "Can I assign tasks to multiple team members?",a: "Absolutely. Each task can be assigned to a colleague via email. Future updates will support multi-assignee and full team tagging." },
  { q: "Is my company data secure?",                  a: "Security is foundational. All data is encrypted in transit and at rest. We follow enterprise-grade security practices and regular audits." },
  { q: "What happens when I exceed my team plan?",    a: "We'll notify you before you hit any limits. Upgrading your plan takes one click and applies instantly — no data loss, no interruption." },
];

export const badgeClass = (status) =>
  status === "done" ? "badge-done" :
  status === "progress" ? "badge-progress" : "badge-todo";

export const badgeLabel = (status) =>
  status === "done" ? "Done" :
  status === "progress" ? "In progress" : "To do";

export const statusColor = (status) =>
  status === "done" ? "#2d6a4f" :
  status === "progress" ? "#1a4a7a" : "#9e9b92";

export const formatDueDate = (iso) => {
  if (!iso) return "TBD";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

export const isOverdue = (task) => {
  if (!task.due || task.status === "done") return false;
  const due = new Date(task.due);
  const now = new Date();
  due.setHours(0,0,0,0); now.setHours(0,0,0,0);
  return due < now;
};
