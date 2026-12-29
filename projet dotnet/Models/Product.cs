
using System.ComponentModel.DataAnnotations;

namespace projet_dotnet.Models
{
    public class Product
    {
        public int Id { get; set; }

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Range(0.01, 999999999)]
        public decimal Price { get; set; }

        [Required]
        public string Size { get; set; } = string.Empty;

        [Required]
        public string Condition { get; set; } = string.Empty;

        // Image URL is optional
        [Required(AllowEmptyStrings = true)]
        public string ImageUrl { get; set; } = string.Empty;

        public bool IsAvailable { get; set; } = true;

        public DateTime CreatedAt { get; set; }

        // Foreign keys
        public int CategoryId { get; set; }

        public int SellerId { get; set; }

        // Navigation properties
        public Category? Category { get; set; }

        public User? Seller { get; set; }
    }
}
