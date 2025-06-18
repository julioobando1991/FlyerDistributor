import { Building, ShoppingCart, Stethoscope, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CoverageSection() {
  const scrollToContact = () => {
    const element = document.getElementById("contacto");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const areas = [
    {
      icon: Building,
      title: "Centro Financiero",
      description: "Oficinas corporativas, bancos y centros de negocios"
    },
    {
      icon: ShoppingCart,
      title: "Centros Comerciales",
      description: "Malls, plazas comerciales y áreas de retail"
    },
    {
      icon: Stethoscope,
      title: "Zona Médica",
      description: "Consultorios, clínicas y centros de salud"
    },
    {
      icon: GraduationCap,
      title: "Zona Educativa",
      description: "Universidades, institutos y centros de capacitación"
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-neutral-dark mb-4">Áreas de Cobertura</h2>
          <p className="text-xl text-neutral">Operamos en las principales zonas comerciales de la ciudad</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {areas.map((area, index) => {
            const IconComponent = area.icon;
            return (
              <div key={index} className="text-center p-6 bg-neutral-light rounded-xl">
                <IconComponent className="h-16 w-16 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-neutral-dark mb-2">{area.title}</h3>
                <p className="text-neutral">{area.description}</p>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <p className="text-lg text-neutral mb-6">
            ¿No encuentras tu zona? Contáctanos para evaluar nuevas ubicaciones
          </p>
          <Button 
            onClick={scrollToContact}
            className="bg-primary text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors"
          >
            Consultar Disponibilidad
          </Button>
        </div>
      </div>
    </section>
  );
}
