using RiverMonitoring.Domain.Common;

namespace RiverMonitoring.Domain.Entities;

public class River : BaseEntity
{
    public string RiverName { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string District { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string? Description { get; set; }
    public double? LengthKm { get; set; }

    public ICollection<Sensor> Sensors { get; set; } = new List<Sensor>();
    public ICollection<WaterQuality> WaterQualityRecords { get; set; } = new List<WaterQuality>();
    public ICollection<Alert> Alerts { get; set; } = new List<Alert>();
    public ICollection<Report> Reports { get; set; } = new List<Report>();
}
