import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Send } from "lucide-react";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-header shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <div className="text-2xl font-bold text-white flex items-center">
              <Send className="h-6 w-6 mr-2 text-primary" />
              FlyerDistribución
            </div>
          </div>
          
          <nav className="hidden md:flex space-x-8">
            <button 
              onClick={() => scrollToSection("servicios")}
              className="text-neutral-dark hover:text-primary transition-colors"
            >
              Servicios
            </button>
            <button 
              onClick={() => scrollToSection("beneficios")}
              className="text-neutral-dark hover:text-primary transition-colors"
            >
              Beneficios
            </button>
            <button 
              onClick={() => scrollToSection("proceso")}
              className="text-neutral-dark hover:text-primary transition-colors"
            >
              Cómo Funciona
            </button>
            <button 
              onClick={() => scrollToSection("nosotros")}
              className="text-neutral-dark hover:text-primary transition-colors"
            >
              Nosotros
            </button>
            <button 
              onClick={() => scrollToSection("contacto")}
              className="text-neutral-dark hover:text-primary transition-colors"
            >
              Contacto
            </button>
          </nav>
          
          <div className="flex items-center gap-2">
            <Button 
              onClick={() => scrollToSection("contacto")}
              className="hidden md:inline-flex bg-primary hover:bg-primary-dark"
            >
              Solicitar Presupuesto
            </Button>
            <button
              className="md:hidden text-neutral-dark"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <nav className="flex flex-col space-y-4">
              <button 
                onClick={() => scrollToSection("servicios")}
                className="text-left text-neutral-dark hover:text-primary transition-colors"
              >
                Servicios
              </button>
              <button 
                onClick={() => scrollToSection("beneficios")}
                className="text-left text-neutral-dark hover:text-primary transition-colors"
              >
                Beneficios
              </button>
              <button 
                onClick={() => scrollToSection("proceso")}
                className="text-left text-neutral-dark hover:text-primary transition-colors"
              >
                Cómo Funciona
              </button>
              <button 
                onClick={() => scrollToSection("nosotros")}
                className="text-left text-neutral-dark hover:text-primary transition-colors"
              >
                Nosotros
              </button>
              <button 
                onClick={() => scrollToSection("contacto")}
                className="text-left text-neutral-dark hover:text-primary transition-colors"
              >
                Contacto
              </button>
              <Button 
                onClick={() => scrollToSection("contacto")}
                className="w-full bg-primary hover:bg-primary-dark"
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
