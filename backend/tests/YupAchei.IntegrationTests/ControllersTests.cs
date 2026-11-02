using Microsoft.AspNetCore.Mvc;
using YupAchei.API.Controllers;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;
using YupAchei.Domain.Enums;
using YupAchei.Domain.Repositories;

namespace YupAchei.IntegrationTests;

public sealed class ControllersTests
{
    private sealed class StubCatalogService : ICatalogService
    {
        public Func<EventSearchCriteria, IReadOnlyList<EventDto>>? ListEventsHandler { get; set; }
        public Func<string, EventDto?>? GetEventHandler { get; set; }
        public Func<PlaceSearchCriteria, IReadOnlyList<PlaceDto>>? ListPlacesHandler { get; set; }
        public Func<string, PlaceDto?>? GetPlaceHandler { get; set; }

        public IReadOnlyList<CategoryDto> ListCategories(string? contentType = null) =>
        [
            new("cafeterias", "Cafeterias", ["local"], "coffee", "#F59E0B", 1)
        ];

        public IReadOnlyList<TagDto> ListTags() =>
        [
            new("wifi", "Wi-Fi", "wifi")
        ];

        public Task<IReadOnlyList<PlaceDto>> ListPlacesAsync(PlaceSearchCriteria criteria, CancellationToken cancellationToken = default) =>
            Task.FromResult(ListPlacesHandler?.Invoke(criteria) ?? []);

        public Task<PlaceDto?> GetPlaceByIdOrSlugAsync(string idOrSlug, DateTimeOffset? referenceTimestamp = null, CancellationToken cancellationToken = default) =>
            Task.FromResult(GetPlaceHandler?.Invoke(idOrSlug));

        public Task<IReadOnlyList<EventDto>> ListActiveEventsAsync(EventSearchCriteria criteria, CancellationToken cancellationToken = default) =>
            Task.FromResult(ListEventsHandler?.Invoke(criteria) ?? []);

        public Task<EventDto?> GetEventByIdOrSlugAsync(string idOrSlug, CancellationToken cancellationToken = default) =>
            Task.FromResult(GetEventHandler?.Invoke(idOrSlug));
    }

    private sealed class StubRecommendationService : IRecommendationService
    {
        public Task<RecommendationResponseDto> GetRecommendationsAsync(
            RecommendationRequestDto request,
            DateTimeOffset? referenceTimestamp = null,
            CancellationToken cancellationToken = default)
        {
            return Task.FromResult(new RecommendationResponseDto(
                request.Intent,
                [],
                false,
                "Recomendações processadas com sucesso."));
        }
    }

    private static PlaceDto CreateSamplePlaceDto(string id = "place-1", string slug = "cafe-do-porto") =>
        new(
            Id: id,
            Slug: slug,
            Name: "Café do Porto",
            CategoryId: "cafeterias",
            Kind: "comercial",
            Description: "Cafeteria tradicional",
            Address: new AddressDto("Av. 7 de Setembro", "100", "Centro", "Porto Velho", "RO", "76801-000"),
            Coordinates: new CoordinatesDto(-8.7619, -63.9039),
            PriceRange: new PriceRangeDto(false, 20m, 50m, "BRL"),
            IsOpen24Hours: false,
            IsOpenNow: true,
            OpeningHours: [],
            Notes: null,
            Tags: ["cafe", "confeitaria"],
            Contact: new ContactDto(null, null, null, null, null),
            Images: new PlaceImagesDto("https://example.com/main.jpg", []),
            Rating: new RatingSummaryDto(4.8, 120),
            PartnerReviews: [],
            RecommendedBy: "Equipe YupAchei",
            IsSponsored: false,
            Status: "aprovado",
            Verification: new VerificationDto(true, true, true, ["Presencial"], "Verificado"),
            UpdatedAt: DateTimeOffset.UtcNow.ToString("O")
        );

    private static EventDto CreateSampleEventDto(string id = "event-1", string slug = "festival-de-musica") =>
        new(
            Id: id,
            Slug: slug,
            IsSimulated: false,
            Title: "Festival de Música",
            CategoryId: "cultura",
            Description: "Festival anual de música de Porto Velho",
            StartDate: DateTimeOffset.UtcNow.AddDays(2).ToString("O"),
            EndDate: DateTimeOffset.UtcNow.AddDays(3).ToString("O"),
            PlaceId: "place-1",
            FreeLocation: null,
            PriceRange: new PriceRangeDto(true, 0m, 0m, "BRL"),
            TicketUrl: null,
            Image: "https://example.com/festival.jpg",
            Organizer: new OrganizerDto("Prefeitura", null, true),
            Tags: ["show", "musica", "cultura"],
            IsFeatured: true,
            IsSponsored: false,
            Status: "ativo"
        );

    [Fact]
    public void HealthController_Check_ShouldReturnOkWithHealthyStatus()
    {
        var controller = new HealthController();

        var result = controller.Check() as OkObjectResult;

        Assert.NotNull(result);
        Assert.Equal(200, result.StatusCode);
    }

