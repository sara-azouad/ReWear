using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;
using System.ComponentModel.DataAnnotations;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CategoriesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.Categories
                .AsNoTracking()
                .OrderBy(c => c.Name)
                .Select(c => new CategoryDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    ProductCount = c.Products.Count()
                })
                .ToListAsync();

            return Ok(categories);
        }

        [HttpPost]
        public async Task<IActionResult> CreateCategory(
            [FromBody] CategoryRequest request)
        {
            string name = request.Name.Trim();

            if (await _context.Categories.AnyAsync(c => c.Name.ToLower() == name.ToLower()))
                return Conflict(new { message = "This category already exists." });

            var category = new Category
            {
                Name = name,
                Description = request.Description?.Trim() ?? ""
            };

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            return Ok(new CategoryDto
            {
                Id = category.Id,
                Name = category.Name,
                Description = category.Description,
                ProductCount = 0
            });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateCategory(
            int id, [FromBody] CategoryRequest request)
        {
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
                return NotFound(new { message = "Category not found." });

            string name = request.Name.Trim();

            bool duplicate = await _context.Categories.AnyAsync(c =>
                c.Id != id && c.Name.ToLower() == name.ToLower());

            if (duplicate)
                return Conflict(new { message = "This category already exists." });

            category.Name = name;
            category.Description = request.Description?.Trim() ?? "";

            await _context.SaveChangesAsync();

            return Ok(new { message = "Category updated successfully." });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var category = await _context.Categories
                .Include(c => c.Products)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (category == null)
                return NotFound(new { message = "Category not found." });

            if (category.Products.Any())
                return BadRequest(new
                {
                    message = "This category contains products. Reassign or remove those products first."
                });

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Category deleted successfully." });
        }
    }

    public class CategoryRequest
    {
        [Required]
        [StringLength(100, MinimumLength = 2)]
        public string Name { get; set; } = "";

        [StringLength(500)]
        public string? Description { get; set; }
    }

    public class CategoryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = "";
        public string Description { get; set; } = "";
        public int ProductCount { get; set; }
    }
}