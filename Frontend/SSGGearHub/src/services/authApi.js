import { apiRequest } from '../api';

// Register a new student account through the shared configured API client.
export function registerUser(userData) {
  return apiRequest('/users/register', {
    method: 'POST',
    body: userData,
  });
}

// Authenticate and verify the returned token and role before exposing a session.
export async function loginUser(credentials, allowedRoles = []) {
  const result = await apiRequest('/users/login', {
    method: 'POST',
    body: credentials,
  });

  if (!result?.token || !result?.user) {
    throw new Error('The server returned an incomplete login response.');
  }

  const verifiedUser = await apiRequest('/users/me', { token: result.token });
  if (
    !verifiedUser?.role
    || verifiedUser.role !== result.user.role
    || !allowedRoles.includes(verifiedUser.role)
  ) {
    throw new Error('The authenticated account role could not be verified for this portal.');
  }

  return {
    ...result,
    user: { ...result.user, ...verifiedUser },
  };
}
