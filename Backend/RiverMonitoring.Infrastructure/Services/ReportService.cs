using System.Text;
using Microsoft.EntityFrameworkCore;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.Domain.Entities;
using RiverMonitoring.Infrastructure.Data;

namespace RiverMonitoring.Infrastructure.Services;

public class ReportService : IReportService
{
    private readonly AppDbContext _db;

    public ReportService(AppDbContext db) => _db = db;

    public async Task<List<ReportDto>> GetAllReportsAsync()
    {
        var reports = await _db.Reports
            .Include(r => r.River)
            .OrderByDescending(r => r.GeneratedDate)
            .ToListAsync();
        return reports.Select(MapToDto).ToList();
    }

    public async Task<ReportDto> GenerateReportAsync(GenerateReportDto request, int userId)
    {
        var river = await _db.Rivers.FindAsync(request.RiverId)
            ?? throw new KeyNotFoundException("River not found.");

        var readings = await _db.WaterQualityRecords
            .Include(w => w.Sensor)
            .Where(w => w.RiverId == request.RiverId
                && w.RecordedTime >= request.FromDate
                && w.RecordedTime <= request.ToDate)
            .OrderBy(w => w.RecordedTime)
            .ToListAsync();

        var alerts = await _db.Alerts
            .Where(a => a.RiverId == request.RiverId
                && a.CreatedAt >= request.FromDate
                && a.CreatedAt <= request.ToDate)
            .ToListAsync();

        var summary = BuildReportSummary(river.RiverName, readings, alerts, request);

        var report = new Report
        {
            RiverId = request.RiverId,
            ReportType = request.ReportType,
            Title = $"{request.ReportType} Report – {river.RiverName} ({request.FromDate:dd-MMM-yyyy} to {request.ToDate:dd-MMM-yyyy})",
            GeneratedDate = DateTime.UtcNow,
            Summary = summary,
            GeneratedByUserId = userId
        };

        _db.Reports.Add(report);
        await _db.SaveChangesAsync();
        return MapToDto(report);
    }

    public async Task<byte[]> DownloadReportAsync(int reportId)
    {
        var report = await _db.Reports.Include(r => r.River).FirstOrDefaultAsync(r => r.Id == reportId)
            ?? throw new KeyNotFoundException("Report not found.");

        var content = new StringBuilder();
        content.AppendLine($"RIVER MONITORING DSS - {report.ReportType.ToUpper()} REPORT");
        content.AppendLine(new string('=', 60));
        content.AppendLine($"River: {report.River.RiverName}");
        content.AppendLine($"Generated: {report.GeneratedDate:dd-MMM-yyyy HH:mm} UTC");
        content.AppendLine($"Title: {report.Title}");
        content.AppendLine();
        content.AppendLine("SUMMARY");
        content.AppendLine(new string('-', 40));
        content.AppendLine(report.Summary ?? "No summary available.");

        return Encoding.UTF8.GetBytes(content.ToString());
    }

    private static string BuildReportSummary(
        string riverName,
        List<WaterQuality> readings,
        List<Alert> alerts,
        GenerateReportDto request)
    {
        if (!readings.Any())
            return "No water quality data available for the selected period.";

        var sb = new StringBuilder();
        sb.AppendLine($"River: {riverName}");
        sb.AppendLine($"Period: {request.FromDate:dd-MMM-yyyy} to {request.ToDate:dd-MMM-yyyy}");
        sb.AppendLine($"Total Readings: {readings.Count}");
        sb.AppendLine($"Total Alerts: {alerts.Count}");
        sb.AppendLine();
        sb.AppendLine("Average Parameter Values:");
        sb.AppendLine($"  pH:                {readings.Average(r => r.PH):F2}");
        sb.AppendLine($"  Dissolved Oxygen:  {readings.Average(r => r.DissolvedOxygen):F2} mg/L");
        sb.AppendLine($"  TDS:               {readings.Average(r => r.TDS):F2} mg/L");
        sb.AppendLine($"  Temperature:       {readings.Average(r => r.Temperature):F2} °C");
        sb.AppendLine($"  Turbidity:         {readings.Average(r => r.Turbidity):F2} NTU");
        sb.AppendLine($"  Water Quality Score: {readings.Average(r => r.WaterQualityScore):F1}/100");
        sb.AppendLine();
        sb.AppendLine("Critical Alerts:");
        foreach (var alert in alerts.Where(a => a.Severity >= Domain.Enums.AlertSeverity.High).Take(5))
            sb.AppendLine($"  [{alert.Severity}] {alert.Message} ({alert.CreatedAt:dd-MMM HH:mm})");

        return sb.ToString();
    }

    private static ReportDto MapToDto(Report r) => new()
    {
        Id = r.Id,
        RiverId = r.RiverId,
        RiverName = r.River?.RiverName ?? string.Empty,
        ReportType = r.ReportType,
        Title = r.Title,
        GeneratedDate = r.GeneratedDate,
        FilePath = r.FilePath,
        Summary = r.Summary
    };
}
