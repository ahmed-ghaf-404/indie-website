const origin = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export async function request(path, key, options = {}) {
  const response = await fetch(`${origin}/api/v1${path}`, {
    ...options,
    cache: "no-store",
    headers: { ...options.headers, "X-Admin-Key": key },
  });
  if (!response.ok) {
    let body;
    try {
      body = await response.json();
    } catch {
      /* Error pages may be HTML. */
    }
    throw new Error(
      typeof body?.detail === "string"
        ? body.detail
        : body?.detail
          ? "Some fields are invalid. Check dates, required text and unique permalink slugs."
          : `Request failed (${response.status}). Check the API connection.`,
    );
  }
  return response.status === 204 ? null : response.json();
}
