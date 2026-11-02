using Microsoft.AspNetCore.Mvc;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;

namespace YupAchei.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public sealed class RecommendationsController : ControllerBase
{
    private readonly IRecommendationService _recommendationService;

    public RecommendationsController(IRecommendationService recommendationService)
    {
        _recommendationService = recommendationService;
    }

    /// <summary>
    /// Consulta o recomendador inteligente Yupy AI com base em intenção expressa em linguagem natural.
    /// Retorna de 3 a 5 estabelecimentos contextualizados com mecanismo de fallback determinístico resiliente.
    /// </summary>
    /// <param name="request">Payload contendo a intenção textual do usuário.</param>
    /// <param name="cancellationToken">Token de cancelamento da requisição.</param>
    [HttpPost]
    [ProducesResponseType(typeof(RecommendationResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<RecommendationResponseDto>> GetRecommendations(
        [FromBody] RecommendationRequestDto request,
        CancellationToken cancellationToken)
    {
        if (request is null || string.IsNullOrWhiteSpace(request.Intent))
        {
            return BadRequest(new ProblemDetails
            {
                Title = "Invalid request payload",
                Detail = "A intenção em linguagem natural (intent) é obrigatória para processar recomendações.",
                Status = StatusCodes.Status400BadRequest
            });
        }

        var response = await _recommendationService.GetRecommendationsAsync(request, cancellationToken: cancellationToken);
        return Ok(response);
    }
}
