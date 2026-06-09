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
                .ToListAsync();

            return Ok(ownedBooks);
        }
    }
}