using System.ComponentModel.DataAnnotations;
using RiverMonitoring.Domain.Enums;

namespace RiverMonitoring.Application.DTOs;

public class WaterQualityDto
{
    public int Id { get; set; }
    public int RiverId { get; set; }
    public string RiverName { get; set; } = string.Empty;
    public int SensorId { get; set; }
    public string SensorName { get; set; } = string.Empty;
    public double PH { get; set; }
    public double DissolvedOxygen { get; set; }
    public double TDS { get; set; }
    public double Temperature { get; set; }
    public double Turbidity { get; set; }
    public double? BOD { get; set; }
    public double? COD { get; set; }
    public double? Nitrate { get; set; }
    public double? Phosphate { get; set; }
    public double WaterQualityScore { get; set; }
    public WaterQualityIndex QualityIndex { get; set; }
    public string QualityIndexName => QualityIndex.ToString();
    public DateTime RecordedTime { get; set; }
}

public class CreateWaterQualityDto
{
    [Required, Range(1, int.MaxValue)]
    public int RiverId { get; set; }

    [Required, Range(1, int.MaxValue)]
    public int SensorId { get; set; }

    // IS:10500 physical range limits (sensor validation bounds)
    [Required, Range(0.0, 14.0, ErrorMessage = "pH must be between 0 and 14")]
    public double PH { get; set; }

    [Required, Range(0.0, 20.0, ErrorMessage = "Dissolved Oxygen must be between 0 and 20 mg/L")]
    public double DissolvedOxygen { get; set; }

    [Required, Range(0.0, 5000.0, ErrorMessage = "TDS must be between 0 and 5000 mg/L")]
    public double TDS { get; set; }

    [Required, Range(-5.0, 50.0, ErrorMessage = "Temperature must be between -5 and 50°C")]
    public double Temperature { get; set; }

    [Required, Range(0.0, 1000.0, ErrorMessage = "Turbidity must be between 0 and 1000 NTU")]
    public double Turbidity { get; set; }

    [Range(0.0, 500.0)]
    public double? BOD { get; set; }

    [Range(0.0, 1000.0)]
    public double? COD { get; set; }

    [Range(0.0, 500.0)]
    public double? Nitrate { get; set; }

    [Range(0.0, 50.0)]
    public double? Phosphate { get; set; }
}

public class WaterQualityTrendDto
{
    public DateTime Date { get; set; }
    public double AvgPH { get; set; }
    public double AvgDO { get; set; }
    public double AvgTDS { get; set; }
    public double AvgTemperature { get; set; }
    public double AvgTurbidity { get; set; }
    public double AvgScore { get; set; }
}

public class DashboardSummaryDto
{
    public int TotalRivers { get; set; }
    public int TotalSensors { get; set; }
    public int ActiveSensors { get; set; }
    public int TotalAlerts { get; set; }
    public int UnresolvedAlerts { get; set; }
    public double AverageWaterQualityScore { get; set; }
    public List<RiverQualitySummaryDto> RiverSummaries { get; set; } = new();
    public List<WaterQualityDto> RecentReadings { get; set; } = new();
}

public class RiverQualitySummaryDto
{
    public int RiverId { get; set; }
    public string RiverName { get; set; } = string.Empty;
    public string District { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public double QualityScore { get; set; }
    public string QualityIndex { get; set; } = string.Empty;
    public string QualityColor { get; set; } = string.Empty;
}
