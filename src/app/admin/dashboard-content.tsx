"use client";

import { useState, useEffect } from "react";
import { User, ShoppingBag, FileText } from "lucide-react";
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

export default function DashboardContent() {
  const [clients, setClients] = useState<Client[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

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

  return (
    <div className="admin-content-page">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-primary">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Overview of your event management system
          </p>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border border-primary/15 border-t-4 border-t-primary bg-white shadow-sm">
            <CardHeader className="border-0 pb-2">
              <CardTitle className="flex items-center gap-3 text-text-medium">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <User className="h-5 w-5" />
                </span>
                Total Clients
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary">{clients.length}</div>
            </CardContent>
          </Card>

          <Card className="border border-secondary/15 border-t-4 border-t-secondary bg-white shadow-sm">
            <CardHeader className="border-0 pb-2">
              <CardTitle className="flex items-center gap-3 text-text-medium">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <ShoppingBag className="h-5 w-5" />
                </span>
                Menu Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-secondary">{menuItems.length}</div>
            </CardContent>
          </Card>

          <Card className="border border-gold/20 border-t-4 border-t-gold bg-white shadow-sm">
            <CardHeader className="border-0 pb-2">
              <CardTitle className="flex items-center gap-3 text-text-medium">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15 text-gold">
                  <FileText className="h-5 w-5" />
                </span>
                Reports
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-gold">2</div>
              <p className="text-sm text-text-light">Available Reports</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="border-2 border-primary hover:border-primary-dark transition-colors">
            <CardHeader>
              <CardTitle className="text-primary flex items-center gap-2">
                <User className="w-5 h-5" />
                Manage Clients
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Add, edit, or remove clients. View client details with protected passwords.
              </p>
              <Button
                onClick={() => window.location.href = "/admin/clients"}
                className="w-full"
              >
                Go to Clients
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 border-secondary hover:border-primary-dark transition-colors">
            <CardHeader>
              <CardTitle className="text-secondary flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                Manage Menu
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Add menu items with quantities in kg and grams. Set prices and manage inventory.
              </p>
              <Button
                onClick={() => window.location.href = "/admin/menu"}
                className="w-full"
              >
                Go to Menu
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle className="text-primary flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Quick Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button
                variant="outline"
                onClick={() => {
                  if (clients.length > 0) {
                    generateClientPDF(clients);
                  } else {
                    alert("No clients to generate report");
                  }
                }}
                className="h-20 flex flex-col justify-center items-center gap-2"
              >
                <User className="w-6 h-6" />
                <span>Generate Clients Report</span>
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  if (menuItems.length > 0) {
                    generateMenuPDF(menuItems);
                  } else {
                    alert("No menu items to generate report");
                  }
                }}
                className="h-20 flex flex-col justify-center items-center gap-2"
              >
                <ShoppingBag className="w-6 h-6" />
                <span>Generate Menu Report</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}