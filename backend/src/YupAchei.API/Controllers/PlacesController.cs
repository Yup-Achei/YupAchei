using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;
using YupAchei.Application.Services;
using YupAchei.Domain.Enums;
using YupAchei.Domain.Repositories;

namespace YupAchei.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public sealed class PlacesController : ControllerBase
{
    private readonly ICatalogService _catalogService;

    public PlacesController(ICatalogService catalogService)
    {
        _catalogService = catalogService;
    }

    /// <summary>
    /// Lista e filtra os estabelecimentos urbanos aprovados com base em critérios multicritério.
    /// </summary>
    [HttpGet]
    [OutputCache(PolicyName = "PublicCatalog")]
    [ProducesResponseType(typeof(IReadOnlyList<PlaceDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<PlaceDto>>> Search(
        [FromQuery] string? search,
        [FromQuery] string? category,
        [FromQuery] UrbanRegion? region,
        [FromQuery] string? neighborhood,
        [FromQuery] string? tags,
        [FromQuery] bool? openNow,
        [FromQuery] double? minRating,
        CancellationToken cancellationToken)
    {
        var tagList = string.IsNullOrWhiteSpace(tags)
            ? null
            : tags.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();

        var criteria = new PlaceSearchCriteria(
            SearchTerm: search,
            Category: CatalogService.TryParseCategory(category),
            Region: region,
            Neighborhood: neighborhood,
            VibeTags: tagList,
            OnlyOpenNow: openNow ?? false,
            MinRating: minRating);

        var places = await _catalogService.ListPlacesAsync(criteria, cancellationToken);
        return Ok(places);
    }

    /// <summary>
    /// Obtém detalhes completos de um estabelecimento por identificador único (Guid) ou slug amigável.
    /// </summary>
    /// <param name="idOrSlug">Identificador Guid ou slug amigável do estabelecimento.</param>
    /// <param name="cancellationToken">Token de cancelamento da requisição.</param>
    [HttpGet("{idOrSlug}")]
    [OutputCache(PolicyName = "PublicCatalog")]
    [ProducesResponseType(typeof(PlaceDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PlaceDto>> GetByIdOrSlug(
        string idOrSlug,
        CancellationToken cancellationToken)
    {
        var place = await _catalogService.GetPlaceByIdOrSlugAsync(idOrSlug, cancellationToken: cancellationToken);

        if (place is null)
        {
            return NotFound();
        }

        return Ok(place);
    }
}
