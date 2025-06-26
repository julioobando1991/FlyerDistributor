import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useToast } from '../hooks/use-toast';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockedUntil, setBlockedUntil] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('adminToken', data.token);
        toast({
          title: "Login exitoso",
          description: "Redirigiendo al dashboard...",
        });
        setTimeout(() => {
          window.location.href = '/admin/dashboard';
        }, 1000);
      } else {
        if (response.status === 429) {
          setIsBlocked(true);
          setBlockedUntil(data.blockedUntil ? new Date(data.blockedUntil).toLocaleString('es-ES') : null);
          toast({
            title: "Cuenta bloqueada",
            description: data.message,
            variant: "destructive",
          });
        } else if (response.status === 401) {
          setRemainingAttempts(data.remainingAttempts);
          if (data.remainingAttempts === 0) {
            setIsBlocked(true);
            setBlockedUntil(data.blockedUntil ? new Date(data.blockedUntil).toLocaleString('es-ES') : null);
          }
          toast({
            title: "Error de login",
            description: data.message,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Error de login",
            description: data.message || "Credenciales incorrectas",
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error de conexión",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-blue-900">
            Panel de Administración
          </h2>
          <p className="mt-2 text-center text-sm text-blue-900">
            FlyerDistributor
          </p>
        </div>
        <Card className="bg-white">
          <CardHeader className="bg-white">
            <CardTitle className="text-center text-blue-900">Iniciar Sesión</CardTitle>
          </CardHeader>
          <CardContent className="bg-white">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="username" className="text-blue-900">Usuario</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="mt-1 border-blue-200 focus:border-blue-700 focus:ring-blue-700 text-blue-900 bg-white"
                />
              </div>
              <div>
                <Label htmlFor="password" className="text-blue-900">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-1 border-blue-200 focus:border-blue-700 focus:ring-blue-700 text-blue-900 bg-white"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold"
                disabled={loading || isBlocked}
              >
                {loading ? 'Iniciando sesión...' : isBlocked ? 'Cuenta bloqueada' : 'Iniciar Sesión'}
              </Button>
              {/* Indicadores de seguridad */}
              {remainingAttempts !== null && remainingAttempts > 0 && (
                <div className="text-center text-sm text-yellow-800 bg-yellow-100 p-2 rounded border border-yellow-200">
                  Intentos restantes: {remainingAttempts}
                </div>
              )}
              {isBlocked && blockedUntil && (
                <div className="text-center text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200">
                  Cuenta bloqueada hasta: {blockedUntil}
                </div>
              )}
              {remainingAttempts === 0 && !isBlocked && remainingAttempts !== null && (
                <div className="text-center text-sm text-yellow-900 bg-yellow-100 p-2 rounded border border-yellow-200">
                  Último intento. La próxima vez se bloqueará la cuenta.
                </div>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 