using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using YupAchei.Application.DTOs;
using YupAchei.Application.Interfaces;
using YupAchei.Domain.Entities;
using YupAchei.Domain.Enums;
using YupAchei.Domain.Exceptions;
using YupAchei.Domain.Repositories;
using YupAchei.Domain.ValueObjects;

namespace YupAchei.Application.Services;

public sealed partial class AdminCatalogService : IAdminCatalogService
{
    private static readonly TimeSpan PortoVelhoOffset = TimeSpan.FromHours(-4);

    private readonly IPlaceRepository _placeRepository;
    private readonly IEventRepository _eventRepository;

    public AdminCatalogService(IPlaceRepository placeRepository, IEventRepository eventRepository)
    {
        _placeRepository = placeRepository;
        _eventRepository = eventRepository;
    }

    public async Task<IReadOnlyList<PlaceDto>> ListPlacesAsync(
        AdminPlaceFilterDto filter,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(filter);

        var category = string.IsNullOrWhiteSpace(filter.Category)
            ? null
            : CatalogService.TryParseCategory(filter.Category);

        var status = TryParseStatus(filter.Status);

        var criteria = new AdminPlaceSearchCriteria(
            SearchTerm: filter.Search,
            Category: category,
            Neighborhood: filter.Neighborhood,
            Status: status);

        var places = await _placeRepository.SearchAdminAsync(criteria, cancellationToken);
        var now = DateTimeOffset.UtcNow.ToOffset(PortoVelhoOffset);

        return places.Select(p => CatalogService.MapPlaceToDto(p, now)).ToList();
    }

    public async Task<PlaceDto?> GetPlaceByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var place = await _placeRepository.GetByIdAsync(id, cancellationToken);
        if (place is null || !place.IsActive)
        {
            return null;
        }

