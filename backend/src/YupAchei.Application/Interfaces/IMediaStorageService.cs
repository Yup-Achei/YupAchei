namespace YupAchei.Application.Interfaces;

public interface IMediaStorageService
{
    Task<string> SaveImageAsync(
        Stream content,
        string contentType,
        string originalFileName,
        long contentLength,
        CancellationToken cancellationToken = default);
}
