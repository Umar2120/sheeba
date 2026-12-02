"use client";

import { useState, useEffect } from "react";
import { FileText, Download, User, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { generateClientPDF, generateMenuPDF } from "@/lib/pdf-utils";

interface Client {
  id: number;
  name: string;
  contact: string;
  password: string;
  address?: string;
  createdAt: Date;
}

interface MenuItem {
  id: number;
  name: string;
  kg?: string;
  grams?: string;
  price?: string;
  createdAt: Date;
}

export default function ReportsContent() {
  const [clients, setClients] = useState<Client[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isGenerating, setIsGenerating] = useState<string | null>(null);

  // Load data from localStorage
  useEffect(() => {
    const storedClients = localStorage.getItem("sheeba-clients");
    const storedMenu = localStorage.getItem("sheeba-menu");

    if (storedClients) {
      setClients(JSON.parse(storedClients));
    }
    if (storedMenu) {
      setMenuItems(JSON.parse(storedMenu));
    }
  }, []);

  const handleGenerateClientPDF = async () => {
    if (clients.length === 0) {
      alert("No clients to generate report");
      return;
    }
    setIsGenerating("clients");
    try {
      generateClientPDF(clients);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF report");
    }
    setIsGenerating(null);
  };

  const handleGenerateMenuPDF = async () => {
    if (menuItems.length === 0) {
      alert("No menu items to generate report");
      return;
    }
    setIsGenerating("menu");
    try {
      generateMenuPDF(menuItems);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF report");
    }
    setIsGenerating(null);
  };

  return (
    <div className="admin-content-page">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-primary">Reports & Analytics</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Generate and download PDF reports for clients and menu items
          </p>
        </header>

        {/* Reports Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="border-2 border-primary">
            <CardHeader>
              <CardTitle className="text-primary flex items-center gap-2">
                <User className="w-5 h-5" />
                Clients Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">Client Details Report</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {clients.length} clients • Includes names, contacts, passwords & addresses
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleGenerateClientPDF}
                    disabled={clients.length === 0 || isGenerating === "clients"}
                  >
                    {isGenerating === "clients" ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Generate PDF
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-secondary">
            <CardHeader>
              <CardTitle className="text-secondary flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                Menu Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">Menu Items Report</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {menuItems.length} items • Includes names, quantities (kg/g), prices
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleGenerateMenuPDF}
                    disabled={menuItems.length === 0 || isGenerating === "menu"}
                  >
                    {isGenerating === "menu" ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Generate PDF
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Report Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Client Report Details */}
          <Card className="border-2 border-primary">
            <CardHeader>
              <CardTitle className="text-primary">Clients Report Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Total Clients:</span>
                  <span className="font-medium">{clients.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Report Includes:</span>
                  <span className="font-medium">
                    S.No, Name, Contact, Password, Address, Date Added
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Format:</span>
                  <span className="font-medium">PDF (A4, Landscape)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Filename:</span>
                  <span className="font-medium font-mono">Sheeba_Clients_Report.pdf</span>
                </div>
              </div>

              {clients.length > 0 && (
                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3">Sample Data Preview:</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-600 dark:text-gray-300 border-b border-gray-300 dark:border-gray-600">
                          <th className="pb-2">S.No</th>
                          <th className="pb-2">Name</th>
                          <th className="pb-2">Contact</th>
                          <th className="pb-2">Password</th>
                        </tr>
                      </thead>
                      <tbody>
                        {clients.slice(0, 3).map((client, index) => (
                          <tr key={client.id} className="border-b border-gray-200 dark:border-gray-700">
                            <td className="py-2">{index + 1}</td>
                            <td className="py-2">{client.name}</td>
                            <td className="py-2">{client.contact}</td>
                            <td className="py-2 font-mono">{client.password}</td>
                          </tr>
                        ))}
                        {clients.length > 3 && (
                          <tr>
                            <td colSpan={4} className="py-2 text-center text-gray-500 dark:text-gray-400">
                              ... and {clients.length - 3} more clients
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Menu Report Details */}
          <Card className="border-2 border-secondary">
            <CardHeader>
              <CardTitle className="text-secondary">Menu Report Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Total Items:</span>
                  <span className="font-medium">{menuItems.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Report Includes:</span>
                  <span className="font-medium">
                    S.No, Item Name, Qty (kg), Qty (grams), Price, Date Added
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Format:</span>
                  <span className="font-medium">PDF (A4, Landscape)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Filename:</span>
                  <span className="font-medium font-mono">Sheeba_Menu_Report.pdf</span>
                </div>
              </div>

              {menuItems.length > 0 && (
                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3">Sample Data Preview:</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-600 dark:text-gray-300 border-b border-gray-300 dark:border-gray-600">
                          <th className="pb-2">S.No</th>
                          <th className="pb-2">Item Name</th>
                          <th className="pb-2">Qty (kg)</th>
                          <th className="pb-2">Qty (grams)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {menuItems.slice(0, 3).map((item, index) => (
                          <tr key={item.id} className="border-b border-gray-200 dark:border-gray-700">
                            <td className="py-2">{index + 1}</td>
                            <td className="py-2">{item.name}</td>
                            <td className="py-2">{item.kg || "0"}</td>
                            <td className="py-2">{item.grams || "0"}</td>
                          </tr>
                        ))}
                        {menuItems.length > 3 && (
                          <tr>
                            <td colSpan={4} className="py-2 text-center text-gray-500 dark:text-gray-400">
                              ... and {menuItems.length - 3} more items
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}