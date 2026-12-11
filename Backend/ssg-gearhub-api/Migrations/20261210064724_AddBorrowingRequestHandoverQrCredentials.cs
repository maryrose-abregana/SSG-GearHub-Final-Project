using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ssg_gearhub_api.Migrations
{
    /// <inheritdoc />
    public partial class AddBorrowingRequestHandoverQrCredentials : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ReleaseMethod",
                table: "BorrowingRequests",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "BorrowingRequestQrCredentials",
                columns: table => new
                {
                    CredentialId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    RequestId = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    TokenHash = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    GeneratedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ExpiresAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ConsumedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true),
                    InvalidatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "rowversion", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BorrowingRequestQrCredentials", x => x.CredentialId);
                    table.ForeignKey(
                        name: "FK_BorrowingRequestQrCredentials_BorrowingRequests_RequestId",
                        column: x => x.RequestId,
                        principalTable: "BorrowingRequests",
                        principalColumn: "RequestId",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_BorrowingRequestQrCredentials_RequestId",
                table: "BorrowingRequestQrCredentials",
                column: "RequestId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_BorrowingRequestQrCredentials_TokenHash",
                table: "BorrowingRequestQrCredentials",
                column: "TokenHash",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "BorrowingRequestQrCredentials");

            migrationBuilder.DropColumn(
                name: "ReleaseMethod",
                table: "BorrowingRequests");
        }
    }
}
