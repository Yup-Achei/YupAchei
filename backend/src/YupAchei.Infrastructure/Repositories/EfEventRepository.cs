using Microsoft.EntityFrameworkCore;
using YupAchei.Domain.Entities;
using YupAchei.Domain.Enums;
using YupAchei.Domain.Repositories;
using YupAchei.Infrastructure.Persistence;

namespace YupAchei.Infrastructure.Repositories;

/// <summary>
/// PostgreSQL implementation of <see cref="IEventRepository"/>, mirroring the semantics of
/// <see cref="InMemoryEventRepository"/>. Date/status/price filters run in SQL; free-text and
/// vibe-tag filters (jsonb / text[] with converters) run in memory over the filtered set.
/// </summary>
public sealed class EfEventRepository : IEventRepository
{
    private readonly YupAcheiDbContext _context;

    public EfEventRepository(YupAcheiDbContext context)
    {
        _context = context;
    }

    public Task<Event?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        _context.Events.FirstOrDefaultAsync(e => e.Id == id, cancellationToken);

    public async Task<IReadOnlyList<Event>> SearchActiveAsync(
        EventSearchCriteria criteria,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(criteria);

        var now = criteria.FromDate ?? DateTimeOffset.UtcNow.ToOffset(TimeSpan.FromHours(-4));
        var query = _context.Events
            .AsNoTracking()
            .Where(e => e.IsActive && e.Status == PublicationStatus.Approved && e.EndDate >= now);

        if (criteria.ToDate.HasValue)
        {
            var toDate = criteria.ToDate.Value;
            query = query.Where(e => e.StartDate <= toDate);
        }

        if (criteria.OnlyFree)
        {
            query = query.Where(e => e.PriceRange.MinAmount == 0m && e.PriceRange.MaxAmount == 0m);
        }

        IEnumerable<Event> events = await query.OrderBy(e => e.StartDate).ToListAsync(cancellationToken);

        if (!string.IsNullOrWhiteSpace(criteria.SearchTerm))
        {
            var term = criteria.SearchTerm.Trim();
            events = events.Where(e =>
                e.Title.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                e.Description.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                (e.VenueName?.Contains(term, StringComparison.OrdinalIgnoreCase) ?? false));
        }

        if (criteria.VibeTags is { Count: > 0 })
        {
            events = events.Where(e =>
                criteria.VibeTags.All(filterTag =>
                    e.VibeTags.Any(eventTag => string.Equals(eventTag, filterTag, StringComparison.OrdinalIgnoreCase))));
        }

        return events.ToList();
    }

    public async Task<IReadOnlyList<Event>> GetByPlaceIdAsync(
        Guid placeId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Events
            .AsNoTracking()
            .Where(e => e.PlaceId == placeId && e.IsActive)
            .OrderBy(e => e.StartDate)
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(Event @event, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(@event);
        await _context.Events.AddAsync(@event, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
