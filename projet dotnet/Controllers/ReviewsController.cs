using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/reviews")]
    public class ReviewsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReviewsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/reviews/seller/2
        // Avis reçus par un vendeur
        [HttpGet("seller/{sellerId:int}")]
        public async Task<IActionResult> GetSellerReviews(int sellerId)
        {
            var reviews = await _context.Reviews
                .Where(r => r.ReviewedSellerId == sellerId)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new
                {
                    r.Id,
                    r.Rating,
                    r.Comment,
                    r.CreatedAt,
                    reviewerName = r.Reviewer.FullName
                })
                .ToListAsync();

            return Ok(reviews);
        }

        // POST: api/reviews/1
        // Évaluer un vendeur
        [HttpPost("{buyerId:int}")]
        public async Task<IActionResult> AddReview(
            int buyerId,
            [FromBody] AddReviewRequest request)
        {
            if (request.Rating < 1 || request.Rating > 5)
                return BadRequest(new { message = "Rating must be between 1 and 5." });

            // Seul un acheteur déjà livré par ce vendeur peut l'évaluer.
            bool hasDeliveredOrder = await _context.Orders
                .AnyAsync(o =>
                    o.BuyerId == buyerId &&
                    o.Status == "Delivered" &&
                    o.OrderItems.Any(oi => oi.Product.SellerId == request.SellerId));

            if (!hasDeliveredOrder)
                return BadRequest(new
                {
                    message = "You can only review a seller after a delivered order."
                });

            bool alreadyReviewed = await _context.Reviews
                .AnyAsync(r =>
                    r.ReviewerId == buyerId &&
                    r.ReviewedSellerId == request.SellerId);

            if (alreadyReviewed)
                return Conflict(new { message = "You have already reviewed this seller." });

            _context.Reviews.Add(new Review
            {
                ReviewerId = buyerId,
                ReviewedSellerId = request.SellerId,
                Rating = request.Rating,
                Comment = request.Comment?.Trim() ?? "",
                CreatedAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();

            return Ok(new { message = "Thank you for your review!" });
        }
    }

    public class AddReviewRequest
    {
        public int SellerId { get; set; }
        public int Rating { get; set; }
        public string? Comment { get; set; }
    }
}
