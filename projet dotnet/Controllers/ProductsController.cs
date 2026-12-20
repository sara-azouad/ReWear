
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
			var products = await _productsService.GetSellerProducts(sellerId);
			return Ok(products);
		}

		// GET: api/products/5/seller/1
		[HttpGet("{id}/seller/{sellerId}")]
		public async Task<IActionResult> GetProductById(int id, int sellerId)
		{
			var product = await _productsService.GetProductById(id, sellerId);

			if (product == null)
				return NotFound(new { message = "Product not found." });

			return Ok(product);
		}

		// POST: api/products
		[HttpPost]
		public async Task<IActionResult> AddProduct([FromBody] Product product)
		{
			var createdProduct = await _productsService.AddProduct(product);

			return Ok(createdProduct);
		}

		// PUT: api/products
		[HttpPut]
		public async Task<IActionResult> UpdateProduct([FromBody] Product product)
		{
			var existingProduct = await _productsService.GetProductById(
				product.Id, product.SellerId);

			if (existingProduct == null)
				return NotFound(new { message = "Product not found." });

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
			var deleted = await _productsService.DeleteProduct(id, sellerId);

			if (!deleted)
				return NotFound(new { message = "Product not found." });

			return Ok(new { message = "Product deleted successfully." });
		}
	}
}
