using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiverMonitoring.Application.Interfaces;

namespace RiverMonitoring.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AlertController : ControllerBase
{
    private readonly IAlertService _alertService;

    public AlertController(IAlertService alertService) => _alertService = alertService;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool unresolvedOnly = false) =>
        Ok(await _alertService.GetAllAlertsAsync(unresolvedOnly));

    [HttpGet("river/{riverId}")]
    public async Task<IActionResult> GetByRiver(int riverId) =>
        Ok(await _alertService.GetAlertsByRiverAsync(riverId));

    [HttpPatch("{id}/resolve")]
    [Authorize(Roles = "Admin,Scientist")]
    public async Task<IActionResult> Resolve(int id)
    {
        var result = await _alertService.ResolveAlertAsync(id);
        return result ? Ok(new { message = "Alert resolved." }) : NotFound();
    }

    [HttpGet("export")]
    public async Task<IActionResult> ExportCsv([FromQuery] bool unresolvedOnly = false)
    {
        var alerts = await _alertService.GetAllAlertsAsync(unresolvedOnly);

        var sb = new StringBuilder();
        sb.AppendLine("ID,CreatedAt,River,AlertType,Severity,Parameter,Value,Threshold,Status,ResolvedAt");

        foreach (var a in alerts)
        {
            sb.AppendLine(string.Join(",",
                a.Id,
                a.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss"),
                $"\"{a.RiverName}\"",
                $"\"{a.AlertType}\"",
                a.SeverityName,
                a.Parameter,
                a.Value.ToString("F3"),
                a.Threshold.ToString("F3"),
                a.IsResolved ? "Resolved" : "Active",
                a.ResolvedAt?.ToString("yyyy-MM-dd HH:mm:ss") ?? ""
            ));
        }

        var bytes = Encoding.UTF8.GetBytes(sb.ToString());
        return File(bytes, "text/csv",
            $"alerts-{DateTime.UtcNow:yyyyMMdd-HHmmss}.csv");
    }
}
