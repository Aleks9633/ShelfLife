using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Data;
using ShelfLife.Server.Models;

namespace ShelfLife.Server.Controllers
{
    public class StartConversationRequest
    {
        public string CurrentUserId { get; set; }
        public string OtherUserId { get; set; }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class ConversationsController : ControllerBase
    {
        private readonly ShelfLifeDbContext _context;

        public ConversationsController(ShelfLifeDbContext context)
        {
            _context = context;
        }

        [HttpPost("start")]
        public async Task<IActionResult> StartConversation(StartConversationRequest request)
        {
            var conversation = await _context.Conversations
                .FirstOrDefaultAsync(x =>
                    (x.User1Id == request.CurrentUserId && x.User2Id == request.OtherUserId)
                    ||
                    (x.User1Id == request.OtherUserId && x.User2Id == request.CurrentUserId));

            if (conversation != null)
            {
                return Ok(conversation);
            }

            conversation = new Conversation
            {
                User1Id = request.CurrentUserId,
                User2Id = request.OtherUserId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Conversations.Add(conversation);
            await _context.SaveChangesAsync();

            return Ok(conversation);
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetUserConversations(string userId)
        {
            var conversations = await _context.Conversations
                .Where(x =>
                    x.User1Id == userId ||
                    x.User2Id == userId)
                .Select(x => new
                {
                    x.Id,
                    x.CreatedAt,

                    OtherUserId =
                        x.User1Id == userId
                            ? x.User2Id
                            : x.User1Id,

                    OtherUserName =
                        x.User1Id == userId
                            ? x.User2.UserName
                            : x.User1.UserName
                })
                .ToListAsync();

            return Ok(conversations);
        }
    }
}