using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using YupAchei.Domain.Entities;

namespace YupAchei.Infrastructure.Persistence.Configurations;

internal sealed class PartnerConfiguration : IEntityTypeConfiguration<Partner>
{
    public void Configure(EntityTypeBuilder<Partner> builder)
    {
        builder.ToTable("partners");
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Id).HasColumnName("id").ValueGeneratedNever();
        builder.Property(p => p.Name).HasColumnName("name").IsRequired();
        builder.Property(p => p.AvatarUrl).HasColumnName("avatar_url").IsRequired();
        builder.Property(p => p.SocialNetwork).HasColumnName("social_network");
        builder.Property(p => p.SocialProfileUrl).HasColumnName("social_profile_url");
        builder.Property(p => p.IsActive).HasColumnName("is_active");
    }
}
