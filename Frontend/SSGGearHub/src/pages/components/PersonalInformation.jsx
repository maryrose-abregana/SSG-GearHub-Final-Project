import AvatarImage from '../../assets/Avatar.svg';
export default function PersonalInformation({
  BackIcon,
  onBack,
  formData,
  photoPreview,
  fileInputRef,
  onPhotoSelection,
  courseOptions,
  onPersonalChange,
  onSubmit
}) {
  return <div className="personal-info-container">
    <header className="personal-info-header">
      <button type="button" className="personal-info-back-button" aria-label="Return to profile menu" onClick={onBack}>
        <BackIcon />
      </button>
      <h1 className="personal-info-title">Personal Information</h1>
    </header>

    {/* =========================================================
    PERSONAL INFORMATION SECTION
========================================================= */}
    <section className="personal-info-content">
      <div className="personal-avatar-section">
        <div className="personal-avatar-wrapper">
          <img src={photoPreview || AvatarImage} alt="Selected profile" className="personal-avatar-image" />
          <button type="button" className="personal-camera-badge" aria-label="Select profile photo" onClick={() => fileInputRef.current?.click()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </button>
        </div>
        <button type="button" className="personal-change-photo" onClick={() => fileInputRef.current?.click()}>
          Change Photo
        </button>
        <input ref={fileInputRef} className="personal-photo-input" type="file" accept="image/*" onChange={onPhotoSelection} aria-label="Choose profile photo" />
      </div>

      <form className="personal-info-form" onSubmit={onSubmit}>
        <div className="personal-form-card">
          <div className="personal-form-group">
            <label htmlFor="personal-full-name">
              Full Name <span className="personal-required">*</span>
            </label>
            <input id="personal-full-name" type="text" value={formData.fullName} onChange={onPersonalChange('fullName')} required />
          </div>

          <div className="personal-form-group">
            <label htmlFor="personal-student-id">
              Student ID <span className="personal-required">*</span>
            </label>
            <input id="personal-student-id" type="text" value={formData.studentId} onChange={onPersonalChange('studentId')} required />
          </div>

          <div className="personal-form-group">
            <label htmlFor="personal-course-section">
              Course / Section <span className="personal-required">*</span>
            </label>
            <div className="personal-select-wrapper">
              <select id="personal-course-section" value={formData.courseSection} onChange={onPersonalChange('courseSection')} required>
                {formData.courseSection && !courseOptions.includes(formData.courseSection) && <option value={formData.courseSection}>
                      {formData.courseSection}
                    </option>}
                {courseOptions.map(option => <option key={option} value={option}>
                    {option}
                  </option>)}
              </select>
              <svg className="personal-select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          <div className="personal-form-group">
            <label htmlFor="personal-email">
              Email <span className="personal-required">*</span>
            </label>
            <input id="personal-email" type="email" value={formData.email} onChange={onPersonalChange('email')} required />
          </div>
        </div>

        <div className="personal-actions-stack">
          <button type="submit" className="personal-save-button">
            Save Changes
          </button>
          <button type="button" className="personal-cancel-button" onClick={onBack}>
            Cancel
          </button>
        </div>
      </form>

      <p className="personal-helper-note">
        * Required. Check all required fields and use a valid email before saving.
      </p>
    </section>
  </div>;
}
