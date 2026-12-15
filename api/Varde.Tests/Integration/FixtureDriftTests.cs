using System.Text.Json.Nodes;
using Varde.Tests.Infrastructure;

namespace Varde.Tests.Integration;

/// <summary>
/// The web e2e suite runs on a data snapshot (web/e2e/fixtures/data), because public/data is
/// gitignored and normally comes from the API at deploy time. These tests export resources and
/// categories through the API, the way web/scripts/export-data.mjs does, and fail when the snapshot
/// no longer matches, so a data PR cannot leave e2e measuring rows that no longer ship. The place
/// files (municipalities, kommuner, counties, aliases) are built in JavaScript and not checked here.
///
/// Rows are compared by id, not by position: the API sorts by name, and name order depends on the
/// database collation (æ, ø and å sort differently on Windows and in CI).
/// </summary>
public class FixtureDriftTests
{
    private const string Refresh =
        "Refresh the snapshot: start the API against a database migrated to this branch, then run "
        + "`npm run fixtures` in web/.";

    public static TheoryData<string> Languages => new() { "nb", "en" };

    [DbTheory]
    [MemberData(nameof(Languages))]
    public async Task The_e2e_resources_snapshot_matches_the_seed(string lang)
    {
        using var factory = new VardeApiFactory { KeepSeedData = true };
        using var client = factory.CreateClient();

        var exported = new JsonArray();
        for (var page = 1; ; page++)
        {
            var result = JsonNode.Parse(
                await client.GetStringAsync($"/api/resources?lang={lang}&pageSize=100&page={page}"))!;
            var items = result["items"]!.AsArray();
            foreach (var item in items.ToList()) exported.Add(item!.DeepClone());
            if (exported.Count >= (int)result["totalCount"]! || items.Count == 0) break;
        }

        AssertSameRows(exported, $"resources.{lang}.json");
    }

    [DbTheory]
    [MemberData(nameof(Languages))]
    public async Task The_e2e_categories_snapshot_matches_the_seed(string lang)
    {
        using var factory = new VardeApiFactory { KeepSeedData = true };
        using var client = factory.CreateClient();

        var exported = JsonNode.Parse(await client.GetStringAsync($"/api/categories?lang={lang}"))!.AsArray();

        AssertSameRows(exported, $"categories.{lang}.json");
    }

    // One line per row that differs, naming the fields, so the failure says what drifted
    // without printing the values.
    private static void AssertSameRows(JsonArray exported, string fixture)
    {
        var path = Path.Combine(SeedDocs.RepoRoot(), "web", "e2e", "fixtures", "data", fixture);
        var snapshot = JsonNode.Parse(File.ReadAllText(path))!.AsArray();

        var seed = exported.ToDictionary(row => (int)row!["id"]!, row => row!.AsObject());
        var snap = snapshot.ToDictionary(row => (int)row!["id"]!, row => row!.AsObject());

        var problems = new List<string>();
        foreach (var id in seed.Keys.Except(snap.Keys).Order())
            problems.Add($"row {id}: in the seed, missing from the snapshot");
        foreach (var id in snap.Keys.Except(seed.Keys).Order())
            problems.Add($"row {id}: in the snapshot, gone from the seed");
        foreach (var id in seed.Keys.Intersect(snap.Keys).Order())
        {
            var fields = seed[id].Select(p => p.Key).Union(snap[id].Select(p => p.Key))
                .Where(key => !JsonNode.DeepEquals(seed[id][key], snap[id][key]))
                .ToList();
            if (fields.Count > 0) problems.Add($"row {id}: {string.Join(", ", fields)} differ");
        }

        Assert.True(
            problems.Count == 0,
            $"{fixture} has drifted from the seed on {problems.Count} rows. {Refresh}\n{string.Join("\n", problems)}");
    }
}
