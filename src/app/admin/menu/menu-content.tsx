"use client";

import { useState, useEffect } from "react";
import { ListOrdered, ArrowRight, ShoppingBag } from "lucide-react";
import { Table, TableHeader, TableRow, TableCell, TableBody } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { generateMenuPDF } from "@/lib/pdf-utils";

interface MenuItem {
  id: number;
  name: string;
  kg?: string;
  grams?: string;
  price?: string;
  createdAt: Date;
}

interface FormData {
  name: string;
  kg?: string;
  grams?: string;
  price?: string;
}

export default function MenuContent() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentItem, setCurrentItem] = useState<MenuItem | null>(null);

  const { register, handleSubmit, reset, setValue } = useForm<FormData>({
    resolver: zodResolver(
      z.object({
        name: z.string().min(2, "Item name must be at least 2 characters"),
        kg: z.string().optional(),
        grams: z.string().optional(),
        price: z.string().optional(),
      })
    ),
  });

  // Load menu items from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("sheeba-menu");
    if (stored) {
      setMenuItems(JSON.parse(stored));
    }
  }, []);

  // Save menu items to localStorage
  useEffect(() => {
    localStorage.setItem("sheeba-menu", JSON.stringify(menuItems));
  }, [menuItems]);

  const onSubmit = async (data: FormData) => {
    if (isEditing && currentItem) {
      const index = menuItems.findIndex(m => m.id === currentItem.id);
      if (index !== -1) {
        const updatedItem: MenuItem = {
          ...currentItem,
          name: data.name,
          kg: data.kg,
          grams: data.grams,
          price: data.price,
        };
        setMenuItems([...menuItems.slice(0, index), updatedItem, ...menuItems.slice(index + 1)]);
      }
    } else {
      const newItem: MenuItem = {
        id: Date.now(),
        name: data.name,
        kg: data.kg,
        grams: data.grams,
        price: data.price,
        createdAt: new Date(),
      };
      setMenuItems([...menuItems, newItem]);
    }
    reset();
    setIsEditing(false);
    setCurrentItem(null);
  };

  const editItem = (item: MenuItem) => {
    setCurrentItem(item);
    setIsEditing(true);
    setValue("name", item.name);
    setValue("kg", item.kg || "");
    setValue("grams", item.grams || "");
    setValue("price", item.price || "");
  };

  const deleteItem = (id: number) => {
    if (confirm("Are you sure you want to delete this menu item?")) {
      setMenuItems(menuItems.filter(m => m.id !== id));
    }
  };

  return (
    <div className="admin-content-page">
      <div className="mx-auto max-w-7xl">
        {/* Menu Section */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" /> Menu Management
          </h2>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
            {/* Add Menu Item Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 p-6 bg-gray-50 dark:bg-gray-800">
              <Input
                placeholder="Item Name"
                {...register("name")}
                required
              />

              <Input
                placeholder="Quantity (kg)"
                type="number"
                {...register("kg")}
              />

              <Input
                placeholder="Quantity (grams)"
                type="number"
                {...register("grams")}
              />

              <Input
                placeholder="Price (optional)"
                type="number"
                {...register("price")}
              />

              <Button
                type="submit"
                className="flex-1 flex justify-center py-2 px-4 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              >
                {isEditing ? "Update Item" : "Add Item"}
              </Button>

              {isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 flex justify-center py-2 px-4 rounded-md text-sm font-medium transition-colors"
                  onClick={() => {
                    setIsEditing(false);
                    setCurrentItem(null);
                    reset();
                  }}
                >
                  Cancel
                </Button>
              )}
            </form>

            {/* Menu Items Table */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    <TableCell>Item Name</TableCell>
                    <TableCell>Qty (kg)</TableCell>
                    <TableCell>Qty (grams)</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        No menu items yet. Add your first item above!
                      </TableCell>
                    </TableRow>
                  ) : (
                    menuItems.map((item, index) => (
                      <TableRow key={item.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900">
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.kg || "0"}</TableCell>
                        <TableCell>{item.grams || "0"}</TableCell>
                        <TableCell>{item.price || "0"}</TableCell>
                        <TableCell>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="p-1"
                            onClick={() => editItem(item)}
                          >
                            <ArrowRight className="w-4 h-4 text-primary" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="p-1 text-red-600 hover:text-red-800"
                            onClick={() => deleteItem(item.id)}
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
            {menuItems.length > 0 && (
              <div className="mt-6 p-4 bg-primary-100 dark:bg-primary-900 text-primary rounded-lg">
                <h3 className="font-medium mb-2">Generate Menu PDF</h3>
                <Button
                  onClick={() => generateMenuPDF(menuItems)}
                  className="w-full py-2 px-4 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  <svg className="inline-block mr-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 11-8 0 4 4 0 018 0zM7 8a4 4 0 11-8 0 4 4 0 018 0zM5 18h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Generate Menu PDF Report
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}