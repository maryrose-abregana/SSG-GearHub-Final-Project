using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ssg_gearhub_api.Migrations
{
    /// <inheritdoc />
    public partial class AddUniquePenaltyRequestId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Penalties_RequestId",
                table: "Penalties");

            migrationBuilder.CreateIndex(
                name: "IX_Penalties_RequestId",
                table: "Penalties",
                column: "RequestId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Penalties_RequestId",
                table: "Penalties");

            migrationBuilder.CreateIndex(
                name: "IX_Penalties_RequestId",
                table: "Penalties",
                column: "RequestId");
        }
    }
}
