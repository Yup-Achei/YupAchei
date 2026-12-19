using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace YupAchei.API.Filters;

/// <summary>
/// Proteção provisória para endpoints administrativos (/api/admin/*) até a autenticação
/// oficial com JWT e papéis (KAN-39 / KAN-40, ADR 0003).
/// Valida o header <c>X-Admin-Key</c> contra <c>Admin:ApiKey</c> configurado no servidor.
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public sealed class AdminApiKeyAttribute : Attribute, IAsyncActionFilter
{
    public const string HeaderName = "X-Admin-Key";
    public const string ConfigKey = "Admin:ApiKey";
    public const string DefaultDevKey = "yup-admin-dev";

    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var services = context.HttpContext.RequestServices;
        var configuration = services.GetRequiredService<IConfiguration>();
        var environment = services.GetRequiredService<IHostEnvironment>();

        var configuredKey = configuration[ConfigKey]?.Trim();
        var expectedKey = !string.IsNullOrWhiteSpace(configuredKey)
            ? configuredKey
            : environment.IsDevelopment()
                ? DefaultDevKey
                : null;

        if (string.IsNullOrWhiteSpace(expectedKey))
        {
            context.Result = new ObjectResult(new ProblemDetails
            {
                Title = "Admin authentication not configured",
                Detail = "A chave administrativa do servidor (Admin:ApiKey) não foi configurada.",
                Status = StatusCodes.Status503ServiceUnavailable
            })
            {
                StatusCode = StatusCodes.Status503ServiceUnavailable
            };
            return;
        }

        if (!context.HttpContext.Request.Headers.TryGetValue(HeaderName, out var providedValues))
        {
            context.Result = BuildUnauthorized();
            return;
        }

        var providedKey = providedValues.ToString().Trim();
        if (!FixedTimeEquals(providedKey, expectedKey))
        {
            context.Result = BuildUnauthorized();
            return;
        }

        await next();
    }

    private static UnauthorizedObjectResult BuildUnauthorized() =>
        new(new ProblemDetails
        {
            Title = "Unauthorized",
            Detail = "Chave de acesso administrativa ausente ou incorreta.",
            Status = StatusCodes.Status401Unauthorized
        });

    private static bool FixedTimeEquals(string left, string right)
    {
        var leftBytes = Encoding.UTF8.GetBytes(left);
        var rightBytes = Encoding.UTF8.GetBytes(right);
        return CryptographicOperations.FixedTimeEquals(leftBytes, rightBytes);
    }
}
