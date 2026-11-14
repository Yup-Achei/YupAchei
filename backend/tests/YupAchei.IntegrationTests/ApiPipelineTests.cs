using System.Net;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace YupAchei.IntegrationTests;

/// <summary>
/// Testes do pipeline HTTP real da API (KAN-10): health check, documento OpenAPI,
/// Swagger UI e CORS, executados via <see cref="WebApplicationFactory{TEntryPoint}"/>.
/// </summary>
public sealed class ApiPipelineTests : IClassFixture<WebApplicationFactory<Program>>
{
    private const string FrontendDevOrigin = "http://localhost:5173";

    private readonly WebApplicationFactory<Program> _factory;

    public ApiPipelineTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
    }

    [Theory]
    [InlineData("/health")]
    [InlineData("/api/health")]
    public async Task HealthCheck_ShouldReturnOk(string path)
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync(path);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        Assert.Contains("healthy", body);
    }

    [Fact]
    public async Task OpenApiDocument_InDevelopment_ShouldDescribeApiEndpoints()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/openapi/v1.json");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var document = await response.Content.ReadAsStringAsync();
        Assert.Contains("\"openapi\"", document);
        Assert.Contains("/api/Places", document);
    }

    [Fact]
    public async Task SwaggerUi_InDevelopment_ShouldServePageReadingOpenApiDocument()
    {
        var client = _factory.CreateClient();

        var page = await client.GetAsync("/swagger/index.html");
        var uiConfig = await client.GetAsync("/swagger/index.js");

        Assert.Equal(HttpStatusCode.OK, page.StatusCode);
        Assert.Equal("text/html", page.Content.Headers.ContentType?.MediaType);
        Assert.Equal(HttpStatusCode.OK, uiConfig.StatusCode);
        var uiConfigScript = await uiConfig.Content.ReadAsStringAsync();
        Assert.Contains("/openapi/v1.json", uiConfigScript);
    }

    [Theory]
    [InlineData("/swagger/index.html")]
    [InlineData("/openapi/v1.json")]
    public async Task ApiDocumentation_InProduction_ShouldNotBeExposed(string path)
    {
        var client = _factory
            .WithWebHostBuilder(builder => builder.UseEnvironment("Production"))
            .CreateClient();

        var response = await client.GetAsync(path);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Cors_PreflightFromConfiguredFrontendOrigin_ShouldBeAllowed()
    {
        var client = _factory.CreateClient();

        var response = await client.SendAsync(CreatePreflight(FrontendDevOrigin));

        Assert.True(response.Headers.TryGetValues("Access-Control-Allow-Origin", out var allowedOrigins));
        Assert.Equal(FrontendDevOrigin, Assert.Single(allowedOrigins));
    }

    [Fact]
    public async Task Cors_PreflightFromUnknownOrigin_ShouldNotBeAllowed()
    {
        var client = _factory.CreateClient();

        var response = await client.SendAsync(CreatePreflight("https://site-desconhecido.example"));

        Assert.False(response.Headers.Contains("Access-Control-Allow-Origin"));
    }

    [Fact]
    public async Task Cors_AllowedOrigins_ShouldComeFromConfiguration()
    {
        const string stagingOrigin = "https://staging.yupachei.com.br";
        var client = _factory
            .WithWebHostBuilder(builder => builder.UseSetting("Cors:AllowedOrigins:0", stagingOrigin))
            .CreateClient();

        var response = await client.SendAsync(CreatePreflight(stagingOrigin));

        Assert.True(response.Headers.TryGetValues("Access-Control-Allow-Origin", out var allowedOrigins));
        Assert.Equal(stagingOrigin, Assert.Single(allowedOrigins));
    }

    private static HttpRequestMessage CreatePreflight(string origin)
    {
        var request = new HttpRequestMessage(HttpMethod.Options, "/api/places");
        request.Headers.Add("Origin", origin);
        request.Headers.Add("Access-Control-Request-Method", "GET");
        return request;
    }
}
