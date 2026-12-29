using Microsoft.AspNetCore.Mvc;
using projet_dotnet.Services;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/admin")]
    public class AdminController : ControllerBase
    {
        private readonly AdminService _adminService;

        public AdminController(AdminService adminService)
        {
            _adminService = adminService;
        }

        // =========================
        // DASHBOARD
        // GET: api/admin/dashboard
        // =========================

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboard()
        {
            try
            {
                return Ok(await _adminService.GetDashboardAsync());
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    message = "An error occurred while loading the admin dashboard."
                });
            }
        }

        // =========================
        // GET ALL USERS
        // GET: api/admin/users
        // =========================

        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            try
            {
                return Ok(await _adminService.GetUsersAsync());
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    message = "An error occurred while loading users."
                });
            }
        }

        // =========================
        // ADD USER
        // POST: api/admin/users
        // =========================

        [HttpPost("users")]
        public async Task<IActionResult> CreateUser([FromBody] AdminUserRequest request)
        {
            try
            {
                var user = await _adminService.CreateUserAsync(request);
                return Ok(user);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    message = "An error occurred while creating the user."
                });
            }
        }

        // =========================
        // UPDATE USER
        // PUT: api/admin/users/5
        // =========================

        [HttpPut("users/{id:int}")]
        public async Task<IActionResult> UpdateUser(
            int id,
            [FromBody] AdminUserRequest request)
        {
            try
            {
                var user = await _adminService.UpdateUserAsync(id, request);
                return Ok(user);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    message = "An error occurred while updating the user."
                });
            }
        }

        // =========================
        // DELETE USER
        // DELETE: api/admin/users/5
        // =========================

        [HttpDelete("users/{id:int}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            try
            {
                await _adminService.DeleteUserAsync(id);

                return Ok(new
                {
                    message = "User deleted successfully."
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    message = "An error occurred while deleting the user."
                });
            }
        }
    }
}