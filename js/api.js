const API = '/api';
const REQUEST_TIMEOUT_MS = 15_000;

function timeoutSignal(ms) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  return {
    signal: controller.signal,
    dispose: () => clearTimeout(id),
  };
}

async function request(path, options = {}) {
  const timeout = timeoutSignal(REQUEST_TIMEOUT_MS);
  let res;

  try {
    res = await fetch(`${API}${path}`, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      signal: timeout.signal,
      ...options,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      const timeoutErr = new Error('Request timed out. Please try again.');
      timeoutErr.status = 408;
      timeoutErr.retryable = true;
      throw timeoutErr;
    }
    throw err;
  } finally {
    timeout.dispose();
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }

  if (!res.ok) {
    const msg = window.iConnectUtils?.formatApiErrorMessage(data, res.statusText) || 'Request failed';
    const err = new Error(msg);
    err.status = res.status;
    err.retryable = window.iConnectUtils?.isRetryableStatus(res.status) || false;
    throw err;
  }

  return data;
}

window.api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  listWritings: () => request('/writings'),
  createWriting: (body) => request('/writings', { method: 'POST', body: JSON.stringify(body) }),
  getWriting: (id) => request(`/writings/${id}`),
  updateWriting: (id, body) =>
    request(`/writings/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteWriting: (id) => request(`/writings/${id}`, { method: 'DELETE' }),
};
