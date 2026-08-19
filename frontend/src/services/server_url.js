import { API_PREFIX } from "../constants";

/**
 * Base URL of the backend, without a trailing slash.
 *
 * Vite inlines `import.meta.env` at build time, so this is fixed per build.
 * Defaults to the local development backend so a fresh clone works with no
 * .env file present.
 */
const rawBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const SERVER_URL = rawBaseUrl.replace(/\/+$/, "");

/**
 * Join the API prefix and a path onto the base URL without doubling slashes.
 *
 * The backend mounts this app under `/grammar_check/`, so a bare base URL of
 * `http://localhost:8000` must resolve to
 * `http://localhost:8000/grammar_check/grammar_correction/`.
 *
 * @param {string} path Endpoint path relative to the API prefix.
 * @returns {string} An absolute URL.
 */
export function apiUrl(path) {
  const normalisedPath = `/${String(path).replace(/^\/+/, "")}`;
  return `${SERVER_URL}${API_PREFIX}${normalisedPath}`;
}

export default SERVER_URL;
