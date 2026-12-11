const iconPaths = {
    email: (
        <>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m4 7 8 6 8-6" />
        </>
    ),
    lock: (
        <>
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            <path d="M12 14v3" />
        </>
    ),
    eye: (
        <>
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
        </>
    ),
    eyeOff: (
        <>
            <path d="M3 3l18 18" />
            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
            <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a15.7 15.7 0 0 1-3.1 3.8" />
            <path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.7 10.7 0 0 0 2.1-.2" />
        </>
    ),
    home: (
        <>
            <path d="m3 10 9-7 9 7" />
            <path d="M5 9v12h14V9M9 21v-7h6v7" />
        </>
    ),
    search: (
        <>
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 5 5" />
        </>
    ),
    requests: (
        <>
            <rect x="5" y="4" width="14" height="17" rx="2" />
            <path d="M9 4.5h6M8 10h8M8 14h8M8 18h5" />
        </>
    ),
    bell: (
        <>
            <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
        </>
    ),
    user: (
        <>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
        </>
    ),
    projector: (
        <>
            <rect x="3" y="6" width="18" height="12" rx="2" />
            <circle cx="15.5" cy="12" r="2.5" />
            <path d="M6 9h4M7 18v2M17 18v2" />
        </>
    ),
    laptop: (
        <>
            <rect x="5" y="4" width="14" height="12" rx="1" />
            <path d="M2 19h20l-2 2H4l-2-2Z" />
        </>
    ),
    camera: (
        <>
            <path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2Z" />
            <circle cx="12" cy="13" r="4" />
        </>
    ),
    cable: (
        <>
            <path d="M6 3v5M10 3v5M4 8h8v3a5 5 0 0 0 10 0V9" />
            <path d="M19 6h4v6h-4z" />
        </>
    ),
    equipment: (
        <>
            <path d="m3 7 9-4 9 4-9 4-9-4Z" />
            <path d="M3 7v10l9 4 9-4V7M12 11v10" />
        </>
    ),
    arrowLeft: (
        <>
            <path d="m14 5-7 7 7 7" />
            <path d="M7 12h14" />
        </>
    ),
    clock: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </>
    ),
    return: (
        <>
            <path d="M4 7h11a5 5 0 0 1 0 10H8" />
            <path d="m8 13-4 4 4 4" />
        </>
    ),
    dashboard: (
        <>
            <rect x="3" y="3" width="8" height="8" rx="1.5" />
            <rect x="13" y="3" width="8" height="5" rx="1.5" />
            <rect x="13" y="10" width="8" height="11" rx="1.5" />
            <rect x="3" y="13" width="8" height="8" rx="1.5" />
        </>
    ),
    records: (
        <>
            <path d="M7 3h10a2 2 0 0 1 2 2v16H5V5a2 2 0 0 1 2-2Z" />
            <path d="M9 8h6M9 12h6M9 16h4" />
        </>
    ),
    release: (
        <>
            <path d="M4 12h12" />
            <path d="m12 7 5 5-5 5" />
            <path d="M19 5h2v14h-2" />
        </>
    ),
    penalty: (
        <>
            <path d="M12 3 2.8 20h18.4L12 3Z" />
            <path d="M12 9v5M12 17h.01" />
        </>
    ),
    alert: (
        <>
            <path d="M12 3 2.8 20h18.4L12 3Z" />
            <path d="M12 9v5M12 17h.01" />
        </>
    ),
    feedback: (
        <>
            <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2v-5.2A7.5 7.5 0 1 1 20 11.5Z" />
            <path d="M8 11h.01M12 11h.01M16 11h.01" />
        </>
    ),
    star: (
        <>
            <path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.2-5.7-3-5.7 3 1.1-6.2-4.5-4.4 6.3-.9L12 3Z" />
        </>
    ),
    users: (
        <>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 6.8M18 14a5.5 5.5 0 0 1 3.5 5" />
        </>
    ),
    reports: (
        <>
            <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
        </>
    ),
    settings: (
        <>
            <circle cx="12" cy="12" r="3" />
            <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.6-1.4-2.4L7.5 15a8 8 0 0 1 0-1.8L6.1 12l1.4-2.4 1.7.6a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.6 1.4 2.4-1.4 1.2a8 8 0 0 1-.1 1.8Z" />
        </>
    ),
    switchAccount: (
        <>
            <path d="m16 3 4 4-4 4M4 7h16" />
            <path d="m8 21-4-4 4-4M4 17h16" />
        </>
    ),
    chevronDown: (
        <>
            <path d="m7 10 5 5 5-5" />
        </>
    ),
    logout: (
        <>
            <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" />
            <path d="M14 8l4 4-4 4M8 12h10" />
        </>
    ),
    menu: (
        <>
            <path d="M4 6h16M4 12h16M4 18h16" />
        </>
    ),
    check: (
        <>
            <path d="m5 12 4 4L19 6" />
        </>
    ),
    filter: (
        <>
            <path d="M4 5h16l-6.5 7.5V19l-3 1v-7.5L4 5Z" />
        </>
    ),
};

const Icon = ({ name, size = 18, className }) => (
    <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
    >
        {iconPaths[name]}
    </svg>
);

export default Icon;
