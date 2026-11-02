using Microsoft.AspNetCore.Mvc;

namespace YupAchei.API.Controllers;

[ApiController]
[Produces("application/json")]
public sealed class HealthController : ControllerBase
{
    [HttpGet("/health")]
    [HttpGet("api/[controller]")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult Check()
    {
        return Ok(new
        {
            status = "healthy",
            service = "YupAchei.API",
            environment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Development",
            timestamp = DateTimeOffset.UtcNow
        });
    }
}
