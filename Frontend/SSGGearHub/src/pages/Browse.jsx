import { useState } from 'react';
import ProjectorImage from '../assets/Projector.svg';
import LaptopImage from '../assets/Laptop.svg';
import CameraImage from '../assets/Camera.svg';
import ExtensionCordImage from '../assets/Extension Cord.svg';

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

const SignalIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 17h2v3H4v-3Zm5-4h2v7H9v-7Zm5-4h2v11h-2V9Zm5-4h2v15h-2V5Z" fill="currentColor"/>
  </svg>
);

const WifiIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M5 10.5a10 10 0 0 1 14 0"/>
    <path d="M8.5 14a5 5 0 0 1 7 0"/>
    <circle cx="12" cy="17.5" r="1" fill="currentColor" stroke="none"/>
  </svg>
);

const BatteryIcon = () => (
  <svg width="20" height="16" viewBox="0 0 24 16" fill="none" aria-hidden="true">
    <rect x="1" y="3" width="18" height="10" rx="2" stroke="currentColor" strokeWidth="1.5"/>
    <rect x="3.5" y="5.5" width="13" height="5" rx="1" fill="currentColor"/>
    <path d="M21 6v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const initialEquipmentData = [
  {
    id: 1,
    name: 'Projector',
    category: 'Audio-Visual',
    status: 'Available',
    quantity: 5,
    imageUrl: ProjectorImage,
  },
  {
    id: 2,
    name: 'Laptop',
    category: 'Computing',
    status: 'Available',
    quantity: 2,
    imageUrl: LaptopImage,
  },
  {
    id: 3,
    name: 'Camera',
    category: 'Media',
    status: 'Available',
    quantity: 1,
    imageUrl: CameraImage,
  },
  {
    id: 4,
    name: 'Extension Cord',
    category: 'Accessory',
    status: 'Available',
    quantity: 7,
    imageUrl: ExtensionCordImage,
  },
];

export default function BrowseEquipment({ onNavigate }) {
  const [activeFilter, setActiveFilter] = useState('Available');
  const [searchQuery, setSearchQuery] = useState('');

  const filters = ['All', 'Available', 'Borrowed', 'Repair'];

  const filteredEquipment = initialEquipmentData.filter((item) => {
    const matchesFilter =
      activeFilter === 'All' ? true : item.status.toLowerCase() === activeFilter.toLowerCase();
    const matchesQuery =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  return (
    <div className="mobile-container browse-page">
      {/* Status Bar */}
      <header className="status-bar">
        <span className="status-time">8:00</span>
        <div className="status-icons">
          <SignalIcon />
          <WifiIcon />
          <BatteryIcon />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="content-area">
        {/* Page Title & Subtitle */}
        <section className="header-section">
          <h1 className="page-title">Browse Equipment</h1>
          <p className="page-subtitle">Snapshot as of 15 Sep 2026</p>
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

        {/* Filter Pills */}
        <div className="filter-chips">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`chip-button ${activeFilter === filter ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Equipment List */}
        <div className="equipment-list">
          {filteredEquipment.map((item) => (
            <article key={item.id} className="equipment-card">
              <div className="card-top">
                <div className="image-container">
                  <img src={item.imageUrl} alt={item.name} className="product-thumb" />
                </div>
                <div className="card-info">
                  <h2 className="item-name">{item.name}</h2>
                  <span className="item-category">{item.category}</span>
                  <div className="badge-row">
                    <span className="status-badge available">{item.status}</span>
                    <span className="quantity-count">{item.quantity} available</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="browse-details-button"
                onClick={() => console.log('Viewing details for:', item.name)}
              >
                View Details
              </button>
            </article>
          ))}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('home')}
        >
          <HomeIcon />
          <span>Home</span>
        </button>
        <button
          type="button"
          className="nav-item active"
          aria-current="page"
        >
          <BrowseIcon />
          <span>Browse</span>
        </button>
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('requests')}
        >
          <RequestsIcon />
          <span>My Requests</span>
        </button>
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('notifications')}
        >
          <NotificationsIcon />
          <span>Notifications</span>
        </button>
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('profile')}
        >
          <ProfileIcon />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
