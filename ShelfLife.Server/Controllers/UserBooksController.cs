using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Data;
using ShelfLife.Server.Models;
using ShelfLife.Server.Services;
using System.Linq;

namespace ShelfLife.Server.Controllers
{
    public class MarkBookReadRequest
    {
        public string UserId { get; set; }
        public int BookId { get; set; }
    }

    public class AddExternalBookAsReadRequest
    {
        public string UserId { get; set; }
        public string? ISBN { get; set; }
        public string Title { get; set; }
        public string Author { get; set; }
        public string? CoverImageUrl { get; set; }
        public string? Genre { get; set; }
        public DateTime? PublishDate { get; set; }
    }

    public class RateBookRequest
    {
        public string UserId { get; set; }
        public int BookId { get; set; }
        public int? Rating { get; set; }
        public string? ReviewText { get; set; }
    }

    public class SetFavouriteRequest
    {
        public string UserId { get; set; }
        public int BookId { get; set; }
        public bool IsFavourite { get; set; }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class UserBooksController : ControllerBase
    {
        private const int MaxFavourites = 4;

        private readonly ShelfLifeDbContext _context;
        private readonly ActivityService _activityService;

        public UserBooksController(ShelfLifeDbContext context, ActivityService activityService)
        {
            _context = context;
            _activityService = activityService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userBooks = await _context.UserBooks
                .Include(x => x.Book)
                .ToListAsync();

            return Ok(userBooks);
        }

        [HttpPost("read")]
        public async Task<IActionResult> MarkAsRead(MarkBookReadRequest request)
        {
            var existingUserBook = await _context.UserBooks
                .FirstOrDefaultAsync(x =>
                    x.UserId == request.UserId &&
                    x.BookId == request.BookId);

            if (existingUserBook == null)
            {
                var userBook = new UserBook
                {
                    UserId = request.UserId,
                    BookId = request.BookId,
                    IsRead = true,
                    IsOwned = false,
                    IsFavourite = false
                };

                _context.UserBooks.Add(userBook);
                await _context.SaveChangesAsync();

                _activityService.RecordMarkedRead(request.UserId, userBook.Id);
                await _context.SaveChangesAsync();
            }
            else if (!existingUserBook.IsRead)
            {
                existingUserBook.IsRead = true;
                _activityService.RecordMarkedRead(request.UserId, existingUserBook.Id);

                await _context.SaveChangesAsync();
            }

            return Ok();
        }

        [HttpGet("read/{userId}")]
        public async Task<IActionResult> GetReadBooks(string userId)
        {
            var readBooks = await _context.UserBooks
                .Where(x =>
                    x.UserId == userId &&
                    x.IsRead)
                .Select(x => new
                {
                    UserBookId = x.Id,
                    BookId = x.Book.Id,
                    x.Book.Title,
                    x.Book.Author,
                    x.Book.CoverImageUrl,
                    x.Book.Genre,
                    x.Book.PublishDate,
                    x.Rating,
                    x.ReviewText
                })
                .ToListAsync();

            return Ok(readBooks);
        }

        [HttpGet("owned/{userId}")]
        public async Task<IActionResult> GetOwnedBooks(string userId)
        {
            var ownedBooks = await _context.UserBooks
                .Where(x =>
                    x.UserId == userId &&
                    x.IsOwned)
                .Select(x => new
                {
                    UserBookId = x.Id,
                    BookId = x.Book.Id,
                    x.Book.Title,
                    x.Book.Author,
                    x.Book.CoverImageUrl,
                    x.Book.Genre,
                    x.Book.PublishDate,
                    x.Rating,
                    x.ReviewText
                })
                .ToListAsync();

            return Ok(ownedBooks);
        }

        [HttpPost("read/external")]
        public async Task<IActionResult> AddExternalBookAsRead(AddExternalBookAsReadRequest request)
        {
            var book = await _context.Books
                .FirstOrDefaultAsync(x => x.ISBN == request.ISBN);

            if (book == null)
            {
                book = new Book
                {
                    ISBN = request.ISBN ?? "",
                    Title = request.Title,
                    Author = request.Author,
                    CoverImageUrl = request.CoverImageUrl,
                    Genre = request.Genre,
                    PublishDate = request.PublishDate
                };

                _context.Books.Add(book);
                await _context.SaveChangesAsync();
            }

            var existingUserBook = await _context.UserBooks
                .FirstOrDefaultAsync(x =>
                    x.UserId == request.UserId &&
                    x.BookId == book.Id);

            if (existingUserBook == null)
            {
                var userBook = new UserBook
                {
                    UserId = request.UserId,
                    BookId = book.Id,
                    IsRead = true,
                    IsOwned = false,
                    IsFavourite = false
                };

                _context.UserBooks.Add(userBook);
                await _context.SaveChangesAsync();

                _activityService.RecordMarkedRead(request.UserId, userBook.Id);
                await _context.SaveChangesAsync();
            }
            else if (!existingUserBook.IsRead)
            {
                existingUserBook.IsRead = true;
                _activityService.RecordMarkedRead(request.UserId, existingUserBook.Id);

                await _context.SaveChangesAsync();
            }

            return Ok(book);
        }

        [HttpGet("favourites/{userId}")]
        public async Task<IActionResult> GetFavouriteBooks(string userId)
        {
            var favouriteBooks = await _context.UserBooks
                .Where(x =>
                    x.UserId == userId &&
                    x.IsFavourite)
                .Select(x => new
                {
                    UserBookId = x.Id,
                    BookId = x.Book.Id,
                    x.Book.Title,
                    x.Book.Author,
                    x.Book.CoverImageUrl,
                    x.Book.Genre,
                    x.Book.PublishDate,
                    x.Rating,
                    x.ReviewText
                })
                .ToListAsync();

            return Ok(favouriteBooks);
        }

        [HttpPost("owned/external")]
        public async Task<IActionResult> AddExternalBookAsOwned(AddExternalBookAsReadRequest request)
        {
            var book = await _context.Books
                .FirstOrDefaultAsync(x => x.ISBN == request.ISBN);

            if (book == null)
            {
                book = new Book
                {
                    ISBN = request.ISBN ?? "",
                    Title = request.Title,
                    Author = request.Author,
                    CoverImageUrl = request.CoverImageUrl,
                    Genre = request.Genre,
                    PublishDate = request.PublishDate
                };

                _context.Books.Add(book);
                await _context.SaveChangesAsync();
            }

            var existingUserBook = await _context.UserBooks
                .FirstOrDefaultAsync(x =>
                    x.UserId == request.UserId &&
                    x.BookId == book.Id);

            if (existingUserBook == null)
            {
                var userBook = new UserBook
                {
                    UserId = request.UserId,
                    BookId = book.Id,
                    IsRead = false,
                    IsOwned = true,
                    IsFavourite = false
                };

                _context.UserBooks.Add(userBook);
            }
            else
            {
                existingUserBook.IsOwned = true;
            }

            await _context.SaveChangesAsync();

            return Ok(book);
        }

        [HttpPost("rate")]
        public async Task<IActionResult> RateBook(RateBookRequest request)
        {
            var userBook = await _context.UserBooks
                .FirstOrDefaultAsync(x =>
                    x.UserId == request.UserId &&
                    x.BookId == request.BookId);

            if (userBook == null)
            {
                return NotFound("Book must be on your shelf before rating or reviewing it.");
            }

            var isNewReview =
                string.IsNullOrWhiteSpace(userBook.ReviewText) &&
                !string.IsNullOrWhiteSpace(request.ReviewText);

            userBook.Rating = request.Rating;
            userBook.ReviewText = request.ReviewText;

            if (isNewReview)
            {
                _activityService.RecordReviewed(request.UserId, userBook.Id);
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                userBook.Id,
                userBook.Rating,
                userBook.ReviewText
            });
        }

