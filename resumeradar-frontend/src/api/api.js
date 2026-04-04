const BASE = "http://localhost:8080/api";

export default async function api(path, opts = {}, token = null) {
    const headers = { ...(opts.headers || {}) };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch(`${BASE}${path}`, { ...opts, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.errorMsg || data.message || `Error ${res.status}`);
    return data;
}
