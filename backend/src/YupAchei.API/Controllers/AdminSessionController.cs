using Microsoft.AspNetCore.Mvc;
using YupAchei.API.Filters;

namespace YupAchei.API.Controllers;

[ApiController]
[Route("api/admin/session")]
[Produces("application/json")]
[AdminApiKey]
public sealed class AdminSessionController : ControllerBase
{
    [HttpPost("verify")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public IActionResult Verify() => Ok(new { authenticated = true });
}
