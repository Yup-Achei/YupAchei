using Microsoft.EntityFrameworkCore;
using YupAchei.Domain.Entities;
using YupAchei.Domain.Enums;
using YupAchei.Domain.Repositories;
using YupAchei.Infrastructure.Persistence;

namespace YupAchei.Infrastructure.Repositories;

/// <summary>
/// PostgreSQL implementation of <see cref="IPlaceRepository"/>. Scalar criteria are translated
/// to SQL; criteria that depend on domain logic or on jsonb/text[] columns with value converters
/// (free-text search over tags, vibe tags, "open now") are applied in memory over the already
/// filtered result set — the same semantics as <see cref="InMemoryPlaceRepository"/>.
/// </summary>
public sealed class EfPlaceRepository : IPlaceRepository
{
    private readonly YupAcheiDbContext _context;

    public EfPlaceRepository(YupAcheiDbContext context)
    {
        _context = context;
    }

    private IQueryable<Place> PlacesWithReviews =>
        _context.Places
            .Include(p => p.PartnerReviews)
            .ThenInclude(r => r.Partner)
            .AsSplitQuery();

    private IQueryable<Place> ApprovedPlaces =>
        PlacesWithReviews
            .AsNoTracking()
            .Where(p => p.IsActive && p.Status == PublicationStatus.Approved);

    public Task<Place?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        PlacesWithReviews.FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

    public Task<Place?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(slug))
        {
            return Task.FromResult<Place?>(null);
        }

        // Slugs are always persisted lower-case by the Domain.
        var normalized = slug.Trim().ToLowerInvariant();
        return PlacesWithReviews.FirstOrDefaultAsync(p => p.Slug == normalized, cancellationToken);
    }

    public async Task<IReadOnlyList<Place>> SearchAsync(
        PlaceSearchCriteria criteria,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(criteria);

        var query = ApprovedPlaces;

        if (criteria.Category.HasValue)
        {
            var category = criteria.Category.Value;
            query = query.Where(p => p.Category == category);
        }

        if (criteria.Region.HasValue)
        {
            var region = criteria.Region.Value;
            query = query.Where(p => p.Address.Region == region);
        }

        if (!string.IsNullOrWhiteSpace(criteria.Neighborhood))
        {
            var pattern = $"%{EscapeLike(criteria.Neighborhood.Trim())}%";
            query = query.Where(p => p.Address.Neighborhood != null && EF.Functions.ILike(p.Address.Neighborhood, pattern));
        }

        if (criteria.MinRating.HasValue)
        {
            var minRating = criteria.MinRating.Value;
            query = query.Where(p => p.AverageRating >= minRating);
        }

        IEnumerable<Place> places = await query.ToListAsync(cancellationToken);

        if (!string.IsNullOrWhiteSpace(criteria.SearchTerm))
        {
            var term = criteria.SearchTerm.Trim();
            places = places.Where(p =>
                p.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                p.Description.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                (p.Address.Neighborhood?.Contains(term, StringComparison.OrdinalIgnoreCase) ?? false) ||
                p.VibeTags.Any(t => t.Contains(term, StringComparison.OrdinalIgnoreCase)));
        }

        if (criteria.VibeTags is { Count: > 0 })
        {
            places = places.Where(p =>
                criteria.VibeTags.All(filterTag =>
                    p.VibeTags.Any(placeTag => string.Equals(placeTag, filterTag, StringComparison.OrdinalIgnoreCase))));
        }

        if (criteria.OnlyOpenNow)
        {
            var reference = criteria.ReferenceTimestamp ?? DateTimeOffset.UtcNow.ToOffset(TimeSpan.FromHours(-4));
            places = places.Where(p => p.IsOpenAt(reference));
        }

        return places
            .OrderByDescending(p => p.IsSponsored)
            .ThenByDescending(p => p.AverageRating)
            .ThenBy(p => p.Name)
            .ToList();
    }

    public async Task<IReadOnlyList<Place>> SearchAdminAsync(
        AdminPlaceSearchCriteria criteria,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(criteria);

        var query = PlacesWithReviews
            .AsNoTracking()
            .Where(p => p.IsActive);

        if (criteria.Category.HasValue)
        {
            var category = criteria.Category.Value;
            query = query.Where(p => p.Category == category);
        }

        if (!string.IsNullOrWhiteSpace(criteria.Neighborhood))
        {
            var neighborhood = criteria.Neighborhood.Trim();
            query = query.Where(p =>
                p.Address.Neighborhood != null &&
                EF.Functions.ILike(p.Address.Neighborhood, EscapeLike(neighborhood)));
        }

        if (criteria.Status.HasValue)
        {
            var status = criteria.Status.Value;
            query = query.Where(p => p.Status == status);
        }

        if (!string.IsNullOrWhiteSpace(criteria.SearchTerm))
        {
            var pattern = $"%{EscapeLike(criteria.SearchTerm.Trim())}%";
            query = query.Where(p =>
                EF.Functions.ILike(p.Name, pattern) ||
                EF.Functions.ILike(p.Slug, pattern));
        }

        return await query
            .OrderByDescending(p => p.UpdatedAt)
            .ThenBy(p => p.Name)
            .ToListAsync(cancellationToken);
    }

    public Task<bool> ExistsBySlugAsync(
        string slug,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(slug))
        {
            return Task.FromResult(false);
        }

        var normalized = slug.Trim().ToLowerInvariant();
        var query = _context.Places.AsNoTracking().Where(p => p.Slug == normalized);
        if (excludeId.HasValue)
        {
            var excluded = excludeId.Value;
            query = query.Where(p => p.Id != excluded);
        }

        return query.AnyAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Place>> GetCuratedFallbackAsync(
        int maxResults = 5,
        CancellationToken cancellationToken = default)
    {
        return await ApprovedPlaces
            .OrderByDescending(p => p.IsSponsored)
            .ThenByDescending(p => p.PartnerReviews.Any())
            .ThenByDescending(p => p.AverageRating)
            .ThenByDescending(p => p.ReviewCount)
            .Take(Math.Max(1, maxResults))
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(Place place, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(place);
        await _context.Places.AddAsync(place, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(Place place, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(place);

        // Places loaded by this context are already tracked; detached instances are attached as modified.
        if (_context.Entry(place).State == EntityState.Detached)
        {
            _context.Places.Update(place);
        }

        await _context.SaveChangesAsync(cancellationToken);
    }

    private static string EscapeLike(string value) =>
        value.Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");
}
