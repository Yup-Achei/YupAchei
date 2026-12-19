using YupAchei.Domain.Entities;
using YupAchei.Domain.Enums;
using YupAchei.Domain.Exceptions;
using YupAchei.Domain.ValueObjects;

namespace YupAchei.Domain.Tests;

public sealed class AdminEntityUpdateTests
{
    [Fact]
    public void PlaceUpdate_ShouldMutateEditableFieldsAndPreserveRating()
    {
        var place = new Place(
            name: "Café Original",
            slug: "cafe-original",
            description: "Descrição original",
            category: PlaceCategory.Cafes,
            address: new Address("Rua A", "10", "Centro", UrbanRegion.Center, "Porto Velho", "RO"),
            coordinates: new GeoCoordinates(-8.76, -63.90));
        place.ApplyUserReview(5);

        place.Update(
            name: "Café Atualizado",
            slug: "cafe-atualizado",
            description: "Nova descrição",
            category: PlaceCategory.Restaurants,
            kind: PlaceKind.Commercial,
            address: new Address("Rua B", "20", "Olaria", UrbanRegion.Center, "Porto Velho", "RO", "76801-000"),
            coordinates: new GeoCoordinates(-8.75, -63.91),
            priceRange: new PriceRange(20m, 60m, "BRL"),
            isOpen24Hours: false,
            openingHours: new WeeklySchedule([new DailyHours(DayOfWeek.Monday, new TimeOnly(8, 0), new TimeOnly(18, 0))]),
            notes: "Aceita reservas",
            links: new UsefulLinks(instagramHandle: "@cafeatualizado"),
            vibeTags: ["wifi", "pet-friendly", "wifi"],
            photos: [new MediaAsset("https://example.com/cover.jpg", "Capa", true)],
            recommendedBy: "Curadoria",
            isSponsored: true,
            verification: new PlaceVerification(true, true, false, ["Site oficial"], "Falta mapa"));

        Assert.Equal("Café Atualizado", place.Name);
        Assert.Equal("cafe-atualizado", place.Slug);
        Assert.Equal(PlaceCategory.Restaurants, place.Category);
        Assert.Equal(5.0, place.AverageRating);
        Assert.Equal(1, place.ReviewCount);
        Assert.Equal(2, place.VibeTags.Count);
        Assert.True(place.Verification.IsAddressVerified);
        Assert.False(place.Verification.AreCoordinatesVerified);
    }

    [Fact]
    public void PlaceUpdate_ShouldRejectConflictingPetTags()
    {
        var place = new Place(
            name: "Café",
            slug: "cafe",
            description: "Descrição",
            category: PlaceCategory.Cafes,
            address: new Address("Rua A", "10", "Centro", UrbanRegion.Center, "Porto Velho", "RO"),
            coordinates: new GeoCoordinates(-8.76, -63.90));

        Assert.Throws<DomainException>(() => place.Update(
            name: "Café",
            slug: "cafe",
            description: "Descrição",
            category: PlaceCategory.Cafes,
            kind: PlaceKind.Commercial,
            address: place.Address,
            coordinates: place.Coordinates,
            priceRange: place.PriceRange,
            isOpen24Hours: false,
            openingHours: place.OpeningHours,
            notes: null,
            links: place.Links,
            vibeTags: ["pet-friendly", "sem-pets"],
            photos: [],
            recommendedBy: "Equipe",
            isSponsored: false,
            verification: PlaceVerification.Unverified()));
    }

    [Fact]
    public void EventUpdate_ShouldAllowSwitchingBetweenRegisteredPlaceAndFreeLocation()
    {
        var placeId = Guid.NewGuid();
        var start = new DateTimeOffset(2027, 2, 10, 18, 0, 0, TimeSpan.FromHours(-4));
        var end = start.AddHours(3);

        var @event = Event.CreateForPlace(
            title: "Show Inicial",
            description: "Descrição inicial",
            startDate: start,
            endDate: end,
            placeId: placeId,
            priceRange: PriceRange.Free(),
            category: PlaceCategory.Music);

        var freeLocation = new FreeLocation("Praça da EFMM", "Av. Farquar", "Panair", new GeoCoordinates(-8.757, -63.911));

        @event.Update(
            title: "Show Atualizado",
            slug: "show-atualizado",
            category: PlaceCategory.Culture,
            description: "Nova descrição",
            startDate: start.AddDays(1),
            endDate: end.AddDays(1),
            placeId: null,
            freeLocation: freeLocation,
            priceRange: new PriceRange(15m, 30m, "BRL"),
            ticketUrl: "https://example.com/ingressos",
            organizer: new EventOrganizer("Coletivo PVH", "@coletivopvh", true),
            vibeTags: ["familia", "ar-livre"],
            photos: [new MediaAsset("https://example.com/event.jpg", "Show", true)],
            isFeatured: true,
            isSponsored: false);

        Assert.Equal("Show Atualizado", @event.Title);
        Assert.Null(@event.PlaceId);
        Assert.Equal("Praça da EFMM", @event.FreeLocation?.Name);
        Assert.True(@event.IsFeatured);
    }
}
