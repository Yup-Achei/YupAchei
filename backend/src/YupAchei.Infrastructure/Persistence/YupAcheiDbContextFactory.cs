using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using YupAchei.Infrastructure.Extensions;

namespace YupAchei.Infrastructure.Persistence;

/// <summary>
/// Design-time factory used by <c>dotnet ef</c>. Reads the connection string from the
/// <c>ConnectionStrings__DefaultConnection</c> environment variable; when absent, a local dummy
/// value is used so <c>migrations add</c> works offline (it never opens a connection).
/// <c>database update</c> requires the environment variable (or appsettings via the API host).
/// </summary>
public sealed class YupAcheiDbContextFactory : IDesignTimeDbContextFactory<YupAcheiDbContext>
{
    public YupAcheiDbContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString) || connectionString.TrimStart().StartsWith('<'))
        {
            connectionString = "Host=localhost;Database=yupachei;Username=postgres";
        }

        var options = new DbContextOptionsBuilder<YupAcheiDbContext>();
        InfrastructureServiceExtensions.ConfigureDbContext(
            options,
            InfrastructureServiceExtensions.NormalizeConnectionString(connectionString));
        return new YupAcheiDbContext(options.Options);
    }
}
