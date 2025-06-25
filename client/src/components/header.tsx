import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Send } from "lucide-react";
import { Moon, Sun } from "lucide-react";

function getSystemTheme() {
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as 'light' | 'dark') || getSystemTheme();
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50 dark:bg-neutral-dark dark:text-white transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <div className="text-2xl font-bold text-primary flex items-center dark:text-secondary">
              <Send className="h-6 w-6 mr-2" />
              FlyerDistribución
            </div>
          </div>
          
          <nav className="hidden md:flex space-x-8">
            <button 
              onClick={() => scrollToSection("servicios")}
              className="text-neutral-dark hover:text-primary transition-colors dark:text-neutral dark:hover:text-secondary"
            >
              Servicios
            </button>
            <button 
              onClick={() => scrollToSection("beneficios")}
              className="text-neutral-dark hover:text-primary transition-colors dark:text-neutral dark:hover:text-secondary"
            >
              Beneficios
            </button>
            <button 
              onClick={() => scrollToSection("proceso")}
              className="text-neutral-dark hover:text-primary transition-colors dark:text-neutral dark:hover:text-secondary"
            >
              Cómo Funciona
            </button>
            <button 
              onClick={() => scrollToSection("nosotros")}
              className="text-neutral-dark hover:text-primary transition-colors dark:text-neutral dark:hover:text-secondary"
            >
              Nosotros
            </button>
            <button 
              onClick={() => scrollToSection("contacto")}
              className="text-neutral-dark hover:text-primary transition-colors dark:text-neutral dark:hover:text-secondary"
            >
              Contacto
            </button>
          </nav>
          
          <div className="flex items-center gap-2">
            <Button 
              onClick={() => scrollToSection("contacto")}
              className="hidden md:inline-flex bg-primary hover:bg-primary-dark dark:bg-secondary dark:text-neutral-dark dark:hover:bg-primary"
            >
              Solicitar Presupuesto
            </Button>
            <button
              onClick={toggleTheme}
              className="ml-2 p-2 rounded-full border border-transparent hover:bg-neutral-light dark:hover:bg-neutral dark:focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
              aria-label="Alternar modo oscuro"
              type="button"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              className="md:hidden text-neutral-dark dark:text-neutral"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t dark:border-neutral">
            <nav className="flex flex-col space-y-4">
              <button 
                onClick={() => scrollToSection("servicios")}
                className="text-left text-neutral-dark hover:text-primary transition-colors dark:text-neutral dark:hover:text-secondary"
              >
                Servicios
              </button>
              <button 
                onClick={() => scrollToSection("beneficios")}
                className="text-left text-neutral-dark hover:text-primary transition-colors dark:text-neutral dark:hover:text-secondary"
              >
                Beneficios
              </button>
              <button 
                onClick={() => scrollToSection("proceso")}
                className="text-left text-neutral-dark hover:text-primary transition-colors dark:text-neutral dark:hover:text-secondary"
              >
                Cómo Funciona
              </button>
              <button 
                onClick={() => scrollToSection("nosotros")}
                className="text-left text-neutral-dark hover:text-primary transition-colors dark:text-neutral dark:hover:text-secondary"
              >
                Nosotros
              </button>
              <button 
                onClick={() => scrollToSection("contacto")}
                className="text-left text-neutral-dark hover:text-primary transition-colors dark:text-neutral dark:hover:text-secondary"
              >
                Contacto
              </button>
              <Button 
                onClick={() => scrollToSection("contacto")}
                className="w-full bg-primary hover:bg-primary-dark dark:bg-secondary dark:text-neutral-dark dark:hover:bg-primary"
              >
                Solicitar Presupuesto
              </Button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
