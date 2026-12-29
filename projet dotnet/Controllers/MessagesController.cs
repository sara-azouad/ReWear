using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using projet_dotnet.Data;
using projet_dotnet.Models;

namespace projet_dotnet.Controllers
{
    [ApiController]
    [Route("api/messages")]
    public class MessagesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public MessagesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/messages/1/contacts
        // Personnes avec qui l'utilisateur a échangé
        [HttpGet("{userId:int}/contacts")]
        public async Task<IActionResult> GetContacts(int userId)
        {
            var messages = await _context.Messages
                .Where(m => m.SenderId == userId || m.ReceiverId == userId)
                .OrderByDescending(m => m.SentAt)
                .Select(m => new
                {
                    contactId = m.SenderId == userId ? m.ReceiverId : m.SenderId,
                    contactName = m.SenderId == userId
                        ? m.Receiver.FullName
                        : m.Sender.FullName,
                    m.Content,
                    m.SentAt,
                    unread = m.ReceiverId == userId && !m.IsRead
                })
                .ToListAsync();

            // Une ligne par contact, avec le dernier message échangé.
            var contacts = messages
                .GroupBy(m => m.contactId)
                .Select(group => new
                {
                    id = group.Key,
                    fullName = group.First().contactName,
                    lastMessage = group.First().Content,
                    sentAt = group.First().SentAt,
                    unreadCount = group.Count(m => m.unread)
                });

            return Ok(contacts);
        }

        // GET: api/messages/1/2
        // Conversation entre deux utilisateurs
        [HttpGet("{userId:int}/{contactId:int}")]
        public async Task<IActionResult> GetConversation(int userId, int contactId)
        {
            var messages = await _context.Messages
                .Where(m =>
                    (m.SenderId == userId && m.ReceiverId == contactId) ||
                    (m.SenderId == contactId && m.ReceiverId == userId))
                .OrderBy(m => m.SentAt)
                .ToListAsync();

            // Les messages reçus sont maintenant lus.
            foreach (var message in messages.Where(m => m.ReceiverId == userId))
            {
                message.IsRead = true;
            }

            await _context.SaveChangesAsync();

            return Ok(messages.Select(m => new
            {
                m.Id,
                m.Content,
                m.SentAt,
                m.SenderId
            }));
        }

        // POST: api/messages/1
        // Envoyer un message
        [HttpPost("{userId:int}")]
        public async Task<IActionResult> SendMessage(
            int userId,
            [FromBody] SendMessageRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
                return BadRequest(new { message = "Message cannot be empty." });

            var sender = await _context.Users.FindAsync(userId);
            var receiver = await _context.Users.FindAsync(request.ReceiverId);

            if (sender == null || receiver == null)
                return NotFound(new { message = "User not found." });

            // La messagerie relie un acheteur et un vendeur.
            bool isBuyerAndSeller =
                (sender.Role == UserRole.Buyer && receiver.Role == UserRole.Seller) ||
                (sender.Role == UserRole.Seller && receiver.Role == UserRole.Buyer);

            if (!isBuyerAndSeller)
                return BadRequest(new
                {
                    message = "Messages can only be sent between a buyer and a seller."
                });

            _context.Messages.Add(new Message
            {
                SenderId = userId,
                ReceiverId = request.ReceiverId,
                Content = request.Content.Trim(),
                SentAt = DateTime.UtcNow,
                IsRead = false
            });

            await _context.SaveChangesAsync();

            return Ok(new { message = "Message sent." });
        }
    }

    public class SendMessageRequest
    {
        public int ReceiverId { get; set; }
        public string Content { get; set; } = string.Empty;
    }
}
