"use client";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// Client data interface for PDF
interface Client {
  id: number;
  name: string;
  contact: string;
  password: string;
  address?: string;
  createdAt: Date | string;
}

// Menu item data interface for PDF
interface MenuItem {
  id: number;
  name: string;
  kg?: string;
  grams?: string;
  price?: string;
  createdAt: Date | string;
}

const formatDate = (date: Date | string) => {
  if (typeof date === "string") {
    return new Date(date).toLocaleDateString();
  }
  return date.toLocaleDateString();
};

/**
 * Generate PDF with client details
 * @param clients Array of client objects
 */
export function generateClientPDF(clients: Client[]) {
  const doc = new jsPDF();
  const margin = 20;

  // Title
  doc.setFontSize(20);
  doc.setTextColor(84, 70, 39); // Saddle brown
  doc.text("Sheeba Dastar Khwan", margin, 30);
  doc.setFontSize(12);
  doc.setTextColor(100, 80, 50);
  doc.text("Event Management System", margin, 45);

  // Subtitle
  doc.setFontSize(10);
  doc.setTextColor(120, 100, 70);
  doc.text("Client Details Report", margin, 60);

  // Table headers
  const headers = ["S.No", "Name", "Contact", "Password", "Address", "Date Added"];

  // Table data
  const data = clients.map((client, index) => [
    index + 1,
    client.name,
    client.contact,
    client.password,
    client.address || "N/A",
    formatDate(client.createdAt),
  ]);

  // Add table
  autoTable(doc, {
    startY: 70,
    head: [headers],
    body: data,
    theme: "grid",
    headStyles: {
      fillColor: [84, 70, 39],
      textColor: 255,
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 7,
      cellPadding: 3,
    },
    columnStyles: {
      0: { cellWidth: 15, fontStyle: "bold" }, // S.No
      1: { cellWidth: 35 },
      2: { cellWidth: 30 },
      3: { cellWidth: 30 },
      4: { cellWidth: 35 },
      5: { cellWidth: 25 },
    },
  });

  // Save PDF
  doc.save("Sheeba_Clients_Report.pdf");
}

/**
 * Generate PDF with menu items
 * @param menuItems Array of menu item objects
 */
export function generateMenuPDF(menuItems: MenuItem[]) {
  const doc = new jsPDF();
  const margin = 20;

  // Title
  doc.setFontSize(20);
  doc.setTextColor(84, 70, 39); // Saddle brown
  doc.text("Sheeba Dastar Khwan", margin, 30);
  doc.setFontSize(12);
  doc.setTextColor(100, 80, 50);
  doc.text("Event Management System", margin, 45);

  // Subtitle
  doc.setFontSize(10);
  doc.setTextColor(120, 100, 70);
  doc.text("Menu Items Report", margin, 60);

  // Table headers
  const headers = ["S.No", "Item Name", "Qty (kg)", "Qty (grams)", "Price", "Date Added"];

  // Table data
  const data = menuItems.map((item, index) => [
    index + 1,
    item.name,
    item.kg || "0",
    item.grams || "0",
    item.price || "0",
    formatDate(item.createdAt),
  ]);

  // Add table
  autoTable(doc, {
    startY: 70,
    head: [headers],
    body: data,
    theme: "grid",
    headStyles: {
      fillColor: [84, 70, 39],
      textColor: 255,
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 7,
      cellPadding: 3,
    },
    columnStyles: {
      0: { cellWidth: 15, fontStyle: "bold" }, // S.No
      1: { cellWidth: 40 },
      2: { cellWidth: 25 },
      3: { cellWidth: 25 },
      4: { cellWidth: 20 },
      5: { cellWidth: 25 },
    },
  });

  // Save PDF
  doc.save("Sheeba_Menu_Report.pdf");
}