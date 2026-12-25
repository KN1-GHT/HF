let onSignedOut = () => {};

/** Sets what happens when the server says the session is over. */
export function whenSignedOut(callback) {
  onSignedOut = callback;
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/** Calls a staff endpoint. Failures become errors whose message can be shown. */
export async function api(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api/staff${path}`, {
      method,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError('The server could not be reached. Check your connection.');
  }
  const data = await response.json().catch(() => null);
  if (response.ok) return data;
  if (response.status === 401 && path !== '/login') onSignedOut();
  throw new ApiError(
    data?.error?.message ?? 'Something went wrong. Please try again.',
    response.status,
  );
}
