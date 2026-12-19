using YupAchei.Application.DTOs;

namespace YupAchei.Application.Interfaces;

public interface IAdminCatalogService
{
    Task<IReadOnlyList<PlaceDto>> ListPlacesAsync(
        AdminPlaceFilterDto filter,
        CancellationToken cancellationToken = default);

    Task<PlaceDto?> GetPlaceByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<PlaceDto> CreatePlaceAsync(
        UpsertPlaceRequestDto request,
        CancellationToken cancellationToken = default);

    Task<PlaceDto?> UpdatePlaceAsync(
        Guid id,
        UpsertPlaceRequestDto request,
        CancellationToken cancellationToken = default);

    Task<PlaceDto?> UpdatePlaceStatusAsync(
        Guid id,
        string status,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<EventDto>> ListEventsAsync(
        AdminEventFilterDto filter,
        CancellationToken cancellationToken = default);

    Task<EventDto?> GetEventByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<EventDto> CreateEventAsync(
        UpsertEventRequestDto request,
        CancellationToken cancellationToken = default);

    Task<EventDto?> UpdateEventAsync(
        Guid id,
        UpsertEventRequestDto request,
        CancellationToken cancellationToken = default);

    Task<EventDto?> UpdateEventStatusAsync(
        Guid id,
        string status,
        CancellationToken cancellationToken = default);
}
