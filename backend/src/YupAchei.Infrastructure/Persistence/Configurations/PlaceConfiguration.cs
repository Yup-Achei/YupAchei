using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using YupAchei.Domain.Entities;
using YupAchei.Infrastructure.Persistence.Conversions;

namespace YupAchei.Infrastructure.Persistence.Configurations;

internal sealed class PlaceConfiguration : IEntityTypeConfiguration<Place>
{
    public void Configure(EntityTypeBuilder<Place> builder)
    {
        builder.ToTable("places");
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Id).HasColumnName("id").ValueGeneratedNever();

        builder.Property(p => p.Name).HasColumnName("name").IsRequired();
        builder.Property(p => p.Slug).HasColumnName("slug").IsRequired();
        builder.HasIndex(p => p.Slug).IsUnique();
        builder.Property(p => p.Description).HasColumnName("description").IsRequired();
        builder.Property(p => p.Category).HasColumnName("category");
        builder.Property(p => p.Kind).HasColumnName("kind");
        builder.Property(p => p.AverageRating).HasColumnName("average_rating");
        builder.Property(p => p.ReviewCount).HasColumnName("review_count");
        builder.Property(p => p.RecommendedBy).HasColumnName("recommended_by").IsRequired();
        builder.Property(p => p.IsSponsored).HasColumnName("is_sponsored");
        builder.Property(p => p.Status).HasColumnName("status");
        builder.Property(p => p.IsActive).HasColumnName("is_active");
        builder.Property(p => p.IsOpen24Hours).HasColumnName("is_open_24_hours");
        builder.Property(p => p.Notes).HasColumnName("notes");
        builder.Property(p => p.UpdatedAt)
            .HasColumnName("updated_at")
            .HasColumnType("timestamptz")
            .HasConversion(PersistenceConverters.UtcDateTimeOffset);

        builder.Ignore(p => p.IsApproved);

        builder.OwnsOne(p => p.Address, address =>
        {
            address.Property(a => a.Street).HasColumnName("address_street");
            address.Property(a => a.Number).HasColumnName("address_number").IsRequired();
            address.Property(a => a.Neighborhood).HasColumnName("address_neighborhood");
            address.Property(a => a.Region).HasColumnName("address_region");
            address.Property(a => a.City).HasColumnName("address_city").IsRequired();
            address.Property(a => a.State).HasColumnName("address_state").HasColumnType("char(2)").IsRequired();
            address.Property(a => a.ZipCode).HasColumnName("address_zip_code");
            address.Property(a => a.Complement).HasColumnName("address_complement");
        });
        builder.Navigation(p => p.Address).IsRequired();

        builder.OwnsOne(p => p.Coordinates, coordinates =>
        {
            coordinates.Property(c => c.Latitude).HasColumnName("coordinates_latitude");
            coordinates.Property(c => c.Longitude).HasColumnName("coordinates_longitude");
        });
        builder.Navigation(p => p.Coordinates).IsRequired();

        builder.OwnsOne(p => p.PriceRange, OwnedTypeMappings.ConfigurePriceRange);
        builder.Navigation(p => p.PriceRange).IsRequired();

        builder.OwnsOne(p => p.Links, links =>
        {
            links.Property(l => l.GoogleMapsUrl).HasColumnName("links_google_maps_url");
            links.Property(l => l.InstagramHandle).HasColumnName("links_instagram_handle");
            links.Property(l => l.WhatsAppNumber).HasColumnName("links_whatsapp_number");
            links.Property(l => l.Phone).HasColumnName("links_phone");
            links.Property(l => l.Email).HasColumnName("links_email");
            links.Property(l => l.WebsiteUrl).HasColumnName("links_website_url");
        });
        builder.Navigation(p => p.Links).IsRequired();

        builder.OwnsOne(p => p.Verification, verification =>
        {
            verification.Property(v => v.IsAddressVerified).HasColumnName("verification_is_address_verified");
            verification.Property(v => v.IsScheduleVerified).HasColumnName("verification_is_schedule_verified");
            verification.Property(v => v.AreCoordinatesVerified).HasColumnName("verification_are_coordinates_verified");
            verification.Property(v => v.Sources)
                .HasColumnName("verification_sources")
                .HasColumnType("text[]")
                .HasConversion(PersistenceConverters.StringList, PersistenceConverters.StringListComparer);
            verification.Property(v => v.Notes).HasColumnName("verification_notes");
        });
        builder.Navigation(p => p.Verification).IsRequired();

        builder.Property(p => p.OpeningHours)
            .HasColumnName("opening_hours")
            .HasColumnType("jsonb")
            .HasConversion(PersistenceConverters.WeeklySchedule, PersistenceConverters.WeeklyScheduleComparer)
            .IsRequired();

        // Read-only collections backed by private fields (_vibeTags / _photos).
        builder.Property(p => p.VibeTags)
            .HasField("_vibeTags")
            .UsePropertyAccessMode(PropertyAccessMode.Field)
            .HasColumnName("vibe_tags")
            .HasColumnType("text[]")
            .HasConversion(PersistenceConverters.StringList, PersistenceConverters.StringListComparer)
            .IsRequired();

        builder.Property(p => p.Photos)
            .HasField("_photos")
            .UsePropertyAccessMode(PropertyAccessMode.Field)
            .HasColumnName("photos")
            .HasColumnType("jsonb")
            .HasConversion(PersistenceConverters.MediaAssets, PersistenceConverters.MediaAssetsComparer)
            .IsRequired();

        // Partner reviews live in their own table; the aggregate keeps them in _partnerReviews.
        builder.HasMany(p => p.PartnerReviews)
            .WithOne()
            .HasForeignKey(r => r.PlaceId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(p => p.PartnerReviews)
            .HasField("_partnerReviews")
            .UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.HasIndex(p => new { p.Status, p.IsActive });
        builder.HasIndex(p => p.Category);
    }
}
