
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;

namespace projet_dotnet.Services
{
    public class OrderService
    {
        private readonly ApplicationDbContext _context;

        public OrderService(ApplicationDbContext context)
        {
            _context = context;
        }

        // Get orders containing products belonging to this seller
        public async Task<List<SellerOrderDto>> GetSellerOrdersAsync(int sellerId)
        {
            var orders = await _context.Orders
                .Include(o => o.Buyer)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Where(o => o.OrderItems.Any(
                    oi => oi.Product.SellerId == sellerId))
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            return orders.Select(o =>
            {
                var sellerItems = o.OrderItems
                    .Where(oi => oi.Product.SellerId == sellerId)
                    .ToList();

                return new SellerOrderDto
                {
                    OrderId = o.Id,
                    OrderDate = o.OrderDate,
                    Status = o.Status,

                    BuyerName = o.Buyer.FullName,
                    BuyerEmail = o.Buyer.Email,
                    BuyerId = o.BuyerId,
                    DeliveryAddress = o.DeliveryAddress,

                    TotalAmount = sellerItems.Sum(
                        oi => oi.Quantity * oi.UnitPrice),

                    Items = sellerItems.Select(oi =>
                        new SellerOrderItemDto
                        {
                            ProductId = oi.ProductId,
                            ProductTitle = oi.Product.Title,
                            ImageUrl = oi.Product.ImageUrl,
                            Quantity = oi.Quantity,
                            UnitPrice = oi.UnitPrice
                        }).ToList()
                };
            }).ToList();
        }

        // Update order status
        public async Task<bool> UpdateOrderStatusAsync(
            int orderId, int sellerId, string status)
        {
            var allowedStatuses = new[]
            {
                "Pending",
                "Accepted",
                "Rejected",
                "Shipped",
                "Delivered"
            };

            if (!allowedStatuses.Contains(
                status, StringComparer.OrdinalIgnoreCase))
            {
                return false;
            }

            var order = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o =>
                    o.Id == orderId &&
                    o.OrderItems.Any(
                        oi => oi.Product.SellerId == sellerId));

            if (order == null)
                return false;

            order.Status = allowedStatuses.First(
                s => s.Equals(
                    status, StringComparison.OrdinalIgnoreCase));

            await _context.SaveChangesAsync();

            return true;
        }
    }

    // Data returned to the Seller Dashboard
    public class SellerOrderDto
    {
        public int OrderId { get; set; }

        public DateTime OrderDate { get; set; }

        public string Status { get; set; }

        public string BuyerName { get; set; }

        public string BuyerEmail { get; set; }

        public int BuyerId { get; set; }

        public string DeliveryAddress { get; set; }

        public decimal TotalAmount { get; set; }

        public List<SellerOrderItemDto> Items { get; set; }
    }

    public class SellerOrderItemDto
    {
        public int ProductId { get; set; }

        public string ProductTitle { get; set; }

        public string ImageUrl { get; set; }

        public int Quantity { get; set; }

        public decimal UnitPrice { get; set; }
    }
}
