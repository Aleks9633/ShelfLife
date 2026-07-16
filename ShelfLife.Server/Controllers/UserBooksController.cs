using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Data;
using ShelfLife.Server.Models;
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
    }

    [ApiController]
    [Route("api/[controller]")]
    public class UserBooksController : ControllerBase
    {
        private readonly ShelfLifeDbContext _context;

        public UserBooksController(ShelfLifeDbContext context)
        {
            _context = context;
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
            }
            else
            {
                existingUserBook.IsRead = true;
            }

            await _context.SaveChangesAsync();

            return Ok();
        }

        [HttpGet("read/{userId}")]
        public async Task<IActionResult> GetReadBooks(string userId)
        {
            var readBooks = await _context.UserBooks
                .Include(x => x.Book)
                .Where(x =>
                    x.UserId == userId &&
                    x.IsRead)
                .Select(x => x.Book)
                .ToListAsync();

            return Ok(readBooks);
        }

        [HttpGet("owned/{userId}")]
        public async Task<IActionResult> GetOwnedBooks(string userId)
        {
            var ownedBooks = await _context.UserBooks
                .Include(x => x.Book)
                .Where(x =>
                    x.UserId == userId &&
                    x.IsOwned)
                .Select(x => x.Book)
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
                    CoverImageUrl = request.CoverImageUrl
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
            }
            else
            {
                existingUserBook.IsRead = true;
            }

            await _context.SaveChangesAsync();

            return Ok(book);
        }

        [HttpGet("favourites/{userId}")]
        public async Task<IActionResult> GetFavouriteBooks(string userId)
        {
            var favouriteBooks = await _context.UserBooks
                .Include(x => x.Book)
                .Where(x =>
                    x.UserId == userId &&
                    x.IsFavourite)
                .Select(x => x.Book)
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
                    CoverImageUrl = request.CoverImageUrl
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

    }
}