using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.Infrastructure.Authentication;

namespace RiverMonitoring.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(IAuthService authService, IAuditLogService auditLog) : ControllerBase
{
    private async Task TryLog(int? userId, string email, string role, string action,
        string entity, int? entityId = null, string? details = null,
        string? ip = null, string status = "Success")
    {
        try { await auditLog.LogAsync(userId, email, role, action, entity, entityId, details, ip, status); }
        catch { /* audit must never break core operations */ }
    }

    // ── Step 1: Validate credentials → sends OTP (or logs in admin directly) ──
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
        try
        {
            var result = await authService.LoginAsync(request);
            // Admin direct login (no OTP)
            await TryLog(result.User.Id, result.User.Email, result.User.RoleName,
                "LOGIN", "Auth", details: "Admin direct login", ip: ip);
            return Ok(result);
        }
        catch (OtpRequiredException ex)
        {
            try
            {
                await authService.GenerateAndSendLoginOtpAsync(ex.Email);
                await TryLog(null, ex.Email, "Unknown", "LOGIN_OTP_SENT", "Auth",
                    details: "OTP sent for login verification", ip: ip);
                return Ok(new { requiresOtp = true, email = ex.Email, message = "OTP sent to your email." });
            }
            catch (Exception emailEx)
            {
                // Email sending failed — log but return a clear error so user knows
                await TryLog(null, ex.Email, "Unknown", "LOGIN_OTP_FAILED", "Auth",
                    details: $"OTP email failed: {emailEx.Message}", ip: ip, status: "Failed");
                return StatusCode(503, new { message = "Could not send OTP email. Please contact the system administrator or check your email settings." });
            }
        }
        catch (UnauthorizedAccessException ex)
        {
            await TryLog(null, request.Email, "Unknown", "LOGIN", "Auth",
                details: "Failed login attempt", ip: ip, status: "Failed");
            return Unauthorized(new { message = ex.Message });
        }
    }

    // ── Step 2: Verify login OTP → return JWT ─────────────────────────────────
    [HttpPost("verify-login-otp")]
    public async Task<IActionResult> VerifyLoginOtp([FromBody] OtpVerifyDto request)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
        try
        {
            var result = await authService.VerifyLoginOtpAsync(request.Email, request.Otp);
            await TryLog(result.User.Id, result.User.Email, result.User.RoleName,
                "LOGIN", "Auth", details: "OTP verified — login successful", ip: ip);
            return Ok(result);
        }
        catch (UnauthorizedAccessException ex)
        {
            await TryLog(null, request.Email, "Unknown", "LOGIN", "Auth",
                details: "OTP verification failed", ip: ip, status: "Failed");
            return Unauthorized(new { message = ex.Message });
        }
    }

    // ── Register: create inactive account → send email OTP ────────────────────
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] CreateUserDto request)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
        if (request.Role == RiverMonitoring.Domain.Enums.UserRole.Admin)
            return BadRequest(new { message = "Admin accounts cannot be self-registered." });

        try
        {
            var user = await authService.CreateUserAsync(request);
            try
            {
                await authService.GenerateAndSendRegisterOtpAsync(user.Email);
                await TryLog(null, user.Email, user.RoleName, "REGISTER", "User",
                    user.Id, "Self-registered — email verification pending", ip);
                return Ok(new { requiresEmailVerification = true, email = user.Email, message = "OTP sent to your email. Please verify." });
            }
            catch (Exception emailEx)
            {
                await TryLog(null, user.Email, user.RoleName, "REGISTER_EMAIL_FAILED", "User",
                    user.Id, $"OTP email failed: {emailEx.Message}", ip, "Failed");
                return StatusCode(503, new { message = "Account created but OTP email failed. Please contact the system administrator to verify your account." });
            }
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    // ── Verify registration OTP → activate account ────────────────────────────
    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail([FromBody] OtpVerifyDto request)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
        try
        {
            var user = await authService.VerifyEmailOtpAsync(request.Email, request.Otp);
            await TryLog(user.Id, user.Email, user.RoleName, "EMAIL_VERIFIED", "User",
                user.Id, "Email verification successful", ip);
            return Ok(new { message = "Email verified successfully. You can now login.", user });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // ── Resend OTP ─────────────────────────────────────────────────────────────
    [HttpPost("resend-otp")]
    public async Task<IActionResult> ResendOtp([FromBody] ResendOtpDto request)
    {
        try
        {
            if (request.Purpose == "register")
                await authService.GenerateAndSendRegisterOtpAsync(request.Email);
            else
                await authService.GenerateAndSendLoginOtpAsync(request.Email);

            return Ok(new { message = "New OTP sent to your email." });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // ── Admin: create user (pre-verified) ─────────────────────────────────────
    [Authorize(Roles = "Admin")]
    [HttpPost("users")]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserDto request)
    {
        var ip         = HttpContext.Connection.RemoteIpAddress?.ToString();
        var actorEmail = User.FindFirstValue(ClaimTypes.Email) ?? "unknown";
        var actorRole  = User.FindFirstValue(ClaimTypes.Role)  ?? "unknown";
        var actorId    = int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : (int?)null;

        var user = await authService.CreateUserAsync(request);
        await TryLog(actorId, actorEmail, actorRole, "CREATE", "User",
            user.Id, $"Admin created user {user.Email} ({user.RoleName})", ip);
        return Created($"/api/auth/users/{user.Id}", user);
    }

    [Authorize]
    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers() =>
        Ok(await authService.GetAllUsersAsync());

    [Authorize]
    [HttpGet("users/{id}")]
    public async Task<IActionResult> GetUser(int id)
    {
        var user = await authService.GetUserByIdAsync(id);
        return user == null ? NotFound() : Ok(user);
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("users/{id}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        var ip         = HttpContext.Connection.RemoteIpAddress?.ToString();
        var actorEmail = User.FindFirstValue(ClaimTypes.Email) ?? "unknown";
        var actorRole  = User.FindFirstValue(ClaimTypes.Role)  ?? "unknown";
        var actorId    = int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var aid) ? aid : (int?)null;

        var result = await authService.DeleteUserAsync(id);
        if (!result) return NotFound();
        await TryLog(actorId, actorEmail, actorRole, "DELETE", "User", id, $"Deleted user ID {id}", ip);
        return NoContent();
    }

    [Authorize]
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto request)
    {
        var ip     = HttpContext.Connection.RemoteIpAddress?.ToString();
        var email  = User.FindFirstValue(ClaimTypes.Email) ?? "unknown";
        var role   = User.FindFirstValue(ClaimTypes.Role)  ?? "unknown";
        var userId = int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var uid) ? uid : (int?)null;

        if (!userId.HasValue) return Unauthorized();
        var ok = await authService.ChangePasswordAsync(userId.Value, request.OldPassword, request.NewPassword);
        if (!ok)
        {
            await TryLog(userId, email, role, "UPDATE", "Auth", userId, "Password change failed", ip, "Failed");
            return BadRequest(new { message = "Current password is incorrect." });
        }
        await TryLog(userId, email, role, "UPDATE", "Auth", userId, "Password changed successfully", ip);
        return Ok(new { message = "Password changed successfully." });
    }

    [Authorize]
    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var userId = int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var uid) ? uid : (int?)null;
        if (!userId.HasValue) return Unauthorized();
        var user = await authService.GetUserByIdAsync(userId.Value);
        return user == null ? NotFound() : Ok(user);
    }
}

public record OtpVerifyDto(string Email, string Otp);
public record ResendOtpDto(string Email, string Purpose);
