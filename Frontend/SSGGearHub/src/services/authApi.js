
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

async function postJson(path, payload) {
  let response;

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    throw new Error(
      'Unable to connect to GearHub. Please check if the backend is running.'
    );
  }

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error('The server returned an unreadable response.');
  }

  if (!response.ok) {
    const validationErrors = Object.values(result?.errors ?? {})
      .flat()
      .filter(Boolean);

    throw new Error(
      result?.message ||
      validationErrors.join(' ') ||
      `Request failed with status ${response.status}.`
    );
  }

  return result;
}

// Register a new student account
export function registerUser(userData) {
  return postJson('/api/users/register', userData);
}

// Log in an existing student account
export async function loginUser(credentials) {
  const result = await postJson('/api/users/login', credentials);

  if (!result?.token || !result?.user) {
    throw new Error('The server returned an incomplete login response.');
  }

  return result;
}
