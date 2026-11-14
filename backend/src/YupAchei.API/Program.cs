using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Diagnostics;
using YupAchei.API.Extensions;
using YupAchei.Domain.Exceptions;

var builder = WebApplication.CreateBuilder(args);

// Configuração de Controllers com serialização padronizada
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
        options.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
    });

builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();

// RNF02: In-memory HTTP Output Cache para manter tempos de resposta < 200ms
builder.Services.AddOutputCache(options =>
{
    options.AddBasePolicy(policy => policy.Expire(TimeSpan.FromSeconds(60)));
    options.AddPolicy("PublicCatalog", policy =>
        policy.Expire(TimeSpan.FromSeconds(120))
              .SetVaryByQuery("search", "category", "region", "neighborhood", "tags", "openNow", "minRating", "freeOnly", "type"));
});

// CORS do frontend: origens configuradas em Cors:AllowedOrigins (appsettings / variáveis de ambiente)
builder.Services.AddFrontendCors();

builder.Services.AddApplicationServices();
builder.Services.AddInfrastructureServices();

var app = builder.Build();

app.UseExceptionHandler(exceptionApp =>
{
    exceptionApp.Run(async context =>
    {
        var exception = context.Features.Get<IExceptionHandlerFeature>()?.Error;
        if (exception is DomainException domainEx)
        {
            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            await Results.Problem(
                title: "Business rule violation",
                detail: domainEx.Message,
                statusCode: StatusCodes.Status400BadRequest).ExecuteAsync(context);
            return;
        }

        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        await Results.Problem(
            title: "Internal server error",
            statusCode: StatusCodes.Status500InternalServerError).ExecuteAsync(context);
    });
});

// Documentação da API exposta somente em Development:
// /openapi/v1.json (documento nativo do .NET) e /swagger (Swagger UI lendo esse documento)
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", "YupAchei API v1");
        options.DocumentTitle = "YupAchei API";
    });
}

app.UseCors(ServiceCollectionExtensions.FrontendCorsPolicy);
app.UseOutputCache();

// Mapeamento automático dos API Controllers arquiteturais
app.MapControllers();

app.Run();

public partial class Program;
