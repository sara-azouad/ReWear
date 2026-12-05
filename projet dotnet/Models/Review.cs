namespace projet_dotnet.Models
{
    public class Review
    {
        public int Id { get; set; }

        public int Rating { get; set; }

        public string Comment { get; set; }

        public DateTime CreatedAt { get; set; }

        // Foreign keys
        public int ReviewerId { get; set; }

        public int ReviewedSellerId { get; set; }

        // Navigation properties
        public User Reviewer { get; set; }

        public User ReviewedSeller { get; set; }
    }
}