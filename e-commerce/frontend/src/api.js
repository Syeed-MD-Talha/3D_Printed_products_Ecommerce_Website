const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = body && typeof body === "object" && body.error ? body.error : body;
    throw new Error(message || `Request failed (${response.status})`);
  }

  return body;
}
