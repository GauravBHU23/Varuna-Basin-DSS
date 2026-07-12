using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;

namespace RiverMonitoring.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportController(IReportService reportService) => _reportService = reportService;

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _reportService.GetAllReportsAsync());

    [HttpPost("generate")]
    public async Task<IActionResult> Generate([FromBody] GenerateReportDto request)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)?.Value ?? "0");
        var report = await _reportService.GenerateReportAsync(request, userId);
        return Created($"/api/report/{report.Id}", report);
    }

    [HttpGet("{id}/download")]
    public async Task<IActionResult> Download(int id)
    {
        var bytes = await _reportService.DownloadReportAsync(id);
        return File(bytes, "text/plain", $"report_{id}.txt");
    }
}
