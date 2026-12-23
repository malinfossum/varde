using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Varde.Data.Migrations
{
    /// <inheritdoc />
    public partial class NordreLand : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Municipalities",
                columns: new[] { "Id", "County", "Name" },
                values: new object[] { 9, "Innlandet", "Nordre Land" });

            migrationBuilder.InsertData(
                table: "Resources",
                columns: new[] { "Id", "Address", "ChatUrl", "Cost", "CreatedAt", "Email", "IsAlwaysOpen", "IsLowThreshold", "IsNational", "LastVerified", "MunicipalityId", "Name", "ParentId", "Phone", "PhoneMenuOption", "UpdatedAt", "Website" },
                values: new object[,]
                {
                    { 360, null, null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 23), 3, "Barnevernsvakta, Gjøvik og Land barneverntjeneste", null, "61 18 95 44", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/barnevern/barnevernsvakta/" },
                    { 361, "Øverbyvegen 91, 2819 Gjøvik", null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "post.barnevern@gjovik.kommune.no", false, false, false, new DateOnly(2026, 12, 23), 3, "Gjøvik og Land barneverntjeneste", null, "61 18 95 60", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/barnevern/kontakt-barnevernet/" },
                    { 362, "Storgata 10, 2815 Gjøvik", null, 1, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "familievernkontoret.innlandet.vest@bufetat.no", false, true, false, new DateOnly(2026, 12, 23), 3, "Familievernkontoret Innlandet Vest, avdeling Gjøvik", null, "466 17 150", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.bufdir.no/familie/familievernkontorer/oversikt/innlandet-vest/" },
                    { 363, "Storgata 10, 2815 Gjøvik", null, 1, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "post@nokgjovik.no", false, true, false, new DateOnly(2026, 12, 23), 3, "Nok. Gjøvik", null, "61 17 14 00", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://noknorge.no/gjovik" },
                    { 364, "Siggeruds gate 6, 2821 Gjøvik", null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 23), 3, "Regionalt FACT Gjøvik", null, "908 89 258", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.sykehuset-innlandet.no/avdelinger/dps-gjovik/fact-gjoviktotenland/" }
                });

            migrationBuilder.InsertData(
                table: "ResourceCategories",
                columns: new[] { "CategoryId", "ResourceId" },
                values: new object[,]
                {
                    { 5, 360 },
                    { 6, 360 },
                    { 9, 360 },
                    { 6, 361 },
                    { 6, 362 },
                    { 5, 363 },
                    { 3, 364 },
                    { 4, 364 }
                });

            migrationBuilder.InsertData(
                table: "ResourceMunicipalities",
                columns: new[] { "MunicipalityId", "ResourceId" },
                values: new object[,]
                {
                    { 9, 21 },
                    { 9, 321 },
                    { 9, 360 },
                    { 9, 361 },
                    { 9, 362 },
                    { 2, 363 },
                    { 9, 363 },
                    { 9, 364 }
                });

            migrationBuilder.InsertData(
                table: "ResourceTranslations",
                columns: new[] { "Id", "CostNote", "Description", "LanguageCode", "OpeningHours", "ResourceId" },
                values: new object[,]
                {
                    { 303, null, "Barnevernvakt for Gjøvik, Nordre Land og Søndre Land, for barn og familier i krise som trenger hjelp raskt. Ring hvis du selv, eller barn og unge du vet om, blir utsatt for vold, seksuelle overgrep eller omsorgssvikt. Du kan få råd og veiledning uten å melde en sak. På hverdager har barneverntjenesten telefontid kl. 10:00–11:30 og 12:00–14:00 på 61 18 95 60. Alarmtelefonen for barn og unge på 116 111 er gratis og døgnåpen, også for voksne som er bekymret for et barn.", "nb", "Hverdager etter kl. 15:00, helg og røde dager", 360 },
                    { 304, null, "The out-of-hours child welfare service for Gjøvik, Nordre Land and Søndre Land, for children and families in crisis who need help quickly. Call if you, or children or young people you know of, are subjected to violence, sexual abuse or neglect. You can get advice and guidance without filing a report. On weekdays, the child welfare service answers 10:00–11:30 and 12:00–14:00 on 61 18 95 60. Alarmtelefonen, the line for children and young people on 116 111, is free and open around the clock, also for adults who are worried about a child.", "en", "Weekdays after 15:00, weekends and public holidays", 360 },
                    { 305, null, "Barneverntjenesten for Gjøvik, Nordre Land og Søndre Land. Ta kontakt hvis du er bekymret for om et barn, en ungdom eller en familie har det vanskelig og kanskje trenger hjelp. Send sensitive opplysninger via eDialog, ikke på e-post. Etter kl. 15:00 på hverdager, og i helger og på røde dager, ringer du barnevernsvakta på 61 18 95 44. Alarmtelefonen for barn og unge på 116 111 er gratis og døgnåpen, også for voksne som er bekymret for et barn.", "nb", "Telefontid hverdager 10:00–11:30 og 12:00–14:00", 361 },
                    { 306, null, "The child welfare service for Gjøvik, Nordre Land and Søndre Land. Get in touch if you are worried that a child, a young person or a family is struggling and may need help. Send sensitive information through eDialog, not by email. After 15:00 on weekdays, and on weekends and public holidays, call the out-of-hours child welfare service on 61 18 95 44. Alarmtelefonen, the line for children and young people on 116 111, is free and open around the clock, also for adults who are worried about a child.", "en", "Phone hours weekdays 10:00–11:30 and 12:00–14:00", 361 },
                    { 307, "Tilbudet er gratis.", "Terapi, råd og veiledning for par og familier som strever i relasjonene sine, og mekling ved samlivsbrudd. Du trenger ikke henvisning. Familier med hjemmeboende barn under 18 år blir prioritert, og kontoret kan ikke gi individuelle tilbud. Ikke send personopplysninger eller sensitive opplysninger på e-post.", "nb", "Telefontid 08:30–15:00", 362 },
                    { 308, "The service is free.", "Therapy, advice and guidance for couples and families who are struggling in their relationships, and mediation when parents separate. No referral is needed. Families with children under 18 living at home are given priority, and the office cannot offer individual services. Do not send personal or sensitive information by email.", "en", "Phone hours 08:30–15:00", 362 },
                    { 309, "Nok. er et gratis hjelpetilbud til utsatte for seksuelle overgrep og for pårørende.", "Hjelpetilbud for deg som er utsatt for seksuelle overgrep, og for pårørende. Senteret veileder også fagfolk. Du kan også møte dem på Lillehammer, Gran og Fagernes.", "nb", "Hverdager 08:00–15:30", 363 },
                    { 310, "Nok. is a free support service for people subjected to sexual abuse and for their relatives.", "A support service for people who have been subjected to sexual abuse, and for their relatives. The center also advises professionals. You can also meet them in Lillehammer, Gran and Fagernes.", "en", "Weekdays 08:00–15:30", 363 },
                    { 311, null, "Oppsøkende behandlingsteam fra kommunene Gjøvik, Østre Toten, Vestre Toten og Nordre Land, Nav og DPS Gjøvik. Tilbudet er for deg over 18 år som lever med alvorlige psykiske lidelser og/eller rusproblemer og har vansker med å bruke de vanlige tjenestene. Teamet møter deg for det meste utenfor kontoret. Du trenger henvisning fra fastlegen eller en behandler i spesialisthelsetjenesten.", "nb", "Mandag–fredag 08:00–15:30", 364 },
                    { 312, null, "An outreach treatment team run by the municipalities of Gjøvik, Østre Toten, Vestre Toten and Nordre Land, Nav and DPS Gjøvik. It is for people over 18 who live with severe mental illness and/or substance use problems and find it hard to use the regular services. The team mostly meets you outside the office. You need a referral from your doctor or a therapist in the specialist health service.", "en", "Monday–Friday 08:00–15:30", 364 }
                });

            migrationBuilder.InsertData(
                table: "Resources",
                columns: new[] { "Id", "Address", "ChatUrl", "Cost", "CreatedAt", "Email", "IsAlwaysOpen", "IsLowThreshold", "IsNational", "LastVerified", "MunicipalityId", "Name", "ParentId", "Phone", "PhoneMenuOption", "UpdatedAt", "Website" },
                values: new object[,]
                {
                    { 351, "Storgata 28, 2870 Dokka", null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 23), 9, "Nav Land", null, "55 55 33 33", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.nav.no/kontor/nav-land" },
                    { 352, null, null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "helseogomsorg-tildelingskontoret@nordre-land.kommune.no", false, false, false, new DateOnly(2026, 12, 23), 9, "Psykisk helse- og rustjenesten, Nordre Land kommune", null, "468 78 779", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/psykisk-helse--og-rustjenester" },
                    { 353, null, null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 23), 9, "TryggEst, Nordre Land kommune", null, "478 81 552", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/tryggest" },
                    { 354, "Nedre Smebyveg 3, Blokk D, 2870 Dokka", null, 1, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), null, false, true, false, new DateOnly(2026, 12, 23), 9, "Helsesykepleiertjenesten (helsestasjon og skolehelsetjeneste), Nordre Land kommune", null, "908 73 260", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.nordre-land.kommune.no/tjenester/barn-og-familie/helsestasjon" },
                    { 355, null, null, 1, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 23), 9, "Helsestasjon for ungdom, Nordre Land", null, null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.nordre-land.kommune.no/tjenester/barn-og-familie/helsestasjon" },
                    { 356, "Rådhuset, Storgata 28, 2870 Dokka", null, 1, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), null, false, true, false, new DateOnly(2026, 12, 23), 9, "Familieteam, Nordre Land kommune", null, null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.nordre-land.kommune.no/tjenester/barn-og-familie/familieteam" },
                    { 357, null, null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "helseogomsorg-tildelingskontoret@nordre-land.kommune.no", false, false, false, new DateOnly(2026, 12, 23), 9, "Kommunal bolig, Nordre Land kommune", null, "468 78 779", null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.nordre-land.kommune.no/tjenester/velferdstjenester/kommunal-bolig" },
                    { 358, "Rådhuset, Storgata 28, 2870 Dokka", null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 23), 9, "Brukerstyrt kafé, Nordre Land kommune", null, null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/psykisk-helse--og-rustjenester" },
                    { 359, "Storgata 36, 2870 Dokka", null, 2, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), null, false, false, false, new DateOnly(2026, 12, 23), 9, "Parken ungdomsklubb", null, null, null, new DateTime(2026, 12, 23, 0, 0, 0, 0, DateTimeKind.Utc), "https://www.nordre-land.kommune.no/tjenester/kultur-og-frivillighet/parken-ungdomsklubb" }
                });

            migrationBuilder.InsertData(
                table: "ResourceCategories",
                columns: new[] { "CategoryId", "ResourceId" },
                values: new object[,]
                {
                    { 1, 351 },
                    { 2, 351 },
                    { 7, 351 },
                    { 3, 352 },
                    { 4, 352 },
                    { 5, 353 },
                    { 6, 354 },
                    { 3, 355 },
                    { 6, 355 },
                    { 6, 356 },
                    { 2, 357 },
                    { 3, 358 },
                    { 4, 358 },
                    { 7, 358 },
                    { 10, 358 },
                    { 6, 359 },
                    { 10, 359 }
                });

            migrationBuilder.InsertData(
                table: "ResourceTranslations",
                columns: new[] { "Id", "CostNote", "Description", "LanguageCode", "OpeningHours", "ResourceId" },
                values: new object[,]
                {
                    { 285, null, "Nav-kontoret for Nordre Land og Søndre Land, med lokaler på Dokka og på Hov (Hovsbakken 1). Her får du hjelp med blant annet økonomisk sosialhjelp, arbeid, økonomi- og gjeldsrådgivning, kommunal bolig og midlertidig botilbud. På Dokka må du ha timeavtale. Er du i en nødssituasjon og trenger rask kontakt med kontoret, kan du ringe vakttelefonen kl. 09:00–15:00: 412 97 189 på Dokka eller 413 56 243 på Hov.", "nb", "Telefontid hverdager kl. 09:00–15:00. Uten timeavtale på Hov torsdag kl. 12:00–14:00", 351 },
                    { 286, null, "The Nav office for Nordre Land and Søndre Land, with premises in Dokka and in Hov (Hovsbakken 1). It can help with financial assistance, work, money and debt advice, municipal housing and temporary accommodation, among other things. In Dokka you need an appointment. If you are in an emergency and need to reach the office quickly, call its emergency line 09:00–15:00: 412 97 189 in Dokka or 413 56 243 in Hov.", "en", "Phone hours weekdays 09:00–15:00. Without an appointment in Hov Thursday 12:00–14:00", 351 },
                    { 287, null, "Kommunens tjeneste for ungdom, voksne og familier med psykiske utfordringer eller rusrelaterte vansker, fra lette til alvorlige. Du må søke om individuell oppfølging (fra 18 år) og rusoppfølging (over 16 år). Telefonen går til Tildeling og koordinering, som svarer på spørsmål om søknaden. Trenger du brukerutstyr, får du det gratis på Apotek 1 i Landsbyporten på Dokka. Har du behov for akutt psykisk helsehjelp, ring fastlegen, legevakten på 116 117 eller 113.", "nb", "Telefontid mandag–onsdag og fredag 10:00–14:00", 352 },
                    { 288, null, "The municipality's service for young people, adults and families with mental health or substance use difficulties, from mild to severe. You have to apply for individual follow-up (from age 18) and for substance use follow-up (over 16). The phone number goes to the allocation office (Tildeling og koordinering), which answers questions about the application. If you need equipment for drug use (brukerutstyr), you get it for free at the Apotek 1 pharmacy in Landsbyporten in Dokka. If you need urgent mental health care, call your doctor, the out-of-hours medical service (legevakt) on 116 117, or 113.", "en", "Phone hours Monday–Wednesday and Friday 10:00–14:00", 352 },
                    { 289, null, "Team som tar imot meldinger om vold, overgrep og omsorgssvikt mot voksne som i liten eller ingen grad kan beskytte seg selv. Alle kan ringe, også pårørende, venner, kolleger og ansatte i hjelpeapparatet som er bekymret. Teamet vurderer risikoen og setter i gang tiltak. Er det akutt fare, ring politiet på 112.", "nb", "Telefontid tirsdag og torsdag 08:00–12:00", 353 },
                    { 290, null, "A team that takes reports of violence, abuse and neglect against adults who have little or no ability to protect themselves. Anyone can call, including worried relatives, friends, colleagues and staff in the support services. The team assesses the risk and takes action. If there is immediate danger, call the police on 112.", "en", "Phone hours Tuesday and Thursday 08:00–12:00", 353 },
                    { 291, "Tjenesten er et lavterskeltilbud, og det er gratis.", "Helsestasjon for gravide og barn fra 0 til 5 år, og skolehelsetjeneste med helsesykepleier på barneskolene, ungdomsskolene og den videregående skolen. Tjenesten har også kontorer ved Torpa helsehus.", "nb", "Mandag–fredag kl. 08:00–15:30", 354 },
                    { 292, "The service is low-threshold, and it is free.", "A health clinic for pregnant women and children aged 0 to 5, and a school health service with public health nurses at the primary, lower secondary and upper secondary schools. The service also has offices at Torpa helsehus.", "en", "Monday–Friday 08:00–15:30", 354 },
                    { 293, "Tilbudet er gratis for ungdom opp til 25 år.", "Drop-in for ungdom opp til 25 år i D-blokka på Dokka videregående. Du kan snakke med helsesykepleier om blant annet kropp, prevensjon, seksualitet, psykiske vansker, rus eller vonde opplevelser. Helsepersonell har taushetsplikt.", "nb", "Tirsdag kl. 14:00–17:00", 355 },
                    { 294, "The service is free for young people up to the age of 25.", "Drop-in for young people up to the age of 25, in block D at Dokka upper secondary school. You can talk to a public health nurse about your body, contraception, sexuality, mental health, substance use or painful experiences, among other things. Health staff have a duty of confidentiality.", "en", "Tuesday 14:00–17:00", 355 },
                    { 295, "Tilbudet er gratis.", "Forebyggende hjelp til gravide, barn, unge og familier i Nordre Land, for eksempel med samspill, grensesetting, adferd og endringer i livssituasjonen. Du kan ta kontakt selv, og finner telefon og e-post til familieveilederne på nettsiden. De har taushetsplikt.", "nb", null, 356 },
                    { 296, "The service is free.", "Preventive help for pregnant women, children, young people and families in Nordre Land, for example with interaction, setting boundaries, behavior and changes in your life. You can get in touch yourself, and the family counselors' phone numbers and email addresses are on the website. They have a duty of confidentiality.", "en", null, 356 },
                    { 297, null, "Kommunale utleieboliger i Dokka sentrum og omegn for deg som er vanskeligstilt på boligmarkedet. Du søker digitalt, eller på papirskjema hvis du ikke har BankID. Telefonen går til Tildeling og koordinering.", "nb", "Telefontid mandag–onsdag og fredag 10:00–14:00", 357 },
                    { 298, null, "Municipal rental housing in and around the center of Dokka for people who are disadvantaged in the housing market. You apply online, or on a paper form if you do not have BankID. The phone number goes to the allocation office (Tildeling og koordinering).", "en", "Phone hours Monday–Wednesday and Friday 10:00–14:00", 357 },
                    { 299, null, "Brukerstyrt møtested i kantina på rådhuset på Dokka. Her kan du møte andre, delta i driften av kafeen, være med på mestringsaktiviteter og få sosial trening og arbeidstrening. Inngang via kinoen på baksiden eller gjennom biblioteket. Fra 6. januar 2027 møtes Kargruppa her onsdager kl. 14:00–16:00, for karer i alle aldre med psykiske utfordringer eller rusutfordringer.", "nb", "Mandag og onsdag kl. 11:00–15:00", 358 },
                    { 300, null, "A user-run meeting place in the canteen at the town hall in Dokka. You can meet others, help run the café, join activities that build coping skills, and get social training and work training. Use the entrance by the cinema at the back or the library entrance. From 6 January 2027, the men's group Kargruppa meets here on Wednesdays 14:00–16:00, for men of all ages with mental health or substance use challenges.", "en", "Monday and Wednesday 11:00–15:00", 358 },
                    { 301, "Medlemskap: kr 50 for halvår. Medlemmer går gratis på tirsdager og onsdager, og betaler kr 10,- på fredager. Videregående elever som er medlem går gratis også på fredager. Gjester betaler pr. gang: tirsdager 15 kr, fredager 25 kr.", "Kommunal ungdomsklubb på Dokka for deg fra 8. klasse til 19 år. Du kan også stikke innom for råd og tips, for eksempel hvis du er bekymret for en venn. Noen onsdager i året er det juniorklubb for 5. til 7. klasse.", "nb", "Tirsdag 16:00–21:00; Fredag 18:00–23:00", 359 },
                    { 302, "Membership: kr 50 per half-year. Members get in free on Tuesdays and Wednesdays, and pay kr 10 on Fridays. Members in upper secondary school get in free on Fridays too. Guests pay per visit: Tuesdays kr 15, Fridays kr 25.", "A municipal youth club in Dokka for young people from 8th grade up to the age of 19. You can also stop by for advice, for example if you are worried about a friend. On some Wednesdays during the year there is a junior club for grades 5 to 7.", "en", "Tuesday 16:00–21:00; Friday 18:00–23:00", 359 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 1, 351 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 2, 351 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 7, 351 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 3, 352 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 4, 352 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 5, 353 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 6, 354 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 3, 355 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 6, 355 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 6, 356 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 2, 357 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 3, 358 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 4, 358 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 7, 358 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 10, 358 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 6, 359 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 10, 359 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 5, 360 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 6, 360 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 9, 360 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 6, 361 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 6, 362 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 5, 363 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 3, 364 });

            migrationBuilder.DeleteData(
                table: "ResourceCategories",
                keyColumns: new[] { "CategoryId", "ResourceId" },
                keyValues: new object[] { 4, 364 });

            migrationBuilder.DeleteData(
                table: "ResourceMunicipalities",
                keyColumns: new[] { "MunicipalityId", "ResourceId" },
                keyValues: new object[] { 9, 21 });

            migrationBuilder.DeleteData(
                table: "ResourceMunicipalities",
                keyColumns: new[] { "MunicipalityId", "ResourceId" },
                keyValues: new object[] { 9, 321 });

            migrationBuilder.DeleteData(
                table: "ResourceMunicipalities",
                keyColumns: new[] { "MunicipalityId", "ResourceId" },
                keyValues: new object[] { 9, 360 });

            migrationBuilder.DeleteData(
                table: "ResourceMunicipalities",
                keyColumns: new[] { "MunicipalityId", "ResourceId" },
                keyValues: new object[] { 9, 361 });

            migrationBuilder.DeleteData(
                table: "ResourceMunicipalities",
                keyColumns: new[] { "MunicipalityId", "ResourceId" },
                keyValues: new object[] { 9, 362 });

            migrationBuilder.DeleteData(
                table: "ResourceMunicipalities",
                keyColumns: new[] { "MunicipalityId", "ResourceId" },
                keyValues: new object[] { 2, 363 });

            migrationBuilder.DeleteData(
                table: "ResourceMunicipalities",
                keyColumns: new[] { "MunicipalityId", "ResourceId" },
                keyValues: new object[] { 9, 363 });

            migrationBuilder.DeleteData(
                table: "ResourceMunicipalities",
                keyColumns: new[] { "MunicipalityId", "ResourceId" },
                keyValues: new object[] { 9, 364 });

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 285);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 286);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 287);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 288);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 289);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 290);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 291);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 292);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 293);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 294);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 295);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 296);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 297);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 298);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 299);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 300);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 301);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 302);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 303);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 304);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 305);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 306);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 307);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 308);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 309);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 310);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 311);

            migrationBuilder.DeleteData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 312);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 351);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 352);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 353);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 354);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 355);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 356);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 357);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 358);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 359);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 360);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 361);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 362);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 363);

            migrationBuilder.DeleteData(
                table: "Resources",
                keyColumn: "Id",
                keyValue: 364);

            migrationBuilder.DeleteData(
                table: "Municipalities",
                keyColumn: "Id",
                keyValue: 9);
        }
    }
}
