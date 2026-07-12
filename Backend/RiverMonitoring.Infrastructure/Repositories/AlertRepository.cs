using Microsoft.EntityFrameworkCore;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.Application.Services;
using RiverMonitoring.Domain.Entities;
using RiverMonitoring.Infrastructure.Data;

namespace RiverMonitoring.Infrastructure.Repositories;

public class AlertRepository : IAlertService
{
    private readonly AppDbContext _db;

    public AlertRepository(AppDbContext db) => _db = db;

    public async Task<List<AlertDto>> GetAllAlertsAsync(bool unresolvedOnly = false)
    {
        var query = _db.Alerts.Include(a => a.River).AsQueryable();
        if (unresolvedOnly) query = query.Where(a => !a.IsResolved);
        var alerts = await query.OrderByDescending(a => a.CreatedAt).Take(100).ToListAsync();
        return alerts.Select(MapToDto).ToList();
    }

    public async Task<List<AlertDto>> GetAlertsByRiverAsync(int riverId)
    {
        var alerts = await _db.Alerts
            .Include(a => a.River)
            .Where(a => a.RiverId == riverId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();
        return alerts.Select(MapToDto).ToList();
    }

    public async Task<bool> ResolveAlertAsync(int alertId)
    {
        var alert = await _db.Alerts.FindAsync(alertId);
        if (alert == null) return false;
        alert.IsResolved = true;
        alert.ResolvedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task CheckAndCreateAlertsAsync(CreateWaterQualityDto reading)
    {
        var checks = DssEngine.GetAlertChecks(reading);
        foreach (var check in checks)
        {
            var recentAlert = await _db.Alerts
                .AnyAsync(a => a.RiverId == reading.RiverId
                    && a.Parameter == check.Parameter
                    && !a.IsResolved
                    && a.CreatedAt >= DateTime.UtcNow.AddHours(-1));

            if (recentAlert) continue;

            _db.Alerts.Add(new Alert
            {
                RiverId = reading.RiverId,
                AlertType = check.AlertType,
                Severity = check.Severity,
                Message = $"{check.AlertType}: {check.Parameter} value is {check.Value:F2} (threshold: {check.Threshold:F2})",
                Parameter = check.Parameter,
                Value = check.Value,
                Threshold = check.Threshold
            });
        }
        await _db.SaveChangesAsync();
    }

    private static AlertDto MapToDto(Alert a) => new()
    {
        Id = a.Id,
        RiverId = a.RiverId,
        RiverName = a.River?.RiverName ?? string.Empty,
        AlertType = a.AlertType,
        Severity = a.Severity,
        Message = a.Message,
        Parameter = a.Parameter,
        Value = a.Value,
        Threshold = a.Threshold,
        IsResolved = a.IsResolved,
        ResolvedAt = a.ResolvedAt,
        CreatedAt = a.CreatedAt
    };
}
