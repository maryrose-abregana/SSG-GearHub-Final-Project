namespace GearHubConcurrencyRunner;

/// <summary>Outcome classification for a single HTTP call.</summary>
public enum OutcomeType
{
    Ok200,
    Guard400,
    Conflict409,
    ServerError500,
    TransportFailure,
    Auth401Or403,
    Other
}

/// <summary>Recorded result of one HTTP call in a race attempt.</summary>
public sealed record CallResult(
    string Endpoint,
    string FixtureId,
    int Attempt,
    string Caller,        // "StaffA", "StaffB", "StudentA", ...
    OutcomeType Outcome,
    int? HttpStatusCode,
    string? BodyPreview,  // first 300 chars, never contains tokens
    long ElapsedMs);

/// <summary>Recorded result of one round (two concurrent calls).</summary>
public sealed record RoundResult(
    string Endpoint,
    string FixtureId,
    CallResult Caller1,
    CallResult Caller2,
    string? Notes);       // e.g. "incomplete: crash during attempt", null when clean

public static class OutcomeClassifier
{
    public static OutcomeType Classify(int? status, Exception? ex)
    {
        if (ex is not null) return OutcomeType.TransportFailure;
        return status switch
        {
            200 => OutcomeType.Ok200,
            400 => OutcomeType.Guard400,
            409 => OutcomeType.Conflict409,
            >= 500 => OutcomeType.ServerError500,
            401 or 403 => OutcomeType.Auth401Or403,
            _ => OutcomeType.Other
        };
    }
}
