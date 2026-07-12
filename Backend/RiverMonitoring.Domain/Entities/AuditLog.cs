namespace RiverMonitoring.Domain.Entities;

public class AuditLog
{
    public int Id { get; set; }
    public int? UserId { get; set; }
    public string UserEmail { get; set; } = string.Empty;
    public string UserRole { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;      // LOGIN, LOGOUT, CREATE, UPDATE, DELETE, EXPORT, VIEW
    public string EntityType { get; set; } = string.Empty;  // River, Sensor, Alert, WaterQuality, User, Report, Auth
    public int? EntityId { get; set; }
    public string? Details { get; set; }
    public string? IpAddress { get; set; }
    public string Status { get; set; } = "Success";         // Success | Failed
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
