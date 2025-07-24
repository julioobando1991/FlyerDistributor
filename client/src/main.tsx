import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import AdminFlyers from './pages/admin-flyers';
import Dashboard from './pages/dashboard';
import AdminLogin from './pages/admin-login';
import AdminInquiries from './pages/admin-inquiries';
import AnalyticsPage from './pages/analytics';
import Home from './pages/home';
import NotFound from './pages/not-found';
import ScanPage from './pages/scan';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App>
      <Routes>
        <Route path="/admin/flyers" element={<AdminFlyers />} />
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/inquiries" element={<AdminInquiries />} />
        <Route path="/admin/analytics" element={<AnalyticsPage />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/" element={<Home />} />
        <Route path="/scan/:codigo" element={<ScanPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </App>
  </BrowserRouter>
);
