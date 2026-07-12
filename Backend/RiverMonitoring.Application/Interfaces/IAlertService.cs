using RiverMonitoring.Application.DTOs;

namespace RiverMonitoring.Application.Interfaces;

public interface IAlertService
{
    Task<List<AlertDto>> GetAllAlertsAsync(bool unresolvedOnly = false);
    Task<List<AlertDto>> GetAlertsByRiverAsync(int riverId);
    Task<bool> ResolveAlertAsync(int alertId);
    Task CheckAndCreateAlertsAsync(CreateWaterQualityDto reading);
}
