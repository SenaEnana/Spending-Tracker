const DEFAULT_CODESPCACE_API =
    'https://super-duper-computing-machine-44rqpx64jgr2jrrw-8000.app.github.dev';
    // use the correct url for the production

export const API_URL = (import.meta.env.VITE_API_URL || DEFAULT_CODESPCACE_API).replace(
    /\/$/,
    ''
);

async function request(path, options) {
    const response = await fetch(`${API_URL}${path}`, options);
    if (!response.ok) {
        let detail = `Request failed (${response.status})`;
        try {
            detail = (await response.json()).detail || detail;
        } catch {
            /* use status message */
        }
        throw new Error(
            typeof detail === 'string'
                ? detail
                : 'Please check the information and try again.'
        );
    }
    return response.status === 204 ? null : response.json();
}

export function fetchDashboardData(month) {
    return Promise.all([
        request('/expenses'),
        request('/budgets'),
        request(`/recommendations?month=${month}`),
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