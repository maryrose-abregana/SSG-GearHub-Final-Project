using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.DTOs.Equipment;
using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Endpoints
{
    public static class EquipmentEndpoints
    {
        private const long MaxEquipmentImageBytes = 5 * 1024 * 1024;
        private static readonly byte[] PngSignature = { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A };

        private static (string Extension, string ContentType)? DetectImageFormat(
            ReadOnlySpan<byte> header,
            string fileName,
            string contentType)
        {
            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            var mediaType = contentType.Trim().ToLowerInvariant();

            if (header.Length >= PngSignature.Length
                && header[..PngSignature.Length].SequenceEqual(PngSignature)
                && extension == ".png" && mediaType == "image/png")
            {
                return (".png", "image/png");
            }

            if (header.Length >= 3
                && header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF
                && extension is ".jpg" or ".jpeg" && mediaType == "image/jpeg")
            {
                return (extension, "image/jpeg");
            }

            if (header.Length >= 12
                && header[0] == (byte)'R' && header[1] == (byte)'I'
                && header[2] == (byte)'F' && header[3] == (byte)'F'
                && header[8] == (byte)'W' && header[9] == (byte)'E'
                && header[10] == (byte)'B' && header[11] == (byte)'P'
                && extension == ".webp" && mediaType == "image/webp")
            {
                return (".webp", "image/webp");
            }

            return null;
        }

        public static IEndpointRouteBuilder MapEquipmentEndpoints(
            this IEndpointRouteBuilder app)
        {
            app.MapGet("/api/equipment",
                async (ApplicationDbContext db) =>
                {
                    var equipment = await db.Equipment
                        .AsNoTracking()
                        .Where(e => !e.IsDeleted)
                        .ToListAsync();

                    return Results.Ok(equipment);
                })
                .WithName("GetAllEquipment")
                .WithTags("Equipment")
                .Produces<List<Equipment>>(StatusCodes.Status200OK);

            app.MapGet("/api/equipment/{id}",
                async (string id, ApplicationDbContext db) =>
                {
                    var equipment = await db.Equipment
                        .AsNoTracking()
                        .FirstOrDefaultAsync(e => e.EquipmentId == id && !e.IsDeleted);

                    if (equipment is null)
                    {
                        return Results.NotFound();
                    }

                    return Results.Ok(equipment);
                })
                .WithName("GetEquipmentById")
                .WithTags("Equipment")
                .Produces<Equipment>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status404NotFound);

            app.MapPost("/api/equipment/images",
                async (
                    IFormFile file,
                    HttpContext context,
                    IWebHostEnvironment environment,
                    IConfiguration configuration) =>
                {
                    if (!context.User.IsInRole("Admin"))
                    {
                        return Results.Forbid();
                    }

                    if (file is null || file.Length <= 0)
                    {
                        return Results.BadRequest(new { message = "Choose a non-empty PNG, JPG, JPEG, or WebP image." });
                    }

                    if (file.Length > MaxEquipmentImageBytes)
                    {
                        return Results.BadRequest(new { message = "Equipment images must be 5 MB or smaller." });
                    }

                    var header = new byte[12];
                    var headerLength = 0;
                    await using (var input = file.OpenReadStream())
                    {
                        while (headerLength < header.Length)
                        {
                            var read = await input.ReadAsync(
                                header.AsMemory(headerLength),
                                context.RequestAborted);
                            if (read == 0) break;
                            headerLength += read;
                        }
                    }

                    var format = DetectImageFormat(
                        header.AsSpan(0, headerLength),
                        file.FileName,
                        file.ContentType);
                    if (format is null)
                    {
                        return Results.BadRequest(new
                        {
                            message = "The file must be a valid PNG, JPG, JPEG, or WebP image with a matching file type."
                        });
                    }

                    var configuredDirectory = configuration["EquipmentImages:Directory"];
                    var storageDirectory = Path.GetFullPath(
                        string.IsNullOrWhiteSpace(configuredDirectory)
                            ? Path.Combine(environment.ContentRootPath, "App_Data", "equipment-images")
                            : configuredDirectory);
                    Directory.CreateDirectory(storageDirectory);

                    var fileName = $"{Guid.NewGuid():N}{format.Value.Extension}";
                    var destinationPath = Path.Combine(storageDirectory, fileName);
                    await using (var output = new FileStream(
                        destinationPath,
                        FileMode.CreateNew,
                        FileAccess.Write,
                        FileShare.None,
                        bufferSize: 81920,
                        useAsync: true))
                    await using (var input = file.OpenReadStream())
                    {
                        await input.CopyToAsync(output, context.RequestAborted);
                    }

                    var configuredPublicBaseUrl = configuration["PublicApiBaseUrl"]?.TrimEnd('/');
                    var requestBaseUrl = $"{context.Request.Scheme}://{context.Request.Host}{context.Request.PathBase}".TrimEnd('/');
                    var publicBaseUrl = Uri.TryCreate(configuredPublicBaseUrl, UriKind.Absolute, out _)
                        ? configuredPublicBaseUrl
                        : requestBaseUrl;
                    var imageUrl = $"{publicBaseUrl}/api/equipment/images/{fileName}";
                    return Results.Ok(new { imageUrl });
                })
                .WithName("UploadEquipmentImage")
                .WithTags("Equipment")
                .RequireAuthorization()
                .DisableAntiforgery()
                .WithMetadata(new RequestSizeLimitAttribute(MaxEquipmentImageBytes + 64 * 1024))
                .Produces(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status400BadRequest)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden)
                .Produces(StatusCodes.Status413PayloadTooLarge);

            app.MapGet("/api/equipment/images/{fileName}",
                (string fileName, HttpContext context, IWebHostEnvironment environment, IConfiguration configuration) =>
                {
                    if (Path.GetFileName(fileName) != fileName
                        || !Guid.TryParse(Path.GetFileNameWithoutExtension(fileName), out _))
                    {
                        return Results.NotFound();
                    }

                    var extension = Path.GetExtension(fileName).ToLowerInvariant();
                    var contentType = extension switch
                    {
                        ".png" => "image/png",
                        ".jpg" or ".jpeg" => "image/jpeg",
                        ".webp" => "image/webp",
                        _ => null,
                    };
                    if (contentType is null) return Results.NotFound();

                    var configuredDirectory = configuration["EquipmentImages:Directory"];
                    var storageDirectory = Path.GetFullPath(
                        string.IsNullOrWhiteSpace(configuredDirectory)
                            ? Path.Combine(environment.ContentRootPath, "App_Data", "equipment-images")
                            : configuredDirectory);
                    var imagePath = Path.Combine(storageDirectory, fileName);
                    if (!System.IO.File.Exists(imagePath)) return Results.NotFound();

                    context.Response.Headers.CacheControl = "public, max-age=31536000, immutable";
                    context.Response.Headers.XContentTypeOptions = "nosniff";
                    return Results.File(imagePath, contentType, enableRangeProcessing: false);
                })
                .WithName("GetEquipmentImage")
                .WithTags("Equipment")
                .Produces(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status404NotFound);

            app.MapPost("/api/equipment",
                async (
                    CreateEquipmentDto dto,
                    ApplicationDbContext db,
                    HttpContext context) =>
                {
                    if (!context.User.IsInRole("Admin"))
                    {
                        return Results.Forbid();
                    }

                    var validationResults = new List<ValidationResult>();

                    var isValid = Validator.TryValidateObject(
                        dto,
                        new ValidationContext(dto),
                        validationResults,
                        validateAllProperties: true);

                    if (!isValid)
                    {
                        var errors = validationResults
                            .GroupBy(e => e.MemberNames.FirstOrDefault() ?? "General")
                            .ToDictionary(
                                group => group.Key,
                                group => group.Select(e => e.ErrorMessage ?? "Invalid value").ToArray());

                        return Results.ValidationProblem(errors);
                    }

                    var existingEquipment = await db.Equipment
                        .AnyAsync(e => e.EquipmentId == dto.EquipmentId);

                    if (existingEquipment)
                    {
                        return Results.Conflict("Equipment ID already exists.");
                    }

                    var equipment = new Equipment
                    {
                        EquipmentId = dto.EquipmentId,
                        Name = dto.Name,
                        Category = dto.Category,
                        Owner = dto.Owner,
                        TotalStock = dto.TotalStock,
                        AvailableStock = dto.TotalStock,
                        Description = dto.Description,
                        ImageUrl = dto.ImageUrl,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };

                    db.Equipment.Add(equipment);
                    await db.SaveChangesAsync();

                    return Results.Created(
                        $"/api/equipment/{equipment.EquipmentId}",
                        equipment);
                })
                .WithName("CreateEquipment")
                .WithTags("Equipment")
                .RequireAuthorization()
                .Produces<Equipment>(StatusCodes.Status201Created)
                .Produces(StatusCodes.Status400BadRequest)
                .Produces(StatusCodes.Status403Forbidden)
                .Produces(StatusCodes.Status409Conflict);

            app.MapPut("/api/equipment/{id}",
                async (
                    string id,
                    UpdateEquipmentDto dto,
                    ApplicationDbContext db,
                    HttpContext context) =>
                {
                    if (!context.User.IsInRole("Admin"))
                    {
                        return Results.Forbid();
                    }

                    var validationResults = new List<ValidationResult>();

                    var isValid = Validator.TryValidateObject(
                        dto,
                        new ValidationContext(dto),
                        validationResults,
                        validateAllProperties: true);

                    if (!isValid)
                    {
                        var errors = validationResults
                            .GroupBy(e => e.MemberNames.FirstOrDefault() ?? "General")
                            .ToDictionary(
                                group => group.Key,
                                group => group.Select(e =>
                                    e.ErrorMessage ?? "Invalid value").ToArray());

                        return Results.ValidationProblem(errors);
                    }

                    var equipment = await db.Equipment
                        .FirstOrDefaultAsync(e => e.EquipmentId == id);

                    if (equipment is null || equipment.IsDeleted)
                    {
                        return Results.NotFound();
                    }

                    var borrowedQuantity =
                        equipment.TotalStock - equipment.AvailableStock;

                    if (dto.TotalStock < borrowedQuantity)
                    {
                        return Results.BadRequest(
                            "Total stock cannot be less than the equipment currently borrowed.");
                    }

                    equipment.Name = dto.Name;
                    equipment.Category = dto.Category;
                    equipment.Owner = dto.Owner;
                    equipment.Description = dto.Description;
                    equipment.ImageUrl = dto.ImageUrl;

                    equipment.TotalStock = dto.TotalStock;
                    equipment.AvailableStock = dto.TotalStock - borrowedQuantity;

                    equipment.UpdatedAt = DateTime.UtcNow;

                    await db.SaveChangesAsync();

                    return Results.Ok(equipment);
                })
                .WithName("UpdateEquipment")
                .WithTags("Equipment")
                .RequireAuthorization()
                .Produces<Equipment>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status400BadRequest)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden)
                .Produces(StatusCodes.Status404NotFound);

            app.MapPatch("/api/equipment/{id}/archive", async (string id, ApplicationDbContext db, HttpContext context) =>
            {
                if (!context.User.IsInRole("Admin"))
                {
                    return Results.Forbid();
                }

                var equipment = await db.Equipment
                    .FirstOrDefaultAsync(e => e.EquipmentId == id && !e.IsDeleted);

                if (equipment == null)
                {
                    return Results.NotFound(new
                    {
                        message = "Equipment not found."
                    });
                }

                equipment.IsDeleted = true;
                equipment.UpdatedAt = DateTime.UtcNow;

                await db.SaveChangesAsync();

                return Results.Ok(new
                {
                    message = "Equipment archived successfully."
                });
            })
            .WithName("ArchiveEquipment")
            .WithTags("Equipment")
            .RequireAuthorization()
            .Produces(StatusCodes.Status401Unauthorized)
            .Produces(StatusCodes.Status403Forbidden)
            .Produces(StatusCodes.Status404NotFound);

            return app;
        }
    }
}
