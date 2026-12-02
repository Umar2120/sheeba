"use client";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

interface CustomerReportRow {
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  createdAt: Date | string;
}

interface MenuReportRow {
  name: string;
  quantity: number;
  unit: string;
  price: number;
  createdAt: Date | string;
}

export interface EventMenuPdfData {
  clientName: string;
  programName: string;
  eventType: string;
  eventDate: string;
  startTime: string | null;
  endTime: string | null;
  venue: string;
  city: string | null;
  guestCount: number;
  items: Array<{
    name: string;
    quantity: number;
    unit: string;
    preparationInstructions: string | null;
  }>;
}

function formatDate(value: Date | string) {
  return new Date(value).toLocaleDateString();
}

function createReport(title: string) {
  const document = new jsPDF();
  document.setFontSize(18);
  document.setTextColor(84, 70, 39);
  document.text("Sheeba Dastar Khwan", 20, 25);
  document.setFontSize(11);
  document.setTextColor(100, 80, 50);
  document.text(title, 20, 38);
  return document;
}

export function generateCustomerPDF(customers: CustomerReportRow[]) {
  const document = createReport("Customer Details Report");
  autoTable(document, {
    startY: 48,
    head: [["Name", "Phone", "Email", "Address", "Date Added"]],
    body: customers.map((customer) => [
      customer.name,
      customer.phone,
      customer.email ?? "",
      customer.address ?? "",
      formatDate(customer.createdAt),
    ]),
    theme: "grid",
    headStyles: { fillColor: [84, 70, 39], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 7, cellPadding: 3 },
  });
  document.save("Sheeba_Customers_Report.pdf");
}

export function generateMenuPDF(items: MenuReportRow[]) {
  const document = createReport("Menu Items Report");
  autoTable(document, {
    startY: 48,
    head: [["Item", "Quantity", "Unit", "Price (INR)", "Date Added"]],
    body: items.map((item) => [
      item.name,
      String(item.quantity),
      item.unit,
      new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(item.price),
      formatDate(item.createdAt),
    ]),
    theme: "grid",
    headStyles: { fillColor: [84, 70, 39], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 7, cellPadding: 3 },
  });
  document.save("Sheeba_Menu_Report.pdf");
}

export function generateEventMenuPDF(event: EventMenuPdfData) {
  const document = createReport("Program Menu");
  document.setFontSize(10);
  document.text(`Client: ${event.clientName}`, 20, 52);
  document.text(`Program: ${event.programName} · ${event.eventType}`, 20, 60);
  document.text(`Date: ${formatDate(`${event.eventDate}T00:00:00`)}`, 20, 68);
  document.text(`Time: ${event.startTime ?? "TBD"} - ${event.endTime ?? "TBD"}`, 20, 76);
  document.text(`Venue: ${event.venue}${event.city ? `, ${event.city}` : ""}`, 20, 84);
  document.text(`Guests: ${event.guestCount}`, 20, 92);
  autoTable(document, {
    startY: 102,
    head: [["Food item", "Quantity", "Preparation instructions"]],
    body: event.items.map((item) => [
      item.name,
      `${item.quantity} ${item.unit}`,
      item.preparationInstructions ?? "",
    ]),
    theme: "grid",
    headStyles: { fillColor: [20, 83, 45], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 8, cellPadding: 3 },
  });
  document.save(`Sheeba_${event.programName.replace(/[^a-z0-9]+/gi, "_")}_Menu.pdf`);
}
