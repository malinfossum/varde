using System.Text.RegularExpressions;
using Varde.Core;
using Varde.Core.Models;
using Varde.Data.Seed;

namespace Varde.Tests.Infrastructure;

/// <summary>
/// Checks over seeded resources that are easier to prove with a fixture than with a migration.
/// Each returns one readable line per problem; SeedDataTests runs them over the real seed and
/// SeedGuardsTests shows each one failing on a fixture.
/// </summary>
public static partial class SeedGuards
{
    /// <summary>Every Website and ChatUrl is an absolute https:// URL, so no seed value can become a javascript: link.</summary>
    public static List<string> LinkProblems(IEnumerable<Resource> resources) =>
        resources
            .SelectMany(r => new[] { (r.Id, Field: "Website", Url: r.Website), (r.Id, Field: "ChatUrl", Url: r.ChatUrl) })
            .Where(link => link.Url is not null && !IsHttps(link.Url))
            .Select(link => $"row {link.Id}: {link.Field} {link.Url} is not an absolute https:// URL")
            .ToList();

    /// <summary>
    /// Paid and Partly need a note in every language; Free may have notes in every language or
    /// none; a note never stands without a cost.
    /// </summary>
    public static List<string> CostProblems(IEnumerable<Resource> resources)
    {
        var problems = new List<string>();
        foreach (var r in resources)
        {
            var noted = r.Translations
                .Where(t => !string.IsNullOrWhiteSpace(t.CostNote))
                .Select(t => t.LanguageCode)
                .ToHashSet();
            var inEveryLanguage = noted.SetEquals(Language.Supported);
            switch (r.Cost)
            {
                case null when noted.Count > 0:
                    problems.Add($"row {r.Id}: a cost note without a cost");
                    break;
                case ResourceCost.Paid or ResourceCost.Partly when !inEveryLanguage:
                    problems.Add($"row {r.Id}: {r.Cost} needs a cost note in nb and en");
                    break;
                case ResourceCost.Free when noted.Count > 0 && !inEveryLanguage:
                    problems.Add($"row {r.Id}: a cost note in one language only");
                    break;
            }
        }

        return problems;
    }

    /// <summary>
    /// The en note keeps every number of the nb note, digit for digit and split into the same
    /// digit groups. The separator between groups is not compared, so "1 500" and "1,500" agree.
    /// Order may change with the sentence. Missing notes are CostProblems' job.
    /// </summary>
    public static List<string> NumberProblems(IEnumerable<Resource> resources)
    {
        var problems = new List<string>();
        foreach (var r in resources)
        {
            var nb = r.Translations.FirstOrDefault(t => t.LanguageCode == "nb")?.CostNote;
            var en = r.Translations.FirstOrDefault(t => t.LanguageCode == "en")?.CostNote;
            if (nb is null || en is null) continue;
            var (nbNumbers, enNumbers) = (Numbers(nb), Numbers(en));
            if (!nbNumbers.SequenceEqual(enNumbers))
                problems.Add(
                    $"row {r.Id}: en cost note numbers [{string.Join(", ", enNumbers)}] differ from nb [{string.Join(", ", nbNumbers)}]");
        }

        return problems;
    }

    private static bool IsHttps(string url) =>
        Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps;

    // "døgn" is a number in disguise: nb "døgnåpen" and en "24-hour" say the same thing, so each
    // "døgn" counts as a 24.
    private static List<string> Numbers(string note) =>
        Digits().Matches(note).Select(m => m.Value)
            .Concat(Enumerable.Repeat("24", Regex.Count(note, "døgn", RegexOptions.IgnoreCase)))
            .Order(StringComparer.Ordinal).ToList();

    [GeneratedRegex(@"\d+")]
    private static partial Regex Digits();

    /// <summary>
    /// Times take a colon and ranges an en dash with no spaces: "08:00–15:30", never "08.00",
    /// "08:00 - 15:30" or "08:00 til 15:30". "kl." takes a space before the time ("kl. 10:00"),
    /// "klokken" is written "kl." and a dash range stands without "fra" or "from". Checks the
    /// text a person reads (opening hours, description, cost note) in every language. A date with
    /// a year ("28.10.2026") passes. A date without one reads as a time when its day could be an
    /// hour ("17.05"), so write it in words ("17. mai") or add the year.
    /// </summary>
    public static List<string> TimeProblems(IEnumerable<Resource> resources)
    {
        var problems = new List<string>();
        foreach (var r in resources)
            foreach (var t in r.Translations)
                foreach (var (field, text) in new[] { ("OpeningHours", t.OpeningHours), ("Description", t.Description), ("CostNote", t.CostNote) })
                {
                    if (text is null) continue;
                    foreach (Match m in PeriodTime().Matches(text))
                        problems.Add($"row {r.Id} {t.LanguageCode} {field}: \"{m.Value}\" takes a colon");
                    foreach (Match m in LooseRange().Matches(text))
                        problems.Add($"row {r.Id} {t.LanguageCode} {field}: \"{m.Value}\" takes an en dash with no spaces");
                    foreach (Match m in MixedRange().Matches(text))
                        problems.Add($"row {r.Id} {t.LanguageCode} {field}: \"{m.Value}\" takes minutes at both ends");
                    foreach (Match m in KlNoSpace().Matches(text))
                        problems.Add($"row {r.Id} {t.LanguageCode} {field}: \"{m.Value}\" takes \"kl.\" and a space");
                    foreach (Match m in Klokken().Matches(text))
                        problems.Add($"row {r.Id} {t.LanguageCode} {field}: \"{m.Value}\" is written \"kl.\"");
                    foreach (Match m in FromDashRange().Matches(text))
                        problems.Add($"row {r.Id} {t.LanguageCode} {field}: \"{m.Value}\" takes the range without \"fra\" or \"from\"");
                }

        return problems;
    }

    // An hour 0-23, a period and two minute digits, with no digit or "d." before it and no digit or
    // further ".d" after it, so "28.10.2026" stays out and "kl.10.00" is caught.
    [GeneratedRegex(@"(?<!\d|\d\.|:)([01]?\d|2[0-3])\.[0-5]\d(?!\d|[.:]\d)")]
    private static partial Regex PeriodTime();

    // Two colon times joined by anything but a bare en dash, words included ("til", "to").
    [GeneratedRegex(@"\d{1,2}:\d{2}(?: [-–—] ?| ?[-–—] |[-—]| (?:til|to) )\d{1,2}:\d{2}")]
    private static partial Regex LooseRange();

    // A range with minutes at one end only ("08-15:30"), or a bare range after "kl." ("kl. 10-12").
    // Other bare ranges ("9-15") are not checked: "grades 5 - 7" and "13-20 år" look the same.
    [GeneratedRegex(@"(?<![\d:.])\d{1,2} ?[-–—] ?\d{1,2}:\d{2}|\d{1,2}:\d{2} ?[-–—] ?\d{1,2}(?![\d:]|\.\d)|kl\.? ?\d{1,2} ?[-–—] ?\d{1,2}(?![\d:]|\.\d)")]
    private static partial Regex MixedRange();

    // "kl" and a time without the period and the space between them: "kl 10:00", "kl.10:00", "kl10".
    [GeneratedRegex(@"\b[Kk]l[. ]?\d{1,2}(?::\d{2})?")]
    private static partial Regex KlNoSpace();

    // "klokken" before a number: "klokken 9", "klokken 09:30".
    [GeneratedRegex(@"\b[Kk]lokken(?= \d)")]
    private static partial Regex Klokken();

    // "fra" or "from" before a dash range: "fra 11:30–15:00", "from kl. 11:30–15:00".
    [GeneratedRegex(@"\b(?:[Ff]ra|[Ff]rom) (?:kl\. )?\d{1,2}:\d{2}–\d{1,2}:\d{2}")]
    private static partial Regex FromDashRange();

    /// <summary>
    /// English text uses US spelling: "center", never "centre". Checks the en opening hours,
    /// description and cost note of every resource, and the en name of every category, for the
    /// British forms in <see cref="UsForms"/>, inflections included ("practising", "colours").
    /// </summary>
    public static List<string> SpellingProblems(IEnumerable<Resource> resources, IEnumerable<Category> categories)
    {
        var problems = new List<string>();
        foreach (var r in resources)
            foreach (var t in r.Translations.Where(t => t.LanguageCode == "en"))
                foreach (var (field, text) in new[] { ("OpeningHours", t.OpeningHours), ("Description", t.Description), ("CostNote", t.CostNote) })
                    problems.AddRange(BritishWords(text).Select(w => $"row {r.Id} en {field}: {w}"));
        foreach (var c in categories)
            foreach (var t in c.Translations.Where(t => t.LanguageCode == "en"))
                problems.AddRange(BritishWords(t.Name).Select(w => $"category {c.Id} en Name: {w}"));

        return problems;
    }

