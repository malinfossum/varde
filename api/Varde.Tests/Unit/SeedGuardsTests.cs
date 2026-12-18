using Varde.Core.Models;
using Varde.Tests.Infrastructure;

namespace Varde.Tests.Unit;

public class SeedGuardsTests
{
    private static Resource Row(int id, ResourceCost? cost = null, string? nb = null, string? en = null) => new()
    {
        Id = id,
        Name = $"Row {id}",
        Cost = cost,
        Translations =
        [
            new ResourceTranslation { LanguageCode = "nb", Description = "nb", CostNote = nb },
            new ResourceTranslation { LanguageCode = "en", Description = "en", CostNote = en },
        ],
    };

    [Fact]
    public void Only_absolute_https_links_pass()
    {
        Resource[] rows =
        [
            new() { Id = 1, Name = "ok", Website = "https://example.no", ChatUrl = "https://chat.example.no" },
            new() { Id = 2, Name = "script", Website = "javascript:alert(1)" },
            new() { Id = 3, Name = "plain", ChatUrl = "http://example.no" },
            new() { Id = 4, Name = "relative", Website = "/kontakt" },
        ];

        Assert.Equal(
            [
                "row 2: Website javascript:alert(1) is not an absolute https:// URL",
                "row 3: ChatUrl http://example.no is not an absolute https:// URL",
                "row 4: Website /kontakt is not an absolute https:// URL",
            ],
            SeedGuards.LinkProblems(rows));
    }

    [Fact]
    public void Cost_and_cost_notes_must_agree()
    {
        Resource[] rows =
        [
            Row(1),                                              // not stated, no note: fine
            Row(2, ResourceCost.Free),                           // free without a note: fine
            Row(3, ResourceCost.Free, "Gratis", "Free"),         // free with both notes: fine
            Row(4, ResourceCost.Partly, "Kaffe 20 kr", "Coffee 20 kr"),
            Row(5, ResourceCost.Paid),                           // paid needs a note
            Row(6, ResourceCost.Partly, "Kaffe 20 kr"),          // partly needs both
            Row(7, null, "Gratis", "Free"),                      // a note without a cost
            Row(8, ResourceCost.Free, "Gratis"),                 // a note in one language only
        ];

        Assert.Equal(
            [
                "row 5: Paid needs a cost note in nb and en",
                "row 6: Partly needs a cost note in nb and en",
                "row 7: a cost note without a cost",
                "row 8: a cost note in one language only",
            ],
            SeedGuards.CostProblems(rows));
    }

    [Fact]
    public void English_cost_notes_keep_every_number()
    {
        Resource[] rows =
        [
            Row(1, ResourceCost.Partly, "Kaffe 20 kr, middag 50 kr", "Dinner NOK 50, coffee NOK 20"), // order may change
            Row(2, ResourceCost.Paid, "Egenandel 1 500 kr", "Fee NOK 1 500"),                          // grouping kept
            Row(3, ResourceCost.Paid, "Egenandel 50 kr", "Fee NOK 60"),                                // a changed number
            Row(4, ResourceCost.Paid, "Egenandel 1 500 kr", "Fee NOK 1500"),                           // regrouped digits
            Row(5, ResourceCost.Free, "Gratis og døgnåpen", "Free and 24-hour"),                        // døgn is 24
            Row(6, ResourceCost.Free, "Gratis og døgnåpen", "Free and open all day"),                   // døgn lost its 24
            Row(7, ResourceCost.Paid, "Egenandel 1 500 kr", "Fee NOK 1,500"),                          // separator not compared
        ];

        Assert.Equal(
            [
                "row 3: en cost note numbers [60] differ from nb [50]",
                "row 4: en cost note numbers [1500] differ from nb [1, 500]",
                "row 6: en cost note numbers [] differ from nb [24]",
            ],
            SeedGuards.NumberProblems(rows));
    }

