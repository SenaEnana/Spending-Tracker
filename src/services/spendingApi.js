const DEFAULT_CODESPCACE_API =
    'https://super-duper-computing-machine-44rqpx64jgr2jrrw-8000.app.github.dev';
// use the correct url for the production

export const API_URL = (import.meta.env.VITE_API_URL || DEFAULT_CODESPCACE_API).replace(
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
    const response = await fetch(`${API_URL}${path}`, options);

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