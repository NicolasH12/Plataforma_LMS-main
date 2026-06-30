import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google"

import "./globals.css"
import { cn } from "@/lib/utils";
import { ClerkProvider } from "@clerk/nextjs";

import { Toaster } from "@/components/ui/sonner"


import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebarWrapper } from "./(routes)/(root)/components";
import { Footer, Navbar } from "@/components/Shared";


const spaceGrotesk = Space_Grotesk({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider>
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", spaceGrotesk.className)}
      >
      <body>
        <SidebarProvider>
      <AppSidebarWrapper />
          <div className="w-full bg-white flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <Toaster />
            <Footer />
          </div>
        </SidebarProvider>
      </body>
    </html>
    </ClerkProvider>
  )
}
