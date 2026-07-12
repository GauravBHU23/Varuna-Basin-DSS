using RiverMonitoring.Application.DTOs;

namespace RiverMonitoring.Application.Interfaces;

public interface IAuthService
{
    Task<LoginResponseDto> LoginAsync(LoginRequestDto request);
    Task<UserDto> CreateUserAsync(CreateUserDto request);
    Task<List<UserDto>> GetAllUsersAsync();
    Task<UserDto?> GetUserByIdAsync(int id);
    Task<bool> DeleteUserAsync(int id);
    Task<bool> ChangePasswordAsync(int userId, string oldPassword, string newPassword);

    // OTP
    Task<string> GenerateAndSendLoginOtpAsync(string email);
    Task<LoginResponseDto> VerifyLoginOtpAsync(string email, string otp);
    Task<string> GenerateAndSendRegisterOtpAsync(string email);
    Task<UserDto> VerifyEmailOtpAsync(string email, string otp);
}
