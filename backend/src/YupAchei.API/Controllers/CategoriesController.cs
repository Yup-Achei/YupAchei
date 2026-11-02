using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;

namespace YupAchei.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public sealed class CategoriesController : ControllerBase
{
    private readonly ICatalogService _catalogService;

    public CategoriesController(ICatalogService catalogService)
    {
        _catalogService = catalogService;
    }

    /// <summary>
    /// Lista as categorias disponíveis para estabelecimentos e eventos urbanos.
    /// </summary>
    /// <param name="type">Filtro opcional por tipo de conteúdo ('local' ou 'evento').</param>
    [HttpGet]
    [OutputCache(PolicyName = "PublicCatalog")]
    [ProducesResponseType(typeof(IReadOnlyList<CategoryDto>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<CategoryDto>> GetAll([FromQuery] string? type)
    {
        var categories = _catalogService.ListCategories(type);
        return Ok(categories);
    }
}
