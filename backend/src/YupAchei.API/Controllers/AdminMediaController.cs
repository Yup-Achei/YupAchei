using Microsoft.AspNetCore.Mvc;
using YupAchei.API.Filters;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;

namespace YupAchei.API.Controllers;

[ApiController]
[Route("api/admin/media")]
[Produces("application/json")]
[AdminApiKey]
public sealed class AdminMediaController : ControllerBase
{
    private readonly IMediaStorageService _mediaStorageService;

    public AdminMediaController(IMediaStorageService mediaStorageService)
    {
        _mediaStorageService = mediaStorageService;
    }

    [HttpPost]
    [RequestSizeLimit(6 * 1024 * 1024)]
    [ProducesResponseType(typeof(MediaUploadResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<MediaUploadResponseDto>> Upload(
        IFormFile? file,
        CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0)
        {
            return Problem(
                title: "Invalid file",
                detail: "Envie um arquivo de imagem no campo 'file'.",
                statusCode: StatusCodes.Status400BadRequest);
        }

        await using var stream = file.OpenReadStream();
        var url = await _mediaStorageService.SaveImageAsync(
            stream,
            file.ContentType,
            file.FileName,
            file.Length,
            cancellationToken);

        return StatusCode(StatusCodes.Status201Created, new MediaUploadResponseDto(url));
    }
}
