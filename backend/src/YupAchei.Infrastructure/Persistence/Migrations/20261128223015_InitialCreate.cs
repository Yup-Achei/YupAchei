using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace YupAchei.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "partners",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "text", nullable: false),
                    avatar_url = table.Column<string>(type: "text", nullable: false),
                    social_network = table.Column<int>(type: "integer", nullable: false),
                    social_profile_url = table.Column<string>(type: "text", nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_partners", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "places",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "text", nullable: false),
                    slug = table.Column<string>(type: "text", nullable: false),
                    description = table.Column<string>(type: "text", nullable: false),
                    category = table.Column<int>(type: "integer", nullable: false),
                    kind = table.Column<int>(type: "integer", nullable: false),
                    address_street = table.Column<string>(type: "text", nullable: true),
                    address_number = table.Column<string>(type: "text", nullable: false),
                    address_neighborhood = table.Column<string>(type: "text", nullable: true),
                    address_region = table.Column<int>(type: "integer", nullable: true),
                    address_city = table.Column<string>(type: "text", nullable: false),
                    address_state = table.Column<string>(type: "char(2)", nullable: false),
                    address_zip_code = table.Column<string>(type: "text", nullable: true),
                    address_complement = table.Column<string>(type: "text", nullable: true),
                    coordinates_latitude = table.Column<double>(type: "double precision", nullable: false),
                    coordinates_longitude = table.Column<double>(type: "double precision", nullable: false),
                    price_range_min_amount = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                    price_range_max_amount = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                    price_range_currency = table.Column<string>(type: "char(3)", nullable: false),
                    is_open_24_hours = table.Column<bool>(type: "boolean", nullable: false),
                    opening_hours = table.Column<string>(type: "jsonb", nullable: false),
                    notes = table.Column<string>(type: "text", nullable: true),
                    links_google_maps_url = table.Column<string>(type: "text", nullable: true),
                    links_instagram_handle = table.Column<string>(type: "text", nullable: true),
                    links_whatsapp_number = table.Column<string>(type: "text", nullable: true),
                    links_phone = table.Column<string>(type: "text", nullable: true),
                    links_email = table.Column<string>(type: "text", nullable: true),
                    links_website_url = table.Column<string>(type: "text", nullable: true),
                    average_rating = table.Column<double>(type: "double precision", nullable: false),
                    review_count = table.Column<int>(type: "integer", nullable: false),
                    recommended_by = table.Column<string>(type: "text", nullable: false),
                    is_sponsored = table.Column<bool>(type: "boolean", nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    verification_is_address_verified = table.Column<bool>(type: "boolean", nullable: false),
                    verification_is_schedule_verified = table.Column<bool>(type: "boolean", nullable: false),
                    verification_are_coordinates_verified = table.Column<bool>(type: "boolean", nullable: false),
                    verification_sources = table.Column<string[]>(type: "text[]", nullable: false),
                    verification_notes = table.Column<string>(type: "text", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    vibe_tags = table.Column<string[]>(type: "text[]", nullable: false),
                    photos = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_places", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "events",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    slug = table.Column<string>(type: "text", nullable: false),
                    is_simulated = table.Column<bool>(type: "boolean", nullable: false),
                    title = table.Column<string>(type: "text", nullable: false),
                    category = table.Column<int>(type: "integer", nullable: false),
                    description = table.Column<string>(type: "text", nullable: false),
                    start_date = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false),
                    end_date = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false),
                    place_id = table.Column<Guid>(type: "uuid", nullable: true),
                    free_location = table.Column<string>(type: "jsonb", nullable: true),
                    price_range_min_amount = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                    price_range_max_amount = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                    price_range_currency = table.Column<string>(type: "char(3)", nullable: false),
                    ticket_url = table.Column<string>(type: "text", nullable: true),
                    organizer = table.Column<string>(type: "jsonb", nullable: true),
                    is_featured = table.Column<bool>(type: "boolean", nullable: false),
                    is_sponsored = table.Column<bool>(type: "boolean", nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    vibe_tags = table.Column<string[]>(type: "text[]", nullable: false),
                    photos = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_events", x => x.id);
                    table.ForeignKey(
                        name: "fk_events_places_place_id",
                        column: x => x.place_id,
                        principalTable: "places",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "partner_reviews",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    place_id = table.Column<Guid>(type: "uuid", nullable: false),
                    partner_id = table.Column<Guid>(type: "uuid", nullable: false),
                    badge_or_score = table.Column<string>(type: "text", nullable: false),
                    short_comment = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    is_featured = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_partner_reviews", x => x.id);
                    table.ForeignKey(
                        name: "fk_partner_reviews_partners_partner_id",
                        column: x => x.partner_id,
                        principalTable: "partners",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_partner_reviews_places_place_id",
                        column: x => x.place_id,
                        principalTable: "places",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_events_place_id",
                table: "events",
                column: "place_id");

            migrationBuilder.CreateIndex(
                name: "ix_events_slug",
                table: "events",
                column: "slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_events_status_is_active_end_date",
                table: "events",
                columns: new[] { "status", "is_active", "end_date" });

            migrationBuilder.CreateIndex(
                name: "ix_partner_reviews_partner_id",
                table: "partner_reviews",
                column: "partner_id");

            migrationBuilder.CreateIndex(
                name: "ix_partner_reviews_place_id",
                table: "partner_reviews",
                column: "place_id");

            migrationBuilder.CreateIndex(
                name: "ix_places_category",
                table: "places",
                column: "category");

            migrationBuilder.CreateIndex(
                name: "ix_places_slug",
                table: "places",
                column: "slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_places_status_is_active",
                table: "places",
                columns: new[] { "status", "is_active" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "events");

            migrationBuilder.DropTable(
                name: "partner_reviews");

            migrationBuilder.DropTable(
                name: "partners");

            migrationBuilder.DropTable(
                name: "places");
        }
    }
}
