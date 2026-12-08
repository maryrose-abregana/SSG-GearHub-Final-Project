const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

export default function BrowseEquipment({ viewProps }) {
  const {
    searchQuery,
    setSearchQuery,
    filters,
    activeFilter,
    setActiveFilter,
    filteredEquipment,
    openEquipmentDetails,
  } = viewProps;

  return (
    <>
                {/* =========================================================
                    BROWSE EQUIPMENT SECTION
                ========================================================= */}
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
                        onClick={() => openEquipmentDetails(item)}
                      >
                        View Details
                      </button>
                    </article>
                  ))}
                </div>
              </>
  );
}
