using Microsoft.EntityFrameworkCore;
using YupAchei.Domain.Entities;

namespace YupAchei.Infrastructure.Persistence;

/// <summary>
/// EF Core context of the public catalog (PostgreSQL / Supabase).
/// Table and column names follow snake_case (see <c>docs/database.md</c>).
/// </summary>
public sealed class YupAcheiDbContext : DbContext
{
    public YupAcheiDbContext(DbContextOptions<YupAcheiDbContext> options) : base(options)
    {
    }

    public DbSet<Place> Places => Set<Place>();
    public DbSet<Partner> Partners => Set<Partner>();
    public DbSet<PartnerReview> PartnerReviews => Set<PartnerReview>();
    public DbSet<Event> Events => Set<Event>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(YupAcheiDbContext).Assembly);
    }
}
