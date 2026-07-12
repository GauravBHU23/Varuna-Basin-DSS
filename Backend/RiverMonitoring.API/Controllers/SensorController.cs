using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;

namespace RiverMonitoring.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SensorController : ControllerBase
{
    private readonly ISensorService _sensorService;

    public SensorController(ISensorService sensorService) => _sensorService = sensorService;

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _sensorService.GetAllSensorsAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var sensor = await _sensorService.GetSensorByIdAsync(id);
        return sensor == null ? NotFound() : Ok(sensor);
    }

    [HttpGet("river/{riverId}")]
    public async Task<IActionResult> GetByRiver(int riverId) =>
        Ok(await _sensorService.GetSensorsByRiverAsync(riverId));

    [HttpPost]
    [Authorize(Roles = "Admin,Scientist")]
    public async Task<IActionResult> Create([FromBody] CreateSensorDto request)
    {
        var sensor = await _sensorService.CreateSensorAsync(request);
        return Created($"/api/sensor/{sensor.Id}", sensor);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Scientist")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateSensorDto request)
    {
        var sensor = await _sensorService.UpdateSensorAsync(id, request);
        return sensor == null ? NotFound() : Ok(sensor);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var result = await _sensorService.DeleteSensorAsync(id);
        return result ? NoContent() : NotFound();
    }
}
