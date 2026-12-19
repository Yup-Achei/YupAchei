using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using YupAchei.API.Filters;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;

namespace YupAchei.API.Controllers;

[ApiController]
[Route("api/admin/places")]
[Produces("application/json")]
[AdminApiKey]
public sealed class AdminPlacesController : ControllerBase
{
    public const string PublicCatalogCacheTag = "public-catalog";

    private readonly IAdminCatalogService _adminCatalogService;
    private readonly IOutputCacheStore _outputCacheStore;

    public AdminPlacesController(
        IAdminCatalogService adminCatalogService,
        IOutputCacheStore outputCacheStore)
    {
        _adminCatalogService = adminCatalogService;
        _outputCacheStore = outputCacheStore;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<PlaceDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<PlaceDto>>> List(
        [FromQuery] string? search,
        [FromQuery] string? category,
        [FromQuery] string? neighborhood,
        [FromQuery] string? status,
        CancellationToken cancellationToken)
    {
        var filter = new AdminPlaceFilterDto(search, category, neighborhood, status);
        var places = await _adminCatalogService.ListPlacesAsync(filter, cancellationToken);
        return Ok(places);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(PlaceDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PlaceDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var place = await _adminCatalogService.GetPlaceByIdAsync(id, cancellationToken);
        return place is null ? NotFound() : Ok(place);
    }

    [HttpPost]
    [ProducesResponseType(typeof(PlaceDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PlaceDto>> Create(
        [FromBody] UpsertPlaceRequestDto request,
        CancellationToken cancellationToken)
    {
        var created = await _adminCatalogService.CreatePlaceAsync(request, cancellationToken);
        await _outputCacheStore.EvictByTagAsync(PublicCatalogCacheTag, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(PlaceDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PlaceDto>> Update(
        Guid id,
        [FromBody] UpsertPlaceRequestDto request,
        CancellationToken cancellationToken)
    {
        var updated = await _adminCatalogService.UpdatePlaceAsync(id, request, cancellationToken);
        if (updated is null)
        {
            return NotFound();
        }

        await _outputCacheStore.EvictByTagAsync(PublicCatalogCacheTag, cancellationToken);
        return Ok(updated);
    }

    [HttpPatch("{id:guid}/status")]
    [ProducesResponseType(typeof(PlaceDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PlaceDto>> UpdateStatus(
        Guid id,
        [FromBody] UpdatePublicationStatusRequestDto request,
        CancellationToken cancellationToken)
    {
        var updated = await _adminCatalogService.UpdatePlaceStatusAsync(id, request.Status, cancellationToken);
        if (updated is null)
        {
            return NotFound();
        }

        await _outputCacheStore.EvictByTagAsync(PublicCatalogCacheTag, cancellationToken);
        return Ok(updated);
    }
}
