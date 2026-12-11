using System.Security.Cryptography;
using ssg_gearhub_api.DTOs.BorrowingRequests;
using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Services
{
    /// <summary>
    /// Generates and validates secure handover QR tokens, including their
    /// SHA-256 hashes and ten-minute UTC expiration, and prepares credential
    /// issue/refresh values for the QR endpoints to persist.
    /// </summary>
    public class BorrowingRequestQrService
    {
        public const int TokenValidityMinutes = 10;
        private const int TokenByteLength = 32;
        private const int TokenBase64UrlLength = 43;
        private const int Sha256HashLength = 32;

        /// <summary>
        /// Replaces the credential's current token material and returns the raw
        /// token once. Persist the credential separately; never log this DTO.
        /// </summary>
        public IssueHandoverQrResponseDto IssueOrRefresh(
            BorrowingRequestQrCredential credential,
            DateTime? generatedAtUtc = null)
        {
            ArgumentNullException.ThrowIfNull(credential);

            var generatedAt = NormalizeUtc(generatedAtUtc ?? DateTime.UtcNow);
            var tokenBytes = RandomNumberGenerator.GetBytes(TokenByteLength);

            try
            {
                var qrToken = EncodeBase64Url(tokenBytes);
                credential.CredentialId = credential.CredentialId == Guid.Empty
                    ? Guid.NewGuid()
                    : credential.CredentialId;
                credential.TokenHash = ComputeTokenHash(tokenBytes);
                credential.GeneratedAtUtc = generatedAt;
                credential.ExpiresAtUtc = generatedAt.AddMinutes(TokenValidityMinutes);
                credential.ConsumedAtUtc = null;
                credential.InvalidatedAtUtc = null;

                return new IssueHandoverQrResponseDto
                {
                    QrToken = qrToken,
                    ExpiresAtUtc = credential.ExpiresAtUtc,
                };
            }
            finally
            {
                CryptographicOperations.ZeroMemory(tokenBytes);
            }
        }

        /// <summary>
        /// Checks request ownership and current release eligibility. Role checks
        /// remain the responsibility of the authenticated endpoint.
        /// </summary>
        public bool IsEligibleForIssue(BorrowingRequest request, Guid studentUserId)
        {
            ArgumentNullException.ThrowIfNull(request);

            return request.UserId == studentUserId
                && IsEligibleForVerification(request);
        }

        /// <summary>
        /// Checks request state for Staff/Admin QR verification. Ownership is
        /// intentionally not checked here; the authenticated endpoint enforces
        /// the verifier's Admin or SSGStaff role.
        /// </summary>
        public bool IsEligibleForVerification(BorrowingRequest request)
        {
            ArgumentNullException.ThrowIfNull(request);

            return string.Equals(request.Status, "Approved", StringComparison.Ordinal)
                && !request.PhysicalHandoverRecorded;
        }

        /// <summary>
        /// Validates a presented token without consuming it or releasing a
        /// request. Final consumption must be persisted atomically with release.
        /// </summary>
        public bool IsValidForVerification(
            BorrowingRequestQrCredential credential,
            BorrowingRequest request,
            string? presentedToken,
            DateTime? nowUtc = null)
        {
            ArgumentNullException.ThrowIfNull(credential);
            ArgumentNullException.ThrowIfNull(request);

            var currentTime = NormalizeUtc(nowUtc ?? DateTime.UtcNow);
            if (!string.Equals(credential.RequestId, request.RequestId, StringComparison.Ordinal)
                || !IsEligibleForVerification(request)
                || credential.ConsumedAtUtc.HasValue
                || credential.InvalidatedAtUtc.HasValue
                || IsExpired(credential.ExpiresAtUtc, currentTime))
            {
                return false;
            }

            return TokenMatchesHash(presentedToken, credential.TokenHash);
        }

        /// <summary>
        /// Marks an unconsumed credential invalid. The caller must persist this
        /// update with the appropriate transaction and concurrency handling.
        /// </summary>
        public bool Invalidate(BorrowingRequestQrCredential credential, DateTime? invalidatedAtUtc = null)
        {
            ArgumentNullException.ThrowIfNull(credential);

            if (credential.ConsumedAtUtc.HasValue || credential.InvalidatedAtUtc.HasValue)
            {
                return false;
            }

            credential.InvalidatedAtUtc = NormalizeUtc(invalidatedAtUtc ?? DateTime.UtcNow);
            return true;
        }

        public static bool IsExpired(DateTime expiresAtUtc, DateTime nowUtc)
        {
            return NormalizeUtc(expiresAtUtc) <= NormalizeUtc(nowUtc);
        }

        /// <summary>
        /// Validates the canonical token encoding and computes the SHA-256
        /// hash used to locate a persisted credential. The caller must not log
        /// or return the hash.
        /// </summary>
        public static bool TryComputeTokenHash(string? token, out string tokenHash)
        {
            tokenHash = string.Empty;
            if (!TryDecodeToken(token, out var tokenBytes))
            {
                return false;
            }

            try
            {
                tokenHash = ComputeTokenHash(tokenBytes);
                return true;
            }
            finally
            {
                CryptographicOperations.ZeroMemory(tokenBytes);
            }
        }

        private static bool TokenMatchesHash(string? presentedToken, string? storedHash)
        {
            if (!TryComputeTokenHash(presentedToken, out var presentedHash)
                || string.IsNullOrEmpty(storedHash)
                || storedHash.Length != Sha256HashLength * 2)
            {
                return false;
            }

            byte[] storedHashBytes;
            try
            {
                storedHashBytes = Convert.FromHexString(storedHash);
            }
            catch (FormatException)
            {
                return false;
            }

            var presentedHashBytes = Convert.FromHexString(presentedHash);
            try
            {
                return CryptographicOperations.FixedTimeEquals(presentedHashBytes, storedHashBytes);
            }
            finally
            {
                CryptographicOperations.ZeroMemory(presentedHashBytes);
                CryptographicOperations.ZeroMemory(storedHashBytes);
            }
        }

        private static string ComputeTokenHash(byte[] tokenBytes)
        {
            var hashBytes = SHA256.HashData(tokenBytes);
            try
            {
                return Convert.ToHexString(hashBytes);
            }
            finally
            {
                CryptographicOperations.ZeroMemory(hashBytes);
            }
        }

        private static string EncodeBase64Url(byte[] tokenBytes)
        {
            return Convert.ToBase64String(tokenBytes)
                .TrimEnd('=')
                .Replace('+', '-')
                .Replace('/', '_');
        }

        private static bool TryDecodeToken(string? token, out byte[] tokenBytes)
        {
            tokenBytes = Array.Empty<byte>();
            if (token is null || token.Length != TokenBase64UrlLength)
            {
                return false;
            }

            foreach (var character in token)
            {
                if (!(character is >= 'A' and <= 'Z'
                    or >= 'a' and <= 'z'
                    or >= '0' and <= '9'
                    or '-'
                    or '_'))
                {
                    return false;
                }
            }

            var base64 = token.Replace('-', '+').Replace('_', '/') + "=";
            try
            {
                tokenBytes = Convert.FromBase64String(base64);
            }
            catch (FormatException)
            {
                return false;
            }

            if (tokenBytes.Length == TokenByteLength && EncodeBase64Url(tokenBytes) == token)
            {
                return true;
            }

            CryptographicOperations.ZeroMemory(tokenBytes);
            tokenBytes = Array.Empty<byte>();
            return false;
        }

        private static DateTime NormalizeUtc(DateTime value)
        {
            return value.Kind switch
            {
                DateTimeKind.Utc => value,
                DateTimeKind.Local => value.ToUniversalTime(),
                _ => DateTime.SpecifyKind(value, DateTimeKind.Utc),
            };
        }
    }
}
