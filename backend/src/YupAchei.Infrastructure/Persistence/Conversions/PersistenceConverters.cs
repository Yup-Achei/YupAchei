using System.Text.Json;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using YupAchei.Domain.ValueObjects;

namespace YupAchei.Infrastructure.Persistence.Conversions;

/// <summary>
/// Value converters and comparers used to persist domain value objects as PostgreSQL
/// <c>jsonb</c> / <c>text[]</c> columns without leaking persistence concerns into the Domain.
/// JSON payloads go through private DTO records so the stored shape is stable and explicit.
/// </summary>
internal static class PersistenceConverters
{
    /// <summary>Porto Velho (America/Porto_Velho) is UTC-4 all year (no DST).</summary>
    public static readonly TimeSpan LocalOffset = TimeSpan.FromHours(-4);

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    // ---------- timestamptz ----------

    /// <summary>
    /// Npgsql only writes UTC <see cref="DateTimeOffset"/> values to <c>timestamptz</c>.
    /// Values are normalized to UTC on write and returned in Porto Velho local offset on read,
    /// preserving the exact instant and the API output format used by the in-memory catalog.
    /// </summary>
    public static readonly ValueConverter<DateTimeOffset, DateTimeOffset> UtcDateTimeOffset = new(
        v => v.ToUniversalTime(),
        v => v.ToOffset(LocalOffset));

    // ---------- numeric ----------

    /// <summary>
    /// <c>numeric(12,2)</c> comes back with scale 2 (e.g. <c>18.00</c>); trailing zeros are removed
    /// on read so API payloads stay identical to the in-memory catalog (<c>18</c>).
    /// </summary>
    public static readonly ValueConverter<decimal, decimal> TrimmedDecimal = new(
        v => v,
        v => v / 1.000000000000000000000000000000000m);

    // ---------- text[] ----------

    public static readonly ValueConverter<IReadOnlyList<string>, string[]> StringList = new(
        v => v.ToArray(),
        v => v.ToList());

    public static readonly ValueComparer<IReadOnlyList<string>> StringListComparer = new(
        (a, b) => (a == null && b == null) || (a != null && b != null && a.SequenceEqual(b)),
        v => v.Aggregate(0, (hash, item) => HashCode.Combine(hash, item.GetHashCode())),
        v => v.ToList());

    // ---------- jsonb: WeeklySchedule ----------

    private sealed record DailyHoursJson(DayOfWeek DayOfWeek, TimeOnly OpenTime, TimeOnly CloseTime);

    public static readonly ValueConverter<WeeklySchedule, string> WeeklySchedule = new(
        v => SerializeSchedule(v),
        v => DeserializeSchedule(v));

    public static readonly ValueComparer<WeeklySchedule> WeeklyScheduleComparer = new(
        (a, b) => SerializeSchedule(a) == SerializeSchedule(b),
        v => SerializeSchedule(v).GetHashCode(),
        v => DeserializeSchedule(SerializeSchedule(v)));

    private static string SerializeSchedule(WeeklySchedule? schedule) =>
        JsonSerializer.Serialize(
            (schedule?.Entries ?? []).Select(e => new DailyHoursJson(e.DayOfWeek, e.OpenTime, e.CloseTime)),
            JsonOptions);

    private static WeeklySchedule DeserializeSchedule(string json)
    {
        var entries = JsonSerializer.Deserialize<List<DailyHoursJson>>(json, JsonOptions) ?? [];
        return new WeeklySchedule(entries.Select(e => new DailyHours(e.DayOfWeek, e.OpenTime, e.CloseTime)));
    }

    // ---------- jsonb: Photos (MediaAsset list) ----------

    private sealed record MediaAssetJson(string Url, string? AltText, bool IsCover);

    public static readonly ValueConverter<IReadOnlyList<MediaAsset>, string> MediaAssets = new(
        v => SerializeMedia(v),
        v => DeserializeMedia(v));

    public static readonly ValueComparer<IReadOnlyList<MediaAsset>> MediaAssetsComparer = new(
        (a, b) => (a == null && b == null) || (a != null && b != null && a.SequenceEqual(b)),
        v => v.Aggregate(0, (hash, item) => HashCode.Combine(hash, item.GetHashCode())),
        v => v.ToList());

    private static string SerializeMedia(IReadOnlyList<MediaAsset>? media) =>
        JsonSerializer.Serialize(
            (media ?? []).Select(m => new MediaAssetJson(m.Url, m.AltText, m.IsCover)),
            JsonOptions);

    private static List<MediaAsset> DeserializeMedia(string json) =>
        (JsonSerializer.Deserialize<List<MediaAssetJson>>(json, JsonOptions) ?? [])
            .Select(m => new MediaAsset(m.Url, m.AltText, m.IsCover))
            .ToList();

    // ---------- jsonb: FreeLocation (nullable) ----------

    private sealed record FreeLocationJson(string Name, string? AddressText, string? Neighborhood, double Latitude, double Longitude);

    public static readonly ValueConverter<FreeLocation?, string> FreeLocation = new(
        v => JsonSerializer.Serialize(
            new FreeLocationJson(v!.Name, v.AddressText, v.Neighborhood, v.Coordinates.Latitude, v.Coordinates.Longitude),
            JsonOptions),
        v => DeserializeFreeLocation(v));

    private static FreeLocation? DeserializeFreeLocation(string json)
    {
        var dto = JsonSerializer.Deserialize<FreeLocationJson>(json, JsonOptions)
                  ?? throw new InvalidOperationException("Invalid free_location payload.");
        return new FreeLocation(dto.Name, dto.AddressText, dto.Neighborhood, new GeoCoordinates(dto.Latitude, dto.Longitude));
    }

    // ---------- jsonb: EventOrganizer (nullable) ----------

    private sealed record OrganizerJson(string Name, string? PublicContact, bool IsVerified);

    public static readonly ValueConverter<EventOrganizer?, string> Organizer = new(
        v => JsonSerializer.Serialize(new OrganizerJson(v!.Name, v.PublicContact, v.IsVerified), JsonOptions),
        v => DeserializeOrganizer(v));

    private static EventOrganizer? DeserializeOrganizer(string json)
    {
        var dto = JsonSerializer.Deserialize<OrganizerJson>(json, JsonOptions)
                  ?? throw new InvalidOperationException("Invalid organizer payload.");
        return new EventOrganizer(dto.Name, dto.PublicContact, dto.IsVerified);
    }
}
