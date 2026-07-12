using RiverMonitoring.Domain.Enums;

namespace RiverMonitoring.Application.DTOs;

public class AlertDto
{
    public int Id { get; set; }
    public int RiverId { get; set; }
    public string RiverName { get; set; } = string.Empty;
    public string AlertType { get; set; } = string.Empty;
    public AlertSeverity Severity { get; set; }
    public string SeverityName => Severity.ToString();
    public string Message { get; set; } = string.Empty;
    public string Parameter { get; set; } = string.Empty;
    public double Value { get; set; }
    public double Threshold { get; set; }
    public bool IsResolved { get; set; }
    public DateTime? ResolvedAt { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class ReportDto
{
    public int Id { get; set; }
    public int RiverId { get; set; }
    public string RiverName { get; set; } = string.Empty;
    public string ReportType { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public DateTime GeneratedDate { get; set; }
    public string? FilePath { get; set; }
    public string? Summary { get; set; }
}

public class GenerateReportDto
{
    public int RiverId { get; set; }
    public string ReportType { get; set; } = string.Empty;
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
}

public class AiRecommendationDto
{
    public string RiverName { get; set; } = string.Empty;
    public string OverallStatus { get; set; } = string.Empty;
    public double WaterQualityScore { get; set; }
    public List<string> Issues { get; set; } = new();
    public List<string> Recommendations { get; set; } = new();
    public string RiskLevel { get; set; } = string.Empty;
    public string ActionRequired { get; set; } = string.Empty;
    public List<ParameterAnalysisDto> ParameterAnalysis { get; set; } = new();
}

public class ParameterAnalysisDto
{
    public string Parameter { get; set; } = string.Empty;
    public double Value { get; set; }
    public string Unit { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string NormalRange { get; set; } = string.Empty;
}
