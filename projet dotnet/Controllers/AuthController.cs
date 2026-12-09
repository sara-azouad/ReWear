
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Services;
using System.Collections.Generic;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly PasswordService _passwordService;

        public AuthController(ApplicationDbContext context)
        {
            _context = context;
            _passwordService = new PasswordService();
        }

        [HttpGet("test")]
        public IActionResult Test()
        {
            return Ok(new { message = "ReWear API is working!" });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(
            [FromBody] Dictionary<string, string> data)
        {
            if (data == null ||
                !data.TryGetValue("email", out string email) ||
                !data.TryGetValue("password", out string password) ||
                string.IsNullOrWhiteSpace(email) ||
                string.IsNullOrEmpty(password))
            {
                return BadRequest(new { message = "Email and password are required." });
            }

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == email);

            if (user == null ||
                !_passwordService.VerifyPassword(password, user.PasswordHash))
            {
                return Unauthorized(new { message = "Invalid email or password." });
            }

            return Ok(new
            {
                message = "Login successful!",
                userId = user.Id,
                fullName = user.FullName,
                email = user.Email,
                role = user.Role.ToString()
            });
        }
    }
}