    [Fact]
    public void Times_take_a_colon_and_ranges_an_en_dash_with_no_spaces()
    {
        static Resource Hours(int id, string nb, string? description = null) => new()
        {
            Id = id,
            Name = $"Row {id}",
            Translations = [new ResourceTranslation { LanguageCode = "nb", Description = description ?? "nb", OpeningHours = nb }],
        };

        Resource[] rows =
        [
            Hours(1, "Mandag–fredag kl. 08:00–15:30"),
            Hours(2, "Stengt 29.06, åpent igjen 28.10.2026"),
            Hours(3, "Hverdager 9.00–15.00"),
            Hours(4, "Hverdager 08:00 - 15:30", "Kom innom kl. 10.30"),
            Hours(5, "Hverdager 08:00-15:30"),
            Hours(6, "Telefontid 08-15:30, klubb for 5 - 7. trinn"),
            Hours(7, "mandag til fredag kl.10.00", "Kafé annenhver mandag kl. 10-12"),
            Hours(8, "Stengt 17.05"),
            Hours(9, "Mandag 08:00 til 16:00, Monday 08:00 to 16:00"),
            Hours(10, "Man-tor kl 10:00–15:00", "Onsdager (kl.10:30 for trim) kl. 11:00–13:00"),
            Hours(11, "Drop-in fra klokken 9", "Tur fra 11:30–15:00, trip from kl. 11:30–15:00, fra kl. 11:00"),
        ];

        Assert.Equal(
            [
                "row 3 nb OpeningHours: \"9.00\" takes a colon",
                "row 3 nb OpeningHours: \"15.00\" takes a colon",
                "row 4 nb OpeningHours: \"08:00 - 15:30\" takes an en dash with no spaces",
                "row 4 nb Description: \"10.30\" takes a colon",
                "row 5 nb OpeningHours: \"08:00-15:30\" takes an en dash with no spaces",
                "row 6 nb OpeningHours: \"08-15:30\" takes minutes at both ends",
                "row 7 nb OpeningHours: \"10.00\" takes a colon",
                "row 7 nb OpeningHours: \"kl.10\" takes \"kl.\" and a space",
                "row 7 nb Description: \"kl. 10-12\" takes minutes at both ends",
                "row 8 nb OpeningHours: \"17.05\" takes a colon",
                "row 9 nb OpeningHours: \"08:00 til 16:00\" takes an en dash with no spaces",
                "row 9 nb OpeningHours: \"08:00 to 16:00\" takes an en dash with no spaces",
                "row 10 nb OpeningHours: \"kl 10:00\" takes \"kl.\" and a space",
                "row 10 nb Description: \"kl.10:30\" takes \"kl.\" and a space",
                "row 11 nb OpeningHours: \"klokken\" is written \"kl.\"",
                "row 11 nb Description: \"fra 11:30–15:00\" takes the range without \"fra\" or \"from\"",
                "row 11 nb Description: \"from kl. 11:30–15:00\" takes the range without \"fra\" or \"from\"",
            ],
            SeedGuards.TimeProblems(rows));
    }

    [Fact]
    public void English_text_uses_US_spelling()
    {
        static Resource Text(int id, string lang, string description, string? costNote = null) => new()
        {
            Id = id,
            Name = $"Row {id}",
            Translations = [new ResourceTranslation { LanguageCode = lang, Description = description, CostNote = costNote }],
        };

        Resource[] rows =
        [
            Text(1, "en", "A volunteer center offering counseling"),
            Text(2, "nb", "Et senter i regi av en frivillig organisasjon, centre"),
            Text(3, "en", "A crisis centre's counselling", "Free for the Centre's members"),
            Text(4, "en", "Practise Norwegian with a local organisation"),
            Text(5, "en", "Keep practising with counsellors in colourful rooms; an organism and a programmer pass"),
            Text(6, "en", "A specialised team in a reorganised service", "Under the Norwegian Licence for Open Government Data"),
        ];
        Category[] categories =
        [
            new() { Id = 1, Slug = "a", Translations = [new CategoryTranslation { LanguageCode = "en", Name = "Crisis centres" }] },
            new() { Id = 2, Slug = "b", Translations = [new CategoryTranslation { LanguageCode = "nb", Name = "Krisesentre" }] },
        ];

        Assert.Equal(
            [
                "row 3 en Description: \"centre\" is spelled \"center\"",
                "row 3 en Description: \"counselling\" is spelled \"counseling\"",
                "row 3 en CostNote: \"Centre\" is spelled \"center\"",
                "row 4 en Description: \"Practise\" is spelled \"practice\"",
                "row 4 en Description: \"organisation\" is spelled \"organization\"",
                "row 5 en Description: \"counsellors\" is spelled \"counselors\"",
                "row 5 en Description: \"practising\" is spelled \"practicing\"",
                "row 5 en Description: \"colourful\" is spelled \"colorful\"",
                "row 6 en Description: \"reorganised\" is spelled \"reorganized\"",
                "row 6 en Description: \"specialised\" is spelled \"specialized\"",
                "category 1 en Name: \"centres\" is spelled \"centers\"",
            ],
            SeedGuards.SpellingProblems(rows, categories));
    }

    [Fact]
    public void Category_10_rows_must_sit_in_a_kommune_and_not_be_national()
    {
        static Resource Member(int id, int? municipalityId, bool national) => new()
        {
            Id = id,
            Name = $"Row {id}",
            MunicipalityId = municipalityId,
            IsNational = national,
            ResourceCategories = [new ResourceCategory { ResourceId = id, CategoryId = 10 }],
        };

        Resource[] rows = [Member(1, 1, false), Member(2, null, false), Member(3, 8, true)];

        Assert.Equal(
            ["row 2: category 10 without a kommune", "row 3: category 10 on a national service"],
            SeedGuards.Category10Problems(rows));
    }
}
