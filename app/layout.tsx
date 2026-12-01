import { Work_Sans } from "next/font/google";

import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";


export const metadata = {
  title: "CanvasCraft",
  description:
  "an interactive web-based design tool supporting real-time collaboration with multi-cursor presence, in-app chat, and emoji reactions",
};

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-work-sans",
  weight: ["400", "600", "700"],
});

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="en" suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{ __html: `
        try {
          const theme = localStorage.getItem("canvascraft-theme");
          if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
        } catch {}
      ` }} />
    </head>
    <body className={`${workSans.className} bg-primary-grey-200`}>
      <TooltipProvider>{children}</TooltipProvider>
    </body>
  </html>
);

export default RootLayout;
