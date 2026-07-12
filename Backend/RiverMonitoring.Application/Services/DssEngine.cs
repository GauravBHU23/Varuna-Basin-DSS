using RiverMonitoring.Application.DTOs;

namespace RiverMonitoring.Application.Services;

public static class DssEngine
{
    // CPCB / IS:10500 Indian Standards — Class B (outdoor bathing quality)
    private static readonly Dictionary<string, (double Min, double Max, string Unit)> Thresholds = new()
    {
        { "PH",               (6.5, 8.5,   "pH")     },  // IS:10500 & CPCB
        { "DissolvedOxygen",  (5.0, 9.0,   "mg/L")   },  // CPCB Class B: ≥5 mg/L
        { "TDS",              (0,   500,    "mg/L")   },  // IS:10500 desirable limit
        { "Temperature",      (10,  30,     "°C")     },  // CPCB ambient surface water
        { "Turbidity",        (0,   5,      "NTU")    },  // IS:10500 acceptable limit 5 NTU
        { "BOD",              (0,   2,      "mg/L")   },  // CPCB Class B: BOD ≤2 mg/L
        { "Nitrate",          (0,   45,     "mg/L")   },  // IS:10500 permissible (as NO3)
        { "Phosphate",        (0,   0.1,    "mg/L")   },  // EU / CPCB eutrophication limit
    };

    public static double CalculateWaterQualityScore(CreateWaterQualityDto data)
    {
        double score = 100;

        // Weights follow CPCB priority: DO and pH are most critical
        score -= GetPenalty("PH", data.PH, 6.5, 8.5, 20);
        score -= GetPenalty("DO", data.DissolvedOxygen, 5.0, 9.0, 25);
        score -= GetPenalty("TDS", data.TDS, 0, 500, 15);
        score -= GetPenalty("Temp", data.Temperature, 10, 30, 10);
        score -= GetPenalty("Turbidity", data.Turbidity, 0, 5, 15);

        if (data.BOD.HasValue)
            score -= GetPenalty("BOD", data.BOD.Value, 0, 2, 10);
        if (data.Nitrate.HasValue)
            score -= GetPenalty("Nitrate", data.Nitrate.Value, 0, 45, 5);

        return Math.Max(0, Math.Min(100, score));
    }

    public static Domain.Enums.WaterQualityIndex GetQualityIndex(double score) => score switch
    {
        >= 80 => Domain.Enums.WaterQualityIndex.Excellent,
        >= 60 => Domain.Enums.WaterQualityIndex.Good,
        >= 40 => Domain.Enums.WaterQualityIndex.Fair,
        >= 20 => Domain.Enums.WaterQualityIndex.Poor,
        _ => Domain.Enums.WaterQualityIndex.VeryPoor
    };

