import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';

interface ScanData {
  promocion: string;
  local: string;
  flyer: string;
  descuento: string;
  urlLocal: string;
  codigoCliente: string;
}

export default function ScanPage() {
  const { codigo } = useParams<{ codigo: string }>();
  const [data, setData] = useState<ScanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchScan() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/scan/${codigo}`, { method: 'POST' });
        if (!res.ok) throw new Error('Código no válido o expirado');
        const result = await res.json();
        // Simula datos extra para demo, en backend deberías retornar flyer, local, urlLocal, etc.
        setData({
          promocion: result.promocion || 'Descuento especial',
          local: result.local || 'Local participante',
          flyer: result.flyer || 'Campaña',
          descuento: result.descuento || '10%',
          urlLocal: result.urlLocal || 'https://www.instagram.com/',
          codigoCliente: result.codigoCliente || `PROMO-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
        });
      } catch (err: any) {
        setError(err.message || 'Error al procesar el QR');
      } finally {
        setLoading(false);
      }
    }
    if (codigo) fetchScan();
  }, [codigo]);

  const handleCopy = () => {
    if (data) {
      navigator.clipboard.writeText(data.codigoCliente);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando promoción...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;
  if (!data) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-main">
      <Card className="max-w-lg w-full mx-4">
        <CardHeader>
          <CardTitle className="text-2xl text-center text-black">¡Felicidades! 🎉</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center mb-6">
            <div className="text-4xl font-bold text-green-600 mb-2">{data.descuento} OFF</div>
            <div className="text-lg mb-2 text-black">{data.promocion}</div>
            <div className="text-md text-blue-900 mb-2">Local: <b>{data.local}</b></div>
            <div className="text-md text-blue-900 mb-2">Campaña: <b>{data.flyer}</b></div>
          </div>
          <div className="flex flex-col items-center mb-6">
            <div className="bg-blue-100 text-blue-900 rounded-lg px-6 py-4 text-xl font-mono mb-2 select-all">
              {data.codigoCliente}
            </div>
            <Button onClick={handleCopy} className="mb-2">{copied ? '¡Copiado!' : 'Copiar código'}</Button>
            <div className="text-xs text-blue-900 mb-2">Guarda este código o haz un screenshot. Preséntalo en el local para canjear tu promoción.</div>
          </div>
          <Button asChild className="w-full bg-green-600 hover:bg-green-700 text-white text-lg">
            <a href={data.urlLocal} target="_blank" rel="noopener noreferrer">Ir al sitio/red social del local</a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
} 