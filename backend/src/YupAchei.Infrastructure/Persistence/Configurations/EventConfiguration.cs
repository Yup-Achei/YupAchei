using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using YupAchei.Domain.Entities;
using YupAchei.Infrastructure.Persistence.Conversions;

namespace YupAchei.Infrastructure.Persistence.Configurations;

internal sealed class EventConfiguration : IEntityTypeConfiguration<Event>
{
    public void Configure(EntityTypeBuilder<Event> builder)
    {
        builder.ToTable("events");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).HasColumnName("id").ValueGeneratedNever();

        builder.Property(e => e.Slug).HasColumnName("slug").IsRequired();
        builder.HasIndex(e => e.Slug).IsUnique();
        builder.Property(e => e.IsSimulated).HasColumnName("is_simulated");
        builder.Property(e => e.Title).HasColumnName("title").IsRequired();
        builder.Property(e => e.Category).HasColumnName("category");
        builder.Property(e => e.Description).HasColumnName("description").IsRequired();
        builder.Property(e => e.StartDate)
            .HasColumnName("start_date")
            .HasColumnType("timestamptz")
            .HasConversion(PersistenceConverters.UtcDateTimeOffset);
        builder.Property(e => e.EndDate)
            .HasColumnName("end_date")
            .HasColumnType("timestamptz")
            .HasConversion(PersistenceConverters.UtcDateTimeOffset);
        builder.Property(e => e.Status).HasColumnName("status");
        builder.Property(e => e.IsActive).HasColumnName("is_active");
        builder.Property(e => e.TicketUrl).HasColumnName("ticket_url");
        builder.Property(e => e.IsFeatured).HasColumnName("is_featured");
        builder.Property(e => e.IsSponsored).HasColumnName("is_sponsored");

        // Optional link to a registered Place (XOR with free_location, enforced by the Domain).
        builder.Property(e => e.PlaceId).HasColumnName("place_id");
        builder.HasOne<Place>()
            .WithMany()
            .HasForeignKey(e => e.PlaceId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);

        builder.OwnsOne(e => e.PriceRange, OwnedTypeMappings.ConfigurePriceRange);
        builder.Navigation(e => e.PriceRange).IsRequired();

        builder.Property(e => e.FreeLocation)
            .HasColumnName("free_location")
            .HasColumnType("jsonb")
            .HasConversion(PersistenceConverters.FreeLocation);

        builder.Property(e => e.Organizer)
            .HasColumnName("organizer")
            .HasColumnType("jsonb")
            .HasConversion(PersistenceConverters.Organizer);

        builder.Property(e => e.VibeTags)
            .HasField("_vibeTags")
            .UsePropertyAccessMode(PropertyAccessMode.Field)
            .HasColumnName("vibe_tags")
            .HasColumnType("text[]")
            .HasConversion(PersistenceConverters.StringList, PersistenceConverters.StringListComparer)
            .IsRequired();

        builder.Property(e => e.Photos)
            .HasField("_photos")
            .UsePropertyAccessMode(PropertyAccessMode.Field)
            .HasColumnName("photos")
            .HasColumnType("jsonb")
            .HasConversion(PersistenceConverters.MediaAssets, PersistenceConverters.MediaAssetsComparer)
            .IsRequired();

        builder.Ignore(e => e.VenueName);
        builder.Ignore(e => e.HasPlaceLink);
        builder.Ignore(e => e.HasFreeLocation);

        builder.HasIndex(e => new { e.Status, e.IsActive, e.EndDate });
    }
}
