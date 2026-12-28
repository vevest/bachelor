export async function checkLogin(options: RequestInit = {}): Promise<boolean> {
  const response = await fetch(
    import.meta.env.PUBLIC_BACKEND_BASE_URL + "/session",
    { credentials: "include", ...options },
  );
  if (!response.ok) throw new Error("Could not check login status");

  const data = await response.json();
  return data.logged_in === true;
}

export async function hasValidSession(session?: string): Promise<boolean> {
  if (!session) return false;

  try {
    return await checkLogin({
      headers: { Cookie: `session=${encodeURIComponent(session)}` },
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    return false;
  }
}
