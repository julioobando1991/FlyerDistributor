import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessType: string;
  flyerQuantity: string;
  message: string;
  createdAt: string;
}

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInquiries();
  }, []);

  const fetchInquiries = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setError('No autorizado');
        setLoading(false);
        return;
      }

      const response = await fetch('/api/admin/inquiries', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener consultas');
      }

      const data = await response.json();
      setInquiries(data.inquiries);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    window.location.href = '/admin';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando consultas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={() => window.location.href = '/admin'}>
            Volver al login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Consultas de Contacto</h1>
              <p className="text-gray-600">Gestión de consultas recibidas</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => window.location.href = '/admin/dashboard'}>
                Dashboard
              </Button>
              <Button variant="outline" onClick={async () => {
                const token = localStorage.getItem('adminToken');
                if (!token) return alert('No autorizado');
                const res = await fetch('/api/admin/export-inquiries', {
                  headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!res.ok) return alert('Error al exportar CSV');
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'consultas.csv';
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
              }}>
                Exportar CSV
              </Button>
              <Button variant="destructive" onClick={handleLogout}>
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Lista de Consultas ({inquiries.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {inquiries.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No hay consultas registradas</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 px-4 py-2 text-left">Fecha</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Nombre</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Email</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Teléfono</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Tipo de Negocio</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Cantidad</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Mensaje</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((inquiry) => (
                      <tr key={inquiry.id} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-4 py-2">
                          {formatDate(inquiry.createdAt)}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">{inquiry.name}</td>
                        <td className="border border-gray-300 px-4 py-2">{inquiry.email}</td>
                        <td className="border border-gray-300 px-4 py-2">{inquiry.phone}</td>
                        <td className="border border-gray-300 px-4 py-2">
                          <Badge variant="secondary">{inquiry.businessType}</Badge>
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          <Badge variant="outline">{inquiry.flyerQuantity}</Badge>
                        </td>
                        <td className="border border-gray-300 px-4 py-2 max-w-xs truncate">
                          {inquiry.message}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 