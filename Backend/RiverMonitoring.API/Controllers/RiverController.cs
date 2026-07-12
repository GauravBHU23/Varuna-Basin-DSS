using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;

namespace RiverMonitoring.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RiverController : ControllerBase
{
    private readonly IRiverService _riverService;

    public RiverController(IRiverService riverService) => _riverService = riverService;

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _riverService.GetAllRiversAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var river = await _riverService.GetRiverByIdAsync(id);
        return river == null ? NotFound() : Ok(river);
    }

    [HttpGet("map")]
    public async Task<IActionResult> GetMapData() => Ok(await _riverService.GetRiverMapDataAsync());

    [HttpPost]
    [Authorize(Roles = "Admin,Scientist")]
    public async Task<IActionResult> Create([FromBody] CreateRiverDto request)
    {
        var river = await _riverService.CreateRiverAsync(request);
        return Created($"/api/river/{river.Id}", river);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Scientist")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateRiverDto request)
    {
        var river = await _riverService.UpdateRiverAsync(id, request);
        return river == null ? NotFound() : Ok(river);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var result = await _riverService.DeleteRiverAsync(id);
        return result ? NoContent() : NotFound();
    }
}
