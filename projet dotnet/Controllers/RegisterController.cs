using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;
using projet_dotnet.Services;
using System.ComponentModel.DataAnnotations;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/register")]
    public class RegisterController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly PasswordService _passwordService;

        public RegisterController(
            ApplicationDbContext context,
            PasswordService passwordService)
        {
            _context = context;
            _passwordService = passwordService;
        }

        // POST: api/register
        // Créer un compte acheteur
        [HttpPost]
        public async Task<IActionResult> Register(
            [FromBody] RegisterRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.FullName) ||
                string.IsNullOrWhiteSpace(request.Email) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new
                {
                    message = "Full name, email and password are required."
                });
            }

            string email = request.Email.Trim().ToLowerInvariant();

            if (!new EmailAddressAttribute().IsValid(email))
                return BadRequest(new { message = "Invalid email address." });

            if (request.Password.Length < 8)
                return BadRequest(new
                {
                    message = "Password must contain at least 8 characters."
                });

            bool emailExists = await _context.Users
                .AnyAsync(u => u.Email.ToLower() == email);

            if (emailExists)
                return Conflict(new { message = "This email is already registered." });

            // Le rôle est fixé ici : les comptes vendeur et admin
            // sont créés par l'administrateur.
            var user = new User
            {
                FullName = request.FullName.Trim(),
                Email = email,
                Phone = request.Phone?.Trim() ?? "",
                PasswordHash = _passwordService.HashPassword(request.Password),
                Role = UserRole.Buyer,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Account created! You can now sign in." });
        }
    }

    public class RegisterRequest
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string Password { get; set; } = string.Empty;
    }
}
