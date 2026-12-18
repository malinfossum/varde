using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Varde.Data.Migrations
{
    /// <inheritdoc />
    public partial class Rows15And18WebsiteDetailPages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 15,
                column: "Website",
                value: "https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/rask-psykisk-helsehjelp/informasjon-om-rask-psykisk-helsehjelp/");

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 18,
                column: "Website",
                value: "https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/kontaktinformasjon/");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 15,
                column: "Website",
                value: "https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/");

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 18,
                column: "Website",
                value: "https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/");
        }
    }
}
