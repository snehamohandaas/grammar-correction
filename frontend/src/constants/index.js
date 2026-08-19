/**
 * Shared application constants.
 */

/** Maximum characters accepted by the grammar endpoint. Mirrors the backend's GRAMMAR_MAX_INPUT_CHARS. */
export const MAX_INPUT_CHARS = 1000;

/** How long the "Copied!" confirmation stays visible, in milliseconds. */
export const COPY_FEEDBACK_MS = 1000;

/** Path prefix under which the backend mounts this API. */
export const API_PREFIX = "/grammar_check";
