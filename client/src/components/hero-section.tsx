import { Button } from "@/components/ui/button";
import { Rocket, Play } from "lucide-react";

export default function HeroSection() {
  const scrollToContact = () => {
    const element = document.getElementById("contacto");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToProcess = () => {
    const element = document.getElementById("proceso");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="bg-gradient-to-br from-primary to-primary-dark text-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl lg:text-6xl font-bold leading-tight mb-6">
              Amplía tu Alcance Comercial con Nuestro Servicio de
              <span className="text-blue-200"> Distribución de Folletos</span>
            </h1>
            <p className="text-xl text-blue-100 mb-8 leading-relaxed">
              Colocamos tus folletos estratégicamente en mostradores de negocios de alta afluencia. 
              Llega a más clientes potenciales sin el costo de publicidad tradicional.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                onClick={scrollToContact}
                className="bg-white text-primary px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors h-auto"
              >
                <Rocket className="h-5 w-5 mr-2" />
                Comenzar Ahora
              </Button>
              <Button 
                variant="outline"
                onClick={scrollToProcess}
                className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-primary transition-colors h-auto"
              >
                <Play className="h-5 w-5 mr-2" />
                Ver Cómo Funciona
              </Button>
            </div>
            <div className="flex items-center mt-8 space-x-8">
              <div className="text-center">
                <div className="text-3xl font-bold">500+</div>
                <div className="text-blue-200 text-sm">Negocios Aliados</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">50k+</div>
                <div className="text-blue-200 text-sm">Folletos Distribuidos</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">95%</div>
                <div className="text-blue-200 text-sm">Satisfacción Cliente</div>
              </div>
            </div>
          </div>
          <div className="lg:pl-8">
            <img
              src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600"
              alt="Folletos profesionales en mostrador de negocio"
              className="rounded-2xl shadow-2xl w-full h-auto"
              onError={e => (e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Imagen+no+disponible')}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
