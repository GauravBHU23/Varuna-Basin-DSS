using RiverMonitoring.Application.DTOs;

namespace RiverMonitoring.Application.Interfaces;

public interface IRiverService
{
    Task<List<RiverDto>> GetAllRiversAsync();
    Task<RiverDto?> GetRiverByIdAsync(int id);
    Task<RiverDto> CreateRiverAsync(CreateRiverDto request);
    Task<RiverDto?> UpdateRiverAsync(int id, UpdateRiverDto request);
    Task<bool> DeleteRiverAsync(int id);
    Task<List<RiverQualitySummaryDto>> GetRiverMapDataAsync();
}
