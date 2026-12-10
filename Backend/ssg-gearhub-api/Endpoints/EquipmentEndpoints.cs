using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.DTOs.Equipment;
using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Endpoints
{
    public static class EquipmentEndpoints
    {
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
