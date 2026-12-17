using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Varde.Data.Migrations
{
    /// <inheritdoc />
    public partial class SeedTimesTakeAColon : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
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
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 47,
                column: "OpeningHours",
                value: "Kan kontaktes i tidsrommet 08:00–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 48,
                column: "OpeningHours",
                value: "Reachable between 08:00 and 15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 49,
                column: "OpeningHours",
                value: "Hverdager 08:00–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 50,
                column: "OpeningHours",
                value: "Weekdays 08:00–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 51,
                column: "OpeningHours",
                value: "Selvbetjent mottak mandag, tirsdag, torsdag og fredag 09:00–14:30 og onsdag 12:00–14:30; betjent mottak onsdag 09:00–12:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 52,
                column: "OpeningHours",
                value: "Self-service reception Monday, Tuesday, Thursday and Friday 09:00–14:30 and Wednesday 12:00–14:30; staffed reception Wednesday 09:00–12:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 53,
                column: "OpeningHours",
                value: "Telefontid hverdager 09:00–15:00 (stengt 11:00–11:45)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 54,
                column: "OpeningHours",
                value: "Phone hours weekdays 09:00–15:00 (closed 11:00–11:45)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 55,
                column: "OpeningHours",
                value: "Hverdager til 15:30 (16:00 fredag) settes over til Stangehjelpa");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 56,
                column: "OpeningHours",
                value: "Weekdays until 15:30 (16:00 on Fridays) the call goes through to Stangehjelpa");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 57,
                column: "OpeningHours",
                value: "Vakttelefon mandag–fredag 08:30–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 58,
                column: "OpeningHours",
                value: "Duty phone Monday–Friday 08:30–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 61,
                column: "OpeningHours",
                value: "Mandag, onsdag og fredag 09:00–15:00; tirsdag og torsdag 09:00–13:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 62,
                column: "OpeningHours",
                value: "Monday, Wednesday and Friday 09:00–15:00; Tuesday and Thursday 09:00–13:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 63,
                column: "OpeningHours",
                value: "Krisetelefon mandag – fredag kl. 08:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 64,
                column: "OpeningHours",
                value: "Crisis line Monday – Friday 08:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 65,
                column: "OpeningHours",
                value: "Mandag - fredag kl. 08:00–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 66,
                column: "OpeningHours",
                value: "Monday - Friday 08:00–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 67,
                column: "OpeningHours",
                value: "kl. 08:00–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 68,
                column: "OpeningHours",
                value: "08:00–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 69,
                column: "OpeningHours",
                value: "Telefontid hverdager kl. 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 70,
                column: "OpeningHours",
                value: "Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 71,
                column: "OpeningHours",
                value: "Mandag - fredag kl. 08:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 72,
                column: "OpeningHours",
                value: "Monday - Friday 08:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 75,
                column: "OpeningHours",
                value: "Mandag – fredag kl. 07:30–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 76,
                column: "OpeningHours",
                value: "Monday – Friday 07:30–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 81,
                column: "OpeningHours",
                value: "Mandag - fredag, kl. 08:00–15:45 (15. september - 14. mai); mandag - fredag, kl. 08:00–15:00 (15. mai - 14. september)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 82,
                column: "OpeningHours",
                value: "Monday - Friday 08:00–15:45 (15 September - 14 May); Monday - Friday 08:00–15:00 (15 May - 14 September)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 85,
                column: "OpeningHours",
                value: "Åpent alle dager, hele året, kl. 14:00–22:00 (jule- og sommerferie 16:00–22:00)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 86,
                column: "OpeningHours",
                value: "Open every day, all year, 14:00–22:00 (16:00–22:00 during the Christmas and summer holidays)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 89,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 90,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 91,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 92,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 93,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 94,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 95,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 96,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 97,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 98,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 99,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 100,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 101,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 102,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 103,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 104,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 105,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "Nav-kontoret for deg som bor i bydel Sagene, med hjelp til økonomisk sosialhjelp, arbeid, bolig og andre sosiale tjenester. Hver onsdag er det drop-in for økonomirådgivning kl. 09:00–11:00.", "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00. Drop-in økonomirådgivning onsdager 09:00–11:00" });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 106,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "The Nav office for people living in the Sagene district, with help on financial assistance, work, housing and other social services. Every Wednesday there is a drop-in for money advice, 09:00–11:00.", "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00. Money-advice drop-in Wednesdays 09:00–11:00" });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 107,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 108,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 109,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 110,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 111,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 112,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 113,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 114,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 115,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 116,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 117,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 118,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11:00–15:00. Phone hours weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 121,
                column: "OpeningHours",
                value: "Chat tirsdag 12:00–20:00 og fredag 12:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 122,
                column: "OpeningHours",
                value: "Chat Tuesday 12:00–20:00 and Friday 12:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 125,
                column: "OpeningHours",
                value: "Telefontid mandag–fredag 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 126,
                column: "OpeningHours",
                value: "Phone hours Monday–Friday 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 139,
                column: "OpeningHours",
                value: "Mandag–fredag 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 140,
                column: "OpeningHours",
                value: "Monday–Friday 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 141,
                column: "OpeningHours",
                value: "Hverdager 09:00–14:30, søndager 11:00–13:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 142,
                column: "OpeningHours",
                value: "Weekdays 09:00–14:30, Sundays 11:00–13:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 143,
                column: "OpeningHours",
                value: "Telefon hverdager 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 144,
                column: "OpeningHours",
                value: "Phone weekdays 09:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 161,
                column: "OpeningHours",
                value: "Åpent 08:15–15:30, telefontid 08:30–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 162,
                column: "OpeningHours",
                value: "Open 08:15–15:30, phone hours 08:30–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 163,
                column: "OpeningHours",
                value: "08:30–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 164,
                column: "OpeningHours",
                value: "08:30–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 165,
                column: "OpeningHours",
                value: "08:30–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 166,
                column: "OpeningHours",
                value: "08:30–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 167,
                column: "OpeningHours",
                value: "08:30–15:30. Telefontider 08:30–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 168,
                column: "OpeningHours",
                value: "08:30–15:30. Phone hours 08:30–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 191,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "Møteplass i Hamar sentrum som kobler folk i nærmiljøet, med grupper, kafeer og tjenester. Her holder blant annet Skeiv kafé ungdom (onsdager 18:00–21:00) til, for 13 til 19 år.", "Man-tor kl. 10:00–15:00; Fre kl. 10:00–13:00" });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 192,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "A meeting place in central Hamar that connects people locally, with groups, cafés and services. Skeiv kafé for young people (Wednesdays 18:00–21:00) is held here, for ages 13 to 19.", "Monday to Thursday 10:00–15:00; Friday 10:00–13:00" });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 193,
                column: "OpeningHours",
                value: "Mandag og onsdag klokka 14:30–21:30. Fredag klokka 14:30–22:00. Lørdag klokka 16:00–22:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 194,
                column: "OpeningHours",
                value: "Monday and Wednesday 14:30–21:30. Friday 14:30–22:00. Saturday 16:00–22:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 195,
                column: "OpeningHours",
                value: "Tirsdag og torsdag: kl. 10:00–14:30. Onsdag: stengt. Mandag og fredag: kl. 09:00–15:00 (brukerutstyr).");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 196,
                column: "OpeningHours",
                value: "Tuesday and Thursday: 10:00–14:30. Wednesday: closed. Monday and Friday: 09:00–15:00 (user equipment).");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 197,
                column: "OpeningHours",
                value: "hver onsdag kl. 12:00–16:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 198,
                column: "OpeningHours",
                value: "every Wednesday 12:00–16:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 199,
                column: "OpeningHours",
                value: "Mandag til fredag: 08:00–16:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 200,
                column: "OpeningHours",
                value: "Monday to Friday: 08:00–16:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 205,
                column: "OpeningHours",
                value: "Man., tors. og fred.: kl. 13:00–18:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 206,
                column: "OpeningHours",
                value: "Monday, Thursday and Friday: 13:00–18:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 207,
                column: "OpeningHours",
                value: "Onsdager og torsdager kl. 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 208,
                column: "OpeningHours",
                value: "Wednesdays and Thursdays 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 209,
                column: "OpeningHours",
                value: "Mandag og onsdag klokka 17:30–21:00, fredag klokka 18:00–23:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 210,
                column: "OpeningHours",
                value: "Monday and Wednesday 17:30–21:00, Friday 18:00–23:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 211,
                column: "OpeningHours",
                value: "Åpen mandag, tirsdag og torsdag klokka 18:00–22:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 212,
                column: "OpeningHours",
                value: "Open Monday, Tuesday and Thursday 18:00–22:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 213,
                column: "OpeningHours",
                value: "hver onsdag kl. 16:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 215,
                column: "OpeningHours",
                value: "Hver lørdag kl. 09:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 217,
                column: "OpeningHours",
                value: "Mandag og fredag: kl. 09:30–15:00; Onsdager: kl. 09:30–15:00, denne dagen er det tur kl. 11:30–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 218,
                column: "OpeningHours",
                value: "Monday and Friday: 09:30–15:00; Wednesday: 09:30–15:00, on this day there is a trip 11:30–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 219,
                column: "OpeningHours",
                value: "Mandager og torsdager kl. 11:00–13:00 hele året");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 220,
                column: "OpeningHours",
                value: "Mondays and Thursdays 11:00–13:00 all year");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 221,
                column: "OpeningHours",
                value: "Vår kjernetid er fra mandag til torsdag kl. 10:00–14:00. Fredag kl. 10:00–13:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 222,
                column: "OpeningHours",
                value: "Our core hours are Monday to Thursday 10:00–14:00. Friday 10:00–13:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 223,
                column: "OpeningHours",
                value: "Onsdagstreffen: Onsdager (kl. 10:30 for trim) kl. 11:00–13:00; Barnas Røde Kors: Onsdager 18:00–19:30; Norsktrening: Tirsdager 17:00–19:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 224,
                column: "OpeningHours",
                value: "Onsdagstreffen: Wednesdays (10:30 for exercise) 11:00–13:00; Barnas Røde Kors: Wednesdays 18:00–19:30; Norsktrening: Tuesdays 17:00–19:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 225,
                column: "OpeningHours",
                value: "Mandag til fredag 12:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 226,
                column: "OpeningHours",
                value: "Monday to Friday 12:00–15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 227,
                column: "OpeningHours",
                value: "Mandag – fredag kl. 08:00–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 228,
                column: "OpeningHours",
                value: "Monday – Friday 08:00–15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 229,
                column: "Description",
                value: "Frivilligsentralen i Gjøvik sentrum er en møteplass som formidler kontakt mellom folk i lokalmiljøet. Faste tilbud er blant annet Globus kafé (mandag, tirsdag, onsdag og fredag kl. 11:00–15:00 og torsdager kl. 11:00–13:00), Kaffetreff på Sørbyen omsorgssenter (torsdager kl. 11:00–13:00, kaffe og vaffel 30 kr, ingen påmelding), Strikkekafé (mandager på like uker kl. 11:00–14:00, servering 20 kr), Turgruppa (tirsdager fra kl. 11:00), Kom og spis (onsdager, 120 kr, krever påmelding) og gratis advokathjelp annenhver onsdag kl. 18:00–20:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 230,
                column: "Description",
                value: "The volunteer center in central Gjøvik is a meeting place that connects people in the local community. Regular offers include Globus café (Monday, Tuesday, Wednesday and Friday 11:00–15:00 and Thursdays 11:00–13:00), a coffee meeting at Sørbyen care center (Thursdays 11:00–13:00, coffee and waffle 30 kr, no sign-up), a knitting café (Mondays in even weeks 11:00–14:00, refreshments 20 kr), a walking group (Tuesdays from 11:00), Kom og spis (Wednesdays, 120 kr, sign-up required) and free legal advice every other Wednesday 18:00–20:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 231,
                column: "OpeningHours",
                value: "Mandager: 11:00–13:30 Torsdager: 10:00–13:00 Søndager: 11:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 232,
                column: "OpeningHours",
                value: "Mondays: 11:00–13:30 Thursdays: 10:00–13:00 Sundays: 11:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 233,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "Værested og kafé for alle, særlig for deg som er ensom, innvandrer eller har en åndelig lengsel. Det er blant annet kreativ kafé og baby- og småbarnskafé på torsdager, kulturkafé annenhver torsdag og FredagsPULS annenhver fredag. På samme adresse holder Frelsesarmeen også Åpent Hus Velferd annenhver mandag kl. 10:00–12:00, et treffpunkt uten krav og forventninger for folk bosatt i Gjøvik, Vestre Toten og Østre Toten. Der kan du bli med på dagsturer, sang og musikk og kurs i selvhjelp, få hjelp med jobbsøknader og bruke PC, og det finnes en gratis samtale- og veiledningstjeneste.", "Onsdag og fredag kl. 11:00–15:00. Torsdag kl. 11:00–18:00 de torsdagene det er Kulturkafé. Ellers til kl. 15:00." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 234,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "A drop-in place and café open to everyone, especially people who are lonely, immigrants or have a spiritual longing. It has a creative café and a baby and toddler café on Thursdays, a culture café every other Thursday and FredagsPULS every other Friday. At the same address Frelsesarmeen also runs Åpent Hus Velferd every other Monday 10:00–12:00, a meeting point without demands or expectations for people living in Gjøvik, Vestre Toten and Østre Toten. You can join day trips, singing and music and self-help courses, get help with job applications and use a PC, and there is a free conversation and guidance service.", "Wednesday and Friday 11:00–15:00. Thursday 11:00–18:00 on the Thursdays with a culture café, otherwise until 15:00." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 235,
                column: "OpeningHours",
                value: "Mandag Stengt, Tirsdag 14:00–18:00, Onsdag 14:00–18:00, Torsdag 14:00–21:00, Fredag Stengt, Lørdag-søndag Stengt");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 236,
                column: "OpeningHours",
                value: "Monday closed, Tuesday 14:00–18:00, Wednesday 14:00–18:00, Thursday 14:00–21:00, Friday closed, Saturday-Sunday closed");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 237,
                column: "OpeningHours",
                value: "Onsdag: 11:00–18:00 Kjøkkenet stenger kl. 17:30 Torsdag: 11:00–16:00 Kjøkkenet stenger kl. 15:30 Fredag: 11:00–16:00 Kjøkkenet stenger kl. 15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 238,
                column: "OpeningHours",
                value: "Wednesday: 11:00–18:00 the kitchen closes at 17:30 Thursday: 11:00–16:00 the kitchen closes at 15:30 Friday: 11:00–16:00 the kitchen closes at 15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 239,
                column: "OpeningHours",
                value: "hver tirsdag etter skoletid mellom 14:30 og 16:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 240,
                column: "OpeningHours",
                value: "every Tuesday after school between 14:30 and 16:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 241,
                column: "OpeningHours",
                value: "Tidspunkt: 10:00–14:00 (unntatt tirsdag 17:00–19:00)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 242,
                column: "OpeningHours",
                value: "Time: 10:00–14:00 (except Tuesday 17:00–19:00)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 243,
                column: "OpeningHours",
                value: "Tirsdag kl. 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 244,
                column: "OpeningHours",
                value: "Tuesday 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 247,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "Frivilligsentral i Moelv med faste møter som Tirsdagskafé hver tirsdag kl. 11:00–13:00 og Strikkekafé og Hobbytreff hver torsdag kl. 11:00–13:00. Alle er velkommen, og kaffe, vafler og rundstykker selges i kafeen.", "Mandag til fredag er vår kjernetiden kl. 10:00–14:00." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 248,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "A volunteer center in Moelv with regular meetings such as the Tuesday café every Tuesday 11:00–13:00 and a knitting café and hobby meeting every Thursday 11:00–13:00. Everyone is welcome, and coffee, waffles and rolls are sold at the café.", "Monday to Friday is our core time, 10:00–14:00." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 249,
                column: "OpeningHours",
                value: "Tirsdager kl. 18:00–20:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 250,
                column: "OpeningHours",
                value: "Tuesdays 18:00–20:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 251,
                column: "OpeningHours",
                value: "Ukentlig kl. 11:00–13:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 252,
                column: "OpeningHours",
                value: "Weekly 11:00–13:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 253,
                column: "OpeningHours",
                value: "Allaktivitetshuset: mandag-fredag 09:00–15:00, Kjernetid (10:00–14:00). Loppa: mandag, onsdag, fredag 10:00–14:00. Sykkelverkstedet: mandag, onsdag, torsdag 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 254,
                column: "OpeningHours",
                value: "Activity house: Monday to Friday 09:00–15:00, core hours 10:00–14:00. The second-hand shop Loppa: Monday, Wednesday, Friday 10:00–14:00. The bike workshop: Monday, Wednesday, Thursday 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 255,
                column: "OpeningHours",
                value: "Mandag - torsdag kl. 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 256,
                column: "OpeningHours",
                value: "Monday to Thursday 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 257,
                column: "OpeningHours",
                value: "Mandag 15:00–21:00, Torsdag 15:00–21:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 258,
                column: "OpeningHours",
                value: "Monday 15:00–21:00, Thursday 15:00–21:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 259,
                column: "OpeningHours",
                value: "Mandag 14:00–21:00, Tirsdag 14:00–21:00, Onsdag 17:00–20:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 260,
                column: "OpeningHours",
                value: "Monday 14:00–21:00, Tuesday 14:00–21:00, Wednesday 17:00–20:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 261,
                column: "OpeningHours",
                value: "mandag til fredag kl. 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 262,
                column: "OpeningHours",
                value: "Monday to Friday 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 265,
                column: "OpeningHours",
                value: "Hver onsdag er det tilbud om fysisk aktivitet i Løtenhallen kl. 14:00–15:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 266,
                column: "OpeningHours",
                value: "Every Wednesday there is physical activity in Løtenhallen, 14:00–15:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 269,
                column: "OpeningHours",
                value: "Frivilligkaféen: Åpningstiden er mellom kl. 10:00 og 14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 271,
                column: "OpeningHours",
                value: "Mandag-fredag 09:00–15:00. Kafé: mandag - fredag 09:00–15:00, torsdag til 15:30.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 272,
                column: "OpeningHours",
                value: "Monday to Friday 09:00–15:00. Café: Monday to Friday 09:00–15:00, Thursday until 15:30.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 273,
                column: "OpeningHours",
                value: "Mandag, onsdag, torsdag og fredag kl. 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 274,
                column: "OpeningHours",
                value: "Monday, Wednesday, Thursday and Friday 10:00–14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 275,
                column: "OpeningHours",
                value: "Mandag kl. 14:00–20:45; Tirsdag kl. 14:00–20:00 (Juniorklubben 5. - 7. trinn); Onsdag kl. 14:00–20:45; Torsdag kl. 14:00–20:45; Fredag kl. 14:00–20:45");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 276,
                column: "OpeningHours",
                value: "Monday 14:00–20:45; Tuesday 14:00–20:00 (junior club for grades 5 - 7); Wednesday 14:00–20:45; Thursday 14:00–20:45; Friday 14:00–20:45");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 45,
                column: "OpeningHours",
                value: "Mandag 12.00-14.00, onsdag 12.00-14.00, fredag 10.00-12.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 46,
                column: "OpeningHours",
                value: "Monday 12.00-14.00, Wednesday 12.00-14.00, Friday 10.00-12.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 47,
                column: "OpeningHours",
                value: "Kan kontaktes i tidsrommet 08-15.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 48,
                column: "OpeningHours",
                value: "Reachable between 08.00 and 15.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 49,
                column: "OpeningHours",
                value: "Hverdager 08.00–15.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 50,
                column: "OpeningHours",
                value: "Weekdays 08.00–15.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 51,
                column: "OpeningHours",
                value: "Selvbetjent mottak mandag, tirsdag, torsdag og fredag 09.00-14.30 og onsdag 12.00-14.30; betjent mottak onsdag 09.00-12.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 52,
                column: "OpeningHours",
                value: "Self-service reception Monday, Tuesday, Thursday and Friday 09.00-14.30 and Wednesday 12.00-14.30; staffed reception Wednesday 09.00-12.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 53,
                column: "OpeningHours",
                value: "Telefontid hverdager 09.00-15.00 (stengt 11.00-11.45)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 54,
                column: "OpeningHours",
                value: "Phone hours weekdays 09.00-15.00 (closed 11.00-11.45)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 55,
                column: "OpeningHours",
                value: "Hverdager til 15.30 (16.00 fredag) settes over til Stangehjelpa");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 56,
                column: "OpeningHours",
                value: "Weekdays until 15.30 (16.00 on Fridays) the call goes through to Stangehjelpa");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 57,
                column: "OpeningHours",
                value: "Vakttelefon mandag–fredag 08.30–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 58,
                column: "OpeningHours",
                value: "Duty phone Monday–Friday 08.30–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 61,
                column: "OpeningHours",
                value: "Mandag, onsdag og fredag 09.00 – 15.00; tirsdag og torsdag 09.00 – 13.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 62,
                column: "OpeningHours",
                value: "Monday, Wednesday and Friday 09.00 – 15.00; Tuesday and Thursday 09.00 – 13.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 63,
                column: "OpeningHours",
                value: "Krisetelefon mandag – fredag kl. 08.00-15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 64,
                column: "OpeningHours",
                value: "Crisis line Monday – Friday 08.00-15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 65,
                column: "OpeningHours",
                value: "Mandag - fredag kl. 08:00-15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 66,
                column: "OpeningHours",
                value: "Monday - Friday 08:00-15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 67,
                column: "OpeningHours",
                value: "kl. 08.00-15.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 68,
                column: "OpeningHours",
                value: "08.00-15.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 69,
                column: "OpeningHours",
                value: "Telefontid hverdager kl. 09 - 15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 70,
                column: "OpeningHours",
                value: "Phone hours weekdays 09.00 - 15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 71,
                column: "OpeningHours",
                value: "Mandag - fredag kl. 08 - 15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 72,
                column: "OpeningHours",
                value: "Monday - Friday 08.00 - 15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 75,
                column: "OpeningHours",
                value: "Mandag – fredag kl. 07.30 - 15.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 76,
                column: "OpeningHours",
                value: "Monday – Friday 07.30 - 15.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 81,
                column: "OpeningHours",
                value: "Mandag - fredag, kl. 08.00 - 15.45 (15. september - 14. mai); mandag - fredag, kl. 08.00 - 15.00 (15. mai - 14. september)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 82,
                column: "OpeningHours",
                value: "Monday - Friday 08.00 - 15.45 (15 September - 14 May); Monday - Friday 08.00 - 15.00 (15 May - 14 September)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 85,
                column: "OpeningHours",
                value: "Åpent alle dager, hele året, kl. 14-22 (jule- og sommerferie 16-22)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 86,
                column: "OpeningHours",
                value: "Open every day, all year, 14.00-22.00 (16.00-22.00 during the Christmas and summer holidays)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 89,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 90,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 91,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 92,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 93,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 94,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 95,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 96,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 97,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 98,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 99,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 100,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 101,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 102,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 103,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 104,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 105,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "Nav-kontoret for deg som bor i bydel Sagene, med hjelp til økonomisk sosialhjelp, arbeid, bolig og andre sosiale tjenester. Hver onsdag er det drop-in for økonomirådgivning fra klokken 9 til 11.", "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15. Drop-in økonomirådgivning onsdager 9–11" });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 106,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "The Nav office for people living in the Sagene district, with help on financial assistance, work, housing and other social services. Every Wednesday there is a drop-in for money advice from 9 to 11.", "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15. Money-advice drop-in Wednesdays 9–11" });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 107,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 108,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 109,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 110,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 111,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 112,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 113,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 114,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 115,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 116,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 117,
                column: "OpeningHours",
                value: "Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 118,
                column: "OpeningHours",
                value: "Drop-in Monday–Friday 11.00–15.00. Phone hours weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 121,
                column: "OpeningHours",
                value: "Chat tirsdag 12–20 og fredag 12–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 122,
                column: "OpeningHours",
                value: "Chat Tuesday 12–20 and Friday 12–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 125,
                column: "OpeningHours",
                value: "Telefontid mandag–fredag 09.00–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 126,
                column: "OpeningHours",
                value: "Phone hours Monday–Friday 09.00–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 139,
                column: "OpeningHours",
                value: "Mandag–fredag 09.00–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 140,
                column: "OpeningHours",
                value: "Monday–Friday 09.00–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 141,
                column: "OpeningHours",
                value: "Hverdager 09.00–14.30, søndager 11.00–13.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 142,
                column: "OpeningHours",
                value: "Weekdays 09.00–14.30, Sundays 11.00–13.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 143,
                column: "OpeningHours",
                value: "Telefon hverdager 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 144,
                column: "OpeningHours",
                value: "Phone weekdays 9–15");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 161,
                column: "OpeningHours",
                value: "Åpent 08.15–15.30, telefontid 08.30–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 162,
                column: "OpeningHours",
                value: "Open 08.15–15.30, phone hours 08.30–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 163,
                column: "OpeningHours",
                value: "08.30–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 164,
                column: "OpeningHours",
                value: "08.30–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 165,
                column: "OpeningHours",
                value: "08.30–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 166,
                column: "OpeningHours",
                value: "08.30–15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 167,
                column: "OpeningHours",
                value: "08.30–15.30. Telefontider 08.30–14.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 168,
                column: "OpeningHours",
                value: "08.30–15.30. Phone hours 08.30–14.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 191,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "Møteplass i Hamar sentrum som kobler folk i nærmiljøet, med grupper, kafeer og tjenester. Her holder blant annet Skeiv kafé ungdom (onsdager 18:00-21:00) til, for 13 til 19 år.", "Man-tor kl 10.00-15.00; Fre kl 10.00-13.00" });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 192,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "A meeting place in central Hamar that connects people locally, with groups, cafés and services. Skeiv kafé for young people (Wednesdays 18:00-21:00) is held here, for ages 13 to 19.", "Monday to Thursday 10:00-15:00; Friday 10:00-13:00" });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 193,
                column: "OpeningHours",
                value: "Mandag og onsdag klokka 14:30-21:30. Fredag klokka 14:30-22:00. Lørdag klokka 16:00-22:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 194,
                column: "OpeningHours",
                value: "Monday and Wednesday 14:30-21:30. Friday 14:30-22:00. Saturday 16:00-22:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 195,
                column: "OpeningHours",
                value: "Tirsdag og torsdag: kl. 10-14.30. Onsdag: stengt. Mandag og fredag: kl. 9-15 (brukerutstyr).");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 196,
                column: "OpeningHours",
                value: "Tuesday and Thursday: 10:00-14:30. Wednesday: closed. Monday and Friday: 9:00-15:00 (user equipment).");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 197,
                column: "OpeningHours",
                value: "hver onsdag kl. 12:00 – 16:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 198,
                column: "OpeningHours",
                value: "every Wednesday 12:00-16:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 199,
                column: "OpeningHours",
                value: "Mandag til fredag: 08.00 til 16.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 200,
                column: "OpeningHours",
                value: "Monday to Friday: 08:00 to 16:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 205,
                column: "OpeningHours",
                value: "Man., tors. og fred.: kl. 13.00-18.00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 206,
                column: "OpeningHours",
                value: "Monday, Thursday and Friday: 13:00-18:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 207,
                column: "OpeningHours",
                value: "Onsdager og torsdager kl. 10:00-14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 208,
                column: "OpeningHours",
                value: "Wednesdays and Thursdays 10:00-14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 209,
                column: "OpeningHours",
                value: "Mandag og onsdag klokka 17.30-21.00, fredag klokka 18.00-23.00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 210,
                column: "OpeningHours",
                value: "Monday and Wednesday 17:30-21:00, Friday 18:00-23:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 211,
                column: "OpeningHours",
                value: "Åpen mandag, tirsdag og torsdag klokka 18.00 - 22.00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 212,
                column: "OpeningHours",
                value: "Open Monday, Tuesday and Thursday 18:00 - 22:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 213,
                column: "OpeningHours",
                value: "hver onsdag kl 16:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 215,
                column: "OpeningHours",
                value: "Hver lørdag kl 09.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 217,
                column: "OpeningHours",
                value: "Mandag og fredag: klokken 09.30 til 15.00; Onsdager: klokken 09:30 - 15:00 denne dagen er det tur fra 11.30 - 15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 218,
                column: "OpeningHours",
                value: "Monday and Friday: 09:30 to 15:00; Wednesday: 09:30 - 15:00, on this day there is a trip from 11:30 - 15:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 219,
                column: "OpeningHours",
                value: "Mandager og torsdager fra 11.00 til 13.00 hele året");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 220,
                column: "OpeningHours",
                value: "Mondays and Thursdays from 11:00 to 13:00 all year");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 221,
                column: "OpeningHours",
                value: "Vår kjernetid er fra mandag til torsdag 10.00 til 14.00. Fredag fra 10.00 til 13.00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 222,
                column: "OpeningHours",
                value: "Our core hours are Monday to Thursday 10:00 to 14:00. Friday from 10:00 to 13:00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 223,
                column: "OpeningHours",
                value: "Onsdagstreffen: Onsdager (kl.10:30 for trim) kl.11:00-13:00; Barnas Røde Kors: Onsdager 18:00-19:30; Norsktrening: Tirsdager 17:00-19:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 224,
                column: "OpeningHours",
                value: "Onsdagstreffen: Wednesdays (10:30 for exercise) 11:00-13:00; Barnas Røde Kors: Wednesdays 18:00-19:30; Norsktrening: Tuesdays 17:00-19:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 225,
                column: "OpeningHours",
                value: "Mandag til fredag 12.00 – 15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 226,
                column: "OpeningHours",
                value: "Monday to Friday 12.00 – 15.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 227,
                column: "OpeningHours",
                value: "Mandag – fredag kl 08:00-15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 228,
                column: "OpeningHours",
                value: "Monday – Friday 08:00-15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 229,
                column: "Description",
                value: "Frivilligsentralen i Gjøvik sentrum er en møteplass som formidler kontakt mellom folk i lokalmiljøet. Faste tilbud er blant annet Globus kafé (mandag, tirsdag, onsdag og fredag kl. 11.00-15.00 og torsdager kl. 11.00-13.00), Kaffetreff på Sørbyen omsorgssenter (torsdager kl. 11.00-13.00, kaffe og vaffel 30 kr, ingen påmelding), Strikkekafé (mandager på like uker kl. 11:00-14:00, servering 20 kr), Turgruppa (tirsdager fra kl. 11.00), Kom og spis (onsdager, 120 kr, krever påmelding) og gratis advokathjelp annenhver onsdag kl. 18.00-20.00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 230,
                column: "Description",
                value: "The volunteer centre in central Gjøvik is a meeting place that connects people in the local community. Regular offers include Globus café (Monday, Tuesday, Wednesday and Friday 11.00-15.00 and Thursdays 11.00-13.00), a coffee meeting at Sørbyen care centre (Thursdays 11.00-13.00, coffee and waffle 30 kr, no sign-up), a knitting café (Mondays in even weeks 11:00-14:00, refreshments 20 kr), a walking group (Tuesdays from 11.00), Kom og spis (Wednesdays, 120 kr, sign-up required) and free legal advice every other Wednesday 18.00-20.00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 231,
                column: "OpeningHours",
                value: "Mandager: 11.00-13.30 Torsdager: 10.00-13.00 Søndager: 11.00-14.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 232,
                column: "OpeningHours",
                value: "Mondays: 11.00-13.30 Thursdays: 10.00-13.00 Sundays: 11.00-14.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 233,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "Værested og kafé for alle, særlig for deg som er ensom, innvandrer eller har en åndelig lengsel. Det er blant annet kreativ kafé og baby- og småbarnskafé på torsdager, kulturkafé annenhver torsdag og FredagsPULS annenhver fredag. På samme adresse holder Frelsesarmeen også Åpent Hus Velferd annenhver mandag kl. 10-12, et treffpunkt uten krav og forventninger for folk bosatt i Gjøvik, Vestre Toten og Østre Toten. Der kan du bli med på dagsturer, sang og musikk og kurs i selvhjelp, få hjelp med jobbsøknader og bruke PC, og det finnes en gratis samtale- og veiledningstjeneste.", "Onsdag og fredag kl. 11.00-15.00. Torsdag kl. 11.00-18.00 de torsdagene det er Kulturkafé. Ellers til kl. 15.00." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 234,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "A drop-in place and café open to everyone, especially people who are lonely, immigrants or have a spiritual longing. It has a creative café and a baby and toddler café on Thursdays, a culture café every other Thursday and FredagsPULS every other Friday. At the same address Frelsesarmeen also runs Åpent Hus Velferd every other Monday 10-12, a meeting point without demands or expectations for people living in Gjøvik, Vestre Toten and Østre Toten. You can join day trips, singing and music and self-help courses, get help with job applications and use a PC, and there is a free conversation and guidance service.", "Wednesday and Friday 11.00-15.00. Thursday 11.00-18.00 on the Thursdays with a culture café, otherwise until 15.00." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 235,
                column: "OpeningHours",
                value: "Mandag Stengt, Tirsdag 14:00-18:00, Onsdag 14:00-18:00, Torsdag 14:00-21:00, Fredag Stengt, Lørdag-søndag Stengt");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 236,
                column: "OpeningHours",
                value: "Monday closed, Tuesday 14:00-18:00, Wednesday 14:00-18:00, Thursday 14:00-21:00, Friday closed, Saturday-Sunday closed");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 237,
                column: "OpeningHours",
                value: "Onsdag: 11:00 - 18:00 Kjøkkenet stenger kl. 17:30 Torsdag: 11:00 - 16:00 Kjøkkenet stenger kl. 15:30 Fredag: 11:00 - 16:00 Kjøkkenet stenger kl. 15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 238,
                column: "OpeningHours",
                value: "Wednesday: 11:00 - 18:00 the kitchen closes at 17:30 Thursday: 11:00 - 16:00 the kitchen closes at 15:30 Friday: 11:00 - 16:00 the kitchen closes at 15:30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 239,
                column: "OpeningHours",
                value: "hver tirsdag etter skoletid mellom 14.30 og 16.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 240,
                column: "OpeningHours",
                value: "every Tuesday after school between 14.30 and 16.30");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 241,
                column: "OpeningHours",
                value: "Tidspunkt: 10:00-14:00 (unntatt tirsdag 17:00-19:00)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 242,
                column: "OpeningHours",
                value: "Time: 10:00-14:00 (except Tuesday 17:00-19:00)");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 243,
                column: "OpeningHours",
                value: "Tirsdag kl. 10.00 – 14.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 244,
                column: "OpeningHours",
                value: "Tuesday 10.00 – 14.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 247,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "Frivilligsentral i Moelv med faste møter som Tirsdagskafé hver tirsdag kl. 11.00 – 13.00 og Strikkekafé og Hobbytreff hver torsdag kl. 11.00 - 13.00. Alle er velkommen, og kaffe, vafler og rundstykker selges i kafeen.", "Mandag til fredag er vår kjernetiden kl. 10.00 - 14.00." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 248,
                columns: new[] { "Description", "OpeningHours" },
                values: new object[] { "A volunteer centre in Moelv with regular meetings such as the Tuesday café every Tuesday 11.00 – 13.00 and a knitting café and hobby meeting every Thursday 11.00 - 13.00. Everyone is welcome, and coffee, waffles and rolls are sold at the café.", "Monday to Friday is our core time, 10.00 - 14.00." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 249,
                column: "OpeningHours",
                value: "Tirsdager fra kl. 18:00 – 20:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 250,
                column: "OpeningHours",
                value: "Tuesdays from 18:00 – 20:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 251,
                column: "OpeningHours",
                value: "Ukentlig kl. 11.00–13.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 252,
                column: "OpeningHours",
                value: "Weekly 11.00–13.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 253,
                column: "OpeningHours",
                value: "Allaktivitetshuset: mandag-fredag 09.00-15.00, Kjernetid (10.00-14.00). Loppa: mandag, onsdag, fredag 10.00-14.00. Sykkelverkstedet: mandag, onsdag, torsdag 10.00-14.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 254,
                column: "OpeningHours",
                value: "Activity house: Monday to Friday 09.00-15.00, core hours 10.00-14.00. The second-hand shop Loppa: Monday, Wednesday, Friday 10.00-14.00. The bike workshop: Monday, Wednesday, Thursday 10.00-14.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 255,
                column: "OpeningHours",
                value: "Mandag - torsdag kl. 10:00-14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 256,
                column: "OpeningHours",
                value: "Monday to Thursday 10:00-14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 257,
                column: "OpeningHours",
                value: "Mandag 15.00-21.00, Torsdag 15.00-21.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 258,
                column: "OpeningHours",
                value: "Monday 15.00-21.00, Thursday 15.00-21.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 259,
                column: "OpeningHours",
                value: "Mandag 14.00-21.00, Tirsdag 14.00-21.00, Onsdag 17.00-20.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 260,
                column: "OpeningHours",
                value: "Monday 14.00-21.00, Tuesday 14.00-21.00, Wednesday 17.00-20.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 261,
                column: "OpeningHours",
                value: "mandag til fredag kl.10.00 – kl.14.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 262,
                column: "OpeningHours",
                value: "Monday to Friday 10.00 – 14.00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 265,
                column: "OpeningHours",
                value: "Hver onsdag er det tilbud om fysisk aktivitet i Løtenhallen fra kl. 14.00-15.00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 266,
                column: "OpeningHours",
                value: "Every Wednesday there is physical activity in Løtenhallen from 14.00-15.00.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 269,
                column: "OpeningHours",
                value: "Frivilligkaféen: Åpningstiden er mellom kl 10:00 og 14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 271,
                column: "OpeningHours",
                value: "Mandag-fredag 09:00-15:00. Kafé: mandag - fredag 09:00-15:00, torsdag til 15:30.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 272,
                column: "OpeningHours",
                value: "Monday to Friday 09:00-15:00. Café: Monday to Friday 09:00-15:00, Thursday until 15:30.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 273,
                column: "OpeningHours",
                value: "Mandag, onsdag, torsdag og fredag kl. 10:00 - 14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 274,
                column: "OpeningHours",
                value: "Monday, Wednesday, Thursday and Friday 10:00 - 14:00");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 275,
                column: "OpeningHours",
                value: "Mandag kl. 14.00 - 20.45; Tirsdag kl. 14.00 - 20.00 (Juniorklubben 5. - 7. trinn); Onsdag kl. 14.00 - 20.45; Torsdag kl. 14.00 - 20.45; Fredag kl. 14.00 - 20.45");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 276,
                column: "OpeningHours",
                value: "Monday 14.00 - 20.45; Tuesday 14.00 - 20.00 (junior club for grades 5 - 7); Wednesday 14.00 - 20.45; Thursday 14.00 - 20.45; Friday 14.00 - 20.45");
        }
    }
}
