
using Microsoft.AspNetCore.Mvc;
using projet_dotnet.Services;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly OrderService _orderService;

        public OrdersController(OrderService orderService)
        {
            _orderService = orderService;
        }

        // GET: api/orders/seller/5
        [HttpGet("seller/{sellerId}")]
        public async Task<IActionResult> GetSellerOrders(int sellerId)
        {
            if (sellerId <= 0)
            {
                return BadRequest(new
                {
                    message = "Invalid seller ID."
                });
            }

            var orders = await _orderService.GetSellerOrdersAsync(sellerId);

            return Ok(orders);
        }

        // PUT: api/orders/10/status
        [HttpPut("{orderId}/status")]
        public async Task<IActionResult> UpdateOrderStatus(
            int orderId,
            [FromBody] UpdateOrderStatusRequest request)
        {
            if (orderId <= 0)
            {
                return BadRequest(new
                {
                    message = "Invalid order ID."
                });
            }

            if (request == null ||
                string.IsNullOrWhiteSpace(request.Status))
            {
                return BadRequest(new
                {
                    message = "Status is required."
                });
            }

            if (!int.TryParse(
                Request.Query["sellerId"], out int sellerId) ||
                sellerId <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid seller ID is required."
                });
            }

            var updated = await _orderService.UpdateOrderStatusAsync(
                orderId, sellerId, request.Status);

            if (!updated)
            {
                return NotFound(new
                {
                    message = "Order not found or invalid status."
                });
            }

            return Ok(new
            {
                message = "Order status updated successfully."
            });
        }
    }

    public class UpdateOrderStatusRequest
    {
        public string Status { get; set; }
    }
}
