using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using YupAchei.Domain.Entities;
using YupAchei.Domain.Enums;
using YupAchei.Domain.ValueObjects;

namespace YupAchei.Infrastructure.Persistence;

/// <summary>
/// Idempotent seeder for the Porto Velho catalog. Places reuse the curated data of
/// <see cref="InMemoryCatalogSeeder"/>; events are defined here with future dates so they are
/// listed by <c>/api/events</c> (which hides finished events). Inserts only when the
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
            var events = CreateSeedEvents()
                .Where(e => e.PlaceId is null || existingPlaceIds.Contains(e.PlaceId.Value))
                .ToList();

            await context.Events.AddRangeAsync(events, cancellationToken);
            await context.SaveChangesAsync(cancellationToken);
            logger?.LogInformation("Catalog seed: {Count} events inserted.", events.Count);
        }

        context.ChangeTracker.Clear();
    }

    /// <summary>
    /// Same 5 Porto Velho events as <see cref="InMemoryCatalogSeeder.CreateInitialEvents"/>,
    /// with dates between December 2026 and January 2027 (local time, UTC-4).
    /// </summary>
    private static IReadOnlyList<Event> CreateSeedEvents()
    {
        var offset = TimeSpan.FromHours(-4);

        var events = new List<Event>
        {
            Event.CreateForPlace(
                title: "Cinema ao Ar Livre",
                description: "Sessão gratuita de cinema na praça. Leve cadeira ou canga.",
                startDate: new DateTimeOffset(2026, 12, 12, 19, 0, 0, offset),
                endDate: new DateTimeOffset(2026, 12, 12, 21, 30, 0, offset),
                placeId: InMemoryCatalogSeeder.CaixasDaguaId,
                priceRange: PriceRange.Free(),
                vibeTags: ["gratuito", "familia", "ar-livre"],
                photos: [new MediaAsset("https://picsum.photos/seed/evtcinema/800/600", "Cinema ao Ar Livre", isCover: true)],
                slug: "cinema-ao-ar-livre-caixas-dagua",
                category: PlaceCategory.Culture,
                organizer: new EventOrganizer("CineClube Beradero", "@cineclubeberadero", isVerified: true),
                isFeatured: true,
                isSimulated: true),

            Event.CreateForPlace(
                title: "Feira Gastronômica Beira-Rio",
                description: "Food trucks, comida regional e música ao vivo no Complexo da EFMM.",
                startDate: new DateTimeOffset(2026, 12, 19, 16, 0, 0, offset),
                endDate: new DateTimeOffset(2026, 12, 19, 23, 0, 0, offset),
                placeId: InMemoryCatalogSeeder.EfmmId,
                priceRange: PriceRange.Free(),
                vibeTags: ["gratuito", "familia", "por-do-sol", "musica-ao-vivo", "comida-regional"],
                photos: [new MediaAsset("https://picsum.photos/seed/evtgastro/800/600", "Feira Gastronômica", isCover: true)],
                slug: "feira-gastronomica-efmm",
                category: PlaceCategory.Gastronomy,
                organizer: new EventOrganizer("Associação Gastronômica PVH", "@gastronomiapvh", isVerified: true),
                isFeatured: true,
                isSponsored: true,
                isSimulated: true),

            Event.CreateForPlace(
                title: "Corrida Noturna 5K",
                description: "Corrida de 5 km com kit e medalha no Parque Circuito.",
                startDate: new DateTimeOffset(2027, 1, 9, 19, 0, 0, offset),
                endDate: new DateTimeOffset(2027, 1, 9, 21, 30, 0, offset),
                placeId: InMemoryCatalogSeeder.ParqueCircuitoId,
                priceRange: PriceRange.StartingFrom(60m),
                ticketUrl: "https://exemplo.com/inscricao/corrida-5k",
                vibeTags: ["ar-livre"],
                photos: [new MediaAsset("https://picsum.photos/seed/evtcorrida/800/600", "Corrida Noturna", isCover: true)],
                slug: "corrida-noturna-parque-circuito",
                category: PlaceCategory.Sports,
                organizer: new EventOrganizer("Run Rondônia", "@runrondonia", isVerified: true),
                isSimulated: true),

            Event.CreateForPlace(
                title: "Noite de Música Regional",
                description: "Bandas locais no Mercado Cultural.",
                startDate: new DateTimeOffset(2027, 1, 15, 19, 0, 0, offset),
                endDate: new DateTimeOffset(2027, 1, 15, 23, 30, 0, offset),
                placeId: InMemoryCatalogSeeder.MercadoCulturalId,
                priceRange: PriceRange.Free(),
                vibeTags: ["gratuito", "musica-ao-vivo"],
                photos: [new MediaAsset("https://picsum.photos/seed/evtmusica/800/600", "Música Regional", isCover: true)],
                slug: "show-regional-mercado-cultural",
                category: PlaceCategory.Music,
                organizer: new EventOrganizer("Coletivo Madeira", "@coletivomadeira"),
                isSimulated: true),

            Event.CreateForFreeLocation(
                title: "Forró nos Mirantes",
                description: "Forró tradicional ao pôr do sol nos Mirantes com vista para o Rio Madeira.",
                startDate: new DateTimeOffset(2027, 1, 16, 20, 0, 0, offset),
                endDate: new DateTimeOffset(2027, 1, 17, 1, 0, 0, offset),
                freeLocation: new FreeLocation("Mirantes I, II e III", null, null, new GeoCoordinates(-8.7590, -63.9110)),
                priceRange: PriceRange.StartingFrom(20m),
                vibeTags: ["musica-ao-vivo", "vista-rio"],
                photos: [new MediaAsset("https://picsum.photos/seed/evtforro/800/600", "Forró nos Mirantes", isCover: true)],
                slug: "forro-nos-mirantes",
                category: PlaceCategory.Parties,
                organizer: new EventOrganizer("Forró do Rio", "@forrodorio"),
                isSimulated: true)
        };

        foreach (var @event in events)
        {
            @event.Approve();
        }

        return events;
    }
}
