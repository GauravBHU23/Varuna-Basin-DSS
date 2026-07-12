using RiverMonitoring.Application.DTOs;

namespace RiverMonitoring.Application.Interfaces;

public interface IAuditLogService
{
    Task LogAsync(int? userId, string userEmail, string userRole, string action,
        string entityType, int? entityId = null, string? details = null,
        string? ipAddress = null, string status = "Success");

    Task<PagedAuditLogDto> GetLogsAsync(AuditLogFilterDto filter);
}
