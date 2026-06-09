namespace ShelfLife.Server.Models
{
    public class Listing
    {
        public int Id { get; set; }

        public int UserBookId { get; set; }
        public UserBook UserBook { get; set; }

        public decimal? Price { get; set; }

        public string ListingType { get; set; } = "Trade";

        public string? DesiredBookTitle { get; set; }

        public string Condition { get; set; }

        public bool IsAvailable { get; set; } = true;

        public DateTime ListingCreationDate { get; set; } = DateTime.UtcNow;
    }
}