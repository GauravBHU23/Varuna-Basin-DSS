using Microsoft.AspNetCore.SignalR;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.API.Hubs;

namespace RiverMonitoring.API.Extensions;

public class SensorSimulatorService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly IHubContext<MonitoringHub> _hub;
    private readonly ILogger<SensorSimulatorService> _logger;
    private static readonly Random _rng = new();

    public SensorSimulatorService(
        IServiceScopeFactory scopeFactory,
        IHubContext<MonitoringHub> hub,
        ILogger<SensorSimulatorService> logger)
    {
        _scopeFactory = scopeFactory;
        _hub = hub;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Sensor simulator started.");
        while (!stoppingToken.IsCancellationRequested)
        {
            await SimulateReadingAsync();
            await Task.Delay(TimeSpan.FromSeconds(10), stoppingToken);
        }
    }

    private async Task SimulateReadingAsync()
    {
        try
        {
            using var scope = _scopeFactory.CreateScope();
            var sensorService = scope.ServiceProvider.GetRequiredService<ISensorService>();
            var wqService = scope.ServiceProvider.GetRequiredService<IWaterQualityService>();

            var sensors = await sensorService.GetAllSensorsAsync();
            var activeSensors = sensors
                .Where(s => s.StatusName == "Active")
                .ToList();

            if (!activeSensors.Any()) return;

            var sensor = activeSensors[_rng.Next(activeSensors.Count)];

            var reading = new CreateWaterQualityDto
            {
                RiverId = sensor.RiverId,
                SensorId = sensor.Id,
                PH = Math.Round(6.5 + _rng.NextDouble() * 2.5, 2),
                DissolvedOxygen = Math.Round(4.5 + _rng.NextDouble() * 6.0, 2),
                TDS = Math.Round(100 + _rng.NextDouble() * 500, 2),
                Temperature = Math.Round(18 + _rng.NextDouble() * 14, 2),
                Turbidity = Math.Round(0.5 + _rng.NextDouble() * 10, 2),
                BOD = Math.Round(0.5 + _rng.NextDouble() * 5.0, 2),
                Nitrate = Math.Round(1.0 + _rng.NextDouble() * 12, 2),
                Phosphate = Math.Round(0.01 + _rng.NextDouble() * 0.15, 3)
            };

            var result = await wqService.AddReadingAsync(reading);
            await MonitoringHub.BroadcastReading(_hub, result);
            _logger.LogDebug("Simulated reading for {Sensor}", sensor.SensorName);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in sensor simulation.");
        }
    }
}
