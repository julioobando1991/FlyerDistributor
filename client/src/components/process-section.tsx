import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";

export default function ProcessSection() {
  const scrollToContact = () => {
    const element = document.getElementById("contacto");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="proceso" className="py-20 bg-neutral-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-neutral-dark mb-4">Cómo Funciona</h2>
          <p className="text-xl text-neutral max-w-3xl mx-auto">
            Un proceso simple y transparente para que comiences a distribuir tus folletos hoy mismo
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-white text-2xl font-bold">1</span>
            </div>
            <h3 className="text-xl font-semibold text-neutral-dark mb-4">Consulta Inicial</h3>
            <p className="text-neutral">
              Conversamos sobre tus objetivos, público objetivo y presupuesto para diseñar la estrategia perfecta.
            </p>
          </div>

          <div className="text-center">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-white text-2xl font-bold">2</span>
            </div>
            <h3 className="text-xl font-semibold text-neutral-dark mb-4">Selección de Ubicaciones</h3>
            <p className="text-neutral">
              Identificamos las mejores ubicaciones según tu mercado objetivo y área de cobertura deseada.
            </p>
          </div>

          <div className="text-center">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-white text-2xl font-bold">3</span>
            </div>
            <h3 className="text-xl font-semibold text-neutral-dark mb-4">Distribución</h3>
            <p className="text-neutral">
              Nuestro equipo se encarga de la colocación estratégica de tus folletos en todas las ubicaciones acordadas.
            </p>
          </div>

          <div className="text-center">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-white text-2xl font-bold">4</span>
            </div>
            <h3 className="text-xl font-semibold text-neutral-dark mb-4">Seguimiento</h3>
            <p className="text-neutral">
              Recibe reportes regulares con fotografías y métricas del rendimiento de tu campaña.
            </p>
          </div>
        </div>

        <div className="text-center mt-12">
          <Button 
            onClick={scrollToContact}
            className="bg-primary text-white px-8 py-4 rounded-lg font-semibold hover:bg-primary-dark transition-colors h-auto"
          >
            <Send className="h-5 w-5 mr-2" />
            Iniciar Mi Campaña
          </Button>
        </div>
      </div>
    </section>
  );
}
