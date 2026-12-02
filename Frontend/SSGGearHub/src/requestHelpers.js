export const statusClassName = (status) => String(status || '')
    .toLowerCase()
    .replace(/\s+/g, '-');

export const formatRequestDate = (value, includeYear = false) => {
    if (!value) return 'Not provided';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not provided';

    return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        ...(includeYear ? { year: 'numeric' } : {}),
    }).format(date);
};

export const formatRequestDateTime = (value) => {
    if (!value) return 'Not provided';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not provided';

    return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
};

export const getRequestStudentName = (request) => (
    request.borrowerName
    || request.studentName
    || (request.userId ? `Account ${String(request.userId).slice(0, 8)}` : 'Student details unavailable')
);

export const getRequestEquipment = (request, equipment) => (
    equipment.find((item) => item.equipmentId === request.equipmentId)
);
