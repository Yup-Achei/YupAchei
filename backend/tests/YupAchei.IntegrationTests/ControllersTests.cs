using Microsoft.AspNetCore.Mvc;
using YupAchei.API.Controllers;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;
using YupAchei.Domain.Repositories;

namespace YupAchei.IntegrationTests;

public sealed class ControllersTests
{
    private sealed class StubCatalogService : ICatalogService
    {
        public IReadOnlyList<CategoryDto> ListCategories(string? contentType = null) =>
        [
            new("cafeterias", "Cafeterias", ["local"], "coffee", "#F59E0B", 1)
        ];

        public IReadOnlyList<TagDto> ListTags() =>
        [
            new("wifi", "Wi-Fi", "wifi")
        ];

        public Task<IReadOnlyList<PlaceDto>> ListPlacesAsync(PlaceSearchCriteria criteria, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<PlaceDto>>([]);

        public Task<PlaceDto?> GetPlaceByIdOrSlugAsync(string idOrSlug, DateTimeOffset? referenceTimestamp = null, CancellationToken cancellationToken = default) =>
            Task.FromResult<PlaceDto?>(null);

        public Task<IReadOnlyList<EventDto>> ListActiveEventsAsync(EventSearchCriteria criteria, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<EventDto>>([]);

        public Task<EventDto?> GetEventByIdOrSlugAsync(string idOrSlug, CancellationToken cancellationToken = default) =>
            Task.FromResult<EventDto?>(null);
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
        var categories = Assert.IsAssignableFrom<IReadOnlyList<CategoryDto>>(okResult.Value);
        Assert.Single(categories);
        Assert.Equal("cafeterias", categories[0].Id);
    }

    [Fact]
    public void TagsController_GetAll_ShouldReturnOkWithTags()
    {
        var controller = new TagsController(new StubCatalogService());

        var result = controller.GetAll();

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var tags = Assert.IsAssignableFrom<IReadOnlyList<TagDto>>(okResult.Value);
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
}
