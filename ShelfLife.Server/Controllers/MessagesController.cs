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

    [ApiController]
    [Route("api/[controller]")]
    public class MessagesController : ControllerBase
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
            var conversationExists = await _context.Conversations
                .AnyAsync(x => x.Id == request.ConversationId);

            if (!conversationExists)
            {
                return NotFound("Conversation not found.");
            }

            var senderBelongsToConversation = await _context.Conversations
                .AnyAsync(x =>
                    x.Id == request.ConversationId &&
                    (x.User1Id == request.SenderId ||
                     x.User2Id == request.SenderId));

            if (!senderBelongsToConversation)
            {
                return BadRequest("Sender is not part of this conversation.");
            }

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