    [Fact]
    public void CategoriesController_GetAll_ShouldReturnOkWithCategories()
    {
        var controller = new CategoriesController(new StubCatalogService());

        var result = controller.GetAll(null);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var categories = Assert.IsType<IReadOnlyList<CategoryDto>>(okResult.Value, exactMatch: false);
        Assert.Single(categories);
        Assert.Equal("cafeterias", categories[0].Id);
    }

    [Fact]
    public void TagsController_GetAll_ShouldReturnOkWithTags()
    {
        var controller = new TagsController(new StubCatalogService());

        var result = controller.GetAll();

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var tags = Assert.IsType<IReadOnlyList<TagDto>>(okResult.Value, exactMatch: false);
        Assert.Single(tags);
        Assert.Equal("wifi", tags[0].Id);
    }

    [Fact]
    public async Task RecommendationsController_ShouldReturnBadRequest_WhenIntentIsEmpty()
    {
        var controller = new RecommendationsController(new StubRecommendationService());

        var result = await controller.GetRecommendations(new RecommendationRequestDto("   "), CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result.Result);
        Assert.Equal(400, badRequest.StatusCode);
    }

    [Fact]
    public async Task RecommendationsController_ShouldReturnOk_WhenIntentIsValid()
    {
        var controller = new RecommendationsController(new StubRecommendationService());

        var result = await controller.GetRecommendations(new RecommendationRequestDto("Onde tomar café?"), CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var response = Assert.IsType<RecommendationResponseDto>(okResult.Value);
        Assert.Equal("Onde tomar café?", response.Intent);
        Assert.False(response.UsedFallback);
    }

    [Fact]
    public async Task EventsController_Search_WithTagsAndFreeOnly_ShouldReturnOkWithFilteredEvents()
    {
        EventSearchCriteria? capturedCriteria = null;
        var sampleEvent = CreateSampleEventDto();
        var stubService = new StubCatalogService
        {
            ListEventsHandler = criteria =>
            {
                capturedCriteria = criteria;
                return [sampleEvent];
            }
        };
        var controller = new EventsController(stubService);

        var result = await controller.Search(
            search: "festival",
            region: UrbanRegion.Center,
            tags: "musica, show",
            freeOnly: true,
            cancellationToken: CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var events = Assert.IsType<IReadOnlyList<EventDto>>(okResult.Value, exactMatch: false);
        Assert.Single(events);
        Assert.Equal("festival-de-musica", events[0].Slug);

        Assert.NotNull(capturedCriteria);
        Assert.Equal("festival", capturedCriteria.SearchTerm);
        Assert.Equal(UrbanRegion.Center, capturedCriteria.Region);
        Assert.True(capturedCriteria.OnlyFree);
        Assert.NotNull(capturedCriteria.VibeTags);
        Assert.Equal(["musica", "show"], capturedCriteria.VibeTags);
    }

    [Fact]
    public async Task EventsController_Search_WithNullTagsAndNullFreeOnly_ShouldReturnOkWithDefaults()
    {
        EventSearchCriteria? capturedCriteria = null;
        var stubService = new StubCatalogService
        {
            ListEventsHandler = criteria =>
            {
                capturedCriteria = criteria;
                return [];
            }
        };
        var controller = new EventsController(stubService);

        var result = await controller.Search(
            search: null,
            region: null,
            tags: null,
            freeOnly: null,
            cancellationToken: CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var events = Assert.IsType<IReadOnlyList<EventDto>>(okResult.Value, exactMatch: false);
        Assert.Empty(events);

        Assert.NotNull(capturedCriteria);
        Assert.Null(capturedCriteria.VibeTags);
        Assert.False(capturedCriteria.OnlyFree);
    }

    [Fact]
    public async Task EventsController_Search_WithWhitespaceTagsAndFalseFreeOnly_ShouldPassNullTagsAndFalse()
    {
        EventSearchCriteria? capturedCriteria = null;
        var stubService = new StubCatalogService
        {
            ListEventsHandler = criteria =>
            {
                capturedCriteria = criteria;
                return [];
            }
        };
        var controller = new EventsController(stubService);

        var result = await controller.Search(
            search: "expo",
            region: UrbanRegion.NorthZone,
            tags: "   ",
            freeOnly: false,
            cancellationToken: CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        Assert.NotNull(okResult);

        Assert.NotNull(capturedCriteria);
        Assert.Null(capturedCriteria.VibeTags);
        Assert.False(capturedCriteria.OnlyFree);
    }

    [Fact]
    public async Task EventsController_GetByIdOrSlug_WhenFound_ShouldReturnOkWithEvent()
    {
        var sampleEvent = CreateSampleEventDto(id: "e-100", slug: "noite-do-jazz");
        var stubService = new StubCatalogService
        {
            GetEventHandler = idOrSlug => idOrSlug == "noite-do-jazz" ? sampleEvent : null
        };
        var controller = new EventsController(stubService);

        var result = await controller.GetByIdOrSlug("noite-do-jazz", CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var eventDto = Assert.IsType<EventDto>(okResult.Value);
        Assert.Equal("noite-do-jazz", eventDto.Slug);
        Assert.Equal("e-100", eventDto.Id);
    }

    [Fact]
    public async Task EventsController_GetByIdOrSlug_WhenNotFound_ShouldReturnNotFound()
    {
        var stubService = new StubCatalogService
        {
            GetEventHandler = _ => null
        };
        var controller = new EventsController(stubService);

        var result = await controller.GetByIdOrSlug("evento-fantasma", CancellationToken.None);

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task PlacesController_Search_WithAllFilters_ShouldReturnOkWithFilteredPlaces()
    {
        PlaceSearchCriteria? capturedCriteria = null;
        var samplePlace = CreateSamplePlaceDto();
        var stubService = new StubCatalogService
        {
            ListPlacesHandler = criteria =>
            {
                capturedCriteria = criteria;
                return [samplePlace];
            }
        };
        var controller = new PlacesController(stubService);

        var result = await controller.Search(
            search: "cafe",
            category: "cafeterias",
            region: UrbanRegion.Center,
            neighborhood: "Centro",
            tags: "wifi, cafe",
            openNow: true,
            minRating: 4.5,
            cancellationToken: CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var places = Assert.IsType<IReadOnlyList<PlaceDto>>(okResult.Value, exactMatch: false);
        Assert.Single(places);
        Assert.Equal("cafe-do-porto", places[0].Slug);

        Assert.NotNull(capturedCriteria);
        Assert.Equal("cafe", capturedCriteria.SearchTerm);
        Assert.Equal(PlaceCategory.Cafes, capturedCriteria.Category);
        Assert.Equal(UrbanRegion.Center, capturedCriteria.Region);
        Assert.Equal("Centro", capturedCriteria.Neighborhood);
        Assert.True(capturedCriteria.OnlyOpenNow);
        Assert.Equal(4.5, capturedCriteria.MinRating);
        Assert.NotNull(capturedCriteria.VibeTags);
        Assert.Equal(["wifi", "cafe"], capturedCriteria.VibeTags);
    }

    [Fact]
    public async Task PlacesController_Search_WithNullTagsAndNullOpenNow_ShouldReturnOkWithDefaults()
    {
        PlaceSearchCriteria? capturedCriteria = null;
        var stubService = new StubCatalogService
        {
            ListPlacesHandler = criteria =>
            {
                capturedCriteria = criteria;
                return [];
            }
        };
        var controller = new PlacesController(stubService);

        var result = await controller.Search(
            search: null,
            category: null,
            region: null,
            neighborhood: null,
            tags: null,
            openNow: null,
            minRating: null,
            cancellationToken: CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var places = Assert.IsType<IReadOnlyList<PlaceDto>>(okResult.Value, exactMatch: false);
        Assert.Empty(places);

        Assert.NotNull(capturedCriteria);
        Assert.Null(capturedCriteria.VibeTags);
        Assert.False(capturedCriteria.OnlyOpenNow);
    }

    [Fact]
    public async Task PlacesController_Search_WithWhitespaceTagsAndFalseOpenNow_ShouldPassNullTagsAndFalse()
    {
        PlaceSearchCriteria? capturedCriteria = null;
        var stubService = new StubCatalogService
        {
            ListPlacesHandler = criteria =>
            {
                capturedCriteria = criteria;
                return [];
            }
        };
        var controller = new PlacesController(stubService);

        var result = await controller.Search(
            search: "padaria",
            category: null,
            region: null,
            neighborhood: null,
            tags: "    ",
            openNow: false,
            minRating: null,
            cancellationToken: CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        Assert.NotNull(okResult);

        Assert.NotNull(capturedCriteria);
        Assert.Null(capturedCriteria.VibeTags);
        Assert.False(capturedCriteria.OnlyOpenNow);
    }

    [Fact]
    public async Task PlacesController_GetByIdOrSlug_WhenFound_ShouldReturnOkWithPlace()
    {
        var samplePlace = CreateSamplePlaceDto(id: "p-200", slug: "cafe-do-porto");
        var stubService = new StubCatalogService
        {
            GetPlaceHandler = idOrSlug => idOrSlug == "cafe-do-porto" ? samplePlace : null
        };
        var controller = new PlacesController(stubService);

        var result = await controller.GetByIdOrSlug("cafe-do-porto", CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var placeDto = Assert.IsType<PlaceDto>(okResult.Value);
        Assert.Equal("cafe-do-porto", placeDto.Slug);
        Assert.Equal("p-200", placeDto.Id);
    }

    [Fact]
    public async Task PlacesController_GetByIdOrSlug_WhenNotFound_ShouldReturnNotFound()
    {
        var stubService = new StubCatalogService
        {
            GetPlaceHandler = _ => null
        };
        var controller = new PlacesController(stubService);

        var result = await controller.GetByIdOrSlug("local-fantasma", CancellationToken.None);

        Assert.IsType<NotFoundResult>(result.Result);
    }
}
