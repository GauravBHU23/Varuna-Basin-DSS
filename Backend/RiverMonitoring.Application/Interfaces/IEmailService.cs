namespace RiverMonitoring.Application.Interfaces;

public interface IEmailService
{
    Task SendAlertEmailAsync(string toEmail, string subject, string body);
    Task SendReportEmailAsync(string toEmail, string subject, byte[] attachment, string fileName);
    Task SendOtpEmailAsync(string toEmail, string name, string otp, string purpose);
}
