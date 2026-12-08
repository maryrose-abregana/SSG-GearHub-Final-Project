
import React from "react";
import "./About SSG.css";

function SSGGearHubLogo() {
  return (
    <svg
      className="ssg-logo-svg"
      viewBox="0 0 180 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SSG GearHub Logo"
      role="img"
    >
      {/* Outer Red Ring */}
      <circle
        cx="86"
        cy="108"
        r="66"
        stroke="#B91C1C"
        strokeWidth="4.5"
        fill="#FFFFFF"
      />

      {/* Top Dark Gear */}
      <g transform="translate(86, 42)">
        <path
          d="M-8 -30 L8 -30 L10 -22 C13 -21 16 -19 18 -17 L26 -21 L32 -11 L26 -4 C27 -1 27 2 26 5 L32 12 L26 22 L18 18 C16 20 13 22 10 23 L8 31 L-8 31 L-10 23 C-13 22 -16 20 -18 18 L-26 22 L-32 12 L-26 5 C-27 2 -27 -1 -26 -4 L-32 -11 L-26 -21 L-18 -17 C-16 -19 -13 -21 -10 -22 Z"
          fill="#2D3748"
        />
        <circle cx="0" cy="0" r="19" fill="#FFFFFF" />
        <circle cx="0" cy="0" r="15" fill="#B91C1C" />
        {/* Student with book */}
        <circle cx="0" cy="-5" r="4.2" fill="#FFFFFF" />
        <path
          d="M-8 3 C-5 1 -2 2 0 4 C2 2 5 1 8 3 L8 10 C5 8 2 9 0 11 C-2 9 -5 8 -8 10 Z"
          fill="#FFFFFF"
        />
      </g>

      {/* Small Red Gear Inside Ring */}
      <g transform="translate(115, 86)">
        <path
          d="M-3 -14 L3 -14 L4 -10 C6 -9 7 -8 9 -7 L12 -9 L15 -4 L12 -1 C12 0 12 2 12 3 L15 6 L12 11 L9 9 C7 10 6 11 4 11 L3 15 L-3 15 L-4 11 C-6 11 -7 10 -9 9 L-12 11 L-15 6 L-12 3 C-12 2 -12 0 -12 -1 L-15 -4 L-12 -9 L-9 -7 C-7 -8 -6 -9 -4 -10 Z"
          fill="#B91C1C"
        />
        <circle cx="0" cy="0.5" r="5" fill="#FFFFFF" />
      </g>

      {/* Tablet */}
      <rect
        x="42"
        y="80"
        width="44"
        height="58"
        rx="4"
        fill="#FFFFFF"
        stroke="#1F2937"
        strokeWidth="2.5"
      />
      <rect
        x="46"
        y="85"
        width="36"
        height="45"
        rx="1.5"
        fill="#F8FAFC"
        stroke="#475569"
        strokeWidth="1.2"
      />
      <circle cx="64" cy="134" r="1.5" fill="#1F2937" />

      {/* USB Cable */}
      <path
        d="M94 98 V108 C94 115 103 115 103 108 V103"
        stroke="#1F2937"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="90" y="90" width="8" height="9" rx="1.5" fill="#334155" />
      <rect x="92" y="86" width="4" height="4" fill="#94A3B8" />

      {/* Microphone */}
      <g transform="translate(128, 114) rotate(22)">
        <rect x="-4" y="2" width="8" height="24" rx="2" fill="#334155" />
        <circle cx="0" cy="-4" r="8" fill="#E2E8F0" stroke="#1F2937" strokeWidth="2.2" />
        <line x1="-8" y1="-4" x2="8" y2="-4" stroke="#1F2937" strokeWidth="1.8" />
      </g>

      {/* Camera */}
      <g transform="translate(68, 118)">
        <rect
          x="0"
          y="4"
          width="42"
          height="28"
          rx="4"
          fill="#334155"
          stroke="#1F2937"
          strokeWidth="2"
        />
        <rect x="13" y="0" width="16" height="6" rx="2" fill="#334155" />
        <circle
          cx="21"
          cy="18"
          r="9"
          fill="#FFFFFF"
          stroke="#1F2937"
          strokeWidth="2"
        />
        <circle cx="21" cy="18" r="5" fill="#1E293B" />
        <circle cx="34" cy="10" r="2" fill="#E2E8F0" />
      </g>

      {/* Red Toolbox */}
      <g transform="translate(30, 134)">
        {/* Back Rim */}
        <path
          d="M4 10 L18 0 L94 0 L108 10 Z"
          fill="#991B1B"
          stroke="#1F2937"
          strokeWidth="2"
        />
        {/* Main Front Box */}
        <path
          d="M4 10 H108 L102 48 C101 51 98 53 95 53 H17 C14 53 11 51 10 48 Z"
          fill="#DC2626"
          stroke="#1F2937"
          strokeWidth="2.2"
        />
        {/* Toolbox Lid Lip */}
        <rect
          x="2"
          y="10"
          width="108"
          height="9"
          rx="2"
          fill="#B91C1C"
          stroke="#1F2937"
          strokeWidth="2"
        />
        {/* Latch */}
        <rect
          x="50"
          y="15"
          width="12"
          height="10"
          rx="2"
          fill="#F8FAFC"
          stroke="#1F2937"
          strokeWidth="2"
        />
      </g>

      {/* Checkmark Badge */}
      <g transform="translate(134, 174)">
        <circle cx="0" cy="0" r="18" fill="#FFFFFF" />
        <circle
          cx="0"
          cy="0"
          r="15"
          fill="#B91C1C"
          stroke="#1F2937"
          strokeWidth="2"
        />
        <path
          d="M-6 0.5 L-2 4.5 L7 -5"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
    </svg>
  );
}