    public static AiRecommendationDto GenerateRecommendations(WaterQualityDto data, string riverName)
    {
        var issues = new List<string>();
        var recommendations = new List<string>();
        var paramAnalysis = new List<ParameterAnalysisDto>();

        CheckParameter(paramAnalysis, issues, recommendations,
            "pH", data.PH, "pH", "6.5 – 8.5",
            6.5, 8.5,
            "pH below 6.5 – acidic water detected. Risk of heavy metal dissolution.",
            "pH above 8.5 – alkaline water detected. Check for carbonate/industrial discharge.",
            "Add lime or bicarbonate to raise pH.",
            "Aerate water or add acid-neutralizing treatment.");

        CheckParameter(paramAnalysis, issues, recommendations,
            "Dissolved Oxygen", data.DissolvedOxygen, "mg/L", "5 – 9 mg/L (CPCB Class B)",
            5.0, 9.0,
            "Dissolved Oxygen critically low (<5 mg/L). CPCB Class B violation. Aquatic life at risk.",
            "DO very high (>9 mg/L) – possible supersaturation or algal bloom.",
            "Increase aeration immediately. Remove organic waste from river bank. Report to CPCB.",
            "Monitor for algal bloom. Limit nutrient runoff from upstream.");

        CheckParameter(paramAnalysis, issues, recommendations,
            "TDS", data.TDS, "mg/L", "≤500 mg/L (IS:10500)",
            0, 500,
            null,
            "TDS above 500 mg/L – exceeds IS:10500 desirable limit. Industrial/agricultural contamination likely.",
            null,
            "Investigate upstream discharge sources. Restrict industrial effluents. Issue ETP compliance notice.");

        CheckParameter(paramAnalysis, issues, recommendations,
            "Temperature", data.Temperature, "°C", "10 – 30°C (CPCB)",
            10, 30,
            "Temperature below 10°C – unusual for Indian rivers. Verify sensor calibration.",
            "Temperature above 30°C – thermal pollution detected. CPCB violation.",
            "Verify sensor accuracy. Check for industrial cooling discharge.",
            "Investigate thermal discharge from industry. Issue closure notice. Restore riparian vegetation.");

        CheckParameter(paramAnalysis, issues, recommendations,
            "Turbidity", data.Turbidity, "NTU", "≤5 NTU (IS:10500 acceptable)",
            0, 5,
            null,
            "Turbidity above 5 NTU – exceeds IS:10500 acceptable limit. Possible erosion or sewage discharge.",
            null,
            "Install silt barriers upstream. Investigate sewage discharge points. Issue show-cause notice to violators.");

        if (data.BOD.HasValue)
        {
            CheckParameter(paramAnalysis, issues, recommendations,
                "BOD", data.BOD.Value, "mg/L", "≤2 mg/L (CPCB Class B)",
                0, 2,
                null,
                "BOD above 2 mg/L – exceeds CPCB Class B standard. High organic pollution from sewage or agricultural runoff.",
                null,
                "Enforce wastewater treatment before discharge. Install STPs at identified sources. Report to State PCB.");
        }

        if (data.Nitrate.HasValue)
        {
            CheckParameter(paramAnalysis, issues, recommendations,
                "Nitrate", data.Nitrate.Value, "mg/L", "≤45 mg/L (IS:10500)",
                0, 45,
                null,
                "Nitrate above 45 mg/L – exceeds IS:10500 permissible limit. Risk of eutrophication and methemoglobinemia (blue baby syndrome).",
                null,
                "Control agricultural fertilizer use. Install riparian buffer strips. Restrict upstream farming practices.");
        }

        if (!issues.Any())
        {
            recommendations.Add("Water quality is within acceptable parameters. Continue regular monitoring.");
            recommendations.Add("Maintain current treatment standards.");
        }

        var score = data.WaterQualityScore;
        var riskLevel = score >= 80 ? "Low" : score >= 60 ? "Moderate" : score >= 40 ? "High" : "Critical";
        var action = score >= 60 ? "Regular monitoring sufficient."
            : score >= 40 ? "Increased monitoring and investigation required."
            : "Immediate intervention and regulatory action required.";

        return new AiRecommendationDto
        {
            RiverName = riverName,
            OverallStatus = data.QualityIndexName,
            WaterQualityScore = score,
            Issues = issues,
            Recommendations = recommendations,
            RiskLevel = riskLevel,
            ActionRequired = action,
            ParameterAnalysis = paramAnalysis
        };
    }

    private static void CheckParameter(
        List<ParameterAnalysisDto> analysis,
        List<string> issues,
        List<string> recommendations,
        string name, double value, string unit, string normalRange,
        double min, double max,
        string? lowIssue, string? highIssue,
        string? lowRec, string? highRec)
    {
        var status = value < min ? "Low" : value > max ? "High" : "Normal";
        analysis.Add(new ParameterAnalysisDto
        {
            Parameter = name,
            Value = value,
            Unit = unit,
            Status = status,
            NormalRange = normalRange
        });

        if (value < min && lowIssue != null)
        {
            issues.Add(lowIssue);
            if (lowRec != null) recommendations.Add(lowRec);
        }
        else if (value > max && highIssue != null)
        {
            issues.Add(highIssue);
            if (highRec != null) recommendations.Add(highRec);
        }
    }

