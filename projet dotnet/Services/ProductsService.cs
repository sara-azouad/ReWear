
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;

namespace projet_dotnet.Services
{
    public class ProductsService
    {
        private readonly ApplicationDbContext _context;

        public ProductsService(ApplicationDbContext context)
        {
            _context = context;
        }

        // Get products belonging to a seller
        public async Task<List<Product>> GetSellerProducts(int sellerId)
        {
            return await _context.Products
                .AsNoTracking()
                .Where(p => p.SellerId == sellerId)
                .Include(p => p.Category)
                .ToListAsync();
        }

        // Get a product by ID
        public async Task<Product?> GetProductById(int id, int sellerId)
        {
            return await _context.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(
                    p => p.Id == id && p.SellerId == sellerId
                );
        }

        // Add a new product
        public async Task<Product> AddProduct(Product product)
        {
            product.CreatedAt = DateTime.Now;
            product.IsAvailable = true;

            _context.Products.Add(product);

            await _context.SaveChangesAsync();

            return product;
        }

        // Update an existing product
        public async Task<bool> UpdateProduct(Product product)
        {
            await _context.SaveChangesAsync();

            return true;
        }

        // Delete a product
        public async Task<bool> DeleteProduct(int id, int sellerId)
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(
                    p => p.Id == id && p.SellerId == sellerId
                );

            if (product == null)
            {
                return false;
            }

            _context.Products.Remove(product);

            await _context.SaveChangesAsync();

            return true;
        }
    }
}
