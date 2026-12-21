using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Varde.Data.Migrations
{
    /// <inheritdoc />
    public partial class LillehammerPsykiskHelseOgRus : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Resources",
                columns: new[] { "Id", "Address", "ChatUrl", "Cost", "CreatedAt", "Email", "IsAlwaysOpen", "IsLowThreshold", "IsNational", "LastVerified", "MunicipalityId", "Name", "ParentId", "Phone", "PhoneMenuOption", "UpdatedAt", "Website" },
                values: new object[,]
                {
                    { 347, "Industrigata 17, 3. etg., 2619 Lillehammer", null, 1, new DateTime(2026, 12, 21, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 21), 2, "Psykisk helse og rus, Lillehammer kommune", null, "917 13 338", null, new DateTime(2026, 12, 21, 0, 0, 0, 0, DateTimeKind.Utc), "https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/kontaktinformasjon/" },
                    { 350, "Anders Sandvigs gate 17, 2609 Lillehammer", null, null, new DateTime(2026, 12, 21, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 21), 2, "FACT Sør-Gudbrandsdal", null, "476 59 305", null, new DateTime(2026, 12, 21, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.sykehuset-innlandet.no/avdelinger/dps-lillehammer/fact-sor-gudbrandsdal/" }
                });

            migrationBuilder.InsertData(
                table: "ResourceCategories",
                columns: new[] { "CategoryId", "ResourceId" },
                values: new object[,]
                {
                    { 3, 347 },
                    { 4, 347 },
                    { 3, 350 },
                    { 4, 350 }
                });

            migrationBuilder.InsertData(
                table: "ResourceTranslations",
                columns: new[] { "Id", "CostNote", "Description", "LanguageCode", "OpeningHours", "ResourceId" },
                values: new object[,]
                {
                    { 277, "Våre tjenester er gratis.", "Kommunens tjenester for deg fra 16 år som har psykisk helse- og/eller rusutfordringer i hverdagen, og for pårørende. Du kan ta kontakt selv, uten henvisning fra fastlege, og ventetiden er kort. Ring eller bruk kontaktskjemaet på nettsiden, men send ikke SMS: den blir ikke lest. Et inntaksteam går gjennom henvendelsene hver tirsdag og fordeler dem til riktig avdeling.", "nb", "Mandag og onsdag 11:30–13:00", 347 },
                    { 278, "Our services are free.", "The municipality's services for people aged 16 and over with mental health and/or substance use difficulties in everyday life, and for their relatives. You can get in touch yourself, without a referral from your doctor, and the waiting time is short. Call or use the contact form on the website, but do not send a text message: texts are not read. An intake team goes through the requests every Tuesday and passes each one to the right department.", "en", "Monday and Wednesday 11:30–13:00", 347 },
                    { 283, null, "Oppsøkende behandlingsteam fra kommunene, Nav og DPS Lillehammer, for deg over 18 år som bor i Lillehammer, Gausdal, Øyer, Ringebu, Sør-Fron eller Nord-Fron, lever med alvorlige psykiske lidelser og/eller rusproblemer og har vansker med å bruke de vanlige tjenestene. Teamet møter deg for det meste utenfor kontoret. Du trenger henvisning fra fastlege eller psykolog, og saken drøftes først med kommunens rus- og psykiske helsetjeneste eller DPS.", "nb", "Mandag–fredag 08:00–15:30", 350 },
                    { 284, null, "An outreach treatment team run by the municipalities, Nav and DPS Lillehammer, for people over 18 who live in Lillehammer, Gausdal, Øyer, Ringebu, Sør-Fron or Nord-Fron, live with severe mental illness and/or substance use problems, and find it hard to use the regular services. The team mostly meets you outside the office. You need a referral from a doctor or psychologist, and your case is first discussed with the municipal mental health and substance use service or the DPS.", "en", "Monday–Friday 08:00–15:30", 350 }
                });

            migrationBuilder.InsertData(
                table: "Resources",
                columns: new[] { "Id", "Address", "ChatUrl", "Cost", "CreatedAt", "Email", "IsAlwaysOpen", "IsLowThreshold", "IsNational", "LastVerified", "MunicipalityId", "Name", "ParentId", "Phone", "PhoneMenuOption", "UpdatedAt", "Website" },
                values: new object[,]
                {
                    { 348, "Industrigata 17, 3. etg., 2619 Lillehammer", null, 1, new DateTime(2026, 12, 21, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 21), 2, "Psykisk helse- og rusteam, Lillehammer kommune", 347, "917 13 338", null, new DateTime(2026, 12, 21, 0, 0, 0, 0, DateTimeKind.Utc), "https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/kontaktinformasjon/" },
                    { 349, null, null, null, new DateTime(2026, 12, 21, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 21), 2, "Psykososialt kriseteam, Lillehammer kommune", 347, "418 60 170", null, new DateTime(2026, 12, 21, 0, 0, 0, 0, DateTimeKind.Utc), "https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/kontaktinformasjon/" }
                });

            migrationBuilder.InsertData(
                table: "ResourceCategories",
                columns: new[] { "CategoryId", "ResourceId" },
                values: new object[,]
                {
                    { 3, 348 },
                    { 4, 348 },
                    { 3, 349 }
                });

            migrationBuilder.InsertData(
                table: "ResourceTranslations",
                columns: new[] { "Id", "CostNote", "Description", "LanguageCode", "OpeningHours", "ResourceId" },
                values: new object[,]
                {
                    { 279, "Våre tjenester er gratis.", "Avdeling i kommunens tjeneste for psykisk helse og rus, som har tilbud til deg fra 16 år med psykisk helse- og/eller rusutfordringer. Du kommer til teamet gjennom inntaksteamet, som du når på telefonnummeret til psykisk helse og rus.", "nb", "Mandag og onsdag 11:30–13:00", 348 },
                    { 280, "Our services are free.", "A department of the municipality's mental health and substance use service, which offers help to people aged 16 and over with mental health and/or substance use difficulties. You reach the team through the intake team, on the mental health and substance use service's phone number.", "en", "Monday and Wednesday 11:30–13:00", 348 },
                    { 281, null, "Tverrfaglig team som bistår det vanlige hjelpeapparatet etter ulykker, særskilte hendelser og brå død. De fleste i teamet jobber i Rask psykisk helsehjelp. Teamet har ikke vaktberedskap, men svarer så raskt det er mulig. Er det akutt, ring legevakten på 116 117.", "nb", null, 349 },
                    { 282, null, "A multidisciplinary team that supports the regular support services after accidents, serious incidents and sudden deaths. Most of the team works at Rask psykisk helsehjelp. The team has no on-call duty, but answers as soon as it can. In an emergency, call the out-of-hours medical service (legevakt) on 116 117.", "en", null, 349 }
                });

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 15,
                column: "ParentId",
                value: 347);

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 17,
                column: "ParentId",
                value: 347);

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 18,
                column: "ParentId",
                value: 347);

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 315,
                column: "ParentId",
                value: 347);

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 316,
                column: "ParentId",
                value: 347);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 15,
                column: "ParentId",
                value: null);

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 17,
                column: "ParentId",
                value: null);

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 18,
                column: "ParentId",
                value: null);

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 315,
                column: "ParentId",
                value: null);

            migrationBuilder.UpdateData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 316,
                column: "ParentId",
                value: null);

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 3, 347 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 4, 347 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 3, 348 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 4, 348 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 3, 349 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 3, 350 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 4, 350 });

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 277);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 278);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 279);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 280);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 281);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 282);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 283);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 284);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 348);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 349);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 350);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 347);
        }
    }
}
