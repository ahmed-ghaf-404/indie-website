const configuredApi = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const API_BASE = configuredApi;

export function albumImageUrl(path) {
  return `${API_BASE}${path}`;
}

export async function albumRequest(path = "", options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}/api/v1/album${path}`, options);
  } catch {
    throw new Error("The album server is unavailable. Please try again later.");
  }
  if (!response.ok) {
    let detail;
    try {
      const body = await response.json();
      detail = typeof body.detail === "string" ? body.detail : null;
    } catch {
      /* Hosts can return an HTML error page. */
    }
    throw new Error(
      detail ||
        `The album request failed (${response.status}). Please try again.`,
    );
  }
  if (response.status === 204) return null;
  try {
    return await response.json();
  } catch {
    throw new Error(
      "The album server is not connected yet. Check the API address in the site setup.",
    );
  }
}
