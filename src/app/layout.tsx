import "./globals.css";

export const metadata = {
  title: "Sheeba Dastar Khwan - Catering & Event Management",
  description:
    "Authentic catering and thoughtful event management for memorable celebrations.",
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