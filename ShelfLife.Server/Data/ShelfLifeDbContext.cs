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
        public DbSet<Conversation> Conversations { get; set; }
        public DbSet<Message> Messages { get; set; }
        public DbSet<Follow> Follows { get; set; }
        public DbSet<Activity> Activities { get; set; }

        // Protect converstaions and messages from colliding cascade delete - if users is deleted, messages/conversations will remain
        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.Entity<Conversation>()
                .HasOne(c => c.User1)
                .WithMany()
                .HasForeignKey(c => c.User1Id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Conversation>()
                .HasOne(c => c.User2)
                .WithMany()
                .HasForeignKey(c => c.User2Id)
                .OnDelete(DeleteBehavior.Restrict);

            // User1Id/User2Id are always stored in canonical (ordinal-sorted) order,
            // so this enforces one conversation per user pair.
            builder.Entity<Conversation>()
                .HasIndex(c => new { c.User1Id, c.User2Id })
                .IsUnique();

            builder.Entity<Message>()
                .HasOne(m => m.Sender)
                .WithMany()
                .HasForeignKey(m => m.SenderId)
                .OnDelete(DeleteBehavior.Restrict);

            // Same reasoning as Conversation above: two required FKs to User
            // on the same entity would otherwise create colliding cascade paths.
            builder.Entity<Follow>()
                .HasOne(f => f.Follower)
                .WithMany()
                .HasForeignKey(f => f.FollowerId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Follow>()
                .HasOne(f => f.Followee)
                .WithMany()
                .HasForeignKey(f => f.FolloweeId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Follow>()
                .HasIndex(f => new { f.FollowerId, f.FolloweeId })
                .IsUnique();

            builder.Entity<Activity>()
                .HasOne(a => a.Actor)
                .WithMany()
                .HasForeignKey(a => a.ActorId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Activity>()
                .HasOne(a => a.TargetUser)
                .WithMany()
                .HasForeignKey(a => a.TargetUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Restrict (not SetNull): User -> UserBook -> Listing already cascades,
            // and SQL Server rejects a second cascading path into Activities from
            // both UserBookId and ListingId. Nothing deletes UserBooks/Listings today;
            // if that changes, clean up related Activity rows explicitly first.
            builder.Entity<Activity>()
                .HasOne(a => a.UserBook)
                .WithMany()
                .HasForeignKey(a => a.UserBookId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Activity>()
                .HasOne(a => a.Listing)
                .WithMany()
                .HasForeignKey(a => a.ListingId)
                .OnDelete(DeleteBehavior.Restrict);

            // DB-level default so the migration can backfill existing rows
            // (CreatedAt is non-nullable but pre-existing UserBooks have none).
            builder.Entity<UserBook>()
                .Property(x => x.CreatedAt)
                .HasDefaultValueSql("GETUTCDATE()");
        }
    }
}