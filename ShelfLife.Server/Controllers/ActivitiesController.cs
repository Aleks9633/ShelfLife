using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Data;

namespace ShelfLife.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ActivitiesController : ControllerBase
    {
        private readonly ShelfLifeDbContext _context;

        public ActivitiesController(ShelfLifeDbContext context)
        {
            _context = context;
        }

        [HttpGet("feed/{userId}")]
        public async Task<IActionResult> GetFeed(string userId, int take = 50)
        {
            var followedUserIds = _context.Follows
                .Where(x => x.FollowerId == userId)
                .Select(x => x.FolloweeId);

            var feed = await _context.Activities
                .Where(x => followedUserIds.Contains(x.ActorId))
                .OrderByDescending(x => x.CreatedAt)
                .Take(take)
                .Select(x => new
                {
                    x.Id,
                    x.Type,
                    x.CreatedAt,

                    ActorId = x.ActorId,
                    ActorName = x.Actor.UserName,

                    BookId = x.UserBook != null ? x.UserBook.BookId : (int?)null,
                    BookTitle = x.UserBook != null ? x.UserBook.Book.Title : null,
                    BookCoverImageUrl = x.UserBook != null ? x.UserBook.Book.CoverImageUrl : null,
                    Rating = x.UserBook != null ? x.UserBook.Rating : null,
                    ReviewText = x.UserBook != null ? x.UserBook.ReviewText : null,

                    TargetUserId = x.TargetUserId,
                    TargetUserName = x.TargetUser != null ? x.TargetUser.UserName : null,

                    ListingId = x.ListingId,
                    DesiredBookTitle = x.Listing != null ? x.Listing.DesiredBookTitle : null,
                    ListedBookTitle = x.Listing != null ? x.Listing.UserBook.Book.Title : null,
                    ListedBookCoverImageUrl = x.Listing != null ? x.Listing.UserBook.Book.CoverImageUrl : null
                })
                .ToListAsync();

            return Ok(feed);
        }
    }
}
