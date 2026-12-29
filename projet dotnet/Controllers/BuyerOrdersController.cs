
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/buyer/orders")]
    public class BuyerOrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public BuyerOrdersController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/buyer/orders/1
        // Récupérer les commandes d'un acheteur
        [HttpGet("{buyerId:int}")]
        public async Task<IActionResult> GetBuyerOrders(int buyerId)
        {
            var orders = await _context.Orders
                .Where(o => o.BuyerId == buyerId)
                .Include(o => o.OrderItems)
                    .ThenInclude(item => item.Product)
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new
                {
                    id = o.Id,
                    orderDate = o.OrderDate,
                    totalAmount = o.TotalAmount,
                    status = o.Status,
                    deliveryAddress = o.DeliveryAddress,

                    items = o.OrderItems.Select(item => new
                    {
                        productId = item.ProductId,
                        title = item.Product.Title,
                        sellerId = item.Product.SellerId,
                        sellerName = item.Product.Seller.FullName,
                        imageUrl = item.Product.ImageUrl,
                        quantity = item.Quantity,
                        unitPrice = item.UnitPrice,
                        subtotal = item.Quantity * item.UnitPrice
                    }).ToList()
                })
                .ToListAsync();

            return Ok(orders);
        }

        // POST: api/buyer/orders/checkout
        // Confirmer le panier
        [HttpPost("checkout")]
        public async Task<IActionResult> Checkout(
            [FromBody] CheckoutRequest request)
        {
            if (request == null ||
                request.BuyerId <= 0 ||
                string.IsNullOrWhiteSpace(request.DeliveryAddress) ||
                request.Items == null ||
                request.Items.Count == 0)
            {
                return BadRequest(new
                {
                    message = "Invalid checkout information."
                });
            }

            // Vérifier que chaque produit apparaît une seule fois.
            if (request.Items.Any(i => i.ProductId <= 0 || i.Quantity != 1) ||
                request.Items.Select(i => i.ProductId).Distinct().Count()
                    != request.Items.Count)
            {
                return BadRequest(new
                {
                    message = "Each product must appear only once with quantity 1."
                });
            }

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    System.Data.IsolationLevel.Serializable);

            try
            {
                var buyerExists = await _context.Users
                    .AnyAsync(u => u.Id == request.BuyerId);

                if (!buyerExists)
                {
                    return NotFound(new
                    {
                        message = "Buyer not found."
                    });
                }

                var productIds = request.Items
                    .Select(i => i.ProductId)
                    .ToList();

                var products = await _context.Products
                    .Where(p => productIds.Contains(p.Id))
                    .ToListAsync();

                if (products.Count != productIds.Count ||
                    products.Any(p => !p.IsAvailable))
                {
                    return BadRequest(new
                    {
                        message = "One or more products are unavailable."
                    });
                }

                // Un panier peut contenir des produits de plusieurs vendeurs.
                // On crée une commande indépendante pour chaque vendeur.
                var createdOrders = new List<object>();

                var groups = products.GroupBy(p => p.SellerId);

                foreach (var group in groups)
                {
                    var order = new Order
                    {
                        BuyerId = request.BuyerId,
                        OrderDate = DateTime.UtcNow,
                        Status = "Pending",
                        DeliveryAddress = request.DeliveryAddress.Trim(),
                        OrderItems = new List<OrderItem>()
                    };

                    foreach (var product in group)
                    {
                        order.OrderItems.Add(new OrderItem
                        {
                            ProductId = product.Id,
                            Quantity = 1,
                            UnitPrice = product.Price
                        });

                        order.TotalAmount += product.Price;

                        // Le produit n'est plus disponible.
                        product.IsAvailable = false;
                    }

                    _context.Orders.Add(order);
                    createdOrders.Add(order);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "Orders created successfully.",
                    orders = createdOrders.Select(o => new
                    {
                        id = ((Order)o).Id,
                        totalAmount = ((Order)o).TotalAmount,
                        status = ((Order)o).Status
                    })
                });
            }
            catch
            {
                await transaction.RollbackAsync();

                return StatusCode(500, new
                {
                    message = "An error occurred while creating the orders."
                });
            }
        }

        // PUT: api/buyer/orders/1/5/cancel
        // Annuler une commande
        [HttpPut("{buyerId:int}/{orderId:int}/cancel")]
        public async Task<IActionResult> CancelOrder(
            int buyerId,
            int orderId)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(item => item.Product)
                .FirstOrDefaultAsync(o =>
                    o.Id == orderId &&
                    o.BuyerId == buyerId);

            if (order == null)
            {
                return NotFound(new
                {
                    message = "Order not found."
                });
            }

            if (order.Status == "Cancelled")
            {
                return BadRequest(new
                {
                    message = "This order is already cancelled."
                });
            }

            if (order.Status == "Shipped" ||
                order.Status == "Delivered")
            {
                return BadRequest(new
                {
                    message = "This order can no longer be cancelled."
                });
            }

            order.Status = "Cancelled";

            foreach (var item in order.OrderItems)
            {
                if (item.Product == null)
                    continue;

                bool hasAnotherActiveOrder = await _context.Orders
                    .AnyAsync(o =>
                        o.Id != order.Id &&
                        o.Status != "Cancelled" &&
                        o.OrderItems.Any(oi =>
                            oi.ProductId == item.ProductId));

                if (!hasAnotherActiveOrder)
                {
                    item.Product.IsAvailable = true;
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Order cancelled successfully.",
                orderId = order.Id,
                status = order.Status
            });
        }
    }

    // Informations envoyées par Angular pour confirmer le panier.
    public class CheckoutRequest
    {
        public int BuyerId { get; set; }
        public string DeliveryAddress { get; set; } = string.Empty;
        public List<CheckoutItemRequest> Items { get; set; } = new();
    }

    public class CheckoutItemRequest
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }
}
