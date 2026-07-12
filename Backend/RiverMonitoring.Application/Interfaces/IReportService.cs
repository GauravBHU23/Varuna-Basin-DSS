using RiverMonitoring.Application.DTOs;

namespace RiverMonitoring.Application.Interfaces;

public interface IReportService
{
    Task<List<ReportDto>> GetAllReportsAsync();
    Task<ReportDto> GenerateReportAsync(GenerateReportDto request, int userId);
    Task<byte[]> DownloadReportAsync(int reportId);
}
