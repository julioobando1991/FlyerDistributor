import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAnalytics } from "./hooks/useAnalytics";
import { useEffect, useState, ReactNode } from "react";
import AdminAnalytics from './pages/admin-analytics';

// Forzar redeploy Railway

declare global {
  interface Window {
    gtagScriptLoaded?: boolean;
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
  }
}

interface AppProps {
  children: ReactNode;
}

function App({ children }: AppProps) {
  const [cookiesAccepted, setCookiesAccepted] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const consent = localStorage.getItem("cookieConsent");
      setCookiesAccepted(consent === "accepted" || consent === "personalizado");
    }
  }, []);

  // Google Analytics: solo cargar si hay consentimiento
  useEffect(() => {
    if (cookiesAccepted) {
      if (!window.gtagScriptLoaded) {
        const script = document.createElement("script");
        script.src = "https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX";
        script.async = true;
        document.head.appendChild(script);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function gtag(){window.dataLayer!.push(arguments);};
        window.gtag('js', new Date());
        window.gtag('config', 'G-XXXXXXXXXX');
        window.gtagScriptLoaded = true;
      }
    }
  }, [cookiesAccepted]);

  useAnalytics(!!cookiesAccepted);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {children}
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

// Add the new route
<Route path="/admin/analytics" element={<AdminAnalytics />} />
