using RiverMonitoring.Domain.Common;
using RiverMonitoring.Domain.Enums;

namespace RiverMonitoring.Domain.Entities;

public class Alert : BaseEntity
{
    public int RiverId { get; set; }
    public string AlertType { get; set; } = string.Empty;
    public AlertSeverity Severity { get; set; }
    public string Message { get; set; } = string.Empty;
    public string Parameter { get; set; } = string.Empty;
    public double Value { get; set; }
    public double Threshold { get; set; }
    public bool IsResolved { get; set; } = false;
    public DateTime? ResolvedAt { get; set; }
    public bool EmailSent { get; set; } = false;
    public bool SmsSent { get; set; } = false;

    public River River { get; set; } = null!;
}
