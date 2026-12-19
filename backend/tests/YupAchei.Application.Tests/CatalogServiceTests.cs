using YupAchei.Application.DTOs;
using YupAchei.Application.Services;
using YupAchei.Domain.Entities;
using YupAchei.Domain.Enums;
using YupAchei.Domain.Repositories;
using YupAchei.Domain.ValueObjects;

namespace YupAchei.Application.Tests;

public sealed class CatalogServiceTests
{
    private sealed class FakePlaceRepository : IPlaceRepository
    {
        private readonly List<Place> _places;

        public FakePlaceRepository(List<Place> places)
        {
            _places = places;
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
            Task.FromResult(_places.Any(p => string.Equals(p.Slug, slug, StringComparison.OrdinalIgnoreCase) && (!excludeId.HasValue || p.Id != excludeId.Value)));

        public Task AddAsync(Place place, CancellationToken cancellationToken = default)
        {
            _places.Add(place);
            return Task.CompletedTask;
        }

        public Task UpdateAsync(Place place, CancellationToken cancellationToken = default) => Task.CompletedTask;
    }

    private sealed class FakeEventRepository : IEventRepository
    {
        private readonly List<Event> _events;

        public FakeEventRepository(List<Event> events)
        {
            _events = events;
        }

        public Task<Event?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
            Task.FromResult(_events.FirstOrDefault(e => e.Id == id));

        public Task<Event?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default) =>
            Task.FromResult(_events.FirstOrDefault(e => string.Equals(e.Slug, slug, StringComparison.OrdinalIgnoreCase)));

        public Task<IReadOnlyList<Event>> SearchActiveAsync(EventSearchCriteria criteria, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Event>>(_events.Where(e => e.IsActive).ToList());

        public Task<IReadOnlyList<Event>> SearchAdminAsync(AdminEventSearchCriteria criteria, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Event>>(_events.Where(e => e.IsActive).ToList());

        public Task<IReadOnlyList<Event>> GetByPlaceIdAsync(Guid placeId, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Event>>(_events.Where(e => e.PlaceId == placeId).ToList());

        public Task<bool> ExistsBySlugAsync(string slug, Guid? excludeId = null, CancellationToken cancellationToken = default) =>
            Task.FromResult(_events.Any(e => string.Equals(e.Slug, slug, StringComparison.OrdinalIgnoreCase) && (!excludeId.HasValue || e.Id != excludeId.Value)));

        public Task AddAsync(Event @event, CancellationToken cancellationToken = default)
        {
            _events.Add(@event);
            return Task.CompletedTask;
        }

        public Task UpdateAsync(Event @event, CancellationToken cancellationToken = default) => Task.CompletedTask;
    }

    private static Place CreateApprovedPlace(string name, string slug)
    {
        var place = new Place(
            name: name,
            slug: slug,
            description: "Descrição do estabelecimento para testes",
            category: PlaceCategory.Cafes,
            address: new Address("Av. 7 de Setembro", "100", "Centro", UrbanRegion.Center, "Porto Velho", "RO", "76801-000"),
            coordinates: new GeoCoordinates(-8.7619, -63.9039),
            openingHours: WeeklySchedule.Empty(),
            links: UsefulLinks.Empty(),
            vibeTags: ["familia", "climatizado"],
            photos: [],
            kind: PlaceKind.Commercial,
            priceRange: PriceRange.Free()
        );
        place.Approve();
        return place;
    }

    [Fact]
    public void ListCategories_ShouldReturnAllCategories_WhenContentTypeIsNull()
    {
        var service = new CatalogService(new FakePlaceRepository([]), new FakeEventRepository([]));

        var categories = service.ListCategories(null);

        Assert.NotEmpty(categories);
        Assert.Contains(categories, c => c.Id == "cafeterias");
        Assert.Contains(categories, c => c.Id == "cultura");
    }

    [Fact]
    public void ListCategories_ShouldFilterByContentType()
    {
        var service = new CatalogService(new FakePlaceRepository([]), new FakeEventRepository([]));

        var eventCategories = service.ListCategories("evento");

        Assert.NotEmpty(eventCategories);
        Assert.All(eventCategories, c => Assert.Contains("evento", c.Types));
    }

    [Fact]
    public void ListTags_ShouldReturnDefaultPredefinedTags()
    {
        var service = new CatalogService(new FakePlaceRepository([]), new FakeEventRepository([]));

        var tags = service.ListTags();

        Assert.NotEmpty(tags);
        Assert.Contains(tags, t => t.Id == "gratuito");
        Assert.Contains(tags, t => t.Id == "vista-rio");
    }

    [Fact]
    public async Task GetPlaceByIdOrSlugAsync_ShouldReturnPlace_WhenFoundBySlug()
    {
        var place = CreateApprovedPlace("Café do Porto", "cafe-do-porto");
        var service = new CatalogService(new FakePlaceRepository([place]), new FakeEventRepository([]));

        var result = await service.GetPlaceByIdOrSlugAsync("cafe-do-porto");

        Assert.NotNull(result);
        Assert.Equal("Café do Porto", result.Name);
        Assert.Equal("cafe-do-porto", result.Slug);
    }
}
