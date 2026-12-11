export default function StudentStatusBar({ className = '' }) {
  return (
    <header className={`student-status-bar ${className}`.trim()} aria-label="Simulated device status bar">
      <span className="student-status-time">8:00</span>
      <div className="student-status-icons" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M4 19v-3m5 3v-6m5 6V9m5 10V5" />
        </svg>
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M3 9a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 3a4 4 0 0 1 6 0m-3 3h.01" />
        </svg>
        <svg className="student-status-battery" viewBox="0 0 24 16" focusable="false">
          <rect x="1" y="3" width="19" height="10" rx="2" />
          <path d="M22 6v4" />
          <rect className="student-status-battery-level" x="3.5" y="5.5" width="13" height="5" rx="1" />
        </svg>
      </div>
    </header>
  );
}
