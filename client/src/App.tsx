import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import AdminLogin from '@/pages/admin-login';
import AdminInquiries from '@/pages/admin-inquiries';
import Dashboard from '@/pages/dashboard';
import AnalyticsPage from '@/pages/analytics';
import { useAnalytics } from "./hooks/useAnalytics";
import WhatsappButton from "@/components/whatsapp-button";
import { useEffect, useState } from "react";

declare global {
  interface Window {
    gtagScriptLoaded?: boolean;
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
  }
}

function App() {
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

  if (cookiesAccepted) {
    useAnalytics();
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/inquiries" element={<AdminInquiries />} />
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/analytics" element={<AnalyticsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
        <Toaster />
      </TooltipProvider>
      <WhatsappButton />
    </QueryClientProvider>
  );
}

export default App;
