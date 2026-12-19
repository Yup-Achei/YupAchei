using YupAchei.Application.DTOs;
using YupAchei.Application.Services;
using YupAchei.Domain.Entities;
using YupAchei.Domain.Enums;
using YupAchei.Domain.Exceptions;
using YupAchei.Domain.Repositories;
using YupAchei.Domain.ValueObjects;

namespace YupAchei.Application.Tests;

public sealed class AdminCatalogServiceTests
{
    private sealed class InMemoryFakePlaceRepository : IPlaceRepository
    {
        private readonly List<Place> _places = [];

        public InMemoryFakePlaceRepository(IEnumerable<Place>? seed = null)
        {
            if (seed is not null)
            {
                _places.AddRange(seed);
            }
        }

        public Task<Place?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
            Task.FromResult(_places.FirstOrDefault(p => p.Id == id));

        public Task<Place?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default) =>
            Task.FromResult(_places.FirstOrDefault(p => string.Equals(p.Slug, slug, StringComparison.OrdinalIgnoreCase)));

        public Task<IReadOnlyList<Place>> SearchAsync(PlaceSearchCriteria criteria, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Place>>(_places.Where(p => p.IsApproved).ToList());

        public Task<IReadOnlyList<Place>> SearchAdminAsync(AdminPlaceSearchCriteria criteria, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Place>>(_places.Where(p => p.IsActive).ToList());

        public Task<IReadOnlyList<Place>> GetCuratedFallbackAsync(int maxResults = 5, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Place>>(_places.Where(p => p.IsApproved).Take(maxResults).ToList());

        public Task<bool> ExistsBySlugAsync(string slug, Guid? excludeId = null, CancellationToken cancellationToken = default) =>
            Task.FromResult(_places.Any(p =>
                string.Equals(p.Slug, slug, StringComparison.OrdinalIgnoreCase) &&
                (!excludeId.HasValue || p.Id != excludeId.Value)));

        public Task AddAsync(Place place, CancellationToken cancellationToken = default)
        {
            _places.Add(place);
            return Task.CompletedTask;
        }

        public Task UpdateAsync(Place place, CancellationToken cancellationToken = default) => Task.CompletedTask;
    }

    private sealed class InMemoryFakeEventRepository : IEventRepository
    {
        private readonly List<Event> _events = [];

        public Task<Event?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
            Task.FromResult(_events.FirstOrDefault(e => e.Id == id));

        public Task<Event?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default) =>
            Task.FromResult(_events.FirstOrDefault(e => string.Equals(e.Slug, slug, StringComparison.OrdinalIgnoreCase)));

        public Task<IReadOnlyList<Event>> SearchActiveAsync(EventSearchCriteria criteria, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Event>>(_events.Where(e => e.IsActive && e.Status == PublicationStatus.Approved).ToList());

        public Task<IReadOnlyList<Event>> SearchAdminAsync(AdminEventSearchCriteria criteria, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Event>>(_events.Where(e => e.IsActive).ToList());

        public Task<IReadOnlyList<Event>> GetByPlaceIdAsync(Guid placeId, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Event>>(_events.Where(e => e.PlaceId == placeId).ToList());

        public Task<bool> ExistsBySlugAsync(string slug, Guid? excludeId = null, CancellationToken cancellationToken = default) =>
            Task.FromResult(_events.Any(e =>
                string.Equals(e.Slug, slug, StringComparison.OrdinalIgnoreCase) &&
                (!excludeId.HasValue || e.Id != excludeId.Value)));

        public Task AddAsync(Event @event, CancellationToken cancellationToken = default)
        {
            _events.Add(@event);
            return Task.CompletedTask;
        }

        public Task UpdateAsync(Event @event, CancellationToken cancellationToken = default) => Task.CompletedTask;
    }

    private static Place BuildSeedPlace()
    {
        var place = new Place(
            name: "Complexo EFMM",
            slug: "complexo-efmm",
            description: "Ponto turístico",
            category: PlaceCategory.Tours,
            address: new Address("Av. Farquar", "5", "Panair", UrbanRegion.Center, "Porto Velho", "RO"),
            coordinates: new GeoCoordinates(-8.757, -63.911));
        place.Approve();
        return place;
    }

    private static UpsertPlaceRequestDto BuildPlaceRequest(
        string name = "Bistrô do Madeira",
        string? slug = null,
        string? status = "em_revisao",
        string mainImage = "https://example.com/bistro.jpg") =>
        new(
            Name: name,
            Slug: slug,
            CategoryId: "restaurantes",
            Kind: "comercial",
            Description: "Gastronomia regional à beira do rio.",
            Address: new AddressDto("Av. Farquar", "120", "Panair", "Porto Velho", "RO", "76801-000"),
            Coordinates: new CoordinatesDto(-8.757, -63.911),
            PriceRange: new PriceRangeDto(false, 40m, 95m, "BRL"),
            IsOpen24Hours: false,
            OpeningHours: [new OpeningHoursDto("sex", "18:00", "23:30")],
            Notes: "Recomendado reservar",
            Tags: ["comida-regional", "vista-rio"],
            Contact: new ContactDto("@bistromadeira", "69999990000", null, "contato@bistro.example", null),
            Images: new PlaceImagesDto(mainImage, []),
            RecommendedBy: "Equipe Yup Achei",
            IsSponsored: false,
            Status: status,
            Verification: new VerificationDto(true, true, true, ["Visita técnica"], null));

    [Fact]
    public async Task CreateAndUpdatePlace_ShouldPersistAndPreventDuplicateSlugs()
    {
        var placeRepo = new InMemoryFakePlaceRepository();
        var eventRepo = new InMemoryFakeEventRepository();
        var service = new AdminCatalogService(placeRepo, eventRepo);

        var created = await service.CreatePlaceAsync(BuildPlaceRequest(status: "aprovado"));
        Assert.Equal("bistro-do-madeira", created.Slug);
        Assert.Equal("aprovado", created.Status);

        await Assert.ThrowsAsync<DomainException>(() =>
            service.CreatePlaceAsync(BuildPlaceRequest(name: "Outro Bistrô", slug: "bistro-do-madeira")));

        var updated = await service.UpdatePlaceAsync(
            Guid.Parse(created.Id),
            BuildPlaceRequest(name: "Bistrô do Madeira Premium", slug: "bistro-do-madeira", status: "em_revisao"));

        Assert.NotNull(updated);
        Assert.Equal("Bistrô do Madeira Premium", updated!.Name);
        Assert.Equal("em_revisao", updated.Status);
    }

    [Fact]
    public async Task CreatePlace_ShouldRejectBase64DataUrlImages()
    {
        var service = new AdminCatalogService(new InMemoryFakePlaceRepository(), new InMemoryFakeEventRepository());

        await Assert.ThrowsAsync<DomainException>(() =>
            service.CreatePlaceAsync(BuildPlaceRequest(mainImage: "data:image/png;base64,AAAA")));
    }

    [Fact]
    public async Task CreateAndModerateEvent_ShouldValidateLinkedPlaceAndStatusTransitions()
    {
        var seedPlace = BuildSeedPlace();
        var placeRepo = new InMemoryFakePlaceRepository([seedPlace]);
        var eventRepo = new InMemoryFakeEventRepository();
        var service = new AdminCatalogService(placeRepo, eventRepo);

        var created = await service.CreateEventAsync(new UpsertEventRequestDto(
            Title: "Festival Amazônico",
            Slug: null,
            CategoryId: "cultura",
            Description: "Festival cultural com música e gastronomia.",
            StartDate: "2027-03-10T18:00:00-04:00",
            EndDate: "2027-03-10T23:00:00-04:00",
            PlaceId: seedPlace.Id.ToString(),
            FreeLocation: null,
            PriceRange: new PriceRangeDto(true, 0m, 0m, "BRL"),
            TicketUrl: null,
            Image: "https://example.com/festival.jpg",
            Organizer: new OrganizerDto("Secretaria Cultural", "@culturapvh", true),
            Tags: ["gratuito", "familia"],
            IsFeatured: true,
            IsSponsored: false,
            Status: "em_revisao"));

        Assert.Equal("festival-amazonico", created.Slug);
        Assert.Equal("em_revisao", created.Status);

        var approved = await service.UpdateEventStatusAsync(Guid.Parse(created.Id), "aprovado");
        Assert.NotNull(approved);
        Assert.Equal("aprovado", approved!.Status);

        await Assert.ThrowsAsync<DomainException>(() => service.CreateEventAsync(new UpsertEventRequestDto(
            Title: "Evento Sem Local Válido",
            Slug: "evento-invalido",
            CategoryId: "cultura",
            Description: "Descrição",
            StartDate: "2027-03-10T18:00:00-04:00",
            EndDate: "2027-03-10T23:00:00-04:00",
            PlaceId: Guid.NewGuid().ToString(),
            FreeLocation: null,
            PriceRange: new PriceRangeDto(true, 0m, 0m, "BRL"),
            TicketUrl: null,
            Image: null,
            Organizer: null,
            Tags: [],
            IsFeatured: false,
            IsSponsored: false,
            Status: "em_revisao")));
    }
}
