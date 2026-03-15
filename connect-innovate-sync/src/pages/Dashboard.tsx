import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, Shield, FlaskConical, Building2 } from 'lucide-react';

const Dashboard = () => {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getRoleIcon = () => {
    switch (user.role) {
      case 'admin':
        return <Shield className="h-8 w-8 text-primary" />;
      case 'investigador':
        return <FlaskConical className="h-8 w-8 text-primary" />;
      case 'empresa':
        return <Building2 className="h-8 w-8 text-secondary" />;
    }
  };

  const getRoleName = () => {
    switch (user.role) {
      case 'admin':
        return 'Administrador';
      case 'investigador':
        return 'Investigador';
      case 'empresa':
        return 'Empresa';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
              {getRoleIcon()}
            </div>
            <div>
              <h1 className="text-xl font-bold">Dashboard</h1>
              <p className="text-sm text-muted-foreground">{getRoleName()}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Bienvenido, {user.email}</CardTitle>
            <CardDescription>
              Tu rol: <strong>{getRoleName()}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Estado de la cuenta:</p>
              <p className="font-medium text-foreground">
                {user.approved ? '✅ Aprobada' : '⏳ Pendiente de aprobación'}
              </p>
            </div>

            {user.role === 'admin' && (
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">Panel de Administrador</h3>
                <p className="text-sm text-muted-foreground">
                  Funcionalidades disponibles proximamente:
                </p>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>Aprobar usuarios registrados</li>
                  <li>Aprobar desafíos de empresas</li>
                  <li>Ejecutar algoritmo de matching</li>
                  <li>Gestión completa de usuarios</li>
                </ul>
              </div>
            )}

            {user.role === 'investigador' && (
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">Panel de Investigador</h3>
                <p className="text-sm text-muted-foreground">
                  Funcionalidades disponibles proximamente:
                </p>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>Completar perfil de capacidades</li>
                  <li>Ver matches disponibles</li>
                  <li>Solicitar chat con empresas</li>
                  <li>Gestionar conversaciones</li>
                </ul>
              </div>
            )}

            {user.role === 'empresa' && (
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">Panel de Empresa</h3>
                <p className="text-sm text-muted-foreground">
                  Funcionalidades disponibles proximamente:
                </p>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>Completar perfil de empresa</li>
                  <li>Crear y gestionar desafíos</li>
                  <li>Ver matches de investigadores</li>
                  <li>Aceptar/rechazar solicitudes de chat</li>
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Dashboard;
