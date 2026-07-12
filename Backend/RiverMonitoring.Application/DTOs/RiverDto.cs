namespace RiverMonitoring.Application.DTOs;

public class RiverDto
{
    public int Id { get; set; }
    public string RiverName { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string District { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string? Description { get; set; }
    public double? LengthKm { get; set; }
    public int SensorCount { get; set; }
    public string? LatestQualityIndex { get; set; }
    public double? LatestQualityScore { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateRiverDto
{
    public string RiverName { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string District { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string? Description { get; set; }
    public double? LengthKm { get; set; }
}

public class UpdateRiverDto
{
    public string RiverName { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string District { get; set; } = string.Empty;
    public string? Description { get; set; }
    public double? LengthKm { get; set; }
}
