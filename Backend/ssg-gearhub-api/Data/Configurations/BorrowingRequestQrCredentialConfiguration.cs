using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Data.Configurations
{
    public class BorrowingRequestQrCredentialConfiguration
        : IEntityTypeConfiguration<BorrowingRequestQrCredential>
    {
        public void Configure(EntityTypeBuilder<BorrowingRequestQrCredential> builder)
        {
            builder.HasKey(credential => credential.CredentialId);

            builder.Property(credential => credential.RequestId)
                .IsRequired()
                .HasMaxLength(50);

            builder.Property(credential => credential.TokenHash)
                .IsRequired()
                .HasMaxLength(64);

            builder.Property(credential => credential.GeneratedAtUtc)
                .IsRequired();

            builder.Property(credential => credential.ExpiresAtUtc)
                .IsRequired();

            builder.Property(credential => credential.RowVersion)
                .IsRowVersion();

            builder.HasOne<BorrowingRequest>()
                .WithOne()
                .HasForeignKey<BorrowingRequestQrCredential>(credential => credential.RequestId)
                .OnDelete(DeleteBehavior.Restrict);

            // One row per request supports rotation by replacing its hash and expiry.
            builder.HasIndex(credential => credential.RequestId)
                .IsUnique();

            builder.HasIndex(credential => credential.TokenHash)
                .IsUnique();
        }
    }
}
