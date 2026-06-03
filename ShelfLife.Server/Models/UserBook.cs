namespace ShelfLife.Server.Models
{
    public class UserBook
    {
        public int Id { get; set; }

        public string UserId { get; set; }
        public User User { get; set; }

        public int BookId { get; set; }
        public Book Book { get; set; }

        public bool IsRead { get; set; }
        public bool IsOwned { get; set; }
        public bool IsFavourite { get; set; }
    }
}