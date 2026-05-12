namespace ShelfLife.Server.Models
{
    public class Listing
    {
        public int Id { get; set; }
        public int BookId { get; set; }
        public Book Book { get; set; }
        public string SellerId { get; set; }
        public User Seller { get; set; }
        public decimal Price { get; set; }
        public string Condition { get; set; }
        public bool IsAvailable { get; set; }
        public DateTime ListingCreationDate { get; set; } = DateTime.UtcNow;
    }
}