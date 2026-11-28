using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using YupAchei.Domain.ValueObjects;
using YupAchei.Infrastructure.Persistence.Conversions;

namespace YupAchei.Infrastructure.Persistence.Configurations;

/// <summary>Owned value-object mappings shared by more than one aggregate.</summary>
internal static class OwnedTypeMappings
{
    public static void ConfigurePriceRange<TOwner>(OwnedNavigationBuilder<TOwner, PriceRange> price)
        where TOwner : class
    {
        price.Property(p => p.MinAmount).HasColumnName("price_range_min_amount").HasPrecision(12, 2)
            .HasConversion(PersistenceConverters.TrimmedDecimal);
        price.Property(p => p.MaxAmount).HasColumnName("price_range_max_amount").HasPrecision(12, 2)
            .HasConversion(PersistenceConverters.TrimmedDecimal);
        price.Property(p => p.Currency).HasColumnName("price_range_currency").HasColumnType("char(3)").IsRequired();
        price.Ignore(p => p.IsFree);
    }
}
