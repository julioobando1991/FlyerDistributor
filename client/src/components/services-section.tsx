import { MapPin, TrendingUp, Handshake, Check } from "lucide-react";

export default function ServicesSection() {
  return (
    <section id="servicios" className="py-20 bg-neutral-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-neutral-dark mb-4">Nuestros Servicios</h2>
          <p className="text-xl text-neutral max-w-3xl mx-auto">
            Ofrecemos soluciones completas de distribución de folletos adaptadas a las necesidades de tu negocio
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-6">
              <MapPin className="text-white h-8 w-8" />
            </div>
            <h3 className="text-2xl font-semibold text-neutral-dark mb-4">Distribución Estratégica</h3>
            <p className="text-neutral mb-6">
              Colocamos tus folletos en ubicaciones de alta visibilidad y tráfico, seleccionadas específicamente para tu público objetivo.
            </p>
            <ul className="space-y-2 text-neutral">
              <li className="flex items-center">
                <Check className="text-accent h-4 w-4 mr-2" />
                Centros comerciales
              </li>
              <li className="flex items-center">
                <Check className="text-accent h-4 w-4 mr-2" />
                Oficinas corporativas
              </li>
              <li className="flex items-center">
                <Check className="text-accent h-4 w-4 mr-2" />
                Consultorios médicos
              </li>
            </ul>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-6">
              <TrendingUp className="text-white h-8 w-8" />
            </div>
            <h3 className="text-2xl font-semibold text-neutral-dark mb-4">Seguimiento y Reportes</h3>
            <p className="text-neutral mb-6">
              Monitoreo constante de la distribución y reportes detallados sobre el rendimiento de tus campañas.
            </p>
            <ul className="space-y-2 text-neutral">
              <li className="flex items-center">
                <Check className="text-accent h-4 w-4 mr-2" />
                Reportes semanales
              </li>
              <li className="flex items-center">
                <Check className="text-accent h-4 w-4 mr-2" />
                Métricas de visibilidad
              </li>
              <li className="flex items-center">
                <Check className="text-accent h-4 w-4 mr-2" />
                Fotografías de ubicación
              </li>
            </ul>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-6">
              <Handshake className="text-white h-8 w-8" />
            </div>
            <h3 className="text-2xl font-semibold text-neutral-dark mb-4">Red de Negocios Aliados</h3>
            <p className="text-neutral mb-6">
              Amplia red de negocios colaboradores que permiten la colocación de material promocional en sus instalaciones.
            </p>
            <ul className="space-y-2 text-neutral">
              <li className="flex items-center">
                <Check className="text-accent h-4 w-4 mr-2" />
                Convenios establecidos
              </li>
              <li className="flex items-center">
                <Check className="text-accent h-4 w-4 mr-2" />
                Ubicaciones premium
              </li>
              <li className="flex items-center">
                <Check className="text-accent h-4 w-4 mr-2" />
                Rotación programada
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
