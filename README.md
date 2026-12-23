# Walter Website Builder

Run with the .NET 10 SDK from this directory.

    dotnet run --no-launch-profile --urls http://localhost:5217

Open http://localhost:5217. Select a layer to edit it, use the arrows to reorder blocks and choose Save to persist changes. New starts a separate project. Export HTML downloads a standalone page with external image URLs preserved.

Each saved site lives in Data/<guid>.json. Back up this directory separately because Git ignores it. The most recently saved site opens on startup. This local editor has no authentication. Keep it on localhost.
