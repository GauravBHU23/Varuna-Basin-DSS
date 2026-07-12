using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;

namespace RiverMonitoring.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AuditLogController(IAuditLogService auditLogService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetLogs([FromQuery] AuditLogFilterDto filter)
    {
        var result = await auditLogService.GetLogsAsync(filter);
        return Ok(result);
    }

    [HttpGet("export")]
    public async Task<IActionResult> ExportCsv([FromQuery] AuditLogFilterDto filter)
    {
        filter.Page = 1;
        filter.PageSize = 10000;
        var result = await auditLogService.GetLogsAsync(filter);

        var sb = new StringBuilder();
        sb.AppendLine("ID,Timestamp,UserEmail,UserRole,Action,EntityType,EntityId,Details,IPAddress,Status");

        foreach (var log in result.Items)
        {
            sb.AppendLine(string.Join(",",
                log.Id,
                log.Timestamp.ToString("yyyy-MM-dd HH:mm:ss"),
                $"\"{log.UserEmail}\"",
                log.UserRole,
                log.Action,
                log.EntityType,
                log.EntityId?.ToString() ?? "",
                $"\"{log.Details?.Replace("\"", "'") ?? ""}\"",
                log.IpAddress ?? "",
                log.Status
            ));
        }

        var bytes = Encoding.UTF8.GetBytes(sb.ToString());
        return File(bytes, "text/csv",
            $"audit-log-{DateTime.UtcNow:yyyyMMdd-HHmmss}.csv");
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var today = DateTime.UtcNow.Date;
        var last7Days = today.AddDays(-7);

        var todayFilter = new AuditLogFilterDto { From = today, PageSize = 1000 };
        var weekFilter = new AuditLogFilterDto { From = last7Days, PageSize = 10000 };

        var todayLogs = await auditLogService.GetLogsAsync(todayFilter);
        var weekLogs = await auditLogService.GetLogsAsync(weekFilter);

        return Ok(new
        {
            TodayCount = todayLogs.Total,
            WeekCount = weekLogs.Total,
            FailedToday = todayLogs.Items.Count(x => x.Status == "Failed"),
            ActionBreakdown = weekLogs.Items
                .GroupBy(x => x.Action)
                .Select(g => new { Action = g.Key, Count = g.Count() })
                .OrderByDescending(x => x.Count),
            ActiveUsers = weekLogs.Items
                .GroupBy(x => x.UserEmail)
                .Select(g => new { Email = g.Key, Count = g.Count() })
                .OrderByDescending(x => x.Count)
                .Take(10)
        });
    }
}
