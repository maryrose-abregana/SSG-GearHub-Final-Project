const NAV_ITEMS = [
  {
    page: 'home',
    label: 'Home',
    icon: <>
      <path d="M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-5v-6h-4v6H5a2 2 0 0 1-2-2z" />
    </>,
  },
  {
    page: 'browse',
    label: 'Browse',
    icon: <>
      <circle cx="10.8" cy="10.8" r="6.6" />
      <path d="m16 16 4.2 4.2" />
    </>,
  },
  {
    page: 'requests',
    label: 'My Requests',
    icon: <>
      <path d="M7 3.5h7l4 4v13H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" />
      <path d="M14 3.5v4h4M8.5 12h7M8.5 16h7" />
    </>,
  },
  {
    page: 'notifications',
    label: 'Notifications',
    icon: <>
      <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" />
      <path d="M10 21h4" />
    </>,
  },
  {
    page: 'profile',
    label: 'Profile',
    icon: <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>,
  },
];

const ACTIVE_PAGE_BY_ROUTE = {
  'equipment-details': 'browse',
  'notification-preferences': 'profile',
};

export default function StudentBottomNav({ currentPage, onNavigate, className = '' }) {
  const activePage = ACTIVE_PAGE_BY_ROUTE[currentPage] || currentPage;

  return (
    <nav
      className={`bottom-nav student-bottom-nav${className ? ` ${className}` : ''}`}
      aria-label="Student navigation"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = item.page === activePage;
        return (
          <button
            key={item.page}
            type="button"
            className={`student-bottom-nav-item${isActive ? ' is-active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => {
              if (currentPage === item.page) {
                if (item.page === 'home') window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
              }
              onNavigate?.(item.page);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {item.icon}
            </svg>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
