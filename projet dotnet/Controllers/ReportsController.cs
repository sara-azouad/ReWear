using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/reports")]
    public class ReportsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReportsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // POST: api/reports/1
        // Signaler une annonce et son vendeur
        [HttpPost("{userId:int}")]
        public async Task<IActionResult> AddReport(
            int userId,
            [FromBody] AddReportRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Reason))
                return BadRequest(new { message = "Reason is required." });

            bool userExists = await _context.Users.AnyAsync(u => u.Id == userId);
            var product = await _context.Products.FindAsync(request.ProductId);

            if (!userExists || product == null)
                return NotFound(new { message = "User or product not found." });

            bool alreadyReported = await _context.Reports
                .AnyAsync(r =>
                    r.ReporterId == userId &&
                    r.ProductId == request.ProductId &&
                    r.Status == "Pending");

            if (alreadyReported)
                return Conflict(new { message = "You have already reported this product." });

            _context.Reports.Add(new Report
            {
                ReporterId = userId,
                ProductId = product.Id,
                ReportedUserId = product.SellerId,
                Reason = request.Reason.Trim(),
                Description = request.Description?.Trim() ?? "",
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();

            return Ok(new { message = "Report sent. Our team will review it." });
        }

        // GET: api/reports
        // Tous les signalements (administrateur)
        [HttpGet]
        public async Task<IActionResult> GetReports()
        {
            var reports = await _context.Reports
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new
                {
                    r.Id,
                    r.Reason,
                    r.Description,
                    r.Status,
                    r.CreatedAt,
                    r.ProductId,
                    reporterName = r.Reporter.FullName,
                    productTitle = r.Product.Title,
                    reportedUserName = r.ReportedUser.FullName
                })
                .ToListAsync();

            return Ok(reports);
        }

        // PUT: api/reports/5/status
        // Traiter un signalement (administrateur)
        [HttpPut("{id:int}/status")]
        public async Task<IActionResult> UpdateReportStatus(
            int id,
            [FromBody] UpdateReportStatusRequest request)
        {
            var allowedStatuses = new[] { "Pending", "Resolved", "Rejected" };

            if (!allowedStatuses.Contains(request.Status))
                return BadRequest(new { message = "Invalid status." });

            var report = await _context.Reports.FindAsync(id);

            if (report == null)
                return NotFound(new { message = "Report not found." });

            report.Status = request.Status;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Report updated successfully." });
        }
    }

    public class AddReportRequest
    {
        public int ProductId { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string? Description { get; set; }
    }

    public class UpdateReportStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }
}
