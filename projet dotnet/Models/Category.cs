
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace projet_dotnet.Models
{
    public class Category
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        // Navigation property
        [JsonIgnore]
        public ICollection<Product> Products { get; set; }
            = new List<Product>();
    }
}