        [HttpPost("favourite")]
        public async Task<IActionResult> SetFavourite(SetFavouriteRequest request)
        {
            var userBook = await _context.UserBooks
                .FirstOrDefaultAsync(x =>
                    x.UserId == request.UserId &&
                    x.BookId == request.BookId);

            if (userBook == null)
            {
                return NotFound("Book must be on your shelf before favouriting it.");
            }

            if (request.IsFavourite && !userBook.IsFavourite)
            {
                var favouriteCount = await _context.UserBooks
                    .CountAsync(x => x.UserId == request.UserId && x.IsFavourite);

                if (favouriteCount >= MaxFavourites)
                {
                    return BadRequest($"You can only have {MaxFavourites} favourites. Remove one first.");
                }
            }

            userBook.IsFavourite = request.IsFavourite;
            await _context.SaveChangesAsync();

            return Ok(new
            {
                userBook.Id,
                userBook.IsFavourite
            });
        }

        [HttpGet("rating/{bookId}")]
        public async Task<IActionResult> GetAverageRating(int bookId)
        {
            var ratings = await _context.UserBooks
                .Where(x => x.BookId == bookId && x.Rating != null)
                .Select(x => x.Rating!.Value)
                .ToListAsync();

            return Ok(new
            {
                averageRating = ratings.Count > 0 ? ratings.Average() : (double?)null,
                ratingCount = ratings.Count
            });
        }
    }
}