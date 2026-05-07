import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "./globals.css"
import Navbar from "@/components/Navbar"
import { ScanFixProvider } from "./providers"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })

export const metadata: Metadata = {
  title: "ShopDebug — E-Commerce Error Demo",
  description: "Next.js e-commerce store with seeded errors for debugging practice",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-gray-50 font-sans">
        <ScanFixProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="bg-white border-t border-gray-200 py-6 text-center text-xs text-gray-400">
            ShopDebug &mdash; intentionally buggy demo store
          </footer>
        </ScanFixProvider>
      </body>
    </html>
  )
}
