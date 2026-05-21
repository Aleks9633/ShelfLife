using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace ShelfLife.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BooksController : ControllerBase
    {
        [HttpGet("search")]
        public async Task<IActionResult> SearchBooks(string query)
        {
            using HttpClient client = new HttpClient();

            string url = $"https://openlibrary.org/search.json?q={Uri.EscapeDataString(query)}&limit=5";

            var response = await client.GetAsync(url);

            string result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                return StatusCode((int)response.StatusCode, result);
            }

            return Content(result, "application/json");
        }
    }
}
