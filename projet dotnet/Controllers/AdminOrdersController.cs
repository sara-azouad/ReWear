using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/admin/orders")]
    public class AdminOrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminOrdersController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/admin/orders
        // Toutes les commandes enregistrées
        [HttpGet]
        public async Task<IActionResult> GetOrders()
        {
            var orders = await _context.Orders
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new
                {
                    o.Id,
                    o.OrderDate,
                    o.TotalAmount,
                    o.Status,
                    buyerName = o.Buyer.FullName,
                    items = o.OrderItems.Select(item => new
                    {
                        title = item.Product.Title,
                        sellerName = item.Product.Seller.FullName
                    }).ToList()
                })
                .ToListAsync();

            return Ok(orders);
        }
    }
}
