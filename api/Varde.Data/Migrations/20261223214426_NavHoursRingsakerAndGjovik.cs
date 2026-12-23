using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Varde.Data.Migrations
{
    /// <inheritdoc />
    public partial class NavHoursRingsakerAndGjovik : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 39,
                column: "OpeningHours",
                value: "Drop-in mandag, onsdag og fredag 09:00–11:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 40,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "The Nav office for people living in Gjøvik, offering support with money, work, housing and social services. You can come without an appointment during drop-in hours, or book a time in advance.", "Drop-in Monday, Wednesday and Friday 09:00–11:00. Phone hours weekdays 09:00–15:00" });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 45,
                column: "OpeningHours",
                value: "Drop-in mandag og onsdag 12:00–13:00, fredag 10:00–11:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 46,
                column: "OpeningHours",
                value: "Drop-in Monday and Wednesday 12:00–13:00, Friday 10:00–11:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 20,
                columns: new[] { "Address", "LastVerified", "Website" },
                values: new object[] { "Parkgata 10 A, 2821 Gjøvik", new DateOnly(2026, 12, 23), "https://www.nav.no/kontor/nav-gjovik" });

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 101,
                column: "LastVerified",
                value: new DateOnly(2026, 12, 23));
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 39,
                column: "OpeningHours",
                value: "Hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 40,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "The Nav office for people living in Gjøvik, offering support with money, work, housing and social services. You can drop in during open hours or book an appointment.", "Weekdays 09:00–15:00" });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 45,
                column: "OpeningHours",
                value: "Mandag 12:00–14:00, onsdag 12:00–14:00, fredag 10:00–12:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 46,
                column: "OpeningHours",
                value: "Monday 12:00–14:00, Wednesday 12:00–14:00, Friday 10:00–12:00");

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 20,
                columns: new[] { "Address", "LastVerified", "Website" },
                values: new object[] { "Parkgata 10 A, 2815 Gjøvik", new DateOnly(2026, 8, 13), "https://www.nav.no" });

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 101,
                column: "LastVerified",
                value: new DateOnly(2026, 8, 13));
        }
    }
}
