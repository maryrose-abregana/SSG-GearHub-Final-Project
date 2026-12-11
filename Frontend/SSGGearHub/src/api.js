export const isPreviewMode = import.meta.env.DEV
    && import.meta.env.VITE_DEMO_MODE === 'true';

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

const notifyUnauthorizedSession = (token) => {
    if (!token || typeof window === 'undefined') return;

    const studentToken = window.sessionStorage?.getItem('gearhub_token');
    const adminToken = window.sessionStorage?.getItem('gearhub_admin_token');
    const portal = studentToken === token
        ? 'student'
        : adminToken === token
            ? 'admin'
            : null;

    if (portal) {
        window.dispatchEvent(new CustomEvent('gearhub:unauthorized', { detail: { portal } }));
    }
};

export async function apiRequest(path, { method = 'GET', token, body } = {}) {
    const headers = new Headers();
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

    if (body !== undefined && !isFormData) {
        headers.set('Content-Type', 'application/json');
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${apiBaseUrl}/api${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });

    const responseText = await response.text();
    const contentType = response.headers.get('content-type') || '';
    const responseBody = contentType.includes('json')
        ? (responseText ? JSON.parse(responseText) : null)
        : responseText;

    if (!response.ok) {
        const validationMessage = responseBody?.errors
            ? Object.values(responseBody.errors).flat()[0]
            : null;
        const isHtmlError = typeof responseBody === 'string'
            && /<!doctype html|<html[\s>]/i.test(responseBody);
        const message = responseBody?.message
            || responseBody?.title
            || validationMessage
            || (typeof responseBody === 'string' && !isHtmlError && responseBody.trim())
            || (response.status >= 500
                ? `GearHub API error (${response.status}). Check that the backend is running.`
                : `Request failed (${response.status}).`);

        const error = new Error(message);
        error.status = response.status;

        if (response.status === 401) {
            notifyUnauthorizedSession(token);
        }

        throw error;
    }

    return responseBody;
}

export function getApiErrorMessage(error) {
    if (error instanceof TypeError) {
        return 'Cannot connect to GearHub. Start the backend API and try again.';
    }

    return error instanceof Error ? error.message : 'Something went wrong.';
}
