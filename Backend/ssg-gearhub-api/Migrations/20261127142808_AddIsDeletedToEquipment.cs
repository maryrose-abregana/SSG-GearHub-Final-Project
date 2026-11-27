using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ssg_gearhub_api.Migrations
{
    /// <inheritdoc />
    public partial class AddIsDeletedToEquipment : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "Equipment",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Equipment");
        }
    }
}
