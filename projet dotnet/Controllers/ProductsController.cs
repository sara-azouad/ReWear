
using Microsoft.AspNetCore.Mvc;
using projet_dotnet.Models;
using projet_dotnet.Services;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly ProductsService _productsService;

        public ProductsController(ProductsService productsService)
        {
            _productsService = productsService;
        }

        // GET: api/products/seller/1
        [HttpGet("seller/{sellerId}")]
        public async Task<IActionResult> GetSellerProducts(int sellerId)
        {
            if (sellerId <= 0)
            {
                return BadRequest(new
                {
                    message = "Invalid seller ID."
                });
            }

            var products = await _productsService.GetSellerProducts(sellerId);

            return Ok(products);
        }

        // GET: api/products/5/seller/1
        [HttpGet("{id}/seller/{sellerId}")]
        public async Task<IActionResult> GetProductById(int id, int sellerId)
        {
            if (id <= 0 || sellerId <= 0)
            {
                return BadRequest(new
                {
                    message = "Invalid product ID or seller ID."
                });
            }

            var product = await _productsService.GetProductById(id, sellerId);

            if (product == null)
            {
                return NotFound(new
                {
                    message = "Product not found."
                });
            }

            return Ok(product);
        }

        // POST: api/products
        [HttpPost]
        public async Task<IActionResult> AddProduct([FromBody] Product product)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState
                    .Where(x => x.Value != null && x.Value.Errors.Count > 0)
                    .Select(x => new
                    {
                        Field = x.Key,
                        Errors = x.Value!.Errors.Select(e =>
                            e.ErrorMessage
                        ).ToList()
                    });

                return BadRequest(new
                {
                    message = "Product validation failed.",
                    errors
                });
            }

            if (product.SellerId <= 0)
            {
                return BadRequest(new
                {
                    message = "Invalid seller ID."
                });
            }

            if (product.CategoryId <= 0)
            {
                return BadRequest(new
                {
                    message = "Please select a valid category."
                });
            }

            try
            {
                product.Id = 0;
                product.CreatedAt = DateTime.Now;
                product.IsAvailable = true;

                var createdProduct =
                    await _productsService.AddProduct(product);

                return CreatedAtAction(
                    nameof(GetProductById),
                    new
                    {
                        id = createdProduct.Id,
                        sellerId = createdProduct.SellerId
                    },
                    createdProduct
                );
            }
            catch (Exception ex)
            {
                Console.WriteLine("Error adding product: " + ex);

                return StatusCode(500, new
                {
                    message = "An error occurred while adding the product.",
                    details = ex.InnerException?.Message ?? ex.Message
                });
            }
        }

        // PUT: api/products
        [HttpPut]
        public async Task<IActionResult> UpdateProduct([FromBody] Product product)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new
                {
                    message = "Product validation failed.",
                    errors = ModelState
                        .Where(x => x.Value != null && x.Value.Errors.Count > 0)
                        .Select(x => new
                        {
                            Field = x.Key,
                            Errors = x.Value!.Errors.Select(e =>
                                e.ErrorMessage
                            ).ToList()
                        })
                });
            }

            if (product.Id <= 0 || product.SellerId <= 0)
            {
                return BadRequest(new
                {
                    message = "Invalid product ID or seller ID."
                });
            }

            var existingProduct = await _productsService.GetProductById(
                product.Id,
                product.SellerId
            );

            if (existingProduct == null)
            {
                return NotFound(new
                {
                    message = "Product not found."
                });
            }

            existingProduct.Title = product.Title;
            existingProduct.Description = product.Description;
            existingProduct.Price = product.Price;
            existingProduct.Size = product.Size;
            existingProduct.Condition = product.Condition;
            existingProduct.ImageUrl = product.ImageUrl;
            existingProduct.CategoryId = product.CategoryId;

            await _productsService.UpdateProduct(existingProduct);

            return Ok(existingProduct);
        }

        // DELETE: api/products/5/seller/1
        [HttpDelete("{id}/seller/{sellerId}")]
        public async Task<IActionResult> DeleteProduct(int id, int sellerId)
        {
            if (id <= 0 || sellerId <= 0)
            {
                return BadRequest(new
                {
                    message = "Invalid product ID or seller ID."
                });
            }

            var deleted = await _productsService.DeleteProduct(id, sellerId);

            if (!deleted)
            {
                return NotFound(new
                {
                    message = "Product not found."
                });
            }

            return Ok(new
            {
                message = "Product deleted successfully."
            });
        }
    }
}
