
using System.Text.Json.Serialization;

namespace projet_dotnet.Models
{
    public class Category
    {
        public int Id { get; set; }

        public string Name { get; set; }

        public string Description { get; set; }

        // Navigation property
        [JsonIgnore]
        public ICollection<Product> Products { get; set; }
    }
}
