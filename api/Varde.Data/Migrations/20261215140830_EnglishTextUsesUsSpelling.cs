using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Varde.Data.Migrations
{
    /// <inheritdoc />
    public partial class EnglishTextUsesUsSpelling : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 20,
                column: "Description",
                value: "A free service offering counseling, couples therapy and mediation for families, couples and individuals. No referral is needed to book an appointment.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 24,
                columns: new[] { "CostNote", "Description" },
                values: new object[] { "Hamar interkommunale krisesenter is a free 24-hour emergency center.", "A free 24-hour service for women, men, children and older people affected by violence in close relationships. The center offers both protected accommodation and counseling for those who do not need to stay." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 26,
                column: "Description",
                value: "The municipality's service for adults with mental health or substance use difficulties, offering counseling, follow-up and practical everyday support. You can make contact yourself, without a doctor's referral.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 32,
                column: "Description",
                value: "A crisis center for women, men and children affected by violence in close relationships. The service is free.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 48,
                column: "Description",
                value: "The municipality's service for adults with mental health or substance use difficulties, offering counseling, follow-up and practical everyday support. You can have up to four conversations without a referral.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 52,
                column: "Description",
                value: "The Nav office for people living in Stange, offering help with financial assistance, work, housing and other social services. The guidance center is open for self-service.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 60,
                column: "Description",
                value: "The Nav office for people living in Løten, offering help with work, financial assistance, housing and managing your own money. The guidance center has computers you can use, and you can book a meeting with an adviser.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 62,
                column: "Description",
                value: "Free financial counseling for anyone struggling with debt or unable to make the budget add up. The adviser helps you get an overview and looks at options such as refinancing or a debt settlement.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 78,
                columns: new[] { "CostNote", "Description" },
                values: new object[] { "The service is free for residents because of the municipality's cooperation agreement with the center, and the waiting time is short.", "A resource center for people who have experienced sexual abuse, and for their relatives. You can get conversations and support free of charge, without a referral and without having reported it." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 80,
                columns: new[] { "CostNote", "Description" },
                values: new object[] { "We are a multidisciplinary, free and low-threshold help service and support center for people subjected to sexual abuse and their relatives.", "A resource center for people who have experienced sexual abuse or incest, and for their relatives. The service is free and no referral is needed." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 120,
                columns: new[] { "CostNote", "Description" },
                values: new object[] { "It costs nothing to stay at or get help from the crisis center.", "A free 24-hour service for anyone affected by violence in a close relationship. You can call for advice and guidance, and the center also offers a place to stay. The address is kept secret for safety reasons." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 128,
                column: "Description",
                value: "A resource center for people who have experienced sexual abuse or violence, offering counseling and guidance. You can get in touch by phone or text message.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 134,
                column: "Description",
                value: "The City of Oslo's outreach service in the city center, with a particular focus on young people up to 25. Patrols are out every day and evening, and you can also visit the advice service or call or text.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 138,
                column: "Description",
                value: "A low-threshold center with health and social services for people with substance use difficulties, offering a drug consumption room, field nursing, a doctor and emergency overnight accommodation. Field nursing offers free drop-in health services. An emergency bed needs a formal decision (vedtak): on weekdays 09:00–15:00 contact your district (bydel), at other times Oslo legevakt or the psychosocial emergency service.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 142,
                column: "Description",
                value: "A drop-in center for people over 18 with substance use problems, where you can get food, drink, clothes and a chance to wash. You can come without an appointment.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 144,
                column: "Description",
                value: "A center for self-help and coping, where you can get help starting or finding a self-help group. The service is free and needs no referral.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 162,
                column: "Description",
                value: "A free service offering counseling, couples therapy, parenting guidance and mediation. No referral is needed to book. The office works with the Søndre Nordstrand, Nordstrand, Grünerløkka and Frogner districts.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 164,
                column: "Description",
                value: "A free service offering counseling, couples therapy, parenting guidance and mediation. No referral is needed to book. The office works with the Alna, Gamle Oslo, Østensjø and Nordre Aker districts.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 166,
                column: "Description",
                value: "A free service offering counseling, couples therapy, parenting guidance and mediation. The office was formerly called Homansbyen. No referral is needed to book. The office works with the St. Hanshaugen, Ullern, Sagene and Vestre Aker districts.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 168,
                column: "Description",
                value: "A free service offering counseling, couples therapy, parenting guidance and mediation. No referral is needed to book. The office works with the Bjerke, Grorud and Stovner districts.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 182,
                column: "Description",
                value: "Kirkens Bymisjon's center at Grønland, with meeting places, activities and follow-up for people in difficult life situations.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 190,
                column: "Description",
                value: "A user-run center in Hamar with a café, creative and music workshops, outdoor activities and work training. All activities are drug-free, and you can get in touch yourself.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 198,
                column: "Description",
                value: "A contact center in Torggata for people struggling with drug use. Food is handed out every Wednesday, dinner is served in the contact café, and you can talk to a social worker.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 202,
                column: "Description",
                value: "A new support center for relatives and bereaved of people with an incurable illness, opened on 28 September 2026. It is meant to be an open meeting place at Høyensalgata 74.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 208,
                column: "Description",
                value: "An open kindergarten for children under school age together with an adult, with a set song time and free play at the volunteer center's premises. Bring your own food and drink.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 224,
                column: "Description",
                value: "The local branch runs regular meeting places: Onsdagstreffen for seniors with light exercise, coffee and waffles, Barnas Røde Kors for children in grades 1 to 7, and Norsktrening for people who want to practice Norwegian. The Besøksvenn visiting service is for people who feel lonely.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 232,
                column: "Description",
                value: "The Øverby branch of the volunteer center runs the Øverby café and a Thursday meeting at Øverbyvegen 95, run by volunteers. You can drop in during opening hours.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 240,
                column: "Description",
                value: "A weekly meeting where you can practice Norwegian in safe, informal settings with volunteers from the local community, as a supplement to formal Norwegian classes. You do not need to sign up, you just turn up.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 244,
                column: "Description",
                value: "The local Mental Helse association runs a regular open meeting place every Tuesday in the premises of Brumunddal volunteer center. You can come to meet others, have lunch and a coffee.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 246,
                column: "Description",
                value: "A volunteer center in Brumunddal meant to be a meeting place across generations. The groups are open to everyone, including a walking group on Wednesdays and a knitting café every other Thursday.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 250,
                column: "Description",
                value: "An open meeting place in Moelv where you can practice spoken Norwegian and get to know others, whatever your level of Norwegian. You do not need to sign up, you just turn up at Kilde Skole.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 252,
                column: "Description",
                value: "A weekly exercise hour at Buttekvern activity center in Brumunddal to raise your pulse and get your body moving. The session is free and open to everyone.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 256,
                column: "Description",
                value: "The volunteer center in Ottestad is an open meeting place in the Fløi building at Kjonerudtunet, run by the kommune. It holds activities and gatherings through the year, some for set groups and others for everyone, and welcomes people who want to volunteer.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 262,
                column: "Description",
                value: "The volunteer center is a social meeting place in Løten with regular offers such as a café on Mondays, a walking group on Tuesdays, a meeting for older people on Wednesdays and a mobile and computer help hour on Fridays. You can also get a volunteer to accompany you to appointments, or sign up as a volunteer yourself.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 270,
                column: "Description",
                value: "A volunteer center with an open café every weekday and groups such as the hobby club, exercise group and language café. You can drop in for a coffee, a chat or to join the activities.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 272,
                column: "Description",
                value: "An open meeting place for toddlers, seniors and everyone in between, with a café on weekdays, hobby groups, boccia, a singing café, courses and outings. It is run by a voluntary organization and is based in the Folkvang municipal building.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 276,
                column: "Description",
                value: "A free youth club in the town center for young people aged 10 to 18, with gaming, board games, music, dance, homework help and skating. On Tuesdays there is a junior club for grades 5 to 7.");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 20,
                column: "Description",
                value: "A free service offering counselling, couples therapy and mediation for families, couples and individuals. No referral is needed to book an appointment.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 24,
                columns: new[] { "CostNote", "Description" },
                values: new object[] { "Hamar interkommunale krisesenter is a free 24-hour emergency centre.", "A free 24-hour service for women, men, children and older people affected by violence in close relationships. The centre offers both protected accommodation and counselling for those who do not need to stay." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 26,
                column: "Description",
                value: "The municipality's service for adults with mental health or substance use difficulties, offering counselling, follow-up and practical everyday support. You can make contact yourself, without a doctor's referral.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 32,
                column: "Description",
                value: "A crisis centre for women, men and children affected by violence in close relationships. The service is free.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 48,
                column: "Description",
                value: "The municipality's service for adults with mental health or substance use difficulties, offering counselling, follow-up and practical everyday support. You can have up to four conversations without a referral.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 52,
                column: "Description",
                value: "The Nav office for people living in Stange, offering help with financial assistance, work, housing and other social services. The guidance centre is open for self-service.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 60,
                column: "Description",
                value: "The Nav office for people living in Løten, offering help with work, financial assistance, housing and managing your own money. The guidance centre has computers you can use, and you can book a meeting with an adviser.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 62,
                column: "Description",
                value: "Free financial counselling for anyone struggling with debt or unable to make the budget add up. The adviser helps you get an overview and looks at options such as refinancing or a debt settlement.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 78,
                columns: new[] { "CostNote", "Description" },
                values: new object[] { "The service is free for residents because of the municipality's cooperation agreement with the centre, and the waiting time is short.", "A resource centre for people who have experienced sexual abuse, and for their relatives. You can get conversations and support free of charge, without a referral and without having reported it." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 80,
                columns: new[] { "CostNote", "Description" },
                values: new object[] { "We are a multidisciplinary, free and low-threshold help service and support centre for people subjected to sexual abuse and their relatives.", "A resource centre for people who have experienced sexual abuse or incest, and for their relatives. The service is free and no referral is needed." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 120,
                columns: new[] { "CostNote", "Description" },
                values: new object[] { "It costs nothing to stay at or get help from the crisis centre.", "A free 24-hour service for anyone affected by violence in a close relationship. You can call for advice and guidance, and the centre also offers a place to stay. The address is kept secret for safety reasons." });

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 128,
                column: "Description",
                value: "A resource centre for people who have experienced sexual abuse or violence, offering counselling and guidance. You can get in touch by phone or text message.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 134,
                column: "Description",
                value: "The City of Oslo's outreach service in the city centre, with a particular focus on young people up to 25. Patrols are out every day and evening, and you can also visit the advice service or call or text.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 138,
                column: "Description",
                value: "A low-threshold centre with health and social services for people with substance use difficulties, offering a drug consumption room, field nursing, a doctor and emergency overnight accommodation. Field nursing offers free drop-in health services. An emergency bed needs a formal decision (vedtak): on weekdays 09:00–15:00 contact your district (bydel), at other times Oslo legevakt or the psychosocial emergency service.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 142,
                column: "Description",
                value: "A drop-in centre for people over 18 with substance use problems, where you can get food, drink, clothes and a chance to wash. You can come without an appointment.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 144,
                column: "Description",
                value: "A centre for self-help and coping, where you can get help starting or finding a self-help group. The service is free and needs no referral.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 162,
                column: "Description",
                value: "A free service offering counselling, couples therapy, parenting guidance and mediation. No referral is needed to book. The office works with the Søndre Nordstrand, Nordstrand, Grünerløkka and Frogner districts.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 164,
                column: "Description",
                value: "A free service offering counselling, couples therapy, parenting guidance and mediation. No referral is needed to book. The office works with the Alna, Gamle Oslo, Østensjø and Nordre Aker districts.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 166,
                column: "Description",
                value: "A free service offering counselling, couples therapy, parenting guidance and mediation. The office was formerly called Homansbyen. No referral is needed to book. The office works with the St. Hanshaugen, Ullern, Sagene and Vestre Aker districts.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 168,
                column: "Description",
                value: "A free service offering counselling, couples therapy, parenting guidance and mediation. No referral is needed to book. The office works with the Bjerke, Grorud and Stovner districts.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 182,
                column: "Description",
                value: "Kirkens Bymisjon's centre at Grønland, with meeting places, activities and follow-up for people in difficult life situations.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 190,
                column: "Description",
                value: "A user-run centre in Hamar with a café, creative and music workshops, outdoor activities and work training. All activities are drug-free, and you can get in touch yourself.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 198,
                column: "Description",
                value: "A contact centre in Torggata for people struggling with drug use. Food is handed out every Wednesday, dinner is served in the contact café, and you can talk to a social worker.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 202,
                column: "Description",
                value: "A new support centre for relatives and bereaved of people with an incurable illness, opened on 28 September 2026. It is meant to be an open meeting place at Høyensalgata 74.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 208,
                column: "Description",
                value: "An open kindergarten for children under school age together with an adult, with a set song time and free play at the volunteer centre's premises. Bring your own food and drink.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 224,
                column: "Description",
                value: "The local branch runs regular meeting places: Onsdagstreffen for seniors with light exercise, coffee and waffles, Barnas Røde Kors for children in grades 1 to 7, and Norsktrening for people who want to practise Norwegian. The Besøksvenn visiting service is for people who feel lonely.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 232,
                column: "Description",
                value: "The Øverby branch of the volunteer centre runs the Øverby café and a Thursday meeting at Øverbyvegen 95, run by volunteers. You can drop in during opening hours.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 240,
                column: "Description",
                value: "A weekly meeting where you can practise Norwegian in safe, informal settings with volunteers from the local community, as a supplement to formal Norwegian classes. You do not need to sign up, you just turn up.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 244,
                column: "Description",
                value: "The local Mental Helse association runs a regular open meeting place every Tuesday in the premises of Brumunddal volunteer centre. You can come to meet others, have lunch and a coffee.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 246,
                column: "Description",
                value: "A volunteer centre in Brumunddal meant to be a meeting place across generations. The groups are open to everyone, including a walking group on Wednesdays and a knitting café every other Thursday.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 250,
                column: "Description",
                value: "An open meeting place in Moelv where you can practise spoken Norwegian and get to know others, whatever your level of Norwegian. You do not need to sign up, you just turn up at Kilde Skole.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 252,
                column: "Description",
                value: "A weekly exercise hour at Buttekvern activity centre in Brumunddal to raise your pulse and get your body moving. The session is free and open to everyone.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 256,
                column: "Description",
                value: "The volunteer centre in Ottestad is an open meeting place in the Fløi building at Kjonerudtunet, run by the kommune. It holds activities and gatherings through the year, some for set groups and others for everyone, and welcomes people who want to volunteer.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 262,
                column: "Description",
                value: "The volunteer centre is a social meeting place in Løten with regular offers such as a café on Mondays, a walking group on Tuesdays, a meeting for older people on Wednesdays and a mobile and computer help hour on Fridays. You can also get a volunteer to accompany you to appointments, or sign up as a volunteer yourself.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 270,
                column: "Description",
                value: "A volunteer centre with an open café every weekday and groups such as the hobby club, exercise group and language café. You can drop in for a coffee, a chat or to join the activities.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 272,
                column: "Description",
                value: "An open meeting place for toddlers, seniors and everyone in between, with a café on weekdays, hobby groups, boccia, a singing café, courses and outings. It is run by a voluntary organisation and is based in the Folkvang municipal building.");

            migrationBuilder.UpdateData(
                table: "ResourceTranslations",
                keyColumn: "Id",
                keyValue: 276,
                column: "Description",
                value: "A free youth club in the town centre for young people aged 10 to 18, with gaming, board games, music, dance, homework help and skating. On Tuesdays there is a junior club for grades 5 to 7.");
        }
    }
}
