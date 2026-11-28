using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Npgsql;
using YupAchei.Domain.Repositories;
using YupAchei.Infrastructure.Persistence;
using YupAchei.Infrastructure.Repositories;

namespace YupAchei.Infrastructure.Extensions;

public static class InfrastructureServiceExtensions
{
    public const string ConnectionStringName = "DefaultConnection";

    /// <summary>
    /// True when <c>ConnectionStrings:DefaultConnection</c> holds a real value
    /// (not empty and not the <c>&lt;SUPABASE_DB_URL&gt;</c> placeholder).
    /// </summary>
    public static bool HasPostgresConnection(this IConfiguration configuration)
    {
        var value = configuration.GetConnectionString(ConnectionStringName);
        return !string.IsNullOrWhiteSpace(value) && !value.TrimStart().StartsWith('<');
    }

    /// <summary>
    /// Registers <see cref="YupAcheiDbContext"/> (Npgsql) and the EF catalog repositories,
    /// replacing any previously registered (in-memory) <see cref="IPlaceRepository"/> /
    /// <see cref="IEventRepository"/>.
    /// </summary>
    public static IServiceCollection AddYupAcheiPostgres(this IServiceCollection services, IConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);

        if (!configuration.HasPostgresConnection())
        {
            throw new InvalidOperationException(
                $"ConnectionStrings:{ConnectionStringName} is not configured. See docs/database.md.");
        }

        var connectionString = NormalizeConnectionString(configuration.GetConnectionString(ConnectionStringName)!);

        services.AddDbContext<YupAcheiDbContext>(options => ConfigureDbContext(options, connectionString));

        services.RemoveAll<IPlaceRepository>();
        services.RemoveAll<IEventRepository>();
        services.AddScoped<IPlaceRepository, EfPlaceRepository>();
        services.AddScoped<IEventRepository, EfEventRepository>();

        return services;
    }

    internal static void ConfigureDbContext(DbContextOptionsBuilder options, string connectionString)
    {
        options
            .UseNpgsql(connectionString, npgsql =>
            {
                npgsql.MigrationsHistoryTable("__ef_migrations_history");
                npgsql.EnableRetryOnFailure(maxRetryCount: 3);
            })
            .UseSnakeCaseNamingConvention()
            .ReplaceService<IConstructorBindingFactory, DomainConstructorBindingFactory>();
    }

    /// <summary>
    /// Accepts both the ADO.NET format (<c>Host=...;Username=...</c>) and the URI format shown by
    /// Supabase (<c>postgresql://user:password@host:5432/postgres</c>), which Npgsql does not parse natively.
    /// </summary>
    public static string NormalizeConnectionString(string connectionString)
    {
        var trimmed = connectionString.Trim();
        if (!trimmed.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase) &&
            !trimmed.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase))
        {
            return trimmed;
        }

        var uri = new Uri(trimmed);
        var userInfo = uri.UserInfo.Split(':', 2);
        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.IsDefaultPort || uri.Port <= 0 ? 5432 : uri.Port,
            Database = uri.AbsolutePath.Trim('/') is { Length: > 0 } db ? Uri.UnescapeDataString(db) : "postgres",
            Username = Uri.UnescapeDataString(userInfo[0]),
            Password = userInfo.Length > 1 ? Uri.UnescapeDataString(userInfo[1]) : null,
            SslMode = SslMode.Require
        };

        foreach (var pair in uri.Query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            var parts = pair.Split('=', 2);
            if (parts.Length == 2 && parts[0].Equals("sslmode", StringComparison.OrdinalIgnoreCase) &&
                Enum.TryParse<SslMode>(parts[1], ignoreCase: true, out var sslMode))
            {
                builder.SslMode = sslMode;
            }
        }

        return builder.ConnectionString;
    }
}
