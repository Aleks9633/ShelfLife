using System;
using Microsoft.EntityFrameworkCore;
using ShelfLife.Server.Data;

namespace ShelfLife.Tests
{
    internal static class TestHelpers
    {
        public static ShelfLifeDbContext CreateInMemoryContext(string dbName = null)
        {
            var options = new DbContextOptionsBuilder<ShelfLifeDbContext>()
                .UseInMemoryDatabase(dbName ?? Guid.NewGuid().ToString())
                .Options;

            return new ShelfLifeDbContext(options);
        }
    }
}
