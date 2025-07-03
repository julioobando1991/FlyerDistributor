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
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    businessType: '',
    flyerQuantity: '',
    fromDate: '',
    toDate: '',
    orderBy: 'createdAt',
    orderDir: 'desc',
  });
  const [appliedFilters, setAppliedFilters] = useState(filters);
  const [lastInquiryId, setLastInquiryId] = useState<string | null>(null);
  const [hasNewInquiry, setHasNewInquiry] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    fetchInquiries();
    // eslint-disable-next-line
  }, [appliedFilters]);

  // Polling cada 30 segundos
  useEffect(() => {
    const interval = setInterval(async () => {
      const token = localStorage.getItem('adminToken');
      if (!token) return;
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const response = await fetch(`/api/admin/inquiries?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data.inquiries && data.inquiries.length > 0) {
        if (lastInquiryId && data.inquiries[0].id !== lastInquiryId) {
          setHasNewInquiry(true);
        }
      }
    }, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [filters, lastInquiryId]);

  // Guardar el último id al cargar
  useEffect(() => {
    if (inquiries.length > 0) {
      setLastInquiryId(inquiries[0].id);
      setHasNewInquiry(false);
    }
  }, [inquiries]);

  const fetchInquiries = async () => {
    try {
      setSearching(true);
      setError(null);
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setError('No autorizado');
        setSearching(false);
        return;
      }
      const params = new URLSearchParams();
      Object.entries(appliedFilters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const response = await fetch(`/api/admin/inquiries?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error('Error al obtener consultas');
      }
      const data = await response.json();
      setInquiries(data.inquiries);
      setHasSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setSearching(false);
      setLoading(false);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAppliedFilters(filters);
    setHasSearched(false);
  };

  const handleClear = () => {
    const cleared = {
      name: '',
      email: '',
      businessType: '',
      flyerQuantity: '',
      fromDate: '',
      toDate: '',
      orderBy: 'createdAt',
      orderDir: 'desc',
    };
    setFilters(cleared);
    setAppliedFilters(cleared);
    setHasSearched(false);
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

  const hasActiveFilters = () => {
    return filters.name || filters.email || filters.businessType || filters.flyerQuantity || filters.fromDate || filters.toDate;
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.name) count++;
    if (filters.email) count++;
    if (filters.businessType) count++;
    if (filters.flyerQuantity) count++;
    if (filters.fromDate) count++;
    if (filters.toDate) count++;
    return count;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-black">Buscando...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-black mb-4">Error</h2>
          <p className="text-black mb-4">{error}</p>
          <Button onClick={() => window.location.href = '/admin'} className="bg-blue-600 hover:bg-blue-700 text-white">
            Volver al login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-black">Consultas de Contacto</h1>
              <p className="text-black">Gestión de consultas recibidas</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => window.location.href = '/admin/dashboard'} className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-none">
                Dashboard
              </Button>
              {hasNewInquiry && (
                <span className="inline-block bg-red-500 text-white text-xs rounded-full px-2 py-0.5 animate-bounce">¡Nueva!</span>
              )}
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
              }} className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-none">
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
        {/* Filtros avanzados manuales */}
        <form onSubmit={handleSearch} className="mb-6 bg-white p-4 rounded-lg shadow flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1 text-black">Nombre</label>
            <input type="text" name="name" value={filters.name} onChange={handleFilterChange} className="border rounded px-2 py-1 w-36 bg-white text-black placeholder:text-black" placeholder="Buscar nombre" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-black">Email</label>
            <input type="text" name="email" value={filters.email} onChange={handleFilterChange} className="border rounded px-2 py-1 w-36 bg-white text-black placeholder:text-black" placeholder="Buscar email" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-black">Tipo de Negocio</label>
            <select name="businessType" value={filters.businessType} onChange={handleFilterChange} className="border rounded px-2 py-1 w-36 bg-white text-black">
              <option value="">Todos</option>
              <option value="restaurante">Restaurante/Gastronomía</option>
              <option value="medico">Servicios Médicos</option>
              <option value="educacion">Educación/Capacitación</option>
              <option value="retail">Retail/Comercio</option>
              <option value="profesional">Servicios Profesionales</option>
              <option value="otro">Otro</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-black">Cantidad</label>
            <select name="flyerQuantity" value={filters.flyerQuantity} onChange={handleFilterChange} className="border rounded px-2 py-1 w-36 bg-white text-black">
              <option value="">Todas</option>
              <option value="500-1000">500 - 1,000</option>
              <option value="1000-2500">1,000 - 2,500</option>
              <option value="2500-5000">2,500 - 5,000</option>
              <option value="5000+">Más de 5,000</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-black">Desde</label>
            <input type="date" name="fromDate" value={filters.fromDate} onChange={handleFilterChange} className="border rounded px-2 py-1 w-36 bg-white text-black placeholder:text-black" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-black">Hasta</label>
            <input type="date" name="toDate" value={filters.toDate} onChange={handleFilterChange} className="border rounded px-2 py-1 w-36 bg-white text-black placeholder:text-black" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-black">Ordenar por</label>
            <select name="orderBy" value={filters.orderBy} onChange={handleFilterChange} className="border rounded px-2 py-1 w-36 bg-white text-black">
              <option value="createdAt">Fecha</option>
              <option value="name">Nombre</option>
              <option value="email">Email</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 text-black">Dirección</label>
            <select name="orderDir" value={filters.orderDir} onChange={handleFilterChange} className="border rounded px-2 py-1 w-24 bg-white text-black">
              <option value="desc">Desc</option>
              <option value="asc">Asc</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 transition">Buscar</button>
            <button type="button" onClick={handleClear} className="bg-blue-100 text-blue-800 px-4 py-2 rounded font-semibold hover:bg-blue-200 transition">Limpiar</button>
          </div>
        </form>
        <Card className="bg-white">
          <CardHeader className="bg-white">
            <CardTitle className="text-black">
              Lista de Consultas ({inquiries.length})
              {hasActiveFilters() && (
                <span className="ml-2 text-sm font-normal text-black">
                  • Filtros activos: {getActiveFiltersCount()}
                </span>
              )}
            </CardTitle>
            {hasActiveFilters() && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleClear}
                className="text-xs"
              >
                Limpiar filtros
              </Button>
            )}
          </CardHeader>
          <CardContent className="bg-white">
            {searching ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-black">Buscando consultas...</p>
              </div>
            ) : inquiries.length === 0 && hasSearched ? (
              <div className="text-center py-8">
                <p className="text-black mb-2">No se encontraron consultas con los filtros aplicados.</p>
                <p className="text-sm text-black">Intenta ajustar los criterios de búsqueda.</p>
              </div>
            ) : inquiries.length === 0 && !hasSearched ? (
              <div className="text-center py-8">
                <p className="text-black">No hay consultas registradas.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 px-4 py-2 text-left text-black">Fecha</th>
                      <th className="border border-gray-300 px-4 py-2 text-left text-black">Nombre</th>
                      <th className="border border-gray-300 px-4 py-2 text-left text-black">Email</th>
                      <th className="border border-gray-300 px-4 py-2 text-left text-black">Teléfono</th>
                      <th className="border border-gray-300 px-4 py-2 text-left text-black">Tipo de Negocio</th>
                      <th className="border border-gray-300 px-4 py-2 text-left text-black">Cantidad</th>
                      <th className="border border-gray-300 px-4 py-2 text-left text-black">Mensaje</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((inquiry) => (
                      <tr key={inquiry.id} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-4 py-2 text-black">
                          {formatDate(inquiry.createdAt)}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-black">{inquiry.name}</td>
                        <td className="border border-gray-300 px-4 py-2 text-black">{inquiry.email}</td>
                        <td className="border border-gray-300 px-4 py-2 text-black">{inquiry.phone}</td>
                        <td className="border border-gray-300 px-4 py-2">
                          <Badge variant="secondary">{inquiry.businessType}</Badge>
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          <Badge variant="outline">{inquiry.flyerQuantity}</Badge>
                        </td>
                        <td className="border border-gray-300 px-4 py-2 max-w-xs truncate text-black">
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
