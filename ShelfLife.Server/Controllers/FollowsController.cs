using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Data;
using ShelfLife.Server.Models;
using ShelfLife.Server.Services;

namespace ShelfLife.Server.Controllers
{
    public class FollowRequest
    {
        public string FollowerId { get; set; }
        public string FolloweeId { get; set; }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class FollowsController : ControllerBase
    {
        private readonly ShelfLifeDbContext _context;
        private readonly ActivityService _activityService;

        public FollowsController(ShelfLifeDbContext context, ActivityService activityService)
        {
            _context = context;
            _activityService = activityService;
        }

        [HttpPost("follow")]
        public async Task<IActionResult> Follow(FollowRequest request)
        {
            if (request.FollowerId == request.FolloweeId)
            {
                return BadRequest("Cannot follow yourself.");
            }

            var existing = await _context.Follows
                .FirstOrDefaultAsync(x =>
                    x.FollowerId == request.FollowerId &&
                    x.FolloweeId == request.FolloweeId);

            if (existing != null)
            {
                return Ok(existing);
            }

            var follow = new Follow
            {
                FollowerId = request.FollowerId,
                FolloweeId = request.FolloweeId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Follows.Add(follow);
            _activityService.RecordFollowed(request.FollowerId, request.FolloweeId);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                // Another request created the same follow concurrently.
                _context.Entry(follow).State = EntityState.Detached;

                follow = await _context.Follows
                    .FirstOrDefaultAsync(x =>
                        x.FollowerId == request.FollowerId &&
                        x.FolloweeId == request.FolloweeId);
            }

            return Ok(follow);
        }

        [HttpPost("unfollow")]
        public async Task<IActionResult> Unfollow(FollowRequest request)
        {
            var existing = await _context.Follows
                .FirstOrDefaultAsync(x =>
                    x.FollowerId == request.FollowerId &&
                    x.FolloweeId == request.FolloweeId);

            if (existing == null)
            {
                return Ok();
            }

            _context.Follows.Remove(existing);
            await _context.SaveChangesAsync();

            return Ok();
        }

        [HttpGet("status")]
        public async Task<IActionResult> GetStatus(string followerId, string followeeId)
        {
            var isFollowing = await _context.Follows
                .AnyAsync(x =>
                    x.FollowerId == followerId &&
                    x.FolloweeId == followeeId);

            return Ok(new { isFollowing });
        }

        [HttpGet("counts/{userId}")]
        public async Task<IActionResult> GetCounts(string userId)
        {
            var followerCount = await _context.Follows
                .CountAsync(x => x.FolloweeId == userId);

            var followingCount = await _context.Follows
                .CountAsync(x => x.FollowerId == userId);

            return Ok(new { followerCount, followingCount });
        }
    }
}
