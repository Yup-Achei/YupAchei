using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;

namespace YupAchei.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public sealed class TagsController : ControllerBase
{
    private readonly ICatalogService _catalogService;

    public TagsController(ICatalogService catalogService)
    {
        _catalogService = catalogService;
    }

    /// <summary>
    /// Lista as tags de ambiente e vibração (VibeTags) catalogadas.
    /// </summary>
    [HttpGet]
    [OutputCache(PolicyName = "PublicCatalog")]
    [ProducesResponseType(typeof(IReadOnlyList<TagDto>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<TagDto>> GetAll()
    {
        var tags = _catalogService.ListTags();
        return Ok(tags);
    }
}