    private static IEnumerable<string> BritishWords(string? text)
    {
        if (text is null) return [];
        var ordinary = OfficialNames.Aggregate(text, (t, name) => t.Replace(name, "", StringComparison.Ordinal));
        return UsForms.SelectMany(form => form.British.Matches(ordinary).Select(m =>
            $"\"{m.Value}\" is spelled \"{form.British.Replace(m.Value.ToLowerInvariant(), form.Us)}\""));
    }

    // Official English names keep their own spelling.
    private static readonly string[] OfficialNames = ["Norwegian Licence for Open Government Data"];

    // Each British stem with the endings it takes, and the US replacement. A pattern matches whole
    // words, with an optional "re", "dis" or "un" in front ("reorganised"), so "organism" and
    // "programmer" pass, and "cancellation" and the noun "analyses" are US spelling already.
    private static readonly (Regex British, string Us)[] UsForms = new (string British, string Us)[]
    {
        (@"centre(s?)", "center$1"),
        (@"centred", "centered"),
        (@"counsell(ing|or|ors|ed)", "counsel$1"),
        (@"practis(e|ed|es|ing)", "practic$1"),
        (@"organis(e|ed|es|ing|ation|ations|ational|er|ers)", "organiz$1"),
        (@"specialis(e|ed|es|ing|ation)", "specializ$1"),
        (@"recognis(e|ed|es|ing|able)", "recogniz$1"),
        (@"prioritis(e|ed|es|ing)", "prioritiz$1"),
        (@"realis(e|ed|es|ing|ation)", "realiz$1"),
        (@"minimis(e|ed|es|ing)", "minimiz$1"),
        (@"authoris(e|ed|es|ing|ation)", "authoriz$1"),
        (@"apologis(e|ed|es|ing)", "apologiz$1"),
        (@"emphasis(e|ed|es|ing)", "emphasiz$1"),
        (@"analys(e|ed|ing)", "analyz$1"),
        (@"colour(s|ed|ful|ing|less)?", "color$1"),
        (@"behaviour(s|al)?", "behavior$1"),
        (@"neighbour(s|hood|hoods|ing)?", "neighbor$1"),
        (@"favour(s|ed|ite|ites|able|ably)?", "favor$1"),
        (@"labour", "labor"),
        (@"licence(s?)", "license$1"),
        (@"defence(s?)", "defense$1"),
        (@"offence(s?)", "offense$1"),
        (@"programme(s?)", "program$1"),
        (@"travell(ed|ing|er|ers)", "travel$1"),
        (@"cancell(ed|ing)", "cancel$1"),
        (@"labell(ed|ing)", "label$1"),
        (@"catalogue(s?)", "catalog$1"),
        (@"enrol(s|ment|ments)?", "enroll$1"),
        (@"fulfil(s|ment)?", "fulfill$1"),
        (@"judgement(s?)", "judgment$1"),
        (@"ageing", "aging"),
        (@"paediatr(ic|ics|ician|icians)", "pediatr$1"),
        (@"grey(s|er|ish)?", "gray$1"),
        (@"theatre(s?)", "theater$1"),
        (@"metre(s?)", "meter$1"),
    }.Select(f => (new Regex($@"\b(?<prefix>re|dis|un)?{f.British}\b", RegexOptions.IgnoreCase), "${prefix}" + f.Us)).ToArray();

    /// <summary>Category 10 lists places in a kommune, so a member is never national and always has one.</summary>
    public static List<string> Category10Problems(IEnumerable<Resource> resources)
    {
        var problems = new List<string>();
        foreach (var r in resources.Where(r => r.ResourceCategories.Any(rc => rc.CategoryId == Categories.Lavterskeltilbud)))
        {
            if (r.MunicipalityId is null) problems.Add($"row {r.Id}: category 10 without a kommune");
            if (r.IsNational) problems.Add($"row {r.Id}: category 10 on a national service");
        }

        return problems;
    }
}
