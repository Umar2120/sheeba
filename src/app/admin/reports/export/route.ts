import { requireAdmin } from "@/lib/supabase/auth";

type ExportRow = Record<string, string | number | boolean | null>;

const exportedFields: Record<string, string[]> = {
  customers: ["id", "name", "phone", "whatsapp_phone", "email", "address", "notes", "created_at"],
  menu: ["id", "name", "category", "price", "quantity", "unit", "is_active", "is_available"],
  enquiries: ["id", "customer_name", "phone", "email", "event_type", "event_date", "guest_count", "budget", "message", "status", "created_at"],
  bookings: ["id", "customer", "program_name", "event_type", "event_date", "start_time", "end_time", "venue", "venue_address", "city", "guest_count", "status", "payment_status", "subtotal", "total", "advance_payment", "remaining_balance", "payment_date", "payment_notes"],
};

function csvCell(value: unknown) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[\t\r\n ]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function toCsv(fields: string[], rows: ExportRow[]) {
  return [fields, ...rows.map((row) => fields.map((field) => row[field] ?? ""))]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

export async function GET(request: Request) {
  const { supabase } = await requireAdmin();
  const exportType = new URL(request.url).searchParams.get("type") ?? "";
  const fields = exportedFields[exportType];
  if (!fields) {
    return Response.json({ error: "Unsupported export type." }, { status: 400 });
  }

  const rows: ExportRow[] = [];
  const batchSize = 1000;
  const maximumRows = 10000;

  if (exportType === "customers") {
    for (let from = 0; from < maximumRows; from += batchSize) {
      const { data, error } = await supabase.from("customers").select("id, name, phone, whatsapp_phone, email, address, notes, created_at").is("deleted_at", null).order("created_at", { ascending: false }).range(from, from + batchSize - 1);
      if (error) {
        console.error("Customer CSV export failed:", error.message);
        throw new Error("Unable to export customers.");
      }
      rows.push(...(data ?? []).map((customer) => ({
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        whatsapp_phone: customer.whatsapp_phone,
        email: customer.email,
        address: customer.address,
        notes: customer.notes,
        created_at: customer.created_at,
      })));
      if (!data || data.length < batchSize) break;
    }
  } else if (exportType === "menu") {
    for (let from = 0; from < maximumRows; from += batchSize) {
      const { data, error } = await supabase.from("menu_items").select("id, name, category_id, price, quantity, unit, is_active, is_available").is("deleted_at", null).order("position").range(from, from + batchSize - 1);
      if (error) {
        console.error("Menu CSV export failed:", error.message);
        throw new Error("Unable to export menu items.");
      }
      const categoryIds = Array.from(new Set((data ?? []).flatMap((item) => item.category_id ? [item.category_id] : [])));
      const { data: categories, error: categoryError } = categoryIds.length > 0
        ? await supabase.from("menu_categories").select("id, name").in("id", categoryIds)
        : { data: [], error: null };
      if (categoryError) {
        console.error("Menu category export failed:", categoryError.message);
        throw new Error("Unable to export menu items.");
      }
      const names = new Map((categories ?? []).map((category) => [category.id, category.name]));
      rows.push(...(data ?? []).map((item) => ({
        id: item.id,
        name: item.name,
        category: (item.category_id && names.get(item.category_id)) ?? "",
        price: item.price,
        quantity: item.quantity,
        unit: item.unit,
        is_active: item.is_active,
        is_available: item.is_available,
      })));
      if (!data || data.length < batchSize) break;
    }
  } else if (exportType === "enquiries") {
    for (let from = 0; from < maximumRows; from += batchSize) {
      const { data, error } = await supabase.from("enquiries").select("id, customer_name, phone, email, event_type, event_date, guest_count, budget, message, status, created_at").is("deleted_at", null).order("created_at", { ascending: false }).range(from, from + batchSize - 1);
      if (error) {
        console.error("Enquiry CSV export failed:", error.message);
        throw new Error("Unable to export enquiries.");
      }
      rows.push(...(data ?? []).map((enquiry) => ({
        id: enquiry.id,
        customer_name: enquiry.customer_name,
        phone: enquiry.phone,
        email: enquiry.email,
        event_type: enquiry.event_type,
        event_date: enquiry.event_date,
        guest_count: enquiry.guest_count,
        budget: enquiry.budget,
        message: enquiry.message,
        status: enquiry.status,
        created_at: enquiry.created_at,
      })));
      if (!data || data.length < batchSize) break;
    }
  } else {
    for (let from = 0; from < maximumRows; from += batchSize) {
      const { data, error } = await supabase.from("bookings").select("id, customer_id, program_name, event_type, event_date, start_time, end_time, venue, venue_address, city, guest_count, status, payment_status, subtotal, total, advance_payment, remaining_balance, payment_date, payment_notes").is("deleted_at", null).order("event_date").range(from, from + batchSize - 1);
      if (error) {
        console.error("Booking CSV export failed:", error.message);
        throw new Error("Unable to export bookings.");
      }
      const customerIds = Array.from(new Set((data ?? []).map((booking) => booking.customer_id)));
      const { data: customers, error: customerError } = customerIds.length > 0
        ? await supabase.from("customers").select("id, name").in("id", customerIds)
        : { data: [], error: null };
      if (customerError) {
        console.error("Booking customer export failed:", customerError.message);
        throw new Error("Unable to export bookings.");
      }
      const names = new Map((customers ?? []).map((customer) => [customer.id, customer.name]));
      rows.push(...(data ?? []).map((booking) => ({
        id: booking.id,
        customer: names.get(booking.customer_id) ?? "Archived customer",
        program_name: booking.program_name,
        event_type: booking.event_type,
        event_date: booking.event_date,
        start_time: booking.start_time,
        end_time: booking.end_time,
        venue: booking.venue,
        venue_address: booking.venue_address,
        city: booking.city,
        guest_count: booking.guest_count,
        status: booking.status,
        payment_status: booking.payment_status,
        subtotal: booking.subtotal,
        total: booking.total,
        advance_payment: booking.advance_payment,
        remaining_balance: booking.remaining_balance,
        payment_date: booking.payment_date,
        payment_notes: booking.payment_notes,
      })));
      if (!data || data.length < batchSize) break;
    }
  }

  const csv = `\uFEFF${toCsv(fields, rows)}`;
  const truncated = rows.length >= maximumRows;
  const filename = `sheeba-${exportType}-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Export-Truncated": String(truncated),
    },
  });
}
