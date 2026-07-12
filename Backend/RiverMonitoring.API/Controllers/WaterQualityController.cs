using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;

namespace RiverMonitoring.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WaterQualityController(IWaterQualityService wq, IAuditLogService auditLog) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetLatest([FromQuery] int? riverId = null)
        => Ok(await wq.GetLatestReadingsAsync(riverId));

    [HttpGet("river/{riverId}")]
    public async Task<IActionResult> GetByRiver(int riverId, [FromQuery] DateTime? from, [FromQuery] DateTime? to)
    {
        var f = from ?? DateTime.UtcNow.AddDays(-30);
        var t = to   ?? DateTime.UtcNow;
        return Ok(await wq.GetReadingsByRiverAsync(riverId, f, t));
    }

    [HttpGet("trend/{riverId}")]
    public async Task<IActionResult> GetTrend(int riverId, [FromQuery] int days = 7)
        => Ok(await wq.GetTrendDataAsync(riverId, days));

    [HttpGet("ai/{riverId}")]
    public async Task<IActionResult> GetAiRecommendations(int riverId)
        => Ok(await wq.GetAiRecommendationsAsync(riverId));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateWaterQualityDto request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var result = await wq.AddReadingAsync(request);

        var user = User.FindFirst("sub")?.Value;
        var email = User.FindFirst("email")?.Value ?? "unknown";
        var role  = User.FindFirst("role")?.Value  ?? "Unknown";
        try { await auditLog.LogAsync(
            string.IsNullOrEmpty(user) ? null : int.Parse(user),
            email, role,
            "CREATE", "WaterQuality", result.Id,
            $"River:{result.RiverName} Score:{result.WaterQualityScore:F1} Index:{result.QualityIndexName}",
            HttpContext.Connection.RemoteIpAddress?.ToString()); }
        catch { /* audit must not block data entry */ }

        return CreatedAtAction(nameof(GetLatest), new { riverId = result.RiverId }, result);
    }
}
