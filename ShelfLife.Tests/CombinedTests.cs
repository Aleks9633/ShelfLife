using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Data;
using ShelfLife.Server.Models;
using Xunit;

namespace ShelfLife.Tests
{
    public class BooksRepositoryTests
    {
        private ShelfLifeDbContext CreateInMemoryContext()
        {
            return TestHelpers.CreateInMemoryContext();
        }

        [Fact]
        public void AddBook_SavesAndCanBeQueried()
        {
            using var context = CreateInMemoryContext();

            var book = new Book
            {
                ISBN = "123",
                Title = "Test Book",
                Author = "Author"
            };

            context.Books.Add(book);
            context.SaveChanges();

            var fetched = context.Books.FirstOrDefault(b => b.ISBN == "123");
            Assert.NotNull(fetched);
            Assert.Equal("Test Book", fetched.Title);
        }

        [Fact]
        public void Listing_Relationship_Works()
        {
            using var context = CreateInMemoryContext();

            var book = new Book { ISBN = "456", Title = "L", Author = "A" };
            var user = new User { UserName = "seller" };

            context.Books.Add(book);
            context.Users.Add(user);
            context.SaveChanges();

            var listing = new Listing
            {
                BookId = book.Id,
                Book = book,
                SellerId = user.Id,
                Seller = user,
                Price = 9.99m,
                Condition = "Good",
                IsAvailable = true
            };

            context.Listings.Add(listing);
            context.SaveChanges();

            var fetched = context.Listings.Include(l => l.Book).Include(l => l.Seller).FirstOrDefault(l => l.Book.ISBN == "456");
            Assert.NotNull(fetched);
            Assert.Equal("seller", fetched.Seller.UserName);
        }
    }

    public class BookServiceTests
    {
        [Fact]
        public void CanUpdateBook_RatingAndGenre()
        {
            using var context = TestHelpers.CreateInMemoryContext();

            var book = new Book
            {
                ISBN = "789",
                Title = "UpdateMe",
                Author = "Auth"
            };

            context.Books.Add(book);
            context.SaveChanges();

            // Update
            var fetched = context.Books.First(b => b.ISBN == "789");
            fetched.Rating = 4.5m;
            fetched.Genre = "Sci-fi";
            context.SaveChanges();

            var refetched = context.Books.First(b => b.ISBN == "789");
            Assert.Equal(4.5m, refetched.Rating);
            Assert.Equal("Sci-fi", refetched.Genre);
        }

        [Fact]
        public void CanDeleteBook_RemovesFromDb()
        {
            using var context = TestHelpers.CreateInMemoryContext();

            var book = new Book { ISBN = "DEL", Title = "ToDelete", Author = "A" };
            context.Books.Add(book);
            context.SaveChanges();

            var fetched = context.Books.First(b => b.ISBN == "DEL");
            context.Books.Remove(fetched);
            context.SaveChanges();

            Assert.False(context.Books.Any(b => b.ISBN == "DEL"));
        }

        [Fact]
        public async Task ConcurrencySimulation_Works()
        {
            // InMemory doesn't fully simulate concurrency tokens; this simply ensures independent contexts see consistent data.
            var dbName = Guid.NewGuid().ToString();
            using var c1 = TestHelpers.CreateInMemoryContext(dbName);
            using var c2 = TestHelpers.CreateInMemoryContext(dbName);

            var book = new Book { ISBN = "C1", Title = "T", Author = "A" };
            c1.Books.Add(book);
            await c1.SaveChangesAsync();

            var b2 = await c2.Books.FirstAsync(b => b.ISBN == "C1");
            b2.Title = "ChangedByC2";
            await c2.SaveChangesAsync();

            // c1 is still tracking the original 'book' instance so querying will return the tracked copy.
            // Reload the entity from the database so c1 sees the change persisted by c2.
            await c1.Entry(book).ReloadAsync();
            var b1 = await c1.Books.FirstAsync(b => b.ISBN == "C1");
            Assert.Equal("ChangedByC2", b1.Title);
        }
    }

    public class ListingServiceTests
    {
        [Fact]
        public void CanToggleListingAvailability()
        {
            using var context = TestHelpers.CreateInMemoryContext();

            var book = new Book { ISBN = "LS1", Title = "L1", Author = "A" };
            var user = new User { UserName = "seller2" };
            context.Books.Add(book);
            context.Users.Add(user);
            context.SaveChanges();

            var listing = new Listing { Book = book, BookId = book.Id, Seller = user, SellerId = user.Id, Price = 5m, Condition = "Fair", IsAvailable = true };
            context.Listings.Add(listing);
            context.SaveChanges();

            var fetched = context.Listings.First(l => l.Book.ISBN == "LS1");
            fetched.IsAvailable = false;
            context.SaveChanges();

            var refetched = context.Listings.First(l => l.Book.ISBN == "LS1");
            Assert.False(refetched.IsAvailable);
        }

        [Fact]
        public void CanQueryListingsByAvailability()
        {
            using var context = TestHelpers.CreateInMemoryContext();

            var book1 = new Book { ISBN = "A1", Title = "A", Author = "AA" };
            var book2 = new Book { ISBN = "A2", Title = "B", Author = "BB" };
            var user = new User { UserName = "s3" };
            context.Books.AddRange(book1, book2);
            context.Users.Add(user);
            context.SaveChanges();

            var l1 = new Listing { Book = book1, BookId = book1.Id, Seller = user, SellerId = user.Id, Price = 3m, Condition = "Good", IsAvailable = true };
            var l2 = new Listing { Book = book2, BookId = book2.Id, Seller = user, SellerId = user.Id, Price = 4m, Condition = "Good", IsAvailable = false };
            context.Listings.AddRange(l1, l2);
            context.SaveChanges();

            var available = context.Listings.Include(l => l.Book).Where(l => l.IsAvailable).ToList();
            Assert.Single(available);
            Assert.Equal("A1", available[0].Book.ISBN);
        }
    }

