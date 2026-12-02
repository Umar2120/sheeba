"use client";

import { useState, useEffect } from "react";
import { User, List, ArrowRight } from "lucide-react";
import { Table, TableHeader, TableRow, TableCell, TableBody } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { generateClientPDF } from "@/lib/pdf-utils";

interface Client {
  id: number;
  name: string;
  contact: string;
  password: string;
  address?: string;
  createdAt: Date;
}

interface ClientFormData {
  name: string;
  contact: string;
  password: string;
  address?: string;
}

export default function ClientsContent() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentClient, setCurrentClient] = useState<Client | null>(null);

  const { register, handleSubmit, reset, setValue } = useForm<ClientFormData>({
    resolver: zodResolver(
      z.object({
        name: z.string().min(2, "Name must be at least 2 characters"),
        contact: z.string().min(1, "Contact is required"),
        password: z.string().min(4, "Password must be at least 4 characters"),
        address: z.string().optional(),
      })
    ),
  });

  // Load clients from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("sheeba-clients");
    if (stored) {
      setClients(JSON.parse(stored));
    }
  }, []);

  // Save clients to localStorage
  useEffect(() => {
    localStorage.setItem("sheeba-clients", JSON.stringify(clients));
  }, [clients]);

  const onSubmit = async (data: ClientFormData) => {
    if (isEditing && currentClient) {
      const index = clients.findIndex(c => c.id === currentClient.id);
      if (index !== -1) {
        const updatedClient: Client = {
          ...currentClient,
          name: data.name,
          contact: data.contact,
          password: data.password,
          address: data.address || currentClient.address,
        };
        setClients([...clients.slice(0, index), updatedClient, ...clients.slice(index + 1)]);
      }
    } else {
      const newClient: Client = {
        id: Date.now(),
        name: data.name,
        contact: data.contact,
        password: data.password,
        address: data.address || "",
        createdAt: new Date(),
      };
      setClients([...clients, newClient]);
    }
    reset();
    setIsEditing(false);
    setCurrentClient(null);
  };

  const editClient = (client: Client) => {
    setCurrentClient(client);
    setIsEditing(true);
    setValue("name", client.name);
    setValue("contact", client.contact);
    setValue("password", client.password);
    setValue("address", client.address || "");
  };

  const deleteClient = (id: number) => {
    if (confirm("Are you sure you want to delete this client?")) {
      setClients(clients.filter(c => c.id !== id));
    }
  };

  return (
    <div className="admin-content-page">
      <div className="mx-auto max-w-7xl">
        {/* Clients Section */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
            <List className="w-5 h-5" /> Clients Management
          </h2>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
            {/* Add Client Form */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 p-6 bg-gray-50 dark:bg-gray-800"
            >
              <Input
                placeholder="Client Name"
                {...register("name")}
                required
              />

              <Input
                placeholder="Contact Number"
                type="tel"
                {...register("contact")}
                required
              />

              <Input
                placeholder="Password (min 4 chars)"
                type="password"
                {...register("password")}
                required
              />

              <Input
                placeholder="Address (optional)"
                {...register("address")}
              />

              <Button
                type="submit"
                className="flex-1 flex justify-center py-2 px-4 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              >
                {isEditing ? "Update Client" : "Add Client"}
              </Button>

              {isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 flex justify-center py-2 px-4 rounded-md text-sm font-medium transition-colors"
                  onClick={() => {
                    setIsEditing(false);
                    setCurrentClient(null);
                    reset();
                  }}
                >
                  Cancel
                </Button>
              )}
            </form>

            {/* Clients Table */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Contact</TableCell>
                    <TableCell>Password</TableCell>
                    <TableCell>Address</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        No clients yet. Add your first client above!
                      </TableCell>
                    </TableRow>
                  ) : (
                    clients.map((client, index) => (
                      <TableRow key={client.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900">
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell className="font-medium">{client.name}</TableCell>
                        <TableCell>{client.contact}</TableCell>
                        <TableCell>{client.password}</TableCell>
                        <TableCell>{client.address || "N/A"}</TableCell>
                        <TableCell>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="p-1"
                            onClick={() => editClient(client)}
                          >
                            <ArrowRight className="w-4 h-4 text-primary" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="p-1 text-red-600 hover:text-red-800"
                            onClick={() => deleteClient(client.id)}
                          >
                            ✕
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* PDF Generation Section */}
            {clients.length > 0 && (
              <div className="mt-6 p-4 bg-primary-100 dark:bg-primary-900 text-primary rounded-lg">
                <h3 className="font-medium mb-2">Generate PDF Report</h3>
                <Button
                  onClick={() => generateClientPDF(clients)}
                  className="w-full py-2 px-4 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  <svg className="inline-block mr-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 11-8 0 4 4 0 018 0zM7 8a4 4 0 11-8 0 4 4 0 018 0zM5 18h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Generate Clients PDF Report
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}