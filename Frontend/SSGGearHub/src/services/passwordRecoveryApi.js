export const passwordRecoveryErrorCodes = {
    BACKEND_UNAVAILABLE: 'BACKEND_UNAVAILABLE',
    CONTRACT_PENDING: 'CONTRACT_PENDING',
    INVALID_OR_EXPIRED_TOKEN: 'INVALID_OR_EXPIRED_TOKEN',
};

export class PasswordRecoveryError extends Error {
    constructor(code, message) {
        super(message);
        this.name = 'PasswordRecoveryError';
        this.code = code;
    }
}

const contractPendingMessage =
    'Password recovery is not available yet because the backend contract has not been confirmed.';

export async function requestPasswordReset({ email }) {
    if (!email?.trim()) {
        throw new Error('Enter a valid email address.');
    }

    throw new PasswordRecoveryError(
        passwordRecoveryErrorCodes.CONTRACT_PENDING,
        `${contractPendingMessage} No reset email was sent.`,
    );
}

export async function resetPassword({ resetToken, newPassword }) {
    if (!newPassword) {
        throw new Error('Enter a new password.');
    }

    if (!resetToken) {
        throw new PasswordRecoveryError(
            passwordRecoveryErrorCodes.INVALID_OR_EXPIRED_TOKEN,
            'This reset link is missing, invalid, or expired. Request a new reset link.',
        );
    }

    throw new PasswordRecoveryError(
        passwordRecoveryErrorCodes.CONTRACT_PENDING,
        `${contractPendingMessage} Your password was not changed.`,
    );
}

export function getPasswordRecoveryErrorMessage(error, action) {
    if (error instanceof PasswordRecoveryError) {
        return error.message;
    }

    if (error instanceof TypeError) {
        return 'Unable to connect to GearHub. Check your connection and try again.';
    }

    return error instanceof Error
        ? error.message
        : `Unable to ${action}. Please try again.`;
}
