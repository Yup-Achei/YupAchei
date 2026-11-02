using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;
using YupAchei.Domain.Enums;
using YupAchei.Domain.Repositories;

namespace YupAchei.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public sealed class EventsController : ControllerBase
{
    private readonly ICatalogService _catalogService;

    public EventsController(ICatalogService catalogService)
    {
        _catalogService = catalogService;
    }

    /// <summary>
    /// Lista e filtra a agenda de eventos ativos em Porto Velho.
    /// </summary>
    [HttpGet]
    [OutputCache(PolicyName = "PublicCatalog")]
    [ProducesResponseType(typeof(IReadOnlyList<EventDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<EventDto>>> Search(
        [FromQuery] string? search,
        [FromQuery] UrbanRegion? region,
        [FromQuery] string? tags,
        [FromQuery] bool? freeOnly,
        CancellationToken cancellationToken)
    {
        var tagList = string.IsNullOrWhiteSpace(tags)
            ? null
            : tags.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();

        var criteria = new EventSearchCriteria(
            SearchTerm: search,
            Region: region,
            VibeTags: tagList,
            OnlyFree: freeOnly ?? false);

        var events = await _catalogService.ListActiveEventsAsync(criteria, cancellationToken);
        return Ok(events);
    }

    /// <summary>
    /// Obtém os detalhes de um evento por identificador único (Guid) ou slug amigável.
    /// </summary>
    /// <param name="idOrSlug">Identificador Guid ou slug amigável do evento.</param>
    /// <param name="cancellationToken">Token de cancelamento da requisição.</param>
    [HttpGet("{idOrSlug}")]
    [OutputCache(PolicyName = "PublicCatalog")]
    [ProducesResponseType(typeof(EventDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EventDto>> GetByIdOrSlug(
        string idOrSlug,
        CancellationToken cancellationToken)
    {
        var @event = await _catalogService.GetEventByIdOrSlugAsync(idOrSlug, cancellationToken);

        if (@event is null)
        {
            return NotFound();
        }

        return Ok(@event);
    }
}
