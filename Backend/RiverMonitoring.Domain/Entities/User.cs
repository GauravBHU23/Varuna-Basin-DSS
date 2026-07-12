using RiverMonitoring.Domain.Common;
using RiverMonitoring.Domain.Enums;

namespace RiverMonitoring.Domain.Entities;

public class User : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public string? PhoneNumber { get; set; }
    public string? Department { get; set; }
    public DateTime? LastLoginAt { get; set; }

    // Email OTP verification
    public bool IsEmailVerified { get; set; } = false;
    public string? EmailOtp { get; set; }
    public DateTime? OtpExpiresAt { get; set; }
}
