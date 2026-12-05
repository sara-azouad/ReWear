namespace projet_dotnet.Models
{
    public class Product
    {
        public int Id { get; set; }

        public string Title { get; set; }

        public string Description { get; set; }

        public decimal Price { get; set; }

        public string Size { get; set; }

        public string Condition { get; set; }

        public string ImageUrl { get; set; }

        public bool IsAvailable { get; set; }

        public DateTime CreatedAt { get; set; }

        // Foreign keys
        public int CategoryId { get; set; }

        public int SellerId { get; set; }

        // Navigation properties
        public Category Category { get; set; }

        public User Seller { get; set; }
    }
}