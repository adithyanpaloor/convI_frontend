import axios from 'axios';

const pad = (n) => String(n).padStart(2, '0');
const ts = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3,'0')}`;
};

const fmt = (val) => {
  try { return JSON.stringify(val, null, 2); }
  catch { return String(val); }
};

// ── Request interceptor ─────────────────────────────────
axios.interceptors.request.use(
  (config) => {
    const method = config.method?.toUpperCase();
    const url = `${config.baseURL ?? ''}${config.url}`;

    console.group(`%c ▶ ${method} ${url}  [${ts()}]`, 'color:#60a5fa;font-weight:bold;');

    if (config.data instanceof FormData) {
      const fields = {};
      config.data.forEach((v, k) => {
        fields[k] = v instanceof File ? `File(${v.name}, ${(v.size/1024).toFixed(1)}KB)` : v;
      });
      console.log('%cFormData', 'color:#94a3b8', fields);
    } else if (config.data) {
      console.log('%cBody', 'color:#94a3b8', typeof config.data === 'string' ? JSON.parse(config.data) : config.data);
    }

    console.groupEnd();
    config.metadata = { startTime: performance.now() };
    return config;
  },
  (error) => {
    console.error(`%c ✗ Request Error  [${ts()}]`, 'color:#f87171;font-weight:bold;', error.message);
    return Promise.reject(error);
  }
);

// ── Response interceptor ────────────────────────────────
axios.interceptors.response.use(
  (response) => {
    const ms = response.config.metadata
      ? (performance.now() - response.config.metadata.startTime).toFixed(0)
      : '?';
    const method = response.config.method?.toUpperCase();
    const url = `${response.config.baseURL ?? ''}${response.config.url}`;
    const status = response.status;

    console.group(
      `%c ◀ ${status} ${method} ${url}  [${ts()}] +${ms}ms`,
      `color:${status < 300 ? '#4ade80' : status < 400 ? '#facc15' : '#f87171'};font-weight:bold;`
    );
    console.log('%cResponse', 'color:#94a3b8', response.data);
    console.groupEnd();

    return response;
  },
  (error) => {
    const ms = error.config?.metadata
      ? (performance.now() - error.config.metadata.startTime).toFixed(0)
      : '?';
    const method = error.config?.method?.toUpperCase();
    const url = `${error.config?.baseURL ?? ''}${error.config?.url ?? ''}`;
    const status = error.response?.status ?? 'ERR';

    console.group(
      `%c ✗ ${status} ${method} ${url}  [${ts()}] +${ms}ms`,
      'color:#f87171;font-weight:bold;'
    );
    if (error.response?.data) {
      console.log('%cError body', 'color:#fca5a5', error.response.data);
    } else {
      console.log('%cError', 'color:#fca5a5', error.message);
    }
    console.groupEnd();

    return Promise.reject(error);
  }
);
