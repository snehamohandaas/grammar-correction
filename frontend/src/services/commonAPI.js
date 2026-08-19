import axios from "axios";

/**
 * Universal API caller.
 *
 * Network and HTTP failures are normalised into a `{ status, data }` shape so
 * that callers can branch on status without a try/catch at every call site.
 *
 * @param {string} httpMethod HTTP verb.
 * @param {string} url Absolute request URL.
 * @param {object} [reqBody] Request payload.
 * @param {object} [reqHeader] Additional headers.
 * @returns {Promise<{status: number, data: unknown}>}
 */
const commonApi = async (httpMethod, url, reqBody, reqHeader) => {
  const reqConfig = {
    method: httpMethod,
    url,
    data: reqBody,
    headers: reqHeader || { "Content-Type": "application/json" },
  };

  try {
    const response = await axios(reqConfig);
    return { status: response.status, data: response.data };
  } catch (error) {
    return {
      status: error.response?.status ?? 0,
      data: error.response?.data ?? { detail: error.message },
    };
  }
};

export default commonApi;