    private static double GetPenalty(string param, double value, double min, double max, double weight)
    {
        if (value >= min && value <= max) return 0;
        double deviation = value < min
            ? (min - value) / min
            : (value - max) / max;
        return Math.Min(weight, deviation * weight * 1.5);
    }

    public static string GetQualityColor(Domain.Enums.WaterQualityIndex index) => index switch
    {
        Domain.Enums.WaterQualityIndex.Excellent => "#22c55e",
        Domain.Enums.WaterQualityIndex.Good => "#84cc16",
        Domain.Enums.WaterQualityIndex.Fair => "#eab308",
        Domain.Enums.WaterQualityIndex.Poor => "#f97316",
        Domain.Enums.WaterQualityIndex.VeryPoor => "#ef4444",
        _ => "#6b7280"
    };

    // Alert thresholds aligned to CPCB enforcement limits (beyond IS:10500 desirable)
    public static List<AlertCheck> GetAlertChecks(CreateWaterQualityDto data)
    {
        var alerts = new List<AlertCheck>();

        // pH: CPCB alert at <6 or >9 (outside Class C range)
        if (data.PH < 6.0 || data.PH > 9.0)
            alerts.Add(new AlertCheck("pH Violation (CPCB)", "PH", data.PH, data.PH < 6.0 ? 6.0 : 9.0,
                data.PH < 4.0 || data.PH > 10.0 ? Domain.Enums.AlertSeverity.Critical : Domain.Enums.AlertSeverity.High));

        // DO: CPCB Class C alert at <4 mg/L; Critical below 2 (dead zone)
        if (data.DissolvedOxygen < 4.0)
            alerts.Add(new AlertCheck("Low Dissolved Oxygen (CPCB)", "DissolvedOxygen", data.DissolvedOxygen, 4.0,
                data.DissolvedOxygen < 2.0 ? Domain.Enums.AlertSeverity.Critical : Domain.Enums.AlertSeverity.High));

        // TDS: IS:10500 permissible 2000 mg/L; alert at 600 (above desirable 500)
        if (data.TDS > 600)
            alerts.Add(new AlertCheck("High TDS (IS:10500)", "TDS", data.TDS, 600,
                data.TDS > 1200 ? Domain.Enums.AlertSeverity.High : Domain.Enums.AlertSeverity.Medium));

        // Turbidity: IS:10500 acceptable 5 NTU; alert at 10 NTU (2× limit)
        if (data.Turbidity > 10)
            alerts.Add(new AlertCheck("High Turbidity (IS:10500)", "Turbidity", data.Turbidity, 10,
                data.Turbidity > 50 ? Domain.Enums.AlertSeverity.High : Domain.Enums.AlertSeverity.Medium));

        // Temperature: CPCB thermal pollution threshold
        if (data.Temperature > 35)
            alerts.Add(new AlertCheck("Thermal Pollution (CPCB)", "Temperature", data.Temperature, 35,
                data.Temperature > 40 ? Domain.Enums.AlertSeverity.High : Domain.Enums.AlertSeverity.Medium));

        // BOD: CPCB Class E (irrigation) limit is 5 mg/L; above is highly polluted
        if (data.BOD.HasValue && data.BOD.Value > 5)
            alerts.Add(new AlertCheck("High BOD (CPCB)", "BOD", data.BOD.Value, 5,
                data.BOD.Value > 10 ? Domain.Enums.AlertSeverity.Critical : Domain.Enums.AlertSeverity.High));

        // Nitrate: IS:10500 permissible limit is 45 mg/L; above triggers alert
        if (data.Nitrate.HasValue && data.Nitrate.Value > 45)
            alerts.Add(new AlertCheck("High Nitrate (IS:10500)", "Nitrate", data.Nitrate.Value, 45,
                data.Nitrate.Value > 100 ? Domain.Enums.AlertSeverity.Critical : Domain.Enums.AlertSeverity.High));

        return alerts;
    }
}

public record AlertCheck(
    string AlertType,
    string Parameter,
    double Value,
    double Threshold,
    Domain.Enums.AlertSeverity Severity);
