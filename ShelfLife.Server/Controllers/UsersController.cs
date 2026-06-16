using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Data;

namespace ShelfLife.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly ShelfLifeDbContext _context;

        public UsersController(ShelfLifeDbContext context)
        {
            _context = context;
        }

        [HttpGet("search")]
        public async Task<IActionResult> SearchUsers(string query)
        {
            var users = await _context.Users
                .Where(x => x.UserName.Contains(query))
                .Select(x => new
                {
                    x.Id,
                    x.UserName,
                    x.ProfileImageUrl
                })
                .ToListAsync();

            return Ok(users);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetUser(string id)
        {
            var user = await _context.Users
                .Where(x => x.Id == id)
                .Select(x => new
                {
                    x.Id,
                    x.UserName,
                    x.Bio,
                    x.ProfileImageUrl
                })
                .FirstOrDefaultAsync();

            if (user == null)
            {
                return NotFound();
            }

            return Ok(user);
        }
    }
}