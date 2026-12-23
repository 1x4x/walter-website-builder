using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var folder = Directory.CreateDirectory(Path.Combine(app.Environment.ContentRootPath, "Data"));
string FileFor(Guid id) => Path.Combine(folder.FullName, $"{id}.json");
var options = new JsonSerializerOptions(JsonSerializerDefaults.Web) { WriteIndented = true };
var gate = new object();
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapGet("/api/sites", () => {
    lock (gate) {
        var list = new List<object>();
        foreach (var file in folder.GetFiles("*.json").OrderByDescending(f => f.LastWriteTimeUtc)) {
            if (!Guid.TryParseExact(Path.GetFileNameWithoutExtension(file.Name),"D",out var id)) continue;
            try {
                var site = JsonSerializer.Deserialize<Site>(File.ReadAllText(file.FullName), options);
                if (site != null) list.Add(new { id, site.Name });
            } catch (JsonException) { app.Logger.LogWarning("Invalid JSON in {File}", file.Name); }
        }
        return Results.Ok(list);
    }
});
app.MapGet("/api/sites/{id:guid}", (Guid id) => {
    lock (gate) return File.Exists(FileFor(id)) ? Results.Text(File.ReadAllText(FileFor(id)), "application/json") : Results.NotFound();
});
app.MapPut("/api/sites/{id:guid}", (Guid id, Site site) => {
    if (string.IsNullOrWhiteSpace(site.Name) || site.Blocks == null ||
        site.Blocks.Any(b => b == null || b.Type is not ("Hero" or "Text" or "Button" or "Heading" or "Image") || b.Text == null || b.Detail == null)
        || !System.Text.RegularExpressions.Regex.IsMatch(site.Color ?? "", @"\A#[a-fA-F0-9]{6}\z"))
        return Results.BadRequest();
    lock (gate) {
        var path = FileFor(id);
        File.WriteAllText(path + ".tmp", JsonSerializer.Serialize(site, options));
        File.Move(path + ".tmp", path, true);
    }
    return Results.NoContent();
});
app.Run();
record Site(string Name, string Color, Block[] Blocks);
record Block(string Type, string Text, string Detail);
