using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace projet_dotnet.Migrations
{
    public partial class StoreUserRoleAsText : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Create a temporary text column
            migrationBuilder.AddColumn<string>(
                name: "Role_New",
                table: "Users",
                type: "nvarchar(max)",
                nullable: true);

            // Convert existing numeric roles into their names
            migrationBuilder.Sql(@"
                UPDATE Users
                SET Role_New = CASE Role
                    WHEN 0 THEN 'Buyer'
                    WHEN 1 THEN 'Seller'
                    WHEN 2 THEN 'Admin'
                    ELSE 'Buyer'
                END;
            ");

            // Replace the old numeric column
            migrationBuilder.DropColumn(
                name: "Role",
                table: "Users");

            migrationBuilder.RenameColumn(
                name: "Role_New",
                table: "Users",
                newName: "Role");

            migrationBuilder.AlterColumn<string>(
                name: "Role",
                table: "Users",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Role_Old",
                table: "Users",
                type: "int",
                nullable: true);

            migrationBuilder.Sql(@"
                UPDATE Users
                SET Role_Old = CASE Role
                    WHEN 'Buyer' THEN 0
                    WHEN 'Seller' THEN 1
                    WHEN 'Admin' THEN 2
                    ELSE 0
                END;
            ");

            migrationBuilder.DropColumn(
                name: "Role",
                table: "Users");

            migrationBuilder.RenameColumn(
                name: "Role_Old",
                table: "Users",
                newName: "Role");

            migrationBuilder.AlterColumn<int>(
                name: "Role",
                table: "Users",
                type: "int",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);
        }
    }
}