using RiverMonitoring.Application.DTOs;

namespace RiverMonitoring.Application.Interfaces;

public interface ISensorService
{
    Task<List<SensorDto>> GetAllSensorsAsync();
    Task<List<SensorDto>> GetSensorsByRiverAsync(int riverId);
    Task<SensorDto?> GetSensorByIdAsync(int id);
    Task<SensorDto> CreateSensorAsync(CreateSensorDto request);
    Task<SensorDto?> UpdateSensorAsync(int id, UpdateSensorDto request);
    Task<bool> DeleteSensorAsync(int id);
}
