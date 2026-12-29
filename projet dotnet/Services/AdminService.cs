using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;
using projet_dotnet.Services;

namespace projet_dotnet.Services
{
    public class AdminService
    {
        private readonly ApplicationDbContext _context;
        private readonly PasswordService _passwordService;

        public AdminService(
            ApplicationDbContext context,
            PasswordService passwordService)
        {
            _context = context;
            _passwordService = passwordService;
        }

        // =========================
        // DASHBOARD
        // =========================

        public async Task<AdminDashboardDto> GetDashboardAsync()
        {
            return new AdminDashboardDto
            {
                TotalUsers = await _context.Users.CountAsync(),
                TotalBuyers = await _context.Users.CountAsync(u => u.Role == UserRole.Buyer),
                TotalSellers = await _context.Users.CountAsync(u => u.Role == UserRole.Seller),
                TotalAdmins = await _context.Users.CountAsync(u => u.Role == UserRole.Admin),

                TotalProducts = await _context.Products.CountAsync(),
                AvailableProducts = await _context.Products.CountAsync(p => p.IsAvailable),
                UnavailableProducts = await _context.Products.CountAsync(p => !p.IsAvailable),

                TotalOrders = await _context.Orders.CountAsync(),
                PendingOrders = await _context.Orders.CountAsync(o => o.Status == "Pending"),

                TotalReports = await _context.Reports.CountAsync(),
                PendingReports = await _context.Reports.CountAsync(r => r.Status == "Pending"),

                TotalCategories = await _context.Categories.CountAsync(),

                RecentOrders = await _context.Orders
                    .OrderByDescending(o => o.OrderDate)
                    .Take(5)
                    .Select(o => new RecentOrderDto
                    {
                        Id = o.Id,
                        BuyerName = o.Buyer.FullName,
                        OrderDate = o.OrderDate,
                        TotalAmount = o.TotalAmount,
                        Status = o.Status
                    })
                    .ToListAsync(),

                RecentReports = await _context.Reports
                    .OrderByDescending(r => r.CreatedAt)
                    .Take(5)
                    .Select(r => new RecentReportDto
                    {
                        Id = r.Id,
                        Reason = r.Reason,
                        ReporterName = r.Reporter.FullName,
                        Status = r.Status,
                        CreatedAt = r.CreatedAt
                    })
                    .ToListAsync()
            };
        }

        // =========================
        // GET ALL USERS
        // =========================

        public async Task<List<AdminUserDto>> GetUsersAsync()
        {
            return await _context.Users
                .AsNoTracking()
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new AdminUserDto
                {
                    Id = u.Id,
                    FullName = u.FullName,
                    Email = u.Email,
                    Phone = u.Phone,
                    Role = u.Role.ToString(),
                    CreatedAt = u.CreatedAt
                })
                .ToListAsync();
        }

        // =========================
        // ADD USER
        // =========================

        public async Task<AdminUserDto> CreateUserAsync(AdminUserRequest request)
        {
            ValidateUser(request, true);

            bool emailExists = await _context.Users
                .AnyAsync(u => u.Email.ToLower() == request.Email.Trim().ToLower());

            if (emailExists)
                throw new InvalidOperationException("This email is already registered.");

            UserRole role = ParseRole(request.Role);

            var user = new User
            {
                FullName = request.FullName.Trim(),
                Email = request.Email.Trim(),
                Phone = request.Phone?.Trim(),
                PasswordHash = _passwordService.HashPassword(request.Password!),
                Role = role,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return ToUserDto(user);
        }

        // =========================
        // UPDATE USER
        // =========================

        public async Task<AdminUserDto> UpdateUserAsync(int id, AdminUserRequest request)
        {
            ValidateUser(request, false);

            var user = await _context.Users.FindAsync(id);

            if (user == null)
                throw new KeyNotFoundException("User not found.");

            bool emailExists = await _context.Users.AnyAsync(u =>
                u.Id != id &&
                u.Email.ToLower() == request.Email.Trim().ToLower());

            if (emailExists)
                throw new InvalidOperationException("This email is already registered.");

            user.FullName = request.FullName.Trim();
            user.Email = request.Email.Trim();
            user.Phone = request.Phone?.Trim();
            user.Role = ParseRole(request.Role);

            // Only change the password if a new password was provided.
            if (!string.IsNullOrWhiteSpace(request.Password))
            {
                if (request.Password.Length < 8)
                    throw new ArgumentException("Password must contain at least 8 characters.");

                user.PasswordHash = _passwordService.HashPassword(request.Password);
            }

            await _context.SaveChangesAsync();

            return ToUserDto(user);
        }

        // =========================
        // DELETE USER
        // =========================

        public async Task DeleteUserAsync(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                throw new KeyNotFoundException("User not found.");

            // Do not allow deleting the last administrator.
            if (user.Role == UserRole.Admin)
            {
                int adminCount = await _context.Users
                    .CountAsync(u => u.Role == UserRole.Admin);

                if (adminCount <= 1)
                    throw new InvalidOperationException(
                        "You cannot delete the last administrator.");
            }

            _context.Users.Remove(user);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                throw new InvalidOperationException(
                    "This user cannot be deleted because they are linked to existing records, such as products, orders, reports or messages.");
            }
        }

