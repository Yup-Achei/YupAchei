using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using YupAchei.API.Filters;
using YupAchei.Application.DTOs;
using YupAchei.Infrastructure.Persistence;

namespace YupAchei.IntegrationTests;

public sealed class AdminApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;

    public AdminApiTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
    }

    private HttpClient CreateAuthorizedClient(WebApplicationFactory<Program>? factory = null)
    {
        var client = (factory ?? _factory).CreateClient();
        client.DefaultRequestHeaders.Add(AdminApiKeyAttribute.HeaderName, AdminApiKeyAttribute.DefaultDevKey);
        return client;
    }

    [Fact]
    public async Task AdminEndpoints_WithoutHeader_ShouldReturnUnauthorized()
    {
        var client = _factory.CreateClient();

        var listResponse = await client.GetAsync("/api/admin/places");
        var verifyResponse = await client.PostAsync("/api/admin/session/verify", content: null);

        Assert.Equal(HttpStatusCode.Unauthorized, listResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, verifyResponse.StatusCode);
    }

    [Fact]
    public async Task AdminSessionVerify_WithValidKey_ShouldReturnOk()
    {
        var client = CreateAuthorizedClient();

        var response = await client.PostAsync("/api/admin/session/verify", content: null);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task UpdatingPlaceInAdmin_ShouldImmediatelyReflectOnPublicEndpointAfterCacheEviction()
    {
        // Isola a instância do factory para não poluir outros testes em memória.
        await using var isolatedFactory = new WebApplicationFactory<Program>();
        var publicClient = isolatedFactory.CreateClient();
        var adminClient = CreateAuthorizedClient(isolatedFactory);

        var placeId = InMemoryCatalogSeeder.EfmmId;

        // 1. Popula o OutputCache público antes da edição.
        var initialPublic = await publicClient.GetFromJsonAsync<PlaceDto>($"/api/places/{placeId}");
        Assert.NotNull(initialPublic);
        Assert.Equal("Complexo da Estrada de Ferro Madeira-Mamoré", initialPublic!.Name);

        // 2. Edita o local pelo endpoint administrativo.
        var updateRequest = new UpsertPlaceRequestDto(
            Name: "Complexo EFMM — Editado pelo Admin",
            Slug: initialPublic.Slug,
            CategoryId: initialPublic.CategoryId,
            Kind: initialPublic.Kind,
            Description: "Descrição atualizada via painel administrativo.",
            Address: initialPublic.Address,
            Coordinates: initialPublic.Coordinates,
            PriceRange: initialPublic.PriceRange,
            IsOpen24Hours: initialPublic.IsOpen24Hours,
            OpeningHours: initialPublic.OpeningHours,
            Notes: initialPublic.Notes,
            Tags: initialPublic.Tags,
            Contact: initialPublic.Contact,
            Images: initialPublic.Images,
            RecommendedBy: initialPublic.RecommendedBy,
            IsSponsored: initialPublic.IsSponsored,
            Status: "aprovado",
            Verification: initialPublic.Verification);

        var putResponse = await adminClient.PutAsJsonAsync($"/api/admin/places/{placeId}", updateRequest);
        Assert.Equal(HttpStatusCode.OK, putResponse.StatusCode);

        // 3. Consulta novamente o endpoint público: cache deve ter sido invalidado imediatamente.
        var refreshedPublic = await publicClient.GetFromJsonAsync<PlaceDto>($"/api/places/{placeId}");
        Assert.NotNull(refreshedPublic);
        Assert.Equal("Complexo EFMM — Editado pelo Admin", refreshedPublic!.Name);
        Assert.Equal("Descrição atualizada via painel administrativo.", refreshedPublic.Description);

        // 4. Move para revisão: endpoint público deve responder 404.
        var unpublishResponse = await adminClient.PatchAsJsonAsync(
            $"/api/admin/places/{placeId}/status",
            new UpdatePublicationStatusRequestDto("em_revisao"));
        Assert.Equal(HttpStatusCode.OK, unpublishResponse.StatusCode);

        var afterUnpublish = await publicClient.GetAsync($"/api/places/{placeId}");
        Assert.Equal(HttpStatusCode.NotFound, afterUnpublish.StatusCode);
    }

    [Fact]
    public async Task UploadMedia_ShouldSaveValidImageAndRejectInvalidMime()
    {
        var adminClient = CreateAuthorizedClient();

        using var validForm = new MultipartFormDataContent();
        var pngBytes = new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A };
        var fileContent = new ByteArrayContent(pngBytes);
        fileContent.Headers.ContentType = new MediaTypeHeaderValue("image/png");
        validForm.Add(fileContent, "file", "foto.png");

        var uploadResponse = await adminClient.PostAsync("/api/admin/media", validForm);
        Assert.Equal(HttpStatusCode.Created, uploadResponse.StatusCode);

        var payload = await uploadResponse.Content.ReadFromJsonAsync<MediaUploadResponseDto>();
        Assert.NotNull(payload);
        Assert.StartsWith("/uploads/", payload!.Url);
        Assert.EndsWith(".png", payload.Url);

        using var invalidForm = new MultipartFormDataContent();
        var textContent = new ByteArrayContent("not an image"u8.ToArray());
        textContent.Headers.ContentType = new MediaTypeHeaderValue("text/plain");
        invalidForm.Add(textContent, "file", "texto.txt");

        var invalidResponse = await adminClient.PostAsync("/api/admin/media", invalidForm);
        Assert.Equal(HttpStatusCode.BadRequest, invalidResponse.StatusCode);
    }
}
