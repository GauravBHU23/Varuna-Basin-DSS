using RiverMonitoring.Domain.Enums;

namespace RiverMonitoring.Application.DTOs;

public class SensorDto
{
    public int Id { get; set; }
    public int RiverId { get; set; }
    public string RiverName { get; set; } = string.Empty;
    public string SensorName { get; set; } = string.Empty;
    public string SensorType { get; set; } = string.Empty;
    public SensorStatus Status { get; set; }
    public string StatusName => Status.ToString();
    public DateTime InstalledDate { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string? Location { get; set; }
    public DateTime? LastReadingAt { get; set; }
}

public class CreateSensorDto
{
    public int RiverId { get; set; }
    public string SensorName { get; set; } = string.Empty;
    public string SensorType { get; set; } = string.Empty;
    public DateTime InstalledDate { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string? Location { get; set; }
}

public class UpdateSensorDto
{
    public string SensorName { get; set; } = string.Empty;
    public string SensorType { get; set; } = string.Empty;
    public SensorStatus Status { get; set; }
    public string? Location { get; set; }
}
