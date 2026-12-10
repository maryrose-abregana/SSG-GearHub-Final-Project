const contractPendingMessage =
    'Password recovery is not available yet because the backend contract has not been confirmed.';

export async function requestPasswordReset({ email }) {
    if (!email?.trim()) {
        throw new Error('Enter a valid email address.');
    }

    throw new Error(`${contractPendingMessage} No reset email was sent.`);
}

export async function resetPassword({ newPassword }) {
    if (!newPassword) {
        throw new Error('Enter a new password.');
    }

    throw new Error(`${contractPendingMessage} Your password was not changed.`);
}
