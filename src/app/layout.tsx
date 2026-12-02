import "./globals.css";

export const metadata = {
  title: "Sheeba Dastar Khwan - Event Management",
  description:
    "Premium event management with authentic flavors. Admin panel for client and menu management with PDF reports.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white font-sans antialiased" suppressHydrationWarning>
        {children}
      </body>     
    </html>
  );
} 