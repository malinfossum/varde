using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Varde.Data.Migrations
{
    /// <inheritdoc />
    public partial class NavLillehammer : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Resources",
                columns: new[] { "Id", "Address", "ChatUrl", "Cost", "CreatedAt", "Email", "IsAlwaysOpen", "IsLowThreshold", "IsNational", "LastVerified", "MunicipalityId", "Name", "ParentId", "Phone", "PhoneMenuOption", "UpdatedAt", "Website" },
                values: new object[] { 365, "Elvegata 19, 2609 Lillehammer", null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 23), 2, "Nav Lillehammer-regionen", null, "55 55 33 33", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.nav.no/kontor/nav-lillehammer-regionen" });

            migrationBuilder.InsertData(
                table: "ResourceCategories",
                columns: new[] { "CategoryId", "ResourceId" },
                values: new object[,]
                {
                    { 1, 365 },
                    { 2, 365 },
                    { 7, 365 }
                });

            migrationBuilder.InsertData(
                table: "ResourceTranslations",
                columns: new[] { "Id", "CostNote", "Description", "LanguageCode", "OpeningHours", "ResourceId" },
                values: new object[,]
                {
                    { 313, null, "Nav-kontoret for Lillehammer og Øyer. Her får du hjelp med blant annet økonomisk sosialhjelp, arbeid og økonomi- og gjeldsrådgivning. Har du ikke et sted å sove det neste døgnet, hjelper Nav deg med å finne et midlertidig sted å bo. Du kan komme uten avtale i drop-in-tiden, eller ringe og avtale time. Drop-in-tidene gjelder Elvegata 19 i Lillehammer. Kontoret har også et mottak på Tretten i Øyer (Kongsvegen 1553). Ring og avtal time før du drar dit.", "nb", "Drop-in mandag–torsdag 12:00–14:00 og fredag 10:00–12:00. Telefontid hverdager 09:00–15:00", 365 },
                    { 314, null, "The Nav office for Lillehammer and Øyer. It can help with financial assistance, work, and money and debt advice, among other things. If you have nowhere to sleep for the next 24 hours, Nav helps you find a temporary place to stay. You can come without an appointment during drop-in hours, or call to book a time. The drop-in hours are for Elvegata 19 in Lillehammer. The office also has a reception in Tretten in Øyer (Kongsvegen 1553). Call and book a time before you go there.", "en", "Drop-in Monday–Thursday 12:00–14:00 and Friday 10:00–12:00. Phone hours weekdays 09:00–15:00", 365 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 1, 365 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 2, 365 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 7, 365 });

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 313);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 314);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 365);
        }
    }
}
