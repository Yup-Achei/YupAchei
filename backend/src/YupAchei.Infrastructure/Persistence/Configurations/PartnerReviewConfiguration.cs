using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using YupAchei.Domain.Entities;

namespace YupAchei.Infrastructure.Persistence.Configurations;

internal sealed class PartnerReviewConfiguration : IEntityTypeConfiguration<PartnerReview>
{
    public void Configure(EntityTypeBuilder<PartnerReview> builder)
    {
        builder.ToTable("partner_reviews");
        builder.HasKey(r => r.Id);
        builder.Property(r => r.Id).HasColumnName("id").ValueGeneratedNever();

        // Get-only auto-properties: EF writes the compiler-generated backing fields.
        builder.Property(r => r.PlaceId).HasColumnName("place_id");
        builder.Property(r => r.PartnerId).HasColumnName("partner_id");
        builder.Property(r => r.BadgeOrScore).HasColumnName("badge_or_score").IsRequired();
        builder.Property(r => r.ShortComment)
            .HasColumnName("short_comment")
            .HasMaxLength(PartnerReview.MaxShortCommentLength)
            .IsRequired();
        builder.Property(r => r.IsFeatured).HasColumnName("is_featured");

        builder.HasOne(r => r.Partner)
            .WithMany()
            .HasForeignKey(r => r.PartnerId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);
    }
}
