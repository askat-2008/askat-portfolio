const API_BASE = '/api';
const IS_STATIC_SITE = import.meta.env.VITE_STATIC_MODE === 'true';
const SITE_BASE = import.meta.env.BASE_URL || '/';
let staticPortfolioPromise;

function resolveStaticAsset(value) {
  if (!value) return null;
  const raw = String(value);
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  return `${SITE_BASE}${raw.replace(/^\/+/, '')}`;
}

function withStaticAssets(project) {
  return {
    ...project,
    coverImage: resolveStaticAsset(project.coverImage),
    videoUrl: resolveStaticAsset(project.videoUrl)
  };
}

async function loadStaticPortfolio() {
  if (!staticPortfolioPromise) {
    staticPortfolioPromise = fetch(`${SITE_BASE}data/portfolio.json`, { cache: 'no-cache' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Не удалось загрузить опубликованные проекты.');
        return response.json();
      })
      .catch((error) => {
        staticPortfolioPromise = null;
        throw error;
      });
  }
  return staticPortfolioPromise;
}

async function staticApi(path, options = {}) {
  const method = String(options.method || 'GET').toUpperCase();
  if (method !== 'GET' || options.body) {
    throw new Error('Редактирование доступно через локальную панель управления.');
  }

  const data = await loadStaticPortfolio();
  const cleanPath = String(path).split('?')[0];

  if (cleanPath === '/projects') {
    return { projects: (data.projects || []).map(withStaticAssets) };
  }
  if (cleanPath === '/settings') {
    return { settings: data.settings || {} };
  }

  const match = cleanPath.match(/^\/projects\/([^/]+)$/);
  if (match) {
    const slug = decodeURIComponent(match[1]);
    const project = (data.projects || []).find((item) => item.slug === slug);
    if (!project) throw new Error('Проект не найден.');
    return { project: withStaticAssets(project) };
  }

  throw new Error('Этот раздел недоступен в публичной статической версии.');
}

export async function api(path, options = {}) {
  if (IS_STATIC_SITE) return staticApi(path, options);

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {})
    }
  });
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Не удалось выполнить запрос.');
  return data;
}

export const imageUrl = (value) => value ? (IS_STATIC_SITE ? resolveStaticAsset(value) : value) : null;
