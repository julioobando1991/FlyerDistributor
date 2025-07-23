import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import AdminFlyers from './pages/admin-flyers';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/admin/flyers" element={<AdminFlyers />} />
    </Routes>
  </BrowserRouter>
);
