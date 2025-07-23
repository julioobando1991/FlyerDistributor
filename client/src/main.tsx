import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import AdminFlyers from './pages/admin-flyers';
import Dashboard from './pages/dashboard';
import AdminLogin from './pages/admin-login';
import AdminInquiries from './pages/admin-inquiries';
import AnalyticsPage from './pages/analytics';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/admin/flyers" element={<AdminFlyers />} />
      <Route path="/admin/dashboard" element={<Dashboard />} />
      <Route path="/admin/inquiries" element={<AdminInquiries />} />
      <Route path="/admin/analytics" element={<AnalyticsPage />} />
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/*" element={<App />} />
    </Routes>
  </BrowserRouter>
);
