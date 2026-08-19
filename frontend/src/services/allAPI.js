import commonApi from "./commonAPI";
import { apiUrl } from "./server_url";

/**
 * Request grammar correction for a block of text.
 *
 * @param {{text: string}} reqBody
 * @returns {Promise<{status: number, data: unknown}>}
 */
export const grammarAPI = async (reqBody) =>
  commonApi("POST", apiUrl("grammar_correction/"), reqBody);

/**
 * Backend liveness probe.
 *
 * @returns {Promise<{status: number, data: unknown}>}
 */
export const healthAPI = async () => commonApi("GET", apiUrl("health/"));
