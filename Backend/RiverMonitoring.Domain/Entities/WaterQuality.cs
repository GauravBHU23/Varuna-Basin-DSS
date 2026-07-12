using RiverMonitoring.Domain.Common;
using RiverMonitoring.Domain.Enums;

namespace RiverMonitoring.Domain.Entities;

public class WaterQuality : BaseEntity
{
    public int RiverId { get; set; }
    public int SensorId { get; set; }
    public double PH { get; set; }
    public double DissolvedOxygen { get; set; }
    public double TDS { get; set; }
    public double Temperature { get; set; }
    public double Turbidity { get; set; }
    public double? BOD { get; set; }
    public double? COD { get; set; }
    public double? Nitrate { get; set; }
    public double? Phosphate { get; set; }
    public double? HeavyMetals { get; set; }
    public double WaterQualityScore { get; set; }
    public WaterQualityIndex QualityIndex { get; set; }
    public DateTime RecordedTime { get; set; } = DateTime.UtcNow;

    public River River { get; set; } = null!;
    public Sensor Sensor { get; set; } = null!;
}
