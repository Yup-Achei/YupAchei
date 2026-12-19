using YupAchei.Domain.Entities;
using YupAchei.Domain.Enums;

namespace YupAchei.Domain.Repositories;

public sealed record EventSearchCriteria(
    string? SearchTerm = null,
    UrbanRegion? Region = null,
    DateTimeOffset? FromDate = null,
    DateTimeOffset? ToDate = null,
    IReadOnlyList<string>? VibeTags = null,
    bool OnlyFree = false);

public sealed record AdminEventSearchCriteria(
    string? SearchTerm = null,
    PlaceCategory? Category = null,
    PublicationStatus? Status = null);

public interface IEventRepository
{
    Task<Event?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Event?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Event>> SearchActiveAsync(EventSearchCriteria criteria, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Event>> SearchAdminAsync(AdminEventSearchCriteria criteria, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Event>> GetByPlaceIdAsync(Guid placeId, CancellationToken cancellationToken = default);
    Task<bool> ExistsBySlugAsync(string slug, Guid? excludeId = null, CancellationToken cancellationToken = default);
    Task AddAsync(Event @event, CancellationToken cancellationToken = default);
    Task UpdateAsync(Event @event, CancellationToken cancellationToken = default);
}
