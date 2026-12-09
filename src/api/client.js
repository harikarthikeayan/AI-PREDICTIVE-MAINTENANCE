/**
 * Axios client for the FastAPI backend.
 *
 * All requests use relative paths (/api/...), which the Vite proxy forwards to the backend.
 * Set VITE_API_BASE_URL to call a backend hosted elsewhere.
 *
 * Errors from the backend follow one shape: { error, message, details }. The interceptor turns
 * every failure into an ApiError with a readable message, so pages never parse raw responses.
 */
import axios from "axios";

export class ApiError extends Error {
  constructor(message, { status = null, code = "network_error", details = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  timeout: 15000,
  headers: { Accept: "application/json" },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError("Cannot reach the backend. Check that the FastAPI server is running.", {
          code: "network_error",
        })
      );
    }
    const { status, data } = error.response;
    const message =
      data?.message ||
      (typeof data?.detail === "string" ? data.detail : null) ||
      `Request failed with status ${status}.`;
    return Promise.reject(
      new ApiError(message, { status, code: data?.error || "http_error", details: data?.details || null })
    );
  }
);
