
using System.Text.Json.Serialization;

namespace projet_dotnet.Models
{
    public class OrderItem
    {
        public int Id { get; set; }

        public int Quantity { get; set; }

        public decimal UnitPrice { get; set; }

        // Foreign keys
        public int OrderId { get; set; }

        public int ProductId { get; set; }

        // Navigation properties
        [JsonIgnore]
        public Order Order { get; set; }

        public Product Product { get; set; }
    }
}
