namespace YupAchei.Application.DTOs;

public sealed record AdminPlaceFilterDto(
    string? Search = null,
    string? Category = null,
    string? Neighborhood = null,
    string? Status = null);

public sealed record AdminEventFilterDto(
    string? Search = null,
    string? Category = null,
    string? Status = null);

public sealed record UpsertPlaceRequestDto(
    string Name,
    string? Slug,
    string CategoryId,
    string Kind,
    string Description,
    AddressDto Address,
    CoordinatesDto Coordinates,
    PriceRangeDto PriceRange,
    bool IsOpen24Hours,
    IReadOnlyList<OpeningHoursDto> OpeningHours,
    string? Notes,
    IReadOnlyList<string> Tags,
    ContactDto Contact,
    PlaceImagesDto Images,
    string? RecommendedBy,
    bool IsSponsored,
    string? Status,
    VerificationDto? Verification);

public sealed record UpsertEventRequestDto(
    string Title,
    string? Slug,
    string CategoryId,
    string Description,
    string StartDate,
    string EndDate,
    string? PlaceId,
    FreeLocationDto? FreeLocation,
    PriceRangeDto PriceRange,
    string? TicketUrl,
    string? Image,
    OrganizerDto? Organizer,
    IReadOnlyList<string> Tags,
    bool IsFeatured,
    bool IsSponsored,
    string? Status);

public sealed record UpdatePublicationStatusRequestDto(string Status);

public sealed record MediaUploadResponseDto(string Url);
