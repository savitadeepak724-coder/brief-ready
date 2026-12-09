import { Inter } from "next/font/google";
import "./globals.css";
import { WorkspaceProvider } from "@/context/WorkspaceContext";
import LoginModal from "@/components/LoginModal";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "BriefReady — Role-Based Project Brief Review Workspace",
  description:
    "Turn messy client messages from WhatsApp or email into a clear, team-approved project brief without presenting assumptions as facts.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans">
        <WorkspaceProvider>
          {children}
          <LoginModal />
        </WorkspaceProvider>
      </body>
    </html>
  );
}
