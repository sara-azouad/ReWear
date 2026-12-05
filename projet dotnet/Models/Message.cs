namespace projet_dotnet.Models
{
    public class Message
    {
        public int Id { get; set; }

        public string Content { get; set; }

        public DateTime SentAt { get; set; }

        public bool IsRead { get; set; }

        // Foreign keys
        public int SenderId { get; set; }

        public int ReceiverId { get; set; }

        // Navigation properties
        public User Sender { get; set; }

        public User Receiver { get; set; }
    }
}