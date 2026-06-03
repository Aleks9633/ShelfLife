using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Models;

namespace ShelfLife.Server.Data
{
    public class ShelfLifeDbContext : IdentityDbContext<User>
    {
        public ShelfLifeDbContext(DbContextOptions<ShelfLifeDbContext> options)
            : base(options)
        {
        }

        public DbSet<Book> Books { get; set; }
        public DbSet<Listing> Listings { get; set; }
        public DbSet<UserBook> UserBooks { get; set; }
    }
}