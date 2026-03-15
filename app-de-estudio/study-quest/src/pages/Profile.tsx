import { useState } from 'react';
import { useAppStore, MODEL_CONFIGS, ModelType } from '@/lib/store';
import { Navbar } from '@/components/Navbar';
import { Avatar3D } from '@/components/Avatar3D';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Target, TrendingUp, Flame, Edit2, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function Profile() {
  const { user, updateUser, selectedModel, setSelectedModel } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(user.name);
  const [editedEmail, setEditedEmail] = useState(user.email);
  
  const handleSave = () => {
    updateUser({ name: editedName, email: editedEmail });
    setIsEditing(false);
    toast.success('Perfil actualizado correctamente');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 animate-slide-up">
            Mi <span className="bg-gradient-primary bg-clip-text text-transparent">Perfil</span>
          </h1>
          
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Avatar Card */}
            <Card className="border-2 animate-fade-in shadow-card">
              <CardHeader>
                <CardTitle className="text-center">Tu Avatar</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="h-80">
                  <Avatar3D />
                </div>
                
                {/* Model Selector */}
                <div className="space-y-2">
                  <Label>Selecciona tu mascota</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {(Object.keys(MODEL_CONFIGS) as ModelType[]).map((modelKey) => {
                      const config = MODEL_CONFIGS[modelKey];
                      const isSelected = selectedModel === modelKey;
                      
                      return (
                        <Button
                          key={modelKey}
                          variant={isSelected ? "default" : "outline"}
                          className={`h-auto py-3 ${isSelected ? 'ring-2 ring-primary' : ''}`}
                          onClick={() => {
                            setSelectedModel(modelKey);
                            toast.success(`¡${config.displayName} seleccionado!`);
                          }}
                        >
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-2xl">
                              {modelKey === 'dinosaur' ? '🦖' : '🤖'}
                            </span>
                            <span className="text-sm font-semibold">
                              {config.displayName}
                            </span>
                          </div>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Info Card */}
            <div className="space-y-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
              <Card className="border-2">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Información Personal</CardTitle>
                    {!isEditing ? (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setIsEditing(true)}
                        className="gap-2"
                      >
                        <Edit2 className="w-4 h-4" />
                        Editar
                      </Button>
                    ) : (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={handleSave}
                        className="gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Guardar
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="name">Nombre</Label>
                    {isEditing ? (
                      <Input 
                        id="name"
                        value={editedName}
                        onChange={(e) => setEditedName(e.target.value)}
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg font-semibold mt-1">{user.name}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email</Label>
                    {isEditing ? (
                      <Input 
                        id="email"
                        type="email"
                        value={editedEmail}
                        onChange={(e) => setEditedEmail(e.target.value)}
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg font-semibold mt-1">{user.email}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
              
              {/* Stats Card */}
              <Card className="border-2">
                <CardHeader>
                  <CardTitle>Estadísticas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Target className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Tareas Completadas</p>
                        <p className="text-xl font-bold text-foreground">
                          {user.stats.tasksCompleted}/{user.stats.totalTasks}
                        </p>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-primary">
                      {user.stats.totalTasks > 0 
                        ? Math.round((user.stats.tasksCompleted / user.stats.totalTasks) * 100)
                        : 0}%
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 rounded-lg bg-success/5 border border-success/20">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-success" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Asistencia</p>
                        <p className="text-xl font-bold text-foreground">
                          {user.stats.attendanceRate}%
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <Flame className="w-5 h-5 text-destructive" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Racha Actual</p>
                        <p className="text-xl font-bold text-foreground">
                          {user.stats.currentStreak} días
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