export default function AboutSSG({ onBack }) {
  const handleBack = () => {
    if (typeof onBack === "function") {
      onBack();
    } else {
      window.history.back();
    }
  };

  return (
    <div className="about-ssg-page">
      <div className="about-ssg-container">
        {/* Top Navigation Header */}
        <header className="about-ssg-header">
          <button
            type="button"
            className="about-ssg-back-btn"
            onClick={handleBack}
            aria-label="Go back"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <h1 className="about-ssg-header-title">About SSG GearHub</h1>
        </header>

        {/* Main Content */}
        <main className="about-ssg-main">
          {/* Brand Hero */}
          <section className="about-ssg-hero" aria-label="SSG GearHub Identity">
            <div className="about-ssg-logo-wrap">
              <SSGGearHubLogo />
            </div>

            <div className="about-ssg-brand-text">
              <div className="about-ssg-brand-title">
                <span className="brand-ssg">SSG</span>
                <span className="brand-gearhub">GearHub</span>
              </div>
              <p className="about-ssg-tagline">Borrow. Use. Return. Respect.</p>
              <p className="about-ssg-subtitle">
                SSG Equipment Borrowing
                <br />
                and Management System
              </p>
            </div>
          </section>

          {/* About the System Card */}
          <section className="about-ssg-card" aria-labelledby="about-system-heading">
            <h2 id="about-system-heading" className="about-ssg-card-title">
              About the System
            </h2>
            <p className="about-ssg-card-body">
              SSG GearHub provides a convenient way for students to view,
              request, and track school equipment. The system aims to make the
              borrowing process easier, faster, and more organized for everyone.
            </p>
          </section>

          {/* Office Location */}
          <section className="about-ssg-location" aria-label="SSG Office Location">
            <span className="about-ssg-pin" aria-hidden="true">
              <svg
                width="18"
                height="22"
                viewBox="0 0 24 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 1.5C6.75 1.5 2.5 5.75 2.5 11C2.5 18.1 12 26.5 12 26.5C12 26.5 21.5 18.1 21.5 11C21.5 5.75 17.25 1.5 12 1.5Z"
                  fill="#DC2626"
                  stroke="#1F2937"
                  strokeWidth="1.6"
                />
                <circle cx="12" cy="11" r="3.4" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.4" />
              </svg>
            </span>

            <div className="about-ssg-location-text">
              <p className="location-title">SSG Office</p>
              <p className="location-detail">Cebu Technological University</p>
              <p className="location-detail">Argao Campus</p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

