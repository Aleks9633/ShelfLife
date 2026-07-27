namespace ShelfLife.Server.Models
{
    public class Activity
    {
        public int Id { get; set; }

        public string ActorId { get; set; }
        public User Actor { get; set; }

        // "MarkedRead" | "Reviewed" | "Followed" | "ListedForTrade"
        public string Type { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Set for MarkedRead / Reviewed
        public int? UserBookId { get; set; }
        public UserBook? UserBook { get; set; }

        // Set for Followed
        public string? TargetUserId { get; set; }
        public User? TargetUser { get; set; }

        // Set for ListedForTrade
        public int? ListingId { get; set; }
        public Listing? Listing { get; set; }
    }
}
