using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Data;
using ShelfLife.Server.Models;
using ShelfLife.Server.Services;

namespace ShelfLife.Server.Controllers
{
    public class CreateTradeListingRequest
    {
        public int UserBookId { get; set; }
        public string Condition { get; set; }
        public string? DesiredBookTitle { get; set; }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class ListingsController : ControllerBase
    {
        private readonly ShelfLifeDbContext _context;
        private readonly ActivityService _activityService;

        public ListingsController(ShelfLifeDbContext context, ActivityService activityService)
        {
            _context = context;
            _activityService = activityService;
        }

        [HttpPost("trade")]
        public async Task<IActionResult> CreateTradeListing(CreateTradeListingRequest request)
        {
            var userBook = await _context.UserBooks
                .Include(x => x.Book)
                .FirstOrDefaultAsync(x => x.Id == request.UserBookId);

            if (userBook == null)
            {
                return NotFound("UserBook not found.");
            }

            if (!userBook.IsOwned)
            {
                return BadRequest("User must own the book before listing it for trade.");
            }

            var listing = new Listing
            {
                UserBookId = request.UserBookId,
                ListingType = "Trade",
                Price = null,
                Condition = request.Condition,
                DesiredBookTitle = request.DesiredBookTitle,
                IsAvailable = true,
                ListingCreationDate = DateTime.UtcNow
            };

            _context.Listings.Add(listing);
            await _context.SaveChangesAsync();

            _activityService.RecordListedForTrade(userBook.UserId, listing.Id);
            await _context.SaveChangesAsync();

            return Ok(listing);
        }

        [HttpGet("trade/{currentUserId}")]
        public async Task<IActionResult> GetTradeListings(string currentUserId)
        {
            var listings = await _context.Listings
                .Include(x => x.UserBook)
                    .ThenInclude(x => x.Book)
                .Include(x => x.UserBook)
                    .ThenInclude(x => x.User)
                .Where(x =>
                    x.ListingType == "Trade" &&
                    x.IsAvailable &&
                    x.UserBook.UserId != currentUserId)
                .ToListAsync();

            return Ok(listings);
        }
    }
}