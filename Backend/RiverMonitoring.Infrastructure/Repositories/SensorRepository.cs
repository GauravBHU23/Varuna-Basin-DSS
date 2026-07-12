using Microsoft.EntityFrameworkCore;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.Domain.Entities;
using RiverMonitoring.Infrastructure.Data;

namespace RiverMonitoring.Infrastructure.Repositories;

public class SensorRepository : ISensorService
{
    private readonly AppDbContext _db;

    public SensorRepository(AppDbContext db) => _db = db;

    public async Task<List<SensorDto>> GetAllSensorsAsync()
    {
        var sensors = await _db.Sensors
            .Include(s => s.River)
            .Where(s => s.IsActive)
            .ToListAsync();
        return sensors.Select(MapToDto).ToList();
    }

    public async Task<List<SensorDto>> GetSensorsByRiverAsync(int riverId)
    {
        var sensors = await _db.Sensors
            .Include(s => s.River)
            .Where(s => s.RiverId == riverId && s.IsActive)
            .ToListAsync();
        return sensors.Select(MapToDto).ToList();
    }

    public async Task<SensorDto?> GetSensorByIdAsync(int id)
    {
        var s = await _db.Sensors.Include(x => x.River).FirstOrDefaultAsync(x => x.Id == id && x.IsActive);
        return s == null ? null : MapToDto(s);
    }

    public async Task<SensorDto> CreateSensorAsync(CreateSensorDto request)
    {
        var entity = new Sensor
        {
            RiverId = request.RiverId,
            SensorName = request.SensorName,
            SensorType = request.SensorType,
            InstalledDate = request.InstalledDate,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            Location = request.Location,
            Status = Domain.Enums.SensorStatus.Active
        };
        _db.Sensors.Add(entity);
        await _db.SaveChangesAsync();
        return (await GetSensorByIdAsync(entity.Id))!;
    }

    public async Task<SensorDto?> UpdateSensorAsync(int id, UpdateSensorDto request)
    {
        var entity = await _db.Sensors.FindAsync(id);
        if (entity == null) return null;
        entity.SensorName = request.SensorName;
        entity.SensorType = request.SensorType;
        entity.Status = request.Status;
        entity.Location = request.Location;
        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return await GetSensorByIdAsync(id);
    }

    public async Task<bool> DeleteSensorAsync(int id)
    {
        var entity = await _db.Sensors.FindAsync(id);
        if (entity == null) return false;
        entity.IsActive = false;
        await _db.SaveChangesAsync();
        return true;
    }

    private static SensorDto MapToDto(Sensor s) => new()
    {
        Id = s.Id,
        RiverId = s.RiverId,
        RiverName = s.River?.RiverName ?? string.Empty,
        SensorName = s.SensorName,
        SensorType = s.SensorType,
        Status = s.Status,
        InstalledDate = s.InstalledDate,
        Latitude = s.Latitude,
        Longitude = s.Longitude,
        Location = s.Location,
        LastReadingAt = s.LastReadingAt
    };
}
