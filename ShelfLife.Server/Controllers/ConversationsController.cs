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
            // Store the pair in a canonical order so the unique index on
            // (User1Id, User2Id) can enforce one conversation per user pair.
            var (user1Id, user2Id) =
                string.CompareOrdinal(request.CurrentUserId, request.OtherUserId) <= 0
                    ? (request.CurrentUserId, request.OtherUserId)
                    : (request.OtherUserId, request.CurrentUserId);

            var conversation = await _context.Conversations
                .FirstOrDefaultAsync(x =>
                    x.User1Id == user1Id && x.User2Id == user2Id);

            if (conversation != null)
            {
                return Ok(conversation);
            }

            conversation = new Conversation
            {
                User1Id = user1Id,
                User2Id = user2Id,
                CreatedAt = DateTime.UtcNow
            };

            _context.Conversations.Add(conversation);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                // Another request created the same pair concurrently; fetch it instead.
                _context.Entry(conversation).State = EntityState.Detached;

                conversation = await _context.Conversations
                    .FirstOrDefaultAsync(x =>
                        x.User1Id == user1Id && x.User2Id == user2Id);
            }

            return Ok(conversation);
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetUserConversations(string userId)
        {
            var conversations = await _context.Conversations
                .Where(x =>
                    x.User1Id == userId ||
                    x.User2Id == userId)
                .OrderByDescending(x => x.CreatedAt)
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