
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Services;
using System.ComponentModel.DataAnnotations;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AccountController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly PasswordService _passwordService;

        public AccountController(ApplicationDbContext context)
        {
            _context = context;
            _passwordService = new PasswordService();
        }

        // GET: api/account/2
        // Get seller profile
        [HttpGet("{userId:int}")]
        public async Task<IActionResult> GetProfile(int userId)
        {
            if (userId <= 0)
                return BadRequest(new { message = "Invalid user ID." });

            var user = await _context.Users
                .Where(u => u.Id == userId)
                .Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.Phone,
                    Role = u.Role.ToString(),
                    u.CreatedAt
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound(new { message = "User not found." });

            return Ok(user);
        }

        // PUT: api/account/2
        // Update seller profile
        [HttpPut("{userId:int}")]
        public async Task<IActionResult> UpdateProfile(
            int userId,
            [FromBody] UpdateProfileRequest request)
        {
            if (userId <= 0)
                return BadRequest(new { message = "Invalid user ID." });

            if (request == null ||
                string.IsNullOrWhiteSpace(request.FullName) ||
                string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new
                {
                    message = "Full name and email are required."
                });
            }

            string email = request.Email.Trim().ToLowerInvariant();

            if (!new EmailAddressAttribute().IsValid(email))
                return BadRequest(new { message = "Invalid email address." });

            var user = await _context.Users.FindAsync(userId);

            if (user == null)
                return NotFound(new { message = "User not found." });

            bool emailExists = await _context.Users.AnyAsync(
                u => u.Email.ToLower() == email && u.Id != userId);

            if (emailExists)
                return Conflict(new
                {
                    message = "This email is already in use."
                });

            user.FullName = request.FullName.Trim();
            user.Email = email;
            user.Phone = string.IsNullOrWhiteSpace(request.Phone)
                ? null
                : request.Phone.Trim();

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Profile updated successfully!",
                user = new
                {
                    user.Id,
                    user.FullName,
                    user.Email,
                    user.Phone,
                    Role = user.Role.ToString(),
                    user.CreatedAt
                }
            });
        }

        // POST: api/account/2/change-password
        // Change seller password
        [HttpPost("{userId:int}/change-password")]
        public async Task<IActionResult> ChangePassword(
            int userId,
            [FromBody] ChangePasswordRequest request)
        {
            if (userId <= 0)
                return BadRequest(new { message = "Invalid user ID." });

            if (request == null ||
                string.IsNullOrWhiteSpace(request.CurrentPassword) ||
                string.IsNullOrWhiteSpace(request.NewPassword))
            {
                return BadRequest(new
                {
                    message = "Both passwords are required."
                });
            }

            if (request.NewPassword.Length < 8)
                return BadRequest(new
                {
                    message = "New password must contain at least 8 characters."
                });

            var user = await _context.Users.FindAsync(userId);

            if (user == null)
                return NotFound(new { message = "User not found." });

            if (!_passwordService.VerifyPassword(
                request.CurrentPassword,
                user.PasswordHash))
            {
                return BadRequest(new
                {
                    message = "Current password is incorrect."
                });
            }

            user.PasswordHash =
                _passwordService.HashPassword(request.NewPassword);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Password changed successfully!"
            });
        }
    }

    public class UpdateProfileRequest
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
    }


    public class ChangePasswordRequest
    {
        public string CurrentPassword { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }
}
