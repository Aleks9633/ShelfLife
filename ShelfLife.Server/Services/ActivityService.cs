using ShelfLife.Server.Data;
using ShelfLife.Server.Models;

namespace ShelfLife.Server.Services
{
    // Adds Activity rows to the current DbContext without saving -
    // callers persist alongside the rest of their unit of work.
    public class ActivityService
    {
        private readonly ShelfLifeDbContext _context;

        public ActivityService(ShelfLifeDbContext context)
        {
            _context = context;
        }

        public void RecordMarkedRead(string actorId, int userBookId)
        {
            Add(actorId, "MarkedRead", userBookId: userBookId);
        }

        public void RecordReviewed(string actorId, int userBookId)
        {
            Add(actorId, "Reviewed", userBookId: userBookId);
        }

        public void RecordFollowed(string actorId, string targetUserId)
        {
            Add(actorId, "Followed", targetUserId: targetUserId);
        }

        public void RecordListedForTrade(string actorId, int listingId)
        {
            Add(actorId, "ListedForTrade", listingId: listingId);
        }

        private void Add(
            string actorId,
            string type,
            int? userBookId = null,
            string? targetUserId = null,
            int? listingId = null)
        {
            _context.Activities.Add(new Activity
            {
                ActorId = actorId,
                Type = type,
                CreatedAt = DateTime.UtcNow,
                UserBookId = userBookId,
                TargetUserId = targetUserId,
                ListingId = listingId
            });
        }
    }
}
