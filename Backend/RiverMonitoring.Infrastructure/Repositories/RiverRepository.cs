using Microsoft.EntityFrameworkCore;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.Application.Services;
using RiverMonitoring.Domain.Entities;
using RiverMonitoring.Infrastructure.Data;

namespace RiverMonitoring.Infrastructure.Repositories;

public class RiverRepository : IRiverService
{
    private readonly AppDbContext _db;

    public RiverRepository(AppDbContext db) => _db = db;

    public async Task<List<RiverDto>> GetAllRiversAsync()
    {
        var rivers = await _db.Rivers
            .Where(r => r.IsActive)
            .Include(r => r.Sensors)
            .Include(r => r.WaterQualityRecords)
            .ToListAsync();

        return rivers.Select(r =>
        {
            var latest = r.WaterQualityRecords.OrderByDescending(w => w.RecordedTime).FirstOrDefault();
            return new RiverDto
            {
                Id = r.Id,
                RiverName = r.RiverName,
                State = r.State,
                District = r.District,
                Latitude = r.Latitude,
                Longitude = r.Longitude,
                Description = r.Description,
                LengthKm = r.LengthKm,
                SensorCount = r.Sensors.Count(s => s.IsActive),
                LatestQualityIndex = latest?.QualityIndex.ToString(),
                LatestQualityScore = latest?.WaterQualityScore,
                CreatedAt = r.CreatedAt
            };
        }).ToList();
    }

    public async Task<RiverDto?> GetRiverByIdAsync(int id)
    {
        var r = await _db.Rivers
            .Include(x => x.Sensors)
            .Include(x => x.WaterQualityRecords)
            .FirstOrDefaultAsync(x => x.Id == id && x.IsActive);
        if (r == null) return null;

        var latest = r.WaterQualityRecords.OrderByDescending(w => w.RecordedTime).FirstOrDefault();
        return new RiverDto
        {
            Id = r.Id,
            RiverName = r.RiverName,
            State = r.State,
            District = r.District,
            Latitude = r.Latitude,
            Longitude = r.Longitude,
            Description = r.Description,
            LengthKm = r.LengthKm,
            SensorCount = r.Sensors.Count(s => s.IsActive),
            LatestQualityIndex = latest?.QualityIndex.ToString(),
            LatestQualityScore = latest?.WaterQualityScore,
            CreatedAt = r.CreatedAt
        };
    }

    public async Task<RiverDto> CreateRiverAsync(CreateRiverDto request)
    {
        var entity = new River
        {
            RiverName = request.RiverName,
            State = request.State,
            District = request.District,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            Description = request.Description,
            LengthKm = request.LengthKm
        };
        _db.Rivers.Add(entity);
        await _db.SaveChangesAsync();
        return (await GetRiverByIdAsync(entity.Id))!;
    }

    public async Task<RiverDto?> UpdateRiverAsync(int id, UpdateRiverDto request)
    {
        var entity = await _db.Rivers.FindAsync(id);
        if (entity == null) return null;
        entity.RiverName = request.RiverName;
        entity.State = request.State;
        entity.District = request.District;
        entity.Description = request.Description;
        entity.LengthKm = request.LengthKm;
        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return await GetRiverByIdAsync(id);
    }

    public async Task<bool> DeleteRiverAsync(int id)
    {
        var entity = await _db.Rivers.FindAsync(id);
        if (entity == null) return false;
        entity.IsActive = false;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<List<RiverQualitySummaryDto>> GetRiverMapDataAsync()
    {
        var rivers = await _db.Rivers.Where(r => r.IsActive).ToListAsync();
        var result = new List<RiverQualitySummaryDto>();

        foreach (var river in rivers)
        {
            var latest = await _db.WaterQualityRecords
                .Where(w => w.RiverId == river.Id)
                .OrderByDescending(w => w.RecordedTime)
                .FirstOrDefaultAsync();

            result.Add(new RiverQualitySummaryDto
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
        return result;
    }
}
