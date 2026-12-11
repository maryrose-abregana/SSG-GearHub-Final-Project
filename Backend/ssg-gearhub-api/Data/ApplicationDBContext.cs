using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data.Configurations;
using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(
            DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // Database tables
        public DbSet<User> Users { get; set; }
        public DbSet<Equipment> Equipment { get; set; }
        public DbSet<BorrowingRequest> BorrowingRequests { get; set; }
        public DbSet<Penalty> Penalties { get; set; }
        public DbSet<Feedback> Feedbacks { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<NotificationPreference> NotificationPreferences { get; set; }
        public DbSet<BorrowingRequestQrCredential> BorrowingRequestQrCredentials { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.ApplyConfiguration(new BorrowingRequestQrCredentialConfiguration());

            // USERS
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(u => u.StudentId)
                .IsUnique()
                .HasFilter("[StudentId] IS NOT NULL");

            // EQUIPMENT
            modelBuilder.Entity<Equipment>()
                .HasKey(e => e.EquipmentId);

            // BORROWING REQUESTS
            modelBuilder.Entity<BorrowingRequest>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(b => b.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<BorrowingRequest>()
                .HasOne<Equipment>()
                .WithMany()
                .HasForeignKey(b => b.EquipmentId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<BorrowingRequest>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(b => b.ReleasedByAdminId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<BorrowingRequest>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(b => b.ReviewedByAdminId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<BorrowingRequest>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(b => b.ReceivedByAdminId)
                .OnDelete(DeleteBehavior.Restrict);

            // PENALTIES
            modelBuilder.Entity<Penalty>()
                .HasIndex(p => p.RequestId)
                .IsUnique();

            modelBuilder.Entity<Penalty>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(p => p.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Penalty>()
                .HasOne<BorrowingRequest>()
                .WithMany()
                .HasForeignKey(p => p.RequestId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Penalty>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(p => p.AssessedByAdminId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Penalty>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(p => p.ResolvedByAdminId)
                .OnDelete(DeleteBehavior.Restrict);

            // FEEDBACK
            modelBuilder.Entity<Feedback>()
                .HasIndex(f => f.RequestId)
                .IsUnique();

            modelBuilder.Entity<Feedback>()
                .HasOne<BorrowingRequest>()
                .WithOne()
                .HasForeignKey<Feedback>(f => f.RequestId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Feedback>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(f => f.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Feedback>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(f => f.ReviewedByAdminId)
                .OnDelete(DeleteBehavior.Restrict);

            // NOTIFICATIONS
            modelBuilder.Entity<Notification>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(n => n.UserId)
                .OnDelete(DeleteBehavior.Restrict);

                modelBuilder.Entity<Notification>()
                .Property(n => n.Message)
                .HasColumnType("nvarchar(max)");

            // NOTIFICATION PREFERENCES
            modelBuilder.Entity<NotificationPreference>()
                .HasOne<User>()
                .WithOne()
                .HasForeignKey<NotificationPreference>(p => p.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
