import React, { useState } from 'react';
import './My Requests - History.css';

/**
 * MyRequestsHistory Component
 * Displays the "My Requests" screen with the "History" filter selected,
 * listing completed/historical equipment borrowing requests.
 */
export default function MyRequestsHistory({
  initialFilter = 'history',
  historyItems = [
    {
      id: 'hist-1',
      name: 'Projector #01',
      imageUrl:
        'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
      requestDate: 'Not provided',
      borrowingPeriod: '08–13 Sep',
      dueDate: '13 Sep 2026',
      lifecycleNote: 'Demo lifecycle · Completed',
      sampleNote: 'Historical sample · ID not provided',
      status: 'Completed',
    },
    {
      id: 'hist-2',
      name: 'Camera #01',
      imageUrl:
        'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80',
      requestDate: 'Not provided',
      borrowingPeriod: '28–31 Aug',
      dueDate: '31 Aug 2026',
      lifecycleNote: null,
      sampleNote: 'Historical sample · ID not provided',
      status: 'Completed',
    },
    {
      id: 'hist-3',
      name: 'Laptop #02',
      imageUrl:
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=80',
      requestDate: 'Not provided',
      borrowingPeriod: '25–27 Aug',
      dueDate: '27 Aug 2026',
      lifecycleNote: null,
      sampleNote: 'Historical sample · ID not provided',
      status: 'Completed',
    },
  ],
  activeTab = 'my-requests',
  onBack,
  onFilterChange,
  onViewDetails,
  onNavigate,
}) {
  const [selectedFilter, setSelectedFilter] = useState(initialFilter);

  const filters = [
    { id: 'pending', label: 'Pending' },
    { id: 'active', label: 'Active Borrowings' },
    { id: 'return-pending', label: 'Return Pending' },
    { id: 'history', label: 'History' },
  ];

  const handleBack = () => {
    if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
  };

  const handleFilterClick = (filterId) => {
    setSelectedFilter(filterId);
    if (onFilterChange) onFilterChange(filterId);
  };

  const handleViewDetails = (item) => {
    if (onViewDetails) onViewDetails(item);
    else console.log('View details for:', item);
  };

  const handleNavClick = (tab) => {
    if (onNavigate) onNavigate(tab);
    else console.log('Navigate to tab:', tab);
  };

  return (
    <div className="my-requests-history-container">
      {/* Mobile Status Bar Simulation */}
      <header className="status-bar">
        <span className="status-time">8:00</span>
        <div className="status-symbols">
          <span className="icon-signal">📶</span>
          <span className="icon-wifi">ᯤ</span>
          <span className="icon-battery">🪫</span>
        </div>
      </header>

      {/* Top Navigation Header */}
      <nav className="top-nav-header">
        <button
          type="button"
          aria-label="Go back"
          className="back-button"
          onClick={handleBack}
        >
          <svg
            className="arrow-back-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="header-title">My Requests</h1>
        <div className="header-spacer" aria-hidden="true" />
      </nav>

      {/* Main Content */}
      <main className="history-content">
        {/* 2x2 Filter Tabs Grid */}
        <section className="filter-grid" aria-label="Request status filters">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`filter-pill ${
                selectedFilter === filter.id ? 'active' : ''
              }`}
              onClick={() => handleFilterClick(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </section>

        {/* History Cards List */}
        <section className="history-list" aria-label="Completed requests">
          {historyItems.map((item) => (
            <article key={item.id} className="history-card">
              <div className="history-thumb-wrapper">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="history-thumbnail"
                  loading="lazy"
                />
              </div>

              <div className="history-details">
                <h2 className="history-item-name">{item.name}</h2>

                <div className="history-meta-group">
                  <p className="history-meta-line">
                    Request date: {item.requestDate}
                  </p>
                  <p className="history-meta-line">
                    Borrowing {item.borrowingPeriod} · Due {item.dueDate}
                  </p>
                </div>

                {item.lifecycleNote && (
                  <p className="history-note-line">{item.lifecycleNote}</p>
                )}
                <p className="history-note-line">{item.sampleNote}</p>

                <div className="history-card-footer">
                  <span className="history-status-text">{item.status}</span>
                  <span className="history-dot" aria-hidden="true">·</span>
                  <button
                    type="button"
                    className="view-details-link"
                    onClick={() => handleViewDetails(item)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="bottom-nav" aria-label="Main navigation">
        <button
          type="button"
          className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => handleNavClick('home')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span className="nav-label">Home</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'browse' ? 'active' : ''}`}
          onClick={() => handleNavClick('browse')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span className="nav-label">Browse</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'my-requests' ? 'active' : ''}`}
          onClick={() => handleNavClick('my-requests')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          <span className="nav-label">My Requests</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
          onClick={() => handleNavClick('notifications')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="nav-label">Notifications</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => handleNavClick('profile')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span className="nav-label">Profile</span>
        </button>
      </nav>
    </div>
  );
}
