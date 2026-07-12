using Microsoft.EntityFrameworkCore;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.Domain.Entities;
using RiverMonitoring.Infrastructure.Data;

namespace RiverMonitoring.Infrastructure.Services;

public class AuditLogService(AppDbContext db) : IAuditLogService
{
    public async Task LogAsync(int? userId, string userEmail, string userRole, string action,
        string entityType, int? entityId = null, string? details = null,
        string? ipAddress = null, string status = "Success")
    {
        db.AuditLogs.Add(new AuditLog
        {
            UserId = userId,
            UserEmail = userEmail,
            UserRole = userRole,
            Action = action,
            EntityType = entityType,
            EntityId = entityId,
            Details = details,
            IpAddress = ipAddress,
            Status = status,
            Timestamp = DateTime.UtcNow
        });
        await db.SaveChangesAsync();
    }

    public async Task<PagedAuditLogDto> GetLogsAsync(AuditLogFilterDto filter)
    {
        var q = db.AuditLogs.AsQueryable();

        if (!string.IsNullOrWhiteSpace(filter.Action))
            q = q.Where(x => x.Action == filter.Action);
        if (!string.IsNullOrWhiteSpace(filter.EntityType))
            q = q.Where(x => x.EntityType == filter.EntityType);
        if (!string.IsNullOrWhiteSpace(filter.UserEmail))
            q = q.Where(x => x.UserEmail.Contains(filter.UserEmail));
        if (filter.From.HasValue)
            q = q.Where(x => x.Timestamp >= filter.From.Value);
        if (filter.To.HasValue)
            q = q.Where(x => x.Timestamp <= filter.To.Value);

        var total = await q.CountAsync();
        var items = await q
            .OrderByDescending(x => x.Timestamp)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new AuditLogDto
            {
                Id = x.Id,
                UserId = x.UserId,
                UserEmail = x.UserEmail,
                UserRole = x.UserRole,
                Action = x.Action,
                EntityType = x.EntityType,
                EntityId = x.EntityId,
                Details = x.Details,
                IpAddress = x.IpAddress,
                Status = x.Status,
                Timestamp = x.Timestamp
            })
            .ToListAsync();

        return new PagedAuditLogDto
        {
            Items = items,
            Total = total,
            Page = filter.Page,
            PageSize = filter.PageSize
        };
    }
}
