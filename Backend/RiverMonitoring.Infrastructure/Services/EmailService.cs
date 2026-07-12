using System.Net;
using MailKit.Net.Smtp;
using Microsoft.Extensions.Configuration;
using MimeKit;
using RiverMonitoring.Application.Interfaces;

namespace RiverMonitoring.Infrastructure.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _config;
    public EmailService(IConfiguration config) => _config = config;

    public async Task SendAlertEmailAsync(string toEmail, string subject, string body)
    {
        var msg = BuildMessage(toEmail, subject);
        msg.Body = new TextPart("plain") { Text = body };
        await SendAsync(msg);
    }

    public async Task SendReportEmailAsync(string toEmail, string subject, byte[] attachment, string fileName)
    {
        var msg = BuildMessage(toEmail, subject);
        var builder = new BodyBuilder { TextBody = "Please find the attached report." };
        builder.Attachments.Add(fileName, attachment);
        msg.Body = builder.ToMessageBody();
        await SendAsync(msg);
    }

    public async Task SendOtpEmailAsync(string toEmail, string name, string otp, string purpose)
    {
        bool isRegister = purpose == "register";

        var subject = isRegister
            ? "\U0001F512 Verify Your Email — Varuna Basin DSS"
            : "\U0001F511 Login OTP — Varuna Basin DSS";

        var purposeTitle  = isRegister ? "Email Verification"   : "Login Verification";
        var purposeDesc   = isRegister ? "complete your account registration" : "sign in to your account";
        var purposeBadge  = isRegister ? "NEW ACCOUNT"          : "LOGIN REQUEST";
        var purposeColor  = isRegister ? "#00c853"              : "#2979ff";
        var purposeIcon   = isRegister ? "&#10003;"             : "&#128274;";

        // split OTP digits for individual boxes
        var d = otp.PadRight(6);
        string DigitBox(char c) => $"""
            <td style="width:44px;height:52px;background:#f0f7ff;border:2px solid #c5deff;border-radius:10px;text-align:center;vertical-align:middle;font-size:28px;font-weight:800;color:#0040cc;font-family:'Courier New',Courier,monospace;letter-spacing:0;">
              {c}
            </td>
            <td style="width:6px;"></td>
        """;

        var now      = DateTime.Now;
        var expiry   = now.AddMinutes(10);
        var dateStr  = now.ToString("dd MMM yyyy");
        var timeStr  = now.ToString("HH:mm") + " IST";
        var expiryStr = expiry.ToString("HH:mm") + " IST";

        var html = $"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width,initial-scale=1">
          <title>{purposeTitle} — Varuna Basin DSS</title>
        </head>
        <body style="margin:0;padding:0;background:#eaf1fb;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">

          <!-- Outer wrapper -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eaf1fb;padding:40px 16px;">
          <tr><td align="center">

            <!-- Card -->
            <table width="560" cellpadding="0" cellspacing="0" border="0"
              style="background:#ffffff;border-radius:20px;overflow:hidden;
                     box-shadow:0 8px 40px rgba(0,50,150,0.12);max-width:560px;">

              <!-- ── TOP ACCENT BAR ── -->
              <tr>
                <td style="background:linear-gradient(90deg,#0040cc 0%,#0099cc 50%,#00c8a0 100%);height:5px;font-size:0;line-height:0;">&nbsp;</td>
              </tr>

              <!-- ── HEADER ── -->
              <tr>
                <td style="background:linear-gradient(135deg,#001a66 0%,#003399 50%,#005b99 100%);padding:32px 40px 28px;text-align:center;">

                  <!-- Logo row -->
                  <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="center">
                      <!-- Emblem circle -->
                      <div style="display:inline-block;width:64px;height:64px;background:rgba(255,255,255,0.12);border:2px solid rgba(255,255,255,0.3);border-radius:50%;line-height:64px;font-size:30px;margin-bottom:14px;">
                        &#128167;
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td align="center">
                      <div style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:1.5px;margin-bottom:4px;">
                        VARUNA BASIN DSS
                      </div>
                      <div style="font-size:11px;color:rgba(180,210,255,0.9);letter-spacing:2.5px;text-transform:uppercase;margin-bottom:14px;">
                        AI River Monitoring System &nbsp;|&nbsp; IIT BHU
                      </div>
                      <!-- badge -->
                      <div style="display:inline-block;background:{purposeColor};color:#ffffff;font-size:10px;font-weight:700;
                                  letter-spacing:2px;padding:4px 14px;border-radius:20px;text-transform:uppercase;">
                        {purposeIcon} &nbsp;{purposeBadge}
                      </div>
                    </td>
                  </tr>
                  </table>

                </td>
              </tr>

              <!-- ── GREETING ── -->
              <tr>
                <td style="padding:32px 40px 0;">
                  <p style="margin:0;font-size:17px;color:#0d1f3c;font-weight:700;">
                    Namaste, {WebUtility.HtmlEncode(name)} &#128075;
                  </p>
                  <p style="margin:10px 0 0;font-size:14px;color:#4a6080;line-height:1.6;">
                    We received a request to <strong style="color:#0040cc;">{purposeDesc}</strong>
                    on the Varuna Basin River Monitoring System. Use the secure code below —
                    it expires in <strong>10 minutes</strong>.
                  </p>
                </td>
              </tr>

              <!-- ── OTP BLOCK ── -->
              <tr>
                <td style="padding:28px 40px;">

                  <!-- Section label -->
                  <p style="margin:0 0 14px;font-size:11px;color:#7090b0;font-weight:700;
                             letter-spacing:2.5px;text-transform:uppercase;text-align:center;">
                    Your One-Time Password
                  </p>

                  <!-- OTP digit boxes -->
                  <table cellpadding="0" cellspacing="0" border="0" align="center"
                    style="background:linear-gradient(135deg,#f0f6ff,#e6f0ff);
                           border:2px solid #c0d8ff;border-radius:16px;padding:24px 20px;">
                    <tr>
                      <td>
                        <table cellpadding="0" cellspacing="0" border="0" align="center">
                        <tr>
                          {DigitBox(d[0])}
                          {DigitBox(d[1])}
                          {DigitBox(d[2])}
                          <!-- spacer gap between groups -->
                          <td style="width:14px;border-bottom:2px solid #7099cc;vertical-align:middle;">&nbsp;</td>
                          <td style="width:6px;"></td>
                          {DigitBox(d[3])}
                          {DigitBox(d[4])}
                          {DigitBox(d[5])}
                        </tr>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td style="text-align:center;padding-top:14px;">
                        <span style="font-size:11px;color:#7090b0;font-weight:600;letter-spacing:1px;">
                          &#128274; Valid until {expiryStr} &nbsp;|&nbsp; Do not share this code
                        </span>
                      </td>
                    </tr>
                  </table>

                </td>
              </tr>

              <!-- ── INFO CARDS ── -->
              <tr>
                <td style="padding:0 40px 28px;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <!-- Card 1 -->
                    <td width="48%" style="background:#f5faff;border:1px solid #d8ecff;border-radius:10px;padding:14px 16px;vertical-align:top;">
                      <div style="font-size:18px;margin-bottom:6px;">&#9201;</div>
                      <div style="font-size:11px;font-weight:700;color:#003399;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Expires In</div>
                      <div style="font-size:13px;color:#4a6080;font-weight:600;">10 minutes<br><span style="font-size:11px;font-weight:400;">at {expiryStr}</span></div>
                    </td>
                    <td width="4%"></td>
                    <!-- Card 2 -->
                    <td width="48%" style="background:#f5faff;border:1px solid #d8ecff;border-radius:10px;padding:14px 16px;vertical-align:top;">
                      <div style="font-size:18px;margin-bottom:6px;">&#128203;</div>
                      <div style="font-size:11px;font-weight:700;color:#003399;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Request Date</div>
                      <div style="font-size:13px;color:#4a6080;font-weight:600;">{dateStr}<br><span style="font-size:11px;font-weight:400;">{timeStr}</span></div>
                    </td>
                  </tr>
                  </table>
                </td>
              </tr>

              <!-- ── SECURITY NOTICE ── -->
              <tr>
                <td style="padding:0 40px 28px;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0"
                    style="background:#fff8e6;border-left:4px solid #f0a500;border-radius:0 8px 8px 0;padding:14px 16px;">
                  <tr>
                    <td>
                      <div style="font-size:12px;font-weight:700;color:#7a5500;margin-bottom:4px;">
                        &#9888; Security Notice
                      </div>
                      <div style="font-size:12px;color:#7a5500;line-height:1.6;">
                        Varuna Basin DSS will <strong>never</strong> ask for your OTP over phone or chat.
                        If you did not initiate this request, please ignore this email — your account is safe.
                      </div>
                    </td>
                  </tr>
                  </table>
                </td>
              </tr>

              <!-- ── DIVIDER ── -->
              <tr>
                <td style="padding:0 40px;">
                  <hr style="border:none;border-top:1px solid #e0ecf8;margin:0;">
                </td>
              </tr>

              <!-- ── FOOTER ── -->
              <tr>
                <td style="padding:20px 40px 28px;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <!-- Left: org info -->
                    <td style="vertical-align:top;">
                      <div style="font-size:12px;font-weight:700;color:#003399;margin-bottom:4px;">
                        Varuna Basin River Monitoring DSS
                      </div>
                      <div style="font-size:11px;color:#7090b0;line-height:1.7;">
                        Indian Institute of Technology (BHU), Varanasi<br>
                        Govt. of India &nbsp;|&nbsp; CPCB / IS:10500 Compliant<br>
                        Varuna Basin, Uttar Pradesh
                      </div>
                    </td>
                    <!-- Right: badges -->
                    <td style="vertical-align:top;text-align:right;">
                      <div style="font-size:10px;color:#99b8d0;line-height:2;">
                        &#128274; Secure Connection<br>
                        &#129302; AI-Powered System<br>
                        &#127968; Govt. of India
                      </div>
                    </td>
                  </tr>
                  </table>
                </td>
              </tr>

              <!-- ── BOTTOM ACCENT BAR ── -->
              <tr>
                <td style="background:linear-gradient(90deg,#00c8a0 0%,#0099cc 50%,#0040cc 100%);height:4px;font-size:0;line-height:0;">&nbsp;</td>
              </tr>

            </table>
            <!-- End card -->

            <!-- Sub-footer -->
            <p style="text-align:center;font-size:10px;color:#99aabb;margin-top:20px;line-height:1.6;">
              This is an automated email from the Varuna Basin DSS. Please do not reply.<br>
              &copy; {now.Year} IIT BHU &mdash; River Monitoring Division
            </p>

          </td></tr>
          </table>

        </body>
        </html>
        """;

        var msg = BuildMessage(toEmail, subject);
        var builder = new BodyBuilder { HtmlBody = html };
        msg.Body = builder.ToMessageBody();
        await SendAsync(msg);
    }

    private MimeMessage BuildMessage(string toEmail, string subject)
    {
        var msg = new MimeMessage();
        msg.From.Add(new MailboxAddress(_config["Email:SenderName"] ?? "Varuna Basin DSS", _config["Email:From"]!));
        msg.To.Add(MailboxAddress.Parse(toEmail));
        msg.Subject = subject;
        return msg;
    }

    private async Task SendAsync(MimeMessage message)
    {
        using var client = new SmtpClient();
        await client.ConnectAsync(_config["Email:Host"], int.Parse(_config["Email:Port"] ?? "587"), MailKit.Security.SecureSocketOptions.StartTls);
        await client.AuthenticateAsync(_config["Email:Username"], _config["Email:Password"]);
        await client.SendAsync(message);
        await client.DisconnectAsync(true);
    }
}
