const DEFAULT_API =
    'https://pocket-wise-antq.onrender.com';

export const API_URL = (import.meta.env.VITE_API_URL || DEFAULT_API).replace(
    /\/$/,
    ''
);

const STATUS_MESSAGES = {
    200: 'OK',
    201: 'Created',
    204: 'No Content',
    404: 'Resource not found',
    422: 'Please check the information and try again.',
    500: 'Server error while processing your request.',
};

function formatValidationDetail(detail) {
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail.length) {
        return detail
            .map((entry) => entry?.msg || 'Invalid input')
            .join('; ');
    }
    return STATUS_MESSAGES[422];
}

async function request(path, options) {
    const token = sessionStorage.getItem('pocketwise-token');
    const headers = { ...(options?.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (!response.ok) {
        const statusText = response.statusText || STATUS_MESSAGES[response.status] || 'Request failed';
        let message = `${statusText} (${response.status})`;

        try {
            const payload = await response.json();
            if (payload && payload.detail !== undefined) {
                message =
                    response.status === 422
                        ? formatValidationDetail(payload.detail)
                        : typeof payload.detail === 'string'
                            ? payload.detail
                            : message;
            }
        } catch {
            message = STATUS_MESSAGES[response.status] || message;
        }

        const error = new Error(message);
        error.status = response.status;
        error.statusText = statusText;
        throw error;
    }

    if (response.status === 204) return null;
    return response.json();
}

export async function authenticate(email, password, createAccount = false) {
    const response = await request(createAccount ? '/auth/register' : '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    sessionStorage.setItem('pocketwise-token', response.token);
}

export function requestPasswordReset(email) {
    return request('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });
}

export function saveNewPassword(email, token, password) {
    return request('/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token, password }),
    });
}

export function signOut() {
    sessionStorage.removeItem('pocketwise-token');
}

export function hasSession() {
    return Boolean(sessionStorage.getItem('pocketwise-token'));
}

export async function downloadBackup() {
    const backup = await request('/backup');
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pocketwise-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

export function fetchDashboardData(month) {
    return Promise.all([
        request('/expenses'),
        request('/budgets'),
        request(`/recommendations?month=${encodeURIComponent(month)}`),
    ]);
}

export function createExpense(payload) {
    return request('/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
}

export function removeExpense(id) {
    return request(`/expenses/${id}`, { method: 'DELETE' });
}

export function upsertBudget(category, amount) {
    return request(`/budgets/${encodeURIComponent(category)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
    });
}
