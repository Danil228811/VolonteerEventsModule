
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://volonteereventsmodule.onrender.com";

export async function apiRequest(
  path: string,
  options: RequestInit = {}
) {
  let userId: number | null = null;

  if (typeof window !== "undefined") {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        userId = user.id;
      } catch {
        localStorage.removeItem("user");
      }
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(userId !== null ? { "X-User-Id": String(userId) } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = "Что-то пошло не так";

    try {
      const data = await response.json();
      message = data.detail || data.message || message;
    } catch {}

    throw new Error(message);
  }

  if (response.status === 204) return null;

  return response.json();
}

export async function hashPassword(password: string) {
  const bytes = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
