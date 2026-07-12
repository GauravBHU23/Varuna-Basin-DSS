using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using RiverMonitoring.Application.DTOs;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.Domain.Entities;
using RiverMonitoring.Infrastructure.Data;

namespace RiverMonitoring.Infrastructure.Authentication;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;
    private readonly IEmailService _email;

    public AuthService(AppDbContext db, IConfiguration config, IEmailService email)
    {
        _db    = db;
        _config = config;
        _email = email;
    }

    // ── Standard login: validates credentials then triggers OTP ──────────────
    public async Task<LoginResponseDto> LoginAsync(LoginRequestDto request)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == request.Email && u.IsActive)
            ?? throw new UnauthorizedAccessException("Invalid email or password.");

        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid email or password.");

        // Admin bypass OTP (direct login)
        if (user.Role == Domain.Enums.UserRole.Admin)
        {
            user.LastLoginAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
            return new LoginResponseDto
            {
                Token     = GenerateJwtToken(user),
                RefreshToken = Guid.NewGuid().ToString("N"),
                User      = MapUserDto(user),
                ExpiresAt = DateTime.UtcNow.AddHours(8)
            };
        }

        // For all other roles → flag that OTP is required
        // Caller (controller) will invoke GenerateAndSendLoginOtpAsync separately
        throw new OtpRequiredException(user.Email);
    }

    // ── Step 1 of 2FA: generate OTP and send email ───────────────────────────
    public async Task<string> GenerateAndSendLoginOtpAsync(string email)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email && u.IsActive)
            ?? throw new UnauthorizedAccessException("User not found.");

        var otp = GenerateOtp();
        user.EmailOtp      = BCrypt.Net.BCrypt.HashPassword(otp);
        user.OtpExpiresAt  = DateTime.UtcNow.AddMinutes(10);
        await _db.SaveChangesAsync();

        await _email.SendOtpEmailAsync(email, user.Name, otp, "login");
        return email;
    }

    // ── Step 2 of 2FA: verify OTP and return JWT ────────────────────────────
    public async Task<LoginResponseDto> VerifyLoginOtpAsync(string email, string otp)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email && u.IsActive)
            ?? throw new UnauthorizedAccessException("User not found.");

        if (string.IsNullOrEmpty(user.EmailOtp) || user.OtpExpiresAt < DateTime.UtcNow)
            throw new UnauthorizedAccessException("OTP expired. Please login again.");

        if (!BCrypt.Net.BCrypt.Verify(otp, user.EmailOtp))
            throw new UnauthorizedAccessException("Invalid OTP.");

        user.EmailOtp      = null;
        user.OtpExpiresAt  = null;
        user.LastLoginAt   = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return new LoginResponseDto
        {
            Token        = GenerateJwtToken(user),
            RefreshToken = Guid.NewGuid().ToString("N"),
            User         = MapUserDto(user),
            ExpiresAt    = DateTime.UtcNow.AddHours(8)
        };
    }

    // ── Registration OTP: sends verification email ───────────────────────────
    public async Task<string> GenerateAndSendRegisterOtpAsync(string email)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email)
            ?? throw new InvalidOperationException("User not found.");

        var otp = GenerateOtp();
        user.EmailOtp     = BCrypt.Net.BCrypt.HashPassword(otp);
        user.OtpExpiresAt = DateTime.UtcNow.AddMinutes(10);
        await _db.SaveChangesAsync();

        await _email.SendOtpEmailAsync(email, user.Name, otp, "register");
        return email;
    }

    // ── Verify registration OTP → activate account ──────────────────────────
    public async Task<UserDto> VerifyEmailOtpAsync(string email, string otp)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email)
            ?? throw new InvalidOperationException("User not found.");

        if (string.IsNullOrEmpty(user.EmailOtp) || user.OtpExpiresAt < DateTime.UtcNow)
            throw new InvalidOperationException("OTP expired. Please register again.");

        if (!BCrypt.Net.BCrypt.Verify(otp, user.EmailOtp))
            throw new InvalidOperationException("Invalid OTP.");

        user.IsEmailVerified = true;
        user.EmailOtp        = null;
        user.OtpExpiresAt    = null;
        await _db.SaveChangesAsync();

        return MapUserDto(user);
    }

    // ── Standard user management ─────────────────────────────────────────────
    public async Task<UserDto> CreateUserAsync(CreateUserDto request)
    {
        if (await _db.Users.AnyAsync(u => u.Email == request.Email))
            throw new InvalidOperationException("Email already registered.");

        var user = new User
        {
            Name         = request.Name,
            Email        = request.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role         = request.Role,
            PhoneNumber  = request.PhoneNumber,
            Department   = request.Department,
            // Admin-created users are pre-verified; self-registered users need OTP
            IsEmailVerified = false
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return MapUserDto(user);
    }

    public async Task<List<UserDto>> GetAllUsersAsync()
    {
        var users = await _db.Users.Where(u => u.IsActive).ToListAsync();
        return users.Select(MapUserDto).ToList();
    }

    public async Task<UserDto?> GetUserByIdAsync(int id)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id && u.IsActive);
        return user == null ? null : MapUserDto(user);
    }

    public async Task<bool> DeleteUserAsync(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return false;
        user.IsActive = false;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ChangePasswordAsync(int userId, string oldPassword, string newPassword)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null || !BCrypt.Net.BCrypt.Verify(oldPassword, user.PasswordHash))
            return false;
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
        await _db.SaveChangesAsync();
        return true;
    }

    // ── Helpers ──────────────────────────────────────────────────────────────
    private static string GenerateOtp() =>
        Random.Shared.Next(100000, 999999).ToString();

    private string GenerateJwtToken(User user)
    {
        var key   = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub,   user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email,  user.Email),
            new Claim(ClaimTypes.Name,                user.Name),
            new Claim(ClaimTypes.Role,                user.Role.ToString()),
            new Claim(JwtRegisteredClaimNames.Jti,    Guid.NewGuid().ToString())
        };
        var token = new JwtSecurityToken(
            issuer:   _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims:   claims,
            expires:  DateTime.UtcNow.AddHours(8),
            signingCredentials: creds);
        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static UserDto MapUserDto(User u) => new()
    {
        Id         = u.Id,
        Name       = u.Name,
        Email      = u.Email,
        Role       = u.Role,
        Department = u.Department
    };
}

// Signals the controller that OTP is required (not an error)
public class OtpRequiredException(string email) : Exception
{
    public string Email { get; } = email;
}
