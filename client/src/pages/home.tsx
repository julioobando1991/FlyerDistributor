import Header from "@/components/header";
import HeroSection from "@/components/hero-section";
import ServicesSection from "@/components/services-section";
import BenefitsSection from "@/components/benefits-section";
import ProcessSection from "@/components/process-section";
import TestimonialsSection from "@/components/testimonials-section";
import AboutSection from "@/components/about-section";
import CoverageSection from "@/components/coverage-section";
import ContactSection from "@/components/contact-section";
import Footer from "@/components/footer";
import React, { useState } from "react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-main">
      <Header />
      <HeroSection />
      <ServicesSection />
      <BenefitsSection />
      <ProcessSection />
      <TestimonialsSection />
      <AboutSection />
      <CoverageSection />
      <ContactSection />
      <Footer />
    </div>
  );
}

function AdminPanel() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("admin_token") || "");
  const [error, setError] = useState("");
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        setToken(data.token);
        localStorage.setItem("admin_token", data.token);
        fetchInquiries(data.token);
      } else {
        setError(data.message || "Error de login");
      }
    } catch {
      setError("Error de red");
    }
    setLoading(false);
  };

  const fetchInquiries = async (jwt?: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inquiries", {
        headers: { Authorization: `Bearer ${jwt || token}` },
      });
      const data = await res.json();
      if (data.success) {
        setInquiries(data.inquiries);
      } else {
        setError(data.message || "No autorizado");
        setToken("");
        localStorage.removeItem("admin_token");
      }
    } catch {
      setError("Error de red");
    }
    setLoading(false);
  };

  React.useEffect(() => {
    if (token) fetchInquiries();
    // eslint-disable-next-line
  }, [token]);

  if (!token) {
    return (
      <div style={{ maxWidth: 400, margin: "2rem auto", padding: 24, border: "1px solid #ccc", borderRadius: 8 }}>
        <h2>Login Admin</h2>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={e => setUsername(e.target.value)}
            style={{ width: "100%", marginBottom: 8 }}
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{ width: "100%", marginBottom: 8 }}
            required
          />
          <button type="submit" disabled={loading} style={{ width: "100%" }}>
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
        {error && <div style={{ color: "red", marginTop: 8 }}>{error}</div>}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: "2rem auto", padding: 24 }}>
      <h2>Panel de Administración</h2>
      <button onClick={() => { setToken(""); localStorage.removeItem("admin_token"); }}>Cerrar sesión</button>
      <h3 style={{ marginTop: 24 }}>Consultas recibidas</h3>
      {loading && <div>Cargando...</div>}
      {inquiries.length === 0 && !loading && <div>No hay consultas.</div>}
      <table style={{ width: "100%", marginTop: 16, borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Email</th>
            <th>Teléfono</th>
            <th>Empresa</th>
            <th>Tipo</th>
            <th>Cantidad</th>
            <th>Mensaje</th>
            <th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          {inquiries.map((inq, i) => (
            <tr key={i}>
              <td>{inq.name}</td>
              <td>{inq.email}</td>
              <td>{inq.phone}</td>
              <td>{inq.company}</td>
              <td>{inq.businessType}</td>
              <td>{inq.flyerQuantity}</td>
              <td>{inq.message}</td>
              <td>{new Date(inq.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
