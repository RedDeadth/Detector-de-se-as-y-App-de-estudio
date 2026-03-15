import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Users, Building2, Target, TrendingUp } from "lucide-react";
import heroImage from "@/assets/hero-bg.jpg";

const Index = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-gradient-hero opacity-90" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center text-primary-foreground">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-fade-in">
              Conectamos Desafíos con Soluciones
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-95">
              La plataforma que une a empresas con investigadores para resolver los desafíos más importantes
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-background text-primary hover:bg-background/90 shadow-strong"
                onClick={() => navigate('/register')}
              >
                Comenzar Ahora
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="border-2 border-background text-background bg-transparent hover:bg-background/10"
                onClick={() => navigate('/login')}
              >
                Iniciar Sesión
              </Button>
            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 0L60 10C120 20 240 40 360 46.7C480 53 600 47 720 43.3C840 40 960 40 1080 46.7C1200 53 1320 67 1380 73.3L1440 80V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V0Z" fill="hsl(var(--background))"/>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-foreground">
            ¿Cómo Funciona?
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Un proceso simple y efectivo para conectar problemas con expertos
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="p-8 text-center border-2 hover:shadow-medium transition-all duration-300 hover:border-primary/20">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-primary flex items-center justify-center">
              <Building2 className="h-8 w-8 text-primary-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-foreground">
              1. Empresas Plantean Desafíos
            </h3>
            <p className="text-muted-foreground">
              Las organizaciones publican sus retos y problemas que necesitan solución
            </p>
          </Card>

          <Card className="p-8 text-center border-2 hover:shadow-medium transition-all duration-300 hover:border-secondary/20">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-secondary flex items-center justify-center">
              <Target className="h-8 w-8 text-secondary-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-foreground">
              2. Matching Inteligente
            </h3>
            <p className="text-muted-foreground">
              Nuestro algoritmo conecta desafíos con investigadores especializados
            </p>
          </Card>

          <Card className="p-8 text-center border-2 hover:shadow-medium transition-all duration-300 hover:border-primary/20">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-primary flex items-center justify-center">
              <Users className="h-8 w-8 text-primary-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-foreground">
              3. Colaboración Directa
            </h3>
            <p className="text-muted-foreground">
              Empresas e investigadores se conectan para desarrollar soluciones
            </p>
          </Card>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto text-center">
            <div>
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="h-8 w-8 text-primary mr-2" />
                <p className="text-4xl font-bold text-foreground">250+</p>
              </div>
              <p className="text-muted-foreground">Investigadores</p>
            </div>
            <div>
              <div className="flex items-center justify-center mb-2">
                <Building2 className="h-8 w-8 text-secondary mr-2" />
                <p className="text-4xl font-bold text-foreground">100+</p>
              </div>
              <p className="text-muted-foreground">Empresas</p>
            </div>
            <div>
              <div className="flex items-center justify-center mb-2">
                <Target className="h-8 w-8 text-primary mr-2" />
                <p className="text-4xl font-bold text-foreground">500+</p>
              </div>
              <p className="text-muted-foreground">Desafíos Resueltos</p>
            </div>
            <div>
              <div className="flex items-center justify-center mb-2">
                <Users className="h-8 w-8 text-secondary mr-2" />
                <p className="text-4xl font-bold text-foreground">95%</p>
              </div>
              <p className="text-muted-foreground">Satisfacción</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 container mx-auto px-4">
        <Card className="max-w-4xl mx-auto p-12 text-center bg-gradient-hero border-0">
          <h2 className="text-4xl font-bold mb-6 text-primary-foreground">
            ¿Listo para Comenzar?
          </h2>
          <p className="text-xl mb-8 text-primary-foreground/90">
            Únete a nuestra comunidad de innovadores y transforma desafíos en oportunidades
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              className="bg-background text-primary hover:bg-background/90"
              onClick={() => navigate('/register')}
            >
              Registrarse como Investigador
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-2 border-background text-background bg-transparent hover:bg-background/10"
              onClick={() => navigate('/register')}
            >
              Registrarse como Empresa
            </Button>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-muted">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="mb-4">© 2025 Sistema de Matchmaking Profesional. Todos los derechos reservados.</p>
          <div className="flex justify-center gap-6 text-sm">
            <a href="#" className="hover:text-foreground transition-colors">Términos</a>
            <a href="#" className="hover:text-foreground transition-colors">Privacidad</a>
            <a href="#" className="hover:text-foreground transition-colors">Contacto</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
