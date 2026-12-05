namespace projet_dotnet.Models
{
    public class Report
    {
        public int Id { get; set; }

        public string Reason { get; set; }

        public string Description { get; set; }

        public DateTime CreatedAt { get; set; }

        public string Status { get; set; }

        // Foreign keys
        public int ReporterId { get; set; }

        public int? ProductId { get; set; }

        public int? ReportedUserId { get; set; }

        // Navigation properties
        public User Reporter { get; set; }

        public Product Product { get; set; }

        public User ReportedUser { get; set; }
    }
}