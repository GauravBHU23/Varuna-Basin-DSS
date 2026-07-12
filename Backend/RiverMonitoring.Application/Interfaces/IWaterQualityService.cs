using RiverMonitoring.Application.DTOs;

namespace RiverMonitoring.Application.Interfaces;

public interface IWaterQualityService
{
    Task<List<WaterQualityDto>> GetLatestReadingsAsync(int? riverId = null);
    Task<List<WaterQualityDto>> GetReadingsByRiverAsync(int riverId, DateTime from, DateTime to);
    Task<WaterQualityDto> AddReadingAsync(CreateWaterQualityDto request);
    Task<List<WaterQualityTrendDto>> GetTrendDataAsync(int riverId, int days = 7);
    Task<DashboardSummaryDto> GetDashboardSummaryAsync();
    Task<AiRecommendationDto> GetAiRecommendationsAsync(int riverId);
}