        var now = DateTimeOffset.UtcNow.ToOffset(PortoVelhoOffset);
        return CatalogService.MapPlaceToDto(place, now);
    }

    public async Task<PlaceDto> CreatePlaceAsync(
        UpsertPlaceRequestDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var slug = NormalizeSlug(request.Slug, request.Name);
        if (await _placeRepository.ExistsBySlugAsync(slug, excludeId: null, cancellationToken))
        {
            throw new DomainException($"Já existe um local cadastrado com o slug '{slug}'.");
        }

        var category = ParsePlaceCategory(request.CategoryId);
        var kind = ParsePlaceKind(request.Kind);
        var address = BuildAddress(request.Address);
        var coordinates = BuildCoordinates(request.Coordinates);
        var priceRange = BuildPriceRange(request.PriceRange);
        var schedule = BuildWeeklySchedule(request.OpeningHours);
        var links = BuildUsefulLinks(request.Contact);
        var photos = BuildPlacePhotos(request.Images, request.Name);
        var verification = BuildVerification(request.Verification);

        var place = new Place(
            name: request.Name,
            slug: slug,
            description: request.Description,
            category: category,
            address: address,
            coordinates: coordinates,
            openingHours: schedule,
            links: links,
            vibeTags: request.Tags,
            photos: photos,
            kind: kind,
            priceRange: priceRange,
            isOpen24Hours: request.IsOpen24Hours,
            notes: request.Notes,
            recommendedBy: request.RecommendedBy ?? "Equipe Yup Achei",
            isSponsored: request.IsSponsored,
            verification: verification,
            updatedAt: DateTimeOffset.UtcNow.ToOffset(PortoVelhoOffset));

        ApplyRequestedStatus(place, request.Status);

        await _placeRepository.AddAsync(place, cancellationToken);

        var now = DateTimeOffset.UtcNow.ToOffset(PortoVelhoOffset);
        return CatalogService.MapPlaceToDto(place, now);
    }

    public async Task<PlaceDto?> UpdatePlaceAsync(
        Guid id,
        UpsertPlaceRequestDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var place = await _placeRepository.GetByIdAsync(id, cancellationToken);
        if (place is null || !place.IsActive)
        {
            return null;
        }

        var slug = NormalizeSlug(request.Slug, request.Name);
        if (await _placeRepository.ExistsBySlugAsync(slug, excludeId: id, cancellationToken))
        {
            throw new DomainException($"Já existe outro local cadastrado com o slug '{slug}'.");
        }

        var category = ParsePlaceCategory(request.CategoryId);
        var kind = ParsePlaceKind(request.Kind);
        var address = BuildAddress(request.Address, place.Address.Region);
        var coordinates = BuildCoordinates(request.Coordinates);
        var priceRange = BuildPriceRange(request.PriceRange);
        var schedule = BuildWeeklySchedule(request.OpeningHours);
        var links = BuildUsefulLinks(request.Contact, place.Links.GoogleMapsUrl);
        var photos = BuildPlacePhotos(request.Images, request.Name);
        var verification = request.Verification is null
            ? place.Verification
            : BuildVerification(request.Verification);

        place.Update(
            name: request.Name,
            slug: slug,
            description: request.Description,
            category: category,
            kind: kind,
            address: address,
            coordinates: coordinates,
            priceRange: priceRange,
            isOpen24Hours: request.IsOpen24Hours,
            openingHours: schedule,
            notes: request.Notes,
            links: links,
            vibeTags: request.Tags,
            photos: photos,
            recommendedBy: request.RecommendedBy ?? place.RecommendedBy,
            isSponsored: request.IsSponsored,
            verification: verification,
            updatedAt: DateTimeOffset.UtcNow.ToOffset(PortoVelhoOffset));

        ApplyRequestedStatus(place, request.Status);

        await _placeRepository.UpdateAsync(place, cancellationToken);

        var now = DateTimeOffset.UtcNow.ToOffset(PortoVelhoOffset);
        return CatalogService.MapPlaceToDto(place, now);
    }

    public async Task<PlaceDto?> UpdatePlaceStatusAsync(
        Guid id,
        string status,
        CancellationToken cancellationToken = default)
    {
        var place = await _placeRepository.GetByIdAsync(id, cancellationToken);
        if (place is null || !place.IsActive)
        {
            return null;
        }

        var parsed = ParseRequiredStatus(status);
        ApplyStatusTransition(place, parsed);

        await _placeRepository.UpdateAsync(place, cancellationToken);

        var now = DateTimeOffset.UtcNow.ToOffset(PortoVelhoOffset);
        return CatalogService.MapPlaceToDto(place, now);
    }

    public async Task<IReadOnlyList<EventDto>> ListEventsAsync(
        AdminEventFilterDto filter,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(filter);

        var category = string.IsNullOrWhiteSpace(filter.Category)
            ? null
            : CatalogService.TryParseCategory(filter.Category);

        var status = TryParseStatus(filter.Status);

        var criteria = new AdminEventSearchCriteria(
            SearchTerm: filter.Search,
            Category: category,
            Status: status);

        var events = await _eventRepository.SearchAdminAsync(criteria, cancellationToken);
        return events.Select(CatalogService.MapEventToDto).ToList();
    }

    public async Task<EventDto?> GetEventByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var @event = await _eventRepository.GetByIdAsync(id, cancellationToken);
        if (@event is null || !@event.IsActive)
        {
            return null;
        }

        return CatalogService.MapEventToDto(@event);
    }

    public async Task<EventDto> CreateEventAsync(
        UpsertEventRequestDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var slug = NormalizeSlug(request.Slug, request.Title);
        if (await _eventRepository.ExistsBySlugAsync(slug, excludeId: null, cancellationToken))
        {
            throw new DomainException($"Já existe um evento cadastrado com o slug '{slug}'.");
        }

        var category = ParseEventCategory(request.CategoryId);
        var startDate = ParseDate(request.StartDate, "início");
        var endDate = ParseDate(request.EndDate, "término");
        var (placeId, freeLocation) = await ResolveEventLocationAsync(request.PlaceId, request.FreeLocation, cancellationToken);
        var priceRange = BuildPriceRange(request.PriceRange);
        var organizer = BuildOrganizer(request.Organizer);
        var photos = BuildEventPhotos(request.Image, request.Title);

        var @event = placeId.HasValue
            ? Event.CreateForPlace(
                title: request.Title,
                description: request.Description,
                startDate: startDate,
                endDate: endDate,
                placeId: placeId.Value,
                priceRange: priceRange,
                ticketUrl: request.TicketUrl,
                vibeTags: request.Tags,
                photos: photos,
                slug: slug,
                category: category,
                organizer: organizer,
                isFeatured: request.IsFeatured,
                isSponsored: request.IsSponsored)
            : Event.CreateForFreeLocation(
                title: request.Title,
                description: request.Description,
                startDate: startDate,
                endDate: endDate,
                freeLocation: freeLocation!,
                priceRange: priceRange,
                ticketUrl: request.TicketUrl,
                vibeTags: request.Tags,
                photos: photos,
                slug: slug,
                category: category,
                organizer: organizer,
                isFeatured: request.IsFeatured,
                isSponsored: request.IsSponsored);

        ApplyRequestedStatus(@event, request.Status);

        await _eventRepository.AddAsync(@event, cancellationToken);
        return CatalogService.MapEventToDto(@event);
    }

    public async Task<EventDto?> UpdateEventAsync(
        Guid id,
        UpsertEventRequestDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var @event = await _eventRepository.GetByIdAsync(id, cancellationToken);
        if (@event is null || !@event.IsActive)
        {
            return null;
        }

        var slug = NormalizeSlug(request.Slug, request.Title);
        if (await _eventRepository.ExistsBySlugAsync(slug, excludeId: id, cancellationToken))
        {
            throw new DomainException($"Já existe outro evento cadastrado com o slug '{slug}'.");
        }

        var category = ParseEventCategory(request.CategoryId);
        var startDate = ParseDate(request.StartDate, "início");
        var endDate = ParseDate(request.EndDate, "término");
        var (placeId, freeLocation) = await ResolveEventLocationAsync(request.PlaceId, request.FreeLocation, cancellationToken);
        var priceRange = BuildPriceRange(request.PriceRange);
        var organizer = BuildOrganizer(request.Organizer);
        var photos = BuildEventPhotos(request.Image, request.Title);

        @event.Update(
            title: request.Title,
            slug: slug,
            category: category,
            description: request.Description,
            startDate: startDate,
            endDate: endDate,
            placeId: placeId,
            freeLocation: freeLocation,
            priceRange: priceRange,
            ticketUrl: request.TicketUrl,
            organizer: organizer,
            vibeTags: request.Tags,
            photos: photos,
            isFeatured: request.IsFeatured,
            isSponsored: request.IsSponsored);

        ApplyRequestedStatus(@event, request.Status);

        await _eventRepository.UpdateAsync(@event, cancellationToken);
        return CatalogService.MapEventToDto(@event);
    }

    public async Task<EventDto?> UpdateEventStatusAsync(
        Guid id,
        string status,
        CancellationToken cancellationToken = default)
    {
        var @event = await _eventRepository.GetByIdAsync(id, cancellationToken);
        if (@event is null || !@event.IsActive)
        {
            return null;
        }

        var parsed = ParseRequiredStatus(status);
        ApplyStatusTransition(@event, parsed);

        await _eventRepository.UpdateAsync(@event, cancellationToken);
        return CatalogService.MapEventToDto(@event);
    }

    private async Task<(Guid? PlaceId, FreeLocation? FreeLocation)> ResolveEventLocationAsync(
        string? rawPlaceId,
        FreeLocationDto? freeLocationDto,
        CancellationToken cancellationToken)
    {
        var hasPlaceId = !string.IsNullOrWhiteSpace(rawPlaceId);
        var hasFreeLocation = freeLocationDto is not null;

        if (hasPlaceId == hasFreeLocation)
        {
            throw new DomainException("Informe um local cadastrado (placeId) OU um local avulso (freeLocation), nunca ambos ou nenhum.");
        }

        if (hasPlaceId)
        {
            if (!Guid.TryParse(rawPlaceId, out var placeGuid))
            {
                throw new DomainException("O identificador do local vinculado é inválido.");
            }

            var linkedPlace = await _placeRepository.GetByIdAsync(placeGuid, cancellationToken);
            if (linkedPlace is null || !linkedPlace.IsActive)
            {
                throw new DomainException("O local selecionado para o evento não foi encontrado.");
            }

            return (placeGuid, null);
        }

        var coords = BuildCoordinates(freeLocationDto!.Coordinates);
        var freeLocation = new FreeLocation(
            freeLocationDto.Name,
            freeLocationDto.AddressText,
            freeLocationDto.Neighborhood,
            coords);

        return (null, freeLocation);
    }

    private static PlaceCategory ParsePlaceCategory(string categoryId)
    {
        return CatalogService.TryParseCategory(categoryId)
               ?? throw new DomainException($"Categoria de local inválida: '{categoryId}'.");
    }

    private static PlaceCategory ParseEventCategory(string categoryId)
    {
        return CatalogService.TryParseCategory(categoryId)
               ?? throw new DomainException($"Categoria de evento inválida: '{categoryId}'.");
    }

    private static PlaceKind ParsePlaceKind(string? kind) =>
        kind?.Trim().ToLowerInvariant() switch
        {
            "publico" or "public" => PlaceKind.Public,
            "comercial" or "commercial" or null or "" => PlaceKind.Commercial,
            _ => throw new DomainException($"Tipo de local inválido: '{kind}'.")
        };

    private static PublicationStatus? TryParseStatus(string? status) =>
        status?.Trim().ToLowerInvariant() switch
        {
            "aprovado" or "approved" => PublicationStatus.Approved,
            "em_revisao" or "under_review" or "underreview" => PublicationStatus.UnderReview,
            "rejeitado" or "rejected" => PublicationStatus.Rejected,
            _ => null
        };

    private static PublicationStatus ParseRequiredStatus(string? status) =>
        TryParseStatus(status)
        ?? throw new DomainException($"Status de publicação inválido: '{status}'. Use 'aprovado', 'em_revisao' ou 'rejeitado'.");

    private static void ApplyRequestedStatus(Place place, string? requestedStatus)
    {
        if (string.IsNullOrWhiteSpace(requestedStatus))
        {
            return;
        }

        ApplyStatusTransition(place, ParseRequiredStatus(requestedStatus));
    }

    private static void ApplyStatusTransition(Place place, PublicationStatus target)
    {
        switch (target)
        {
            case PublicationStatus.Approved:
                if (place.Status == PublicationStatus.Rejected)
                {
                    place.SendToReview();
                }
                place.Approve();
                break;
            case PublicationStatus.UnderReview:
                place.SendToReview();
                break;
            case PublicationStatus.Rejected:
                if (place.Status != PublicationStatus.UnderReview)
                {
                    place.SendToReview();
                }
                place.Reject();
                break;
        }
    }

    private static void ApplyRequestedStatus(Event @event, string? requestedStatus)
    {
        if (string.IsNullOrWhiteSpace(requestedStatus))
        {
            return;
        }

        ApplyStatusTransition(@event, ParseRequiredStatus(requestedStatus));
    }

    private static void ApplyStatusTransition(Event @event, PublicationStatus target)
    {
        switch (target)
        {
            case PublicationStatus.Approved:
                if (@event.Status == PublicationStatus.Rejected)
                {
                    @event.SendToReview();
                }
                @event.Approve();
                break;
            case PublicationStatus.UnderReview:
                @event.SendToReview();
                break;
            case PublicationStatus.Rejected:
                if (@event.Status != PublicationStatus.UnderReview)
                {
                    @event.SendToReview();
                }
                @event.Reject();
                break;
        }
    }

    private static Address BuildAddress(AddressDto? dto, UrbanRegion? existingRegion = null)
    {
        if (dto is null)
        {
            throw new DomainException("O endereço do local é obrigatório.");
        }

        return new Address(
            street: dto.Street,
            number: dto.Number,
            neighborhood: dto.Neighborhood,
            region: existingRegion,
            city: string.IsNullOrWhiteSpace(dto.City) ? "Porto Velho" : dto.City,
            state: string.IsNullOrWhiteSpace(dto.State) ? "RO" : dto.State,
            zipCode: dto.ZipCode);
    }

    private static GeoCoordinates BuildCoordinates(CoordinatesDto? dto)
    {
        if (dto is null)
        {
            throw new DomainException("As coordenadas geográficas são obrigatórias.");
        }

        return new GeoCoordinates(dto.Lat, dto.Lng);
    }

    private static PriceRange BuildPriceRange(PriceRangeDto? dto)
    {
        if (dto is null || dto.IsFree)
        {
            return PriceRange.Free(string.IsNullOrWhiteSpace(dto?.Currency) ? "BRL" : dto.Currency);
        }

        return new PriceRange(dto.MinAmount, dto.MaxAmount, string.IsNullOrWhiteSpace(dto.Currency) ? "BRL" : dto.Currency);
    }

    private static WeeklySchedule BuildWeeklySchedule(IReadOnlyList<OpeningHoursDto>? entries)
    {
        if (entries is null || entries.Count == 0)
        {
            return WeeklySchedule.Empty();
        }

        var mapped = entries.Select(item =>
        {
            var day = ParseWeekday(item.Day);
            if (!TimeOnly.TryParseExact(item.Open, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out var open))
            {
                throw new DomainException($"Horário de abertura inválido ('{item.Open}'). Use o formato HH:mm.");
            }

            if (!TimeOnly.TryParseExact(item.Close, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out var close))
            {
                throw new DomainException($"Horário de fechamento inválido ('{item.Close}'). Use o formato HH:mm.");
            }

            return new DailyHours(day, open, close);
        });

        return new WeeklySchedule(mapped);
    }

    private static DayOfWeek ParseWeekday(string day) =>
        day.Trim().ToLowerInvariant() switch
        {
            "seg" or "monday" => DayOfWeek.Monday,
            "ter" or "tuesday" => DayOfWeek.Tuesday,
            "qua" or "wednesday" => DayOfWeek.Wednesday,
            "qui" or "thursday" => DayOfWeek.Thursday,
            "sex" or "friday" => DayOfWeek.Friday,
            "sab" or "saturday" => DayOfWeek.Saturday,
            "dom" or "sunday" => DayOfWeek.Sunday,
            _ => throw new DomainException($"Dia da semana inválido: '{day}'.")
        };

    private static UsefulLinks BuildUsefulLinks(ContactDto? dto, string? existingGoogleMapsUrl = null)
    {
        if (dto is null)
        {
            return new UsefulLinks(googleMapsUrl: existingGoogleMapsUrl);
        }

        return new UsefulLinks(
            googleMapsUrl: existingGoogleMapsUrl,
            instagramHandle: dto.Instagram,
            whatsAppNumber: dto.WhatsApp,
            websiteUrl: dto.Website,
            phone: dto.Phone,
            email: dto.Email);
    }

    private static List<MediaAsset> BuildPlacePhotos(PlaceImagesDto? dto, string altBase)
    {
        var photos = new List<MediaAsset>();
        if (dto is null)
        {
            return photos;
        }

        if (!string.IsNullOrWhiteSpace(dto.Main))
        {
            ValidateImageUrl(dto.Main);
            photos.Add(new MediaAsset(dto.Main, altBase, isCover: true));
        }

        if (dto.Gallery is not null)
        {
            foreach (var url in dto.Gallery.Where(u => !string.IsNullOrWhiteSpace(u)))
            {
                ValidateImageUrl(url);
                photos.Add(new MediaAsset(url, altBase, isCover: false));
            }
        }

        return photos;
    }

    private static List<MediaAsset> BuildEventPhotos(string? imageUrl, string altBase)
    {
        if (string.IsNullOrWhiteSpace(imageUrl))
        {
            return [];
        }

        ValidateImageUrl(imageUrl);
        return [new MediaAsset(imageUrl, altBase, isCover: true)];
    }

    private static void ValidateImageUrl(string url)
    {
        var trimmed = url.Trim();
        if (trimmed.StartsWith("data:", StringComparison.OrdinalIgnoreCase))
        {
            throw new DomainException("Envie a imagem pelo endpoint de upload ou informe uma URL válida (Data URLs base64 não são aceitas).");
        }
    }

    private static PlaceVerification BuildVerification(VerificationDto? dto)
    {
        if (dto is null)
        {
            return PlaceVerification.Unverified();
        }

        return new PlaceVerification(
            dto.Address,
            dto.Schedule,
            dto.Coordinates,
            dto.Sources,
            dto.Notes);
    }

    private static EventOrganizer? BuildOrganizer(OrganizerDto? dto)
    {
        if (dto is null || string.IsNullOrWhiteSpace(dto.Name))
        {
            return null;
        }

        return new EventOrganizer(dto.Name, dto.PublicContact, dto.IsVerified);
    }

    private static DateTimeOffset ParseDate(string raw, string fieldName)
    {
        if (string.IsNullOrWhiteSpace(raw) ||
            !DateTimeOffset.TryParse(raw, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var parsed))
        {
            throw new DomainException($"Data de {fieldName} inválida: '{raw}'.");
        }

        return parsed;
    }

    private static string NormalizeSlug(string? rawSlug, string fallbackSource)
    {
        var candidate = string.IsNullOrWhiteSpace(rawSlug) ? fallbackSource : rawSlug;
        if (string.IsNullOrWhiteSpace(candidate))
        {
            throw new DomainException("O slug é obrigatório.");
        }

        var normalized = candidate.Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(normalized.Length);
        foreach (var ch in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(ch) != UnicodeCategory.NonSpacingMark)
            {
                builder.Append(ch);
            }
        }

        var ascii = builder.ToString().Normalize(NormalizationForm.FormC).ToLowerInvariant();
        var slug = NonAlphanumericRegex().Replace(ascii, "-").Trim('-');
        if (string.IsNullOrWhiteSpace(slug))
        {
            throw new DomainException("Não foi possível gerar um slug válido.");
        }

        return slug;
    }

    [GeneratedRegex("[^a-z0-9]+")]
    private static partial Regex NonAlphanumericRegex();
}
