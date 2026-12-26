
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/buyer/products")]
    public class BuyerProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public BuyerProductsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/buyer/products
        [HttpGet]
        public async Task<IActionResult> GetAvailableProducts()
        {
            var products = await _context.Products
                .Where(p => p.IsAvailable)
                .Include(p => p.Category)
                .Include(p => p.Seller)
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new
                {
                    p.Id,
                    p.Title,
                    p.Description,
                    p.Price,
                    p.Size,
                    p.Condition,
                    p.ImageUrl,
                    p.CreatedAt,
                    Category = p.Category.Name,
                    SellerName = p.Seller.FullName,
                    SellerId = p.SellerId
                })
                .ToListAsync();

            return Ok(products);
        }
    }
}
