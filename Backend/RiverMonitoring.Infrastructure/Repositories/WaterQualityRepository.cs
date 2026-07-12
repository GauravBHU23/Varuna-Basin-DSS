using Microsoft.EntityFrameworkCore;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.Application.Services;
using RiverMonitoring.Domain.Entities;
using RiverMonitoring.Infrastructure.Data;

namespace RiverMonitoring.Infrastructure.Repositories;

public class WaterQualityRepository : IWaterQualityService
{
    private readonly AppDbContext _db;
    private readonly IAlertService _alertService;

    public WaterQualityRepository(AppDbContext db, IAlertService alertService)
    {
        _db = db;
        _alertService = alertService;
    }

    public async Task<WaterQualityDto> AddReadingAsync(CreateWaterQualityDto request)
    {
        var score = DssEngine.CalculateWaterQualityScore(request);
        var index = DssEngine.GetQualityIndex(score);

        var entity = new WaterQuality
        {
            RiverId = request.RiverId,
            SensorId = request.SensorId,
            PH = request.PH,
            DissolvedOxygen = request.DissolvedOxygen,
            TDS = request.TDS,
            Temperature = request.Temperature,
            Turbidity = request.Turbidity,
            BOD = request.BOD,
            COD = request.COD,
            Nitrate = request.Nitrate,
            Phosphate = request.Phosphate,
            WaterQualityScore = score,
            QualityIndex = index,
            RecordedTime = DateTime.UtcNow
        };

        _db.WaterQualityRecords.Add(entity);
        await _db.SaveChangesAsync();

        await _alertService.CheckAndCreateAlertsAsync(request);

        await _db.Sensors
            .Where(s => s.Id == request.SensorId)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.LastReadingAt, DateTime.UtcNow));

        var river = await _db.Rivers.FindAsync(request.RiverId);
        var sensor = await _db.Sensors.FindAsync(request.SensorId);
        entity.River = river!;
        entity.Sensor = sensor!;
        return MapToDto(entity);
    }

    public async Task<DashboardSummaryDto> GetDashboardSummaryAsync()
    {
        var totalRivers = await _db.Rivers.CountAsync(r => r.IsActive);
        var totalSensors = await _db.Sensors.CountAsync(s => s.IsActive);
        var activeSensors = await _db.Sensors.CountAsync(s => s.IsActive && s.Status == Domain.Enums.SensorStatus.Active);
        var totalAlerts = await _db.Alerts.CountAsync();
        var unresolved = await _db.Alerts.CountAsync(a => !a.IsResolved);

        var avgScore = await _db.WaterQualityRecords
            .Where(w => w.RecordedTime >= DateTime.UtcNow.AddHours(-24))
            .Select(w => (double?)w.WaterQualityScore)
            .AverageAsync() ?? 0;

        // For each river, fetch the latest reading individually (EF Core safe)
        var rivers = await _db.Rivers.Where(r => r.IsActive).ToListAsync();
        var riverSummaries = new List<RiverQualitySummaryDto>();
        foreach (var river in rivers)
        {
            var latest = await _db.WaterQualityRecords
                .Where(w => w.RiverId == river.Id)
                .OrderByDescending(w => w.RecordedTime)
                .FirstOrDefaultAsync();

            riverSummaries.Add(new RiverQualitySummaryDto
            {
                RiverId = river.Id,
                RiverName = river.RiverName,
                District = river.District,
                Latitude = river.Latitude,
                Longitude = river.Longitude,
                QualityScore = latest?.WaterQualityScore ?? 0,
                QualityIndex = latest?.QualityIndex.ToString() ?? "No Data",
                QualityColor = latest != null ? DssEngine.GetQualityColor(latest.QualityIndex) : "#6b7280"
            });
        }

        var recent = await _db.WaterQualityRecords
            .Include(w => w.River)
            .Include(w => w.Sensor)
            .OrderByDescending(w => w.RecordedTime)
            .Take(10)
            .ToListAsync();

        return new DashboardSummaryDto
        {
            TotalRivers = totalRivers,
            TotalSensors = totalSensors,
            ActiveSensors = activeSensors,
            TotalAlerts = totalAlerts,
            UnresolvedAlerts = unresolved,
            AverageWaterQualityScore = Math.Round(avgScore, 1),
            RiverSummaries = riverSummaries,
            RecentReadings = recent.Select(MapToDto).ToList()
        };
    }

    public async Task<List<WaterQualityDto>> GetLatestReadingsAsync(int? riverId = null)
    {
        var query = _db.WaterQualityRecords
            .Include(w => w.River)
            .Include(w => w.Sensor)
            .AsQueryable();

        if (riverId.HasValue)
            query = query.Where(w => w.RiverId == riverId.Value);

        var records = await query
            .OrderByDescending(w => w.RecordedTime)
            .Take(50)
            .ToListAsync();

        return records.Select(MapToDto).ToList();
    }

    public async Task<List<WaterQualityDto>> GetReadingsByRiverAsync(int riverId, DateTime from, DateTime to)
    {
        var records = await _db.WaterQualityRecords
            .Include(w => w.River)
            .Include(w => w.Sensor)
            .Where(w => w.RiverId == riverId && w.RecordedTime >= from && w.RecordedTime <= to)
            .OrderByDescending(w => w.RecordedTime)
            .ToListAsync();

        return records.Select(MapToDto).ToList();
    }

    public async Task<List<WaterQualityTrendDto>> GetTrendDataAsync(int riverId, int days = 7)
    {
        var from = DateTime.UtcNow.AddDays(-days);
        var trends = await _db.WaterQualityRecords
            .Where(w => w.RiverId == riverId && w.RecordedTime >= from)
            .GroupBy(w => w.RecordedTime.Date)
            .Select(g => new WaterQualityTrendDto
            {
                Date = g.Key,
                AvgPH = Math.Round(g.Average(x => x.PH), 2),
                AvgDO = Math.Round(g.Average(x => x.DissolvedOxygen), 2),
                AvgTDS = Math.Round(g.Average(x => x.TDS), 2),
                AvgTemperature = Math.Round(g.Average(x => x.Temperature), 2),
                AvgTurbidity = Math.Round(g.Average(x => x.Turbidity), 2),
                AvgScore = Math.Round(g.Average(x => x.WaterQualityScore), 1)
            })
            .OrderBy(t => t.Date)
            .ToListAsync();

        return trends;
    }

    public async Task<AiRecommendationDto> GetAiRecommendationsAsync(int riverId)
    {
        var latest = await _db.WaterQualityRecords
            .Include(w => w.River)
            .Include(w => w.Sensor)
            .Where(w => w.RiverId == riverId)
            .OrderByDescending(w => w.RecordedTime)
            .FirstOrDefaultAsync();

        if (latest == null)
            return new AiRecommendationDto { RiverName = "Unknown", OverallStatus = "No data available" };

        var dto = MapToDto(latest);
        return DssEngine.GenerateRecommendations(dto, latest.River.RiverName);
    }

    private static WaterQualityDto MapToDto(WaterQuality w) => new()
    {
        Id = w.Id,
        RiverId = w.RiverId,
        RiverName = w.River?.RiverName ?? string.Empty,
        SensorId = w.SensorId,
        SensorName = w.Sensor?.SensorName ?? string.Empty,
        PH = w.PH,
        DissolvedOxygen = w.DissolvedOxygen,
        TDS = w.TDS,
        Temperature = w.Temperature,
        Turbidity = w.Turbidity,
        BOD = w.BOD,
        COD = w.COD,
        Nitrate = w.Nitrate,
        Phosphate = w.Phosphate,
        WaterQualityScore = w.WaterQualityScore,
        QualityIndex = w.QualityIndex,
        RecordedTime = w.RecordedTime
    };
}
