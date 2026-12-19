using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using YupAchei.API.Filters;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;

namespace YupAchei.API.Controllers;

[ApiController]
[Route("api/admin/events")]
[Produces("application/json")]
[AdminApiKey]
public sealed class AdminEventsController : ControllerBase
{
    private readonly IAdminCatalogService _adminCatalogService;
    private readonly IOutputCacheStore _outputCacheStore;

    public AdminEventsController(
        IAdminCatalogService adminCatalogService,
        IOutputCacheStore outputCacheStore)
    {
        _adminCatalogService = adminCatalogService;
        _outputCacheStore = outputCacheStore;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<EventDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<EventDto>>> List(
        [FromQuery] string? search,
        [FromQuery] string? category,
        [FromQuery] string? status,
        CancellationToken cancellationToken)
    {
        var filter = new AdminEventFilterDto(search, category, status);
        var events = await _adminCatalogService.ListEventsAsync(filter, cancellationToken);
        return Ok(events);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(EventDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EventDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var @event = await _adminCatalogService.GetEventByIdAsync(id, cancellationToken);
        return @event is null ? NotFound() : Ok(@event);
    }

    [HttpPost]
    [ProducesResponseType(typeof(EventDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<EventDto>> Create(
        [FromBody] UpsertEventRequestDto request,
        CancellationToken cancellationToken)
    {
        var created = await _adminCatalogService.CreateEventAsync(request, cancellationToken);
        await _outputCacheStore.EvictByTagAsync(AdminPlacesController.PublicCatalogCacheTag, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(EventDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EventDto>> Update(
        Guid id,
        [FromBody] UpsertEventRequestDto request,
        CancellationToken cancellationToken)
    {
        var updated = await _adminCatalogService.UpdateEventAsync(id, request, cancellationToken);
        if (updated is null)
        {
            return NotFound();
        }

        await _outputCacheStore.EvictByTagAsync(AdminPlacesController.PublicCatalogCacheTag, cancellationToken);
        return Ok(updated);
    }

    [HttpPatch("{id:guid}/status")]
    [ProducesResponseType(typeof(EventDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EventDto>> UpdateStatus(
        Guid id,
        [FromBody] UpdatePublicationStatusRequestDto request,
        CancellationToken cancellationToken)
    {
        var updated = await _adminCatalogService.UpdateEventStatusAsync(id, request.Status, cancellationToken);
        if (updated is null)
        {
            return NotFound();
        }

        await _outputCacheStore.EvictByTagAsync(AdminPlacesController.PublicCatalogCacheTag, cancellationToken);
        return Ok(updated);
    }
}
