
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/buyer/profile")]
    public class BuyerProfileController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public BuyerProfileController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Consulter le profil
        [HttpGet("{userId:int}")]
        public async Task<IActionResult> GetProfile(int userId)
        {
            var user = await _context.Users
                .Where(u => u.Id == userId)
                .Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.Phone,
                    u.CreatedAt,
                    Role = u.Role.ToString()
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound(new { message = "User not found." });

            return Ok(user);
        }

        // Modifier le profil
        [HttpPut("{userId:int}")]
        public async Task<IActionResult> UpdateProfile(
            int userId,
            [FromBody] UpdateBuyerProfileRequest request)
        {
            var user = await _context.Users.FindAsync(userId);

            if (user == null)
                return NotFound(new { message = "User not found." });

            if (string.IsNullOrWhiteSpace(request.FullName) ||
                string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new
                {
                    message = "Full name and email are required."
                });
            }

            bool emailExists = await _context.Users
                .AnyAsync(u => u.Email == request.Email && u.Id != userId);

            if (emailExists)
                return BadRequest(new { message = "This email is already used." });

            user.FullName = request.FullName.Trim();
            user.Email = request.Email.Trim();
            user.Phone = request.Phone?.Trim() ?? "";

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Profile updated successfully.",
                user = new
                {
                    user.Id,
                    user.FullName,
                    user.Email,
                    user.Phone,
                    user.CreatedAt,
                    Role = user.Role.ToString()
                }
            });
        }
    }

    public class UpdateBuyerProfileRequest
    {
        public string FullName { get; set; }
        public string Email { get; set; }
        public string? Phone { get; set; }
    }
}
