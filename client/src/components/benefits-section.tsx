import { DollarSign, Target, Clock, Shield } from "lucide-react";

export default function BenefitsSection() {
  return (
    <section id="beneficios" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl font-bold text-neutral-dark mb-8">
              ¿Por Qué Elegir Nuestro Servicio?
            </h2>
            
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
                  <DollarSign className="text-white h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-neutral-dark mb-2">Costo-Efectivo</h3>
                  <p className="text-neutral">Alcanza más clientes potenciales con una inversión mucho menor que la publicidad tradicional.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
                  <Target className="text-white h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-neutral-dark mb-2">Targeting Preciso</h3>
                  <p className="text-neutral">Seleccionamos ubicaciones específicas según tu mercado objetivo y área geográfica de interés.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="text-white h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-neutral-dark mb-2">Disponibilidad 24/7</h3>
                  <p className="text-neutral">Tus folletos trabajan por ti las 24 horas del día, los 7 días de la semana, sin interrupciones.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="text-white h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-neutral-dark mb-2">Garantía de Colocación</h3>
                  <p className="text-neutral">Garantizamos la colocación en las ubicaciones acordadas con reportes fotográficos de verificación.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <img
              src="https://images.unsplash.com/photo-1556155092-490a1ba16284?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600"
              alt="Mostrador de negocio con folletos profesionales"
              className="rounded-2xl shadow-xl w-full h-auto"
              onError={e => (e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Imagen+no+disponible')}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
