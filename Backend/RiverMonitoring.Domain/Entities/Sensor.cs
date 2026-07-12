using RiverMonitoring.Domain.Common;
using RiverMonitoring.Domain.Enums;

namespace RiverMonitoring.Domain.Entities;

public class Sensor : BaseEntity
{
    public int RiverId { get; set; }
    public string SensorName { get; set; } = string.Empty;
    public string SensorType { get; set; } = string.Empty;
    public SensorStatus Status { get; set; } = SensorStatus.Active;
    public DateTime InstalledDate { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string? Location { get; set; }
    public DateTime? LastReadingAt { get; set; }

    public River River { get; set; } = null!;
    public ICollection<WaterQuality> WaterQualityRecords { get; set; } = new List<WaterQuality>();
}
