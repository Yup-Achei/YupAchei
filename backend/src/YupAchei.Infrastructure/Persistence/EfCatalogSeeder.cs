using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace YupAchei.Infrastructure.Persistence;

/// <summary>
/// Idempotent seeder for the Porto Velho catalog. Reuses the curated data of
/// <see cref="InMemoryCatalogSeeder"/> (single source of truth) and only inserts when the
/// corresponding table is empty, so it is safe to run on every startup.
/// </summary>
public static class EfCatalogSeeder
{
    public static async Task SeedAsync(
        YupAcheiDbContext context,
        ILogger? logger = null,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(context);

        if (!await context.Places.AnyAsync(cancellationToken))
        {
            // Partners are inserted through the PartnerReview -> Partner navigation of each place.
            var places = InMemoryCatalogSeeder.CreateInitialPlaces();
            await context.Places.AddRangeAsync(places, cancellationToken);
            await context.SaveChangesAsync(cancellationToken);
            logger?.LogInformation("Catalog seed: {Count} places inserted.", places.Count);
        }

        if (!await context.Events.AnyAsync(cancellationToken))
        {
            // Events reference seeded place ids; only insert those whose place exists.
            var existingPlaceIds = await context.Places.Select(p => p.Id).ToListAsync(cancellationToken);
            var events = InMemoryCatalogSeeder.CreateInitialEvents()
                .Where(e => e.PlaceId is null || existingPlaceIds.Contains(e.PlaceId.Value))
                .ToList();

            await context.Events.AddRangeAsync(events, cancellationToken);
            await context.SaveChangesAsync(cancellationToken);
            logger?.LogInformation("Catalog seed: {Count} events inserted.", events.Count);
        }

        context.ChangeTracker.Clear();
    }
}
