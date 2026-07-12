using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.API.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace RiverMonitoring.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IWaterQualityService _wqService;
    private readonly IHubContext<MonitoringHub> _hub;

    public DashboardController(IWaterQualityService wqService, IHubContext<MonitoringHub> hub)
    {
        _wqService = wqService;
        _hub = hub;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary() =>
        Ok(await _wqService.GetDashboardSummaryAsync());

    [HttpGet("readings")]
    public async Task<IActionResult> GetLatestReadings([FromQuery] int? riverId) =>
        Ok(await _wqService.GetLatestReadingsAsync(riverId));

    [HttpGet("trend/{riverId}")]
    public async Task<IActionResult> GetTrend(int riverId, [FromQuery] int days = 7) =>
        Ok(await _wqService.GetTrendDataAsync(riverId, days));

    [HttpPost("readings")]
    [Authorize(Roles = "Admin,Scientist")]
    public async Task<IActionResult> AddReading([FromBody] CreateWaterQualityDto request)
    {
        var reading = await _wqService.AddReadingAsync(request);
        await MonitoringHub.BroadcastReading(_hub, reading);
        return Created($"/api/dashboard/readings", reading);
    }

    [HttpGet("ai-recommendations/{riverId}")]
    public async Task<IActionResult> GetAiRecommendations(int riverId) =>
        Ok(await _wqService.GetAiRecommendationsAsync(riverId));

    [HttpGet("history/{riverId}")]
    public async Task<IActionResult> GetHistory(
        int riverId,
        [FromQuery] DateTime from,
        [FromQuery] DateTime to) =>
        Ok(await _wqService.GetReadingsByRiverAsync(riverId, from, to));

    [HttpGet("export/{riverId}")]
    [Authorize(Roles = "Admin,Scientist")]
    public async Task<IActionResult> ExportCsv(
        int riverId,
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to)
    {
        var f = from ?? DateTime.UtcNow.AddDays(-30);
        var t = to ?? DateTime.UtcNow;
        var readings = await _wqService.GetReadingsByRiverAsync(riverId, f, t);

        var sb = new StringBuilder();
        sb.AppendLine("RecordedTime,River,Sensor,pH,DO (mg/L),TDS (mg/L),Temperature (°C),Turbidity (NTU),BOD (mg/L),Nitrate (mg/L),WQI Score,Quality Class,CPCB Standard");

        foreach (var r in readings)
        {
            var standard = r.WaterQualityScore >= 80 ? "Class A (Drinking)" :
                           r.WaterQualityScore >= 60 ? "Class B (Bathing)" :
                           r.WaterQualityScore >= 40 ? "Class C (Drinking+Treatment)" :
                           r.WaterQualityScore >= 20 ? "Class D (Fisheries)" : "Class E (Irrigation)";

            sb.AppendLine(string.Join(",",
                r.RecordedTime.ToString("yyyy-MM-dd HH:mm:ss"),
                $"\"{r.RiverName}\"",
                $"\"{r.SensorName}\"",
                r.PH.ToString("F2"),
                r.DissolvedOxygen.ToString("F2"),
                r.TDS.ToString("F2"),
                r.Temperature.ToString("F2"),
                r.Turbidity.ToString("F2"),
                r.BOD?.ToString("F2") ?? "",
                r.Nitrate?.ToString("F2") ?? "",
                r.WaterQualityScore.ToString("F1"),
                r.QualityIndexName,
                standard
            ));
        }

        var bytes = Encoding.UTF8.GetBytes(sb.ToString());
        return File(bytes, "text/csv",
            $"water-quality-river{riverId}-{DateTime.UtcNow:yyyyMMdd}.csv");
    }
}
