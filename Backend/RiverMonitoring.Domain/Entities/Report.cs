using RiverMonitoring.Domain.Common;

namespace RiverMonitoring.Domain.Entities;

public class Report : BaseEntity
{
    public int RiverId { get; set; }
    public string ReportType { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public DateTime GeneratedDate { get; set; } = DateTime.UtcNow;
    public string? FilePath { get; set; }
    public string? Summary { get; set; }
    public int GeneratedByUserId { get; set; }

    public River River { get; set; } = null!;
}
