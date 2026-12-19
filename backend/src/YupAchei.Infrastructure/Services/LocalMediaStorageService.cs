using YupAchei.Application.Interfaces;
using YupAchei.Domain.Exceptions;

namespace YupAchei.Infrastructure.Services;

public sealed class LocalMediaStorageOptions
{
    public string UploadsDirectory { get; init; } = Path.Combine(AppContext.BaseDirectory, "wwwroot", "uploads");
    public string PublicBasePath { get; init; } = "/uploads";
}

public sealed class LocalMediaStorageService : IMediaStorageService
{
    public const long MaxImageSizeBytes = 5 * 1024 * 1024; // 5 MB

    private static readonly Dictionary<string, string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        ["image/jpeg"] = ".jpg",
        ["image/png"] = ".png",
        ["image/webp"] = ".webp"
    };

    private readonly LocalMediaStorageOptions _options;

    public LocalMediaStorageService(LocalMediaStorageOptions options)
    {
        _options = options;
    }

    public async Task<string> SaveImageAsync(
        Stream content,
        string contentType,
        string originalFileName,
        long contentLength,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(content);

        if (string.IsNullOrWhiteSpace(contentType) || !AllowedContentTypes.TryGetValue(contentType.Trim(), out var extension))
        {
            throw new DomainException("Formato inválido. Envie apenas JPG, PNG ou WebP.");
        }

        if (contentLength <= 0)
        {
            throw new DomainException("O arquivo de imagem está vazio.");
        }

        if (contentLength > MaxImageSizeBytes)
        {
            throw new DomainException("Arquivo muito grande. O limite máximo é de 5 MB.");
        }

        Directory.CreateDirectory(_options.UploadsDirectory);

        var fileName = $"{Guid.NewGuid():N}{extension}";
        var destinationPath = Path.Combine(_options.UploadsDirectory, fileName);

        long totalWritten = 0;
        var buffer = new byte[81920];

        try
        {
            await using var output = new FileStream(
                destinationPath,
                FileMode.CreateNew,
                FileAccess.Write,
                FileShare.None,
                bufferSize: buffer.Length,
                useAsync: true);

            while (true)
            {
                var bytesRead = await content.ReadAsync(buffer, cancellationToken);
                if (bytesRead == 0)
                {
                    break;
                }

                totalWritten += bytesRead;
                if (totalWritten > MaxImageSizeBytes)
                {
                    throw new DomainException("Arquivo muito grande. O limite máximo é de 5 MB.");
                }

                await output.WriteAsync(buffer.AsMemory(0, bytesRead), cancellationToken);
            }
        }
        catch
        {
            if (File.Exists(destinationPath))
            {
                File.Delete(destinationPath);
            }

            throw;
        }

        var basePath = _options.PublicBasePath.TrimEnd('/');
        return $"{basePath}/{fileName}";
    }
}