    public class AdditionalModelTests
    {
        [Fact]
        public void DbContext_DbSets_AreNotNull()
        {
            using var context = TestHelpers.CreateInMemoryContext();
            Assert.NotNull(context.Books);
            Assert.NotNull(context.Listings);
            // Users is provided by IdentityDbContext
            Assert.NotNull(context.Users);
        }

        [Fact]
        public void User_DefaultCounters_AreZero()
        {
            var user = new User();
            Assert.Equal(0, user.BooksSoldCount);
            Assert.Equal(0, user.BooksBoughtCount);
            Assert.Equal(0, user.TradesCompletedCount);
            Assert.Equal(0, user.ForumPostsCount);
            Assert.NotNull(user.Listings);
        }

        [Fact]
        public void Listing_DefaultCreationDate_IsRecent()
        {
            var before = DateTime.UtcNow.AddSeconds(-5);
            var listing = new Listing();
            var after = DateTime.UtcNow.AddSeconds(5);

            Assert.InRange(listing.ListingCreationDate, before, after);
        }

        [Fact]
        public void Book_DefaultNullableProperties_AreNull()
        {
            var book = new Book();
            Assert.Null(book.Description);
            Assert.Null(book.CoverImageUrl);
            Assert.Null(book.Genre);
            Assert.Null(book.Rating);
            Assert.Null(book.PublishDate);
        }

        [Fact]
        public void CanAttachListingAndUserToContext_TrackedProperly()
        {
            using var context = TestHelpers.CreateInMemoryContext();

            var book = new Book { ISBN = "ATT1", Title = "T", Author = "A" };
            var user = new User { UserName = "attachuser" };

            context.Books.Add(book);
            context.Users.Add(user);
            context.SaveChanges();

            var listing = new Listing
            {
                BookId = book.Id,
                SellerId = user.Id,
                Price = 1.23m,
                Condition = "New",
                IsAvailable = true
            };

            // Attach only by keys
            context.Listings.Add(listing);
            context.SaveChanges();

            var fetched = context.Listings.Include(l => l.Book).Include(l => l.Seller).FirstOrDefault(l => l.Book.ISBN == "ATT1");
            Assert.NotNull(fetched);
            Assert.Equal(user.Id, fetched.SellerId);
            Assert.Equal(book.Id, fetched.BookId);
        }
    }

    public class ListingManagerTests
    {
        private ShelfLifeDbContext CreateInMemoryContext(string name = null)
            => TestHelpers.CreateInMemoryContext(name);

        private class ListingManager
        {
            private readonly ShelfLifeDbContext _db;
            private readonly ITestIsbnService _isbn;

            public ListingManager(ShelfLifeDbContext db, ITestIsbnService isbn)
            {
                _db = db;
                _isbn = isbn;
            }

            public async Task<Listing> CreateAsync(Listing listing)
            {
                if (!string.IsNullOrEmpty(listing.Book?.ISBN) && listing.BookId == 0)
                {
                    var meta = await _isbn.LookupAsync(listing.Book.ISBN);
                    if (meta != null) listing.Book = meta;
                }

                _db.Listings.Add(listing);
                await _db.SaveChangesAsync();
                return listing;
            }
        }

        private interface ITestIsbnService
        {
            Task<Book?> LookupAsync(string isbn);
        }

        private class TestIsbnService : ITestIsbnService
        {
            public Task<Book?> LookupAsync(string isbn)
            {
                return Task.FromResult<Book?>(new Book { ISBN = isbn, Title = "Mock Title", Author = "Mock Author" });
            }
        }

        private class TestIsbnServiceReturnNull : ITestIsbnService
        {
            public Task<Book?> LookupAsync(string isbn) => Task.FromResult<Book?>(null);
        }

        [Fact]
        public async Task TC_001_CreateListing_EnrichesBookMetadata()
        {
            using var ctx = CreateInMemoryContext("LM1");

            var manager = new ListingManager(ctx, new TestIsbnService());

            var listing = new Listing
            {
                Price = 2.50m,
                Condition = "Good",
                IsAvailable = true,
                Book = new Book { ISBN = "INTISBN" }
            };

            var created = await manager.CreateAsync(listing);

            Assert.NotEqual(0, created.Id);
            Assert.NotNull(created.Book);
            Assert.Equal("Mock Title", created.Book.Title);
        }

        [Fact]
        public async Task TC_002_SpecifyListingDetails_SavedAndRetrievable()
        {
            using var ctx = CreateInMemoryContext("LM2");

            var manager = new ListingManager(ctx, new TestIsbnServiceReturnNull());

            var listing = new Listing
            {
                Price = 12.34m,
                Condition = "Like New",
                IsAvailable = true,
                Book = new Book { ISBN = "DETAILSISBN", Title = "Provided Title", Author = "Provided Author", Genre = "Nonfiction", Rating = 4.2m }
            };

            var created = await manager.CreateAsync(listing);

            // Ensure saved
            var fetched = ctx.Listings.Include(l => l.Book).FirstOrDefault(l => l.Id == created.Id);
            Assert.NotNull(fetched);
            Assert.Equal(12.34m, fetched.Price);
            Assert.Equal("Like New", fetched.Condition);
            Assert.Equal("Provided Title", fetched.Book.Title);
            Assert.Equal("DETAILSISBN", fetched.Book.ISBN);
        }
    }
}
