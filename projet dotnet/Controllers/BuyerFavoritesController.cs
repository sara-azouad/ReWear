
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/buyer/favorites")]
    public class BuyerFavoritesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public BuyerFavoritesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/buyer/favorites/1
        [HttpGet("{userId:int}")]
        public async Task<IActionResult> GetFavorites(int userId)
        {
            var favorites = await _context.Favorites
                .Where(f => f.UserId == userId)
                .Include(f => f.Product)
                    .ThenInclude(p => p.Category)
                .Include(f => f.Product)
                    .ThenInclude(p => p.Seller)
                .OrderByDescending(f => f.AddedAt)
                .Select(f => new
                {
                    favoriteId = f.Id,
                    f.Product.Id,
                    f.Product.Title,
                    f.Product.Description,
                    f.Product.Price,
                    f.Product.Size,
                    f.Product.Condition,
                    f.Product.ImageUrl,
                    category = f.Product.Category.Name,
                    sellerName = f.Product.Seller.FullName,
                    f.Product.SellerId,
                    f.AddedAt
                })
                .ToListAsync();

            return Ok(favorites);
        }

        // POST: api/buyer/favorites/1
        [HttpPost("{userId:int}")]
        public async Task<IActionResult> AddFavorite(
            int userId,
            [FromBody] AddFavoriteRequest request)
        {
            if (request == null || request.ProductId <= 0)
                return BadRequest(new { message = "Invalid product ID." });

            var userExists = await _context.Users
                .AnyAsync(u => u.Id == userId);

            if (!userExists)
                return NotFound(new { message = "Buyer not found." });

            var product = await _context.Products
                .FirstOrDefaultAsync(p =>
                    p.Id == request.ProductId && p.IsAvailable);

            if (product == null)
                return NotFound(new { message = "Product not available." });

            var alreadyExists = await _context.Favorites
                .AnyAsync(f =>
                    f.UserId == userId &&
                    f.ProductId == request.ProductId);

            if (alreadyExists)
                return BadRequest(new { message = "Product already in favorites." });

            var favorite = new Favorite
            {
                UserId = userId,
                ProductId = request.ProductId,
                AddedAt = DateTime.UtcNow
            };

            _context.Favorites.Add(favorite);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Product added to favorites!",
                favoriteId = favorite.Id
            });
        }

        // DELETE: api/buyer/favorites/1/5
        [HttpDelete("{userId:int}/{productId:int}")]
        public async Task<IActionResult> RemoveFavorite(
            int userId,
            int productId)
        {
            var favorite = await _context.Favorites
                .FirstOrDefaultAsync(f =>
                    f.UserId == userId &&
                    f.ProductId == productId);

            if (favorite == null)
                return NotFound(new { message = "Favorite not found." });

            _context.Favorites.Remove(favorite);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Favorite removed successfully." });
        }
    }

    public class AddFavoriteRequest
    {
        public int ProductId { get; set; }
    }
}
