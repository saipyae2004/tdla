const common = {
  width: 16, height: 16,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
};

export const DashboardIcon = (props) => (
  <svg {...common} {...props}>
    <rect x="1" y="1" width="6" height="6" rx="1" />
    <rect x="9" y="1" width="6" height="6" rx="1" />
    <rect x="1" y="9" width="6" height="6" rx="1" />
    <rect x="9" y="9" width="6" height="6" rx="1" />
  </svg>
);

export const TasksIcon = (props) => (
  <svg {...common} {...props}>
    <path d="M2 4h12M2 8h8M2 12h10" />
  </svg>
);

export const ProjectsIcon = (props) => (
  <svg {...common} {...props}>
    <rect x="1" y="3" width="14" height="10" rx="1.5" />
    <path d="M5 3V2M11 3V2" />
  </svg>
);

export const StatsIcon = (props) => (
  <svg {...common} {...props}>
    <path d="M2 12l4-4 3 3 5-6" />
  </svg>
);

export const SignOutIcon = (props) => (
  <svg {...common} {...props}>
    <path d="M10 3H13a1 1 0 011 1v8a1 1 0 01-1 1h-3M7 11l3-3-3-3M10 8H2" />
  </svg>
);

export const PlusIcon = (props) => (
  <svg {...common} strokeWidth={2} {...props}>
    <path d="M8 3v10M3 8h10" />
  </svg>
);

export const SearchIcon = (props) => (
  <svg {...common} {...props}>
    <circle cx="7" cy="7" r="4" />
    <path d="M10.5 10.5l2.5 2.5" />
  </svg>
);

export const CalendarIcon = (props) => (
  <svg {...common} {...props}>
    <rect x="1" y="3" width="14" height="11" rx="1.5" />
    <path d="M1 7h14M5 1v4M11 1v4" />
  </svg>
);

export const UserIcon = (props) => (
  <svg {...common} {...props}>
    <circle cx="8" cy="5" r="3" />
    <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" />
  </svg>
);

export const CloseIcon = (props) => (
  <svg {...common} strokeWidth={2} {...props}>
    <path d="M3 3l10 10M13 3L3 13" />
  </svg>
);

export const ChatIcon = (props) => (
  <svg {...common} {...props}>
    <path d="M2 3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5v6a1.5 1.5 0 0 1-1.5 1.5H7l-3.5 3v-3h-0.5A1.5 1.5 0 0 1 2 9.5v-6Z" />
    <path d="M5 5.5h6M5 8h4" />
  </svg>
);
