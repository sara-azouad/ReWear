namespace projet_dotnet.Models
{
    public class Favorite
    {
        public int Id { get; set; }

        public DateTime AddedAt { get; set; }

        // Foreign keys
        public int UserId { get; set; }

        public int ProductId { get; set; }

        // Navigation properties
        public User User { get; set; }

        public Product Product { get; set; }
    }
}