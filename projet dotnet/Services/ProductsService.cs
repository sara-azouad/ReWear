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

        // ==========================================
        // SELLER METHODS — PRESERVED
        // ==========================================

        public async Task<List<Product>> GetSellerProducts(int sellerId)
        {
            return await _context.Products
                .AsNoTracking()
                .Where(p => p.SellerId == sellerId)
                .Include(p => p.Category)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
        }

        public async Task<Product?> GetProductById(int id, int sellerId)
        {
            return await _context.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(p => p.Id == id && p.SellerId == sellerId);
        }

        public async Task<Product> AddProduct(Product product)
        {
            product.Id = 0;
            product.CreatedAt = DateTime.Now;
            product.IsAvailable = true;
            product.Category = null;
            product.Seller = null;

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return product;
        }

        public async Task<bool> UpdateProduct(Product product)
        {
            var existing = await _context.Products
                .FirstOrDefaultAsync(p =>
                    p.Id == product.Id && p.SellerId == product.SellerId);

            if (existing == null)
                return false;

            bool categoryExists = await _context.Categories
                .AnyAsync(c => c.Id == product.CategoryId);

            if (!categoryExists)
                throw new InvalidOperationException("Category not found.");

            existing.Title = product.Title;
            existing.Description = product.Description;
            existing.Price = product.Price;
            existing.Size = product.Size;
            existing.Condition = product.Condition;
            existing.ImageUrl = product.ImageUrl;
            existing.CategoryId = product.CategoryId;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteProduct(int id, int sellerId)
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.Id == id && p.SellerId == sellerId);

            if (product == null)
                return false;

            bool isReferenced =
                await _context.OrderItems.AnyAsync(x => x.ProductId == id) ||
                await _context.Favorites.AnyAsync(x => x.ProductId == id) ||
                await _context.Reports.AnyAsync(x => x.ProductId == id);

            if (isReferenced)
            {
                throw new InvalidOperationException(
                    "This product is linked to other records. Mark it unavailable instead.");
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            return true;
        }

        // ==========================================
        // ADMIN METHODS
        // ==========================================

        public async Task<List<AdminProductDto>> GetAllProductsForAdmin()
        {
            var products = await _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Include(p => p.Seller)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            return products.Select(ToDto).ToList();
        }

        public async Task<AdminProductDto?> GetAdminProductById(int id)
        {
            var product = await _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Include(p => p.Seller)
                .FirstOrDefaultAsync(p => p.Id == id);

            return product == null ? null : ToDto(product);
        }

        public async Task<AdminProductDto> AddAdminProduct(Product product)
        {
            await ValidateSellerAndCategory(product.SellerId, product.CategoryId);

            product.Id = 0;
            product.CreatedAt = DateTime.Now;
            product.Category = null;
            product.Seller = null;

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return (await GetAdminProductById(product.Id))!;
        }

        public async Task<AdminProductDto?> UpdateAdminProduct(
            int id, Product updatedProduct)
        {
            var existing = await _context.Products
                .FirstOrDefaultAsync(p => p.Id == id);

            if (existing == null)
                return null;

            await ValidateSellerAndCategory(
                updatedProduct.SellerId, updatedProduct.CategoryId);

            existing.Title = updatedProduct.Title;
            existing.Description = updatedProduct.Description;
            existing.Price = updatedProduct.Price;
            existing.Size = updatedProduct.Size;
            existing.Condition = updatedProduct.Condition;
            existing.ImageUrl = updatedProduct.ImageUrl;
            existing.CategoryId = updatedProduct.CategoryId;
            existing.SellerId = updatedProduct.SellerId;
            existing.IsAvailable = updatedProduct.IsAvailable;

            await _context.SaveChangesAsync();

            return await GetAdminProductById(id);
        }

        public async Task<bool> DeleteAdminProduct(int id)
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
                return false;

            bool isReferenced =
                await _context.OrderItems.AnyAsync(x => x.ProductId == id) ||
                await _context.Favorites.AnyAsync(x => x.ProductId == id) ||
                await _context.Reports.AnyAsync(x => x.ProductId == id);

            if (isReferenced)
            {
                throw new InvalidOperationException(
                    "This product is linked to orders, favorites or reports. " +
                    "Mark it as unavailable instead.");
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<bool> UpdateAdminProductAvailability(
            int id, bool isAvailable)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
                return false;

            product.IsAvailable = isAvailable;
            await _context.SaveChangesAsync();

            return true;
        }

        private async Task ValidateSellerAndCategory(int sellerId, int categoryId)
        {
            bool sellerExists = await _context.Users.AnyAsync(u =>
                u.Id == sellerId && u.Role == UserRole.Seller);

            if (!sellerExists)
                throw new InvalidOperationException("The selected seller does not exist.");

            bool categoryExists = await _context.Categories
                .AnyAsync(c => c.Id == categoryId);

            if (!categoryExists)
                throw new InvalidOperationException("The selected category does not exist.");
        }

        private static AdminProductDto ToDto(Product p)
        {
            return new AdminProductDto
            {
                Id = p.Id,
                Title = p.Title,
                Description = p.Description,
                Price = p.Price,
                Size = p.Size,
                Condition = p.Condition,
                ImageUrl = p.ImageUrl,
                IsAvailable = p.IsAvailable,
                CreatedAt = p.CreatedAt,
                CategoryId = p.CategoryId,
                CategoryName = p.Category?.Name ?? "",
                SellerId = p.SellerId,
                SellerName = p.Seller?.FullName ?? "",
                SellerEmail = p.Seller?.Email ?? ""
            };
        }
    }

    public class AdminProductDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = "";
        public string Description { get; set; } = "";
        public decimal Price { get; set; }
        public string Size { get; set; } = "";
        public string Condition { get; set; } = "";
        public string ImageUrl { get; set; } = "";
        public bool IsAvailable { get; set; }
        public DateTime CreatedAt { get; set; }
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = "";
        public int SellerId { get; set; }
        public string SellerName { get; set; } = "";
        public string SellerEmail { get; set; } = "";
    }
}