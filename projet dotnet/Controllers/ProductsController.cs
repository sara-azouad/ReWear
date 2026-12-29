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

        // ==========================================
        // SELLER ROUTES
        // ==========================================

        [HttpGet("seller/{sellerId:int}")]
        public async Task<IActionResult> GetSellerProducts(int sellerId)
        {
            var products = await _productsService.GetSellerProducts(sellerId);
            return Ok(products);
        }

        [HttpGet("{id:int}/seller/{sellerId:int}")]
        public async Task<IActionResult> GetProductById(int id, int sellerId)
        {
            var product = await _productsService.GetProductById(id, sellerId);

            if (product == null)
                return NotFound(new { message = "Product not found." });

            return Ok(product);
        }

        [HttpPost]
        public async Task<IActionResult> AddProduct([FromBody] Product product)
        {
            try
            {
                var created = await _productsService.AddProduct(product);
                return Ok(created);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut]
        public async Task<IActionResult> UpdateProduct([FromBody] Product product)
        {
            try
            {
                bool updated = await _productsService.UpdateProduct(product);

                if (!updated)
                    return NotFound(new { message = "Product not found." });

                return Ok(new { message = "Product updated successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{id:int}/seller/{sellerId:int}")]
        public async Task<IActionResult> DeleteProduct(int id, int sellerId)
        {
            try
            {
                bool deleted = await _productsService.DeleteProduct(id, sellerId);

                if (!deleted)
                    return NotFound(new { message = "Product not found." });

                return Ok(new { message = "Product deleted successfully." });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // ==========================================
        // ADMIN ROUTES
        // ==========================================

        [HttpGet("admin/all")]
        public async Task<IActionResult> GetAllProductsForAdmin()
        {
            return Ok(await _productsService.GetAllProductsForAdmin());
        }

        [HttpGet("admin/{id:int}")]
        public async Task<IActionResult> GetAdminProductById(int id)
        {
            var product = await _productsService.GetAdminProductById(id);

            if (product == null)
                return NotFound(new { message = "Product not found." });

            return Ok(product);
        }

        [HttpPost("admin")]
        public async Task<IActionResult> AddAdminProduct([FromBody] Product product)
        {
            try
            {
                var created = await _productsService.AddAdminProduct(product);
                return Ok(created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("admin/{id:int}")]
        public async Task<IActionResult> UpdateAdminProduct(
            int id, [FromBody] Product product)
        {
            try
            {
                var updated = await _productsService.UpdateAdminProduct(id, product);

                if (updated == null)
                    return NotFound(new { message = "Product not found." });

                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("admin/{id:int}")]
        public async Task<IActionResult> DeleteAdminProduct(int id)
        {
            try
            {
                bool deleted = await _productsService.DeleteAdminProduct(id);

                if (!deleted)
                    return NotFound(new { message = "Product not found." });

                return Ok(new { message = "Product deleted successfully." });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPatch("admin/{id:int}/availability")]
        public async Task<IActionResult> UpdateAvailability(
            int id, [FromBody] ProductAvailabilityRequest request)
        {
            bool updated = await _productsService.UpdateAdminProductAvailability(
                id, request.IsAvailable);

            if (!updated)
                return NotFound(new { message = "Product not found." });

            return Ok(new { message = "Product availability updated." });
        }
    }

    public class ProductAvailabilityRequest
    {
        public bool IsAvailable { get; set; }
    }
}