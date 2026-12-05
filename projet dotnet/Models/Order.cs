namespace projet_dotnet.Models
{
    public class Order
    {
        public int Id { get; set; }

        public DateTime OrderDate { get; set; }

        public decimal TotalAmount { get; set; }

        public string Status { get; set; }

        // Foreign key
        public int BuyerId { get; set; }

        // Navigation properties
        public User Buyer { get; set; }

        public ICollection<OrderItem> OrderItems { get; set; }
    }
}