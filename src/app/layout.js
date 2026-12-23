import "./globals.css";
import "./light-theme.css";
import "./studio.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "DSA 3D Visualizer | CSC 200 Interactive Study Lab",
  description:
    "Real-time interactive 3D Data Structures & Algorithms visualizer built with Next.js & Three.js for UET Lahore CSC 200.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try {
          if (localStorage.getItem("dsa-theme") === "light") document.documentElement.dataset.theme = "light";
        } catch {}` }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        <Navbar />
        <div className="studio flex min-h-screen flex-col">

          <main className="flex-1">{children}</main>
          <footer className="border-t border-cyan-500/15 bg-[#040817]/70 py-4 text-center text-xs text-slate-400">
            Real-Time DSA 3D Visualizer • Ghous Muhammad (2025-CS-1) • CSC 200 (Sir Nazeef ul Haq) • UET Lahore
          </footer>
        </div>
      </body>
    </html>
  );
}
