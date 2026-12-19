using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using YupAchei.API.Controllers;
using YupAchei.API.Extensions;
using YupAchei.Domain.Exceptions;
using YupAchei.Infrastructure.Extensions;
using YupAchei.Infrastructure.Persistence;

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
              .Tag(AdminPlacesController.PublicCatalogCacheTag)
              .SetVaryByQuery("search", "category", "region", "neighborhood", "tags", "openNow", "minRating", "freeOnly", "type"));
});

// CORS do frontend: origens configuradas em Cors:AllowedOrigins (appsettings / variáveis de ambiente)
builder.Services.AddFrontendCors();

var uploadsDirectory = Path.Combine(
    builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot"),
    "uploads");
Directory.CreateDirectory(uploadsDirectory);

builder.Services.AddApplicationServices();
builder.Services.AddInfrastructureServices(uploadsDirectory);

// Persistência do catálogo: PostgreSQL (Supabase) quando ConnectionStrings:DefaultConnection estiver
// configurada; caso contrário mantém os repositórios em memória (testes / dev sem banco).
var usePostgres = builder.Configuration.HasPostgresConnection();
if (usePostgres)
{
    builder.Services.AddYupAcheiPostgres(builder.Configuration);
}

var app = builder.Build();

if (usePostgres)
{
    // Em Development aplica as migrations pendentes e popula o catálogo (seeder idempotente).
    // Fora de Development, o seed só roda com Database:SeedOnStartup=true; migrations via `dotnet ef database update`.
    var seedOnStartup = app.Environment.IsDevelopment() || app.Configuration.GetValue<bool>("Database:SeedOnStartup");
    if (app.Environment.IsDevelopment() || seedOnStartup)
    {
        await using var scope = app.Services.CreateAsyncScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<YupAcheiDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("Database");

        if (app.Environment.IsDevelopment())
        {
            await dbContext.Database.MigrateAsync();
        }

        if (seedOnStartup)
        {
            await EfCatalogSeeder.SeedAsync(dbContext, logger);
        }
    }
}
else
{
    app.Logger.LogWarning(
        "ConnectionStrings:DefaultConnection não configurada: usando repositórios em memória. Veja docs/database.md.");
}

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
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadsDirectory),
    RequestPath = "/uploads"
});
app.UseOutputCache();

// Mapeamento automático dos API Controllers arquiteturais
app.MapControllers();

await app.RunAsync();

public partial class Program;