        // =========================
        // VALIDATION AND HELPERS
        // =========================

        private static void ValidateUser(AdminUserRequest request, bool isCreating)
        {
            if (string.IsNullOrWhiteSpace(request.FullName))
                throw new ArgumentException("Full name is required.");

            if (string.IsNullOrWhiteSpace(request.Email))
                throw new ArgumentException("Email is required.");

            if (!new System.ComponentModel.DataAnnotations.EmailAddressAttribute()
                .IsValid(request.Email.Trim()))
                throw new ArgumentException("Please enter a valid email address.");

            if (string.IsNullOrWhiteSpace(request.Role))
                throw new ArgumentException("Role is required.");

            if (isCreating && string.IsNullOrWhiteSpace(request.Password))
                throw new ArgumentException("Password is required.");

            if (!string.IsNullOrWhiteSpace(request.Password) &&
                request.Password.Length < 8)
                throw new ArgumentException("Password must contain at least 8 characters.");
        }

        private static UserRole ParseRole(string role)
        {
            if (!Enum.TryParse<UserRole>(role, true, out var parsedRole) ||
                !Enum.IsDefined(typeof(UserRole), parsedRole))
            {
                throw new ArgumentException("Role must be Buyer, Seller or Admin.");
            }

            return parsedRole;
        }

        private static AdminUserDto ToUserDto(User user)
        {
            return new AdminUserDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Phone = user.Phone,
                Role = user.Role.ToString(),
                CreatedAt = user.CreatedAt
            };
        }
    }

    // =========================
    // REQUEST DTO
    // =========================

    public class AdminUserRequest
    {
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public string? Phone { get; set; }
        public string Role { get; set; } = "Buyer";
        public string? Password { get; set; }
    }

    // =========================
    // USER RESPONSE DTO
    // =========================

    public class AdminUserDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public string? Phone { get; set; }
        public string Role { get; set; } = "";
        public DateTime CreatedAt { get; set; }
    }

    // =========================
    // DASHBOARD DTOs
    // =========================

    public class AdminDashboardDto
    {
        public int TotalUsers { get; set; }
        public int TotalBuyers { get; set; }
        public int TotalSellers { get; set; }
        public int TotalAdmins { get; set; }

        public int TotalProducts { get; set; }
        public int AvailableProducts { get; set; }
        public int UnavailableProducts { get; set; }

        public int TotalOrders { get; set; }
        public int PendingOrders { get; set; }

        public int TotalReports { get; set; }
        public int PendingReports { get; set; }

        public int TotalCategories { get; set; }

        public List<RecentOrderDto> RecentOrders { get; set; } = new();
        public List<RecentReportDto> RecentReports { get; set; } = new();
    }

    public class RecentOrderDto
    {
        public int Id { get; set; }
        public string BuyerName { get; set; } = "";
        public DateTime OrderDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = "";
    }

    public class RecentReportDto
    {
        public int Id { get; set; }
        public string Reason { get; set; } = "";
        public string ReporterName { get; set; } = "";
        public string Status { get; set; } = "";
        public DateTime CreatedAt { get; set; }
    }
}