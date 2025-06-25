import { MapPin, TrendingUp, Handshake, Check } from "lucide-react";
import { motion } from "framer-motion";

export default function ServicesSection() {
  return (
    <section id="servicios" className="py-20 bg-background transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <h2 className="text-4xl font-bold text-neutral-dark mb-4">Nuestros Servicios</h2>
          <p className="text-xl text-neutral max-w-3xl mx-auto">
            Ofrecemos soluciones completas de distribución de folletos adaptadas a las necesidades de tu negocio
          </p>
        </motion.div>
        
        <motion.div
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.15 }
            }
          }}
        >
          {[0,1,2].map(i => (
            <motion.div
              key={i}
              className="bg-white dark:bg-neutral-dark p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow text-neutral-dark dark:text-foreground"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
              }}
              whileHover={{ scale: 1.03 }}
            >
              <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-6">
                {i === 0 && <MapPin className="text-white h-8 w-8" />}
                {i === 1 && <TrendingUp className="text-white h-8 w-8" />}
                {i === 2 && <Handshake className="text-white h-8 w-8" />}
              </div>
              <h3 className="text-2xl font-semibold text-neutral-dark mb-4">
                {i === 0 && "Distribución Estratégica"}
                {i === 1 && "Seguimiento y Reportes"}
                {i === 2 && "Red de Negocios Aliados"}
              </h3>
              <p className="text-neutral mb-6">
                {i === 0 && "Colocamos tus folletos en ubicaciones de alta visibilidad y tráfico en Quito y Ecuador, seleccionadas específicamente para tu público objetivo."}
                {i === 1 && "Monitoreo constante de la distribución y reportes detallados sobre el rendimiento de tus campañas."}
                {i === 2 && "Amplia red de negocios colaboradores que permiten la colocación de material promocional en sus instalaciones."}
              </p>
              <ul className="space-y-2 text-neutral">
                {i === 0 && (
                  <>
                    <li className="flex items-center">
                      <Check className="text-accent h-4 w-4 mr-2" />
                      Centros comerciales de Quito
                    </li>
                    <li className="flex items-center">
                      <Check className="text-accent h-4 w-4 mr-2" />
                      Oficinas corporativas en Quito
                    </li>
                    <li className="flex items-center">
                      <Check className="text-accent h-4 w-4 mr-2" />
                      Consultorios médicos y clínicas en Quito
                    </li>
                  </>
                )}
                {i === 1 && (
                  <>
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
                  </>
                )}
                {i === 2 && (
                  <>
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
                  </>
                )}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
