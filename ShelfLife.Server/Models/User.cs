using Microsoft.AspNetCore.Identity;
using System.Reflection;

namespace ShelfLife.Server.Models
{
    public class User : IdentityUser
    {
        // IdentityUser type already includes Id, UserName, Email, PasswordHash properties

        // Profile Information
        public string? Bio { get; set; }
        public string? ProfileImageUrl { get; set; }
        public string? Location { get; set; }
        public DateTime AccountCreationDate { get; set; } = DateTime.UtcNow;

        // Community Features
        public int BooksSoldCount { get; set; } = 0;
        public int BooksBoughtCount { get; set; } = 0;
        public int TradesCompletedCount { get; set; } = 0;
        public int ForumPostsCount { get; set; } = 0;

        // Navigation Properties
        public ICollection<Listing> Listings { get; set; }
            = new List<Listing>();
        //public ICollection<UserAchievement> Achievements { get; set; }
        //    = new List<UserAchievement>();
        //public ICollection<ForumPost> ForumPosts { get; set; }
        //    = new List<ForumPost>();
        //public ICollection<TradeProposal> TradeProposals { get; set; }
        //    = new List<TradeProposal>();
    }
}