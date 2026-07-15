using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Data;
using ShelfLife.Server.Models;

namespace ShelfLife.Server.Controllers
{
    public class SendMessageRequest
    {
        public int ConversationId { get; set; }

        public string SenderId { get; set; }

        public string Content { get; set; }
    }
    public class MessagesController : Controller
    {
        private readonly ShelfLifeDbContext _context;

        public MessagesController(ShelfLifeDbContext context)
        {
            _context = context;
        }

        [HttpGet("conversation/{conversationId}")]
        public async Task<IActionResult> GetMessages(int conversationId)
        {
            var messages = await _context.Messages
                .Where(x => x.ConversationId == conversationId)
                .OrderBy(x => x.SentAt)
                .ToListAsync();

            return Ok(messages);
        }

        [HttpPost]
        public async Task<IActionResult> SendMessage(SendMessageRequest request)
        {
            var message = new Message
            {
                ConversationId = request.ConversationId,
                SenderId = request.SenderId,
                Content = request.Content,
                SentAt = DateTime.UtcNow
            };

            _context.Messages.Add(message);

            await _context.SaveChangesAsync();

            return Ok(message);
        }
    }
}
