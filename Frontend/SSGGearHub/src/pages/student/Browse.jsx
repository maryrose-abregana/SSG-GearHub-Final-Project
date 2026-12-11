import { useState, useEffect, useCallback } from 'react';
import { apiRequest, getApiErrorMessage } from '../../api';
import EquipmentImage from './EquipmentImage';
import StudentStatusBar from './StudentStatusBar';
import StudentBottomNav from './StudentBottomNav';

// SVG Icons
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const BrowseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const RequestsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);

const NotificationsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>
);

const ProfileIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

// Derive a display status from availableStock
function deriveStatus(item) {
  return item.availableStock > 0 ? 'Available' : 'Unavailable';
}

function normalizeCategory(category) {
  const label = String(category || '').trim().replace(/\s+/g, ' ');
  const key = label.toLocaleLowerCase();
  return key === 'electronic' || key === 'electronics' ? 'electronics' : key;
}

function getCategoryOptions(items) {
  const categoriesByKey = new Map();
  items.forEach((item) => {
    const label = String(item.category || '').trim().replace(/\s+/g, ' ');
    if (!label) return;
    const key = normalizeCategory(label);
    const preferredLabel = key === 'electronics' ? 'Electronics' : label;
    if (!categoriesByKey.has(key) || preferredLabel === 'Electronics') {
      categoriesByKey.set(key, preferredLabel);
    }
  });
  return [...categoriesByKey.entries()]
    .map(([key, label]) => ({ key, label }))
    .sort((first, second) => first.label.localeCompare(second.label));
}

// Format a Date object as "d MMM yyyy"
function formatSnapshotDate(date) {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function BrowseEquipment({ onNavigate, onOpenDetails, token, initialSearchQuery = '', onInitialSearchConsumed }) {
  const [activeFilter, setActiveFilter] = useState('Available');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState(() => initialSearchQuery);

  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fetchedAt, setFetchedAt] = useState(null);
  const filters = ['All', 'Available', 'Unavailable'];
  const categories = getCategoryOptions(equipment);

  const fetchEquipment = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // GET /api/equipment is public — token is optional
      const data = await apiRequest('/equipment', { token });
      setEquipment(data);
      setFetchedAt(new Date());
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchEquipment();
  }, [fetchEquipment]);

  useEffect(() => {
    if (initialSearchQuery) onInitialSearchConsumed?.();
  }, [initialSearchQuery, onInitialSearchConsumed]);

  const filteredEquipment = equipment.filter((item) => {
    const status = deriveStatus(item);
    const matchesFilter =
      activeFilter === 'All' ? true : status === activeFilter;
    const matchesCategory = activeCategory === 'all' || normalizeCategory(item.category) === activeCategory;
    const matchesQuery =
      String(item.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(item.category || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesCategory && matchesQuery;
  });

  return (
    <div className="mobile-container browse-page">
      <StudentStatusBar />

      {/* Main Content Area */}
      <main className="content-area">
        {/* Page Title & Subtitle */}
        <section className="header-section">
          <h1 className="page-title">Browse Equipment</h1>
          <p className="page-subtitle">
            {fetchedAt
              ? `Snapshot as of ${formatSnapshotDate(fetchedAt)}`
              : 'Loading catalogue…'}
          </p>
        </section>

        {/* Search Bar */}
        <div className="search-bar">
          <SearchIcon />
          <input
            type="text"
            className="search-input"
            placeholder="Search equipment..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <section className="browse-filter-section" aria-labelledby="browse-availability-label">
          <h2 className="browse-filter-label" id="browse-availability-label">Availability</h2>
          <div className="filter-chips browse-availability-filters" role="group" aria-label="Filter by availability">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`chip-button ${activeFilter === filter ? 'active' : ''}`}
                aria-pressed={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </section>

        <section className="browse-filter-section" aria-labelledby="browse-category-label">
          <h2 className="browse-filter-label" id="browse-category-label">Category</h2>
          <div className="filter-chips browse-category-filters" role="group" aria-label="Filter by category">
            <button
              type="button"
              className={`chip-button ${activeCategory === 'all' ? 'active' : ''}`}
              aria-pressed={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
            >
              All
            </button>
            {categories.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`chip-button ${activeCategory === key ? 'active' : ''}`}
                aria-pressed={activeCategory === key}
                onClick={() => setActiveCategory(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="loading-state" style={{ textAlign: 'center', padding: '32px 0' }}>
            <p style={{ color: 'var(--text-secondary, #666)', fontSize: '0.95rem' }}>
              Loading equipment…
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="error-state" style={{ textAlign: 'center', padding: '32px 16px' }}>
            <p style={{ color: 'var(--error-color, #c0392b)', marginBottom: '12px', fontSize: '0.95rem' }}>
              {error}
            </p>
            <button
              type="button"
              className="browse-details-button"
              onClick={fetchEquipment}
            >
              Retry
            </button>
          </div>
        )}

        {/* Equipment List */}
        {!loading && !error && (
          <div className="equipment-list">
            {filteredEquipment.length === 0 ? (
              <div className="empty-state" style={{ textAlign: 'center', padding: '32px 0' }}>
                <p style={{ color: 'var(--text-secondary, #666)', fontSize: '0.95rem' }}>
                  {equipment.length === 0
                    ? 'No equipment found in the catalogue.'
                    : 'No equipment matches your search.'}
                </p>
              </div>
            ) : (
              filteredEquipment.map((item) => {
                const status = deriveStatus(item);
                return (
                  <article key={item.equipmentId} className="equipment-card">
                    <div className="card-top">
                      <div className="image-container">
                        <EquipmentImage
                          name={item.name}
                          imageUrl={item.imageUrl}
                          className="product-thumb"
                        />
                      </div>
                      <div className="card-info">
                        <h2 className="item-name">{item.name}</h2>
                        <span className="item-category">{item.category}</span>
                        <div className="badge-row">
                          <span className={`status-badge ${status === 'Available' ? 'available' : 'unavailable'}`}>
                            {status}
                          </span>
                          <span className="quantity-count">
                            {item.availableStock} available
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="browse-details-button"
                      onClick={() => onOpenDetails?.(item)}
                    >
                      View Details
                    </button>
                  </article>
                );
              })
            )}
          </div>
        )}
      </main>

      <StudentBottomNav currentPage="browse" onNavigate={onNavigate} />
    </div>
  );
}
