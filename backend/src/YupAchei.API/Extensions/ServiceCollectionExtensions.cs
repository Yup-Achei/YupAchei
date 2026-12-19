using Microsoft.AspNetCore.Cors.Infrastructure;
using YupAchei.Application.Interfaces;
using YupAchei.Application.Services;
using YupAchei.Domain.Repositories;
using YupAchei.Infrastructure.Repositories;
using YupAchei.Infrastructure.Services;

namespace YupAchei.API.Extensions;

public static class ServiceCollectionExtensions
{
    public const string FrontendCorsPolicy = "FrontendPolicy";
    private const string AllowedOriginsConfigKey = "Cors:AllowedOrigins";

    /// <summary>
    /// Registra a política CORS do frontend com as origens lidas de <c>Cors:AllowedOrigins</c>.
    /// A leitura acontece ao resolver as opções, então valores de ambiente/variáveis de ambiente
    /// (ex.: <c>Cors__AllowedOrigins__0</c>) são respeitados sem recompilar.
    /// </summary>
    public static IServiceCollection AddFrontendCors(this IServiceCollection services)
    {
        services.AddCors();
        services.AddOptions<CorsOptions>()
            .Configure<IConfiguration>((options, configuration) =>
            {
                var allowedOrigins = configuration.GetSection(AllowedOriginsConfigKey).Get<string[]>() ?? [];
                options.AddPolicy(FrontendCorsPolicy, policy =>
                    policy.WithOrigins(allowedOrigins)
                          .AllowAnyHeader()
                          .AllowAnyMethod());
            });
        return services;
    }

    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddScoped<ICatalogService, CatalogService>();
        services.AddScoped<IAdminCatalogService, AdminCatalogService>();
        services.AddScoped<IRecommendationService, RecommendationService>();
        return services;
    }

    public static IServiceCollection AddInfrastructureServices(
        this IServiceCollection services,
        string? uploadsDirectory = null)
    {
        services.AddSingleton<IPlaceRepository, InMemoryPlaceRepository>();
        services.AddSingleton<IEventRepository, InMemoryEventRepository>();
        services.AddSingleton<InMemoryUserRepository>();
        services.AddSingleton<IUserRepository>(sp => sp.GetRequiredService<InMemoryUserRepository>());
        services.AddSingleton<IUserReviewRepository>(sp => sp.GetRequiredService<InMemoryUserRepository>());
        services.AddScoped<IRecommendationAgent, LocalRecommendationAgentService>();

        var mediaOptions = new LocalMediaStorageOptions
        {
            UploadsDirectory = uploadsDirectory ?? Path.Combine(AppContext.BaseDirectory, "wwwroot", "uploads"),
            PublicBasePath = "/uploads"
        };
        services.AddSingleton(mediaOptions);
        services.AddSingleton<IMediaStorageService, LocalMediaStorageService>();
        return services;
    }
}
