import { DollarSign, Target, Clock, Shield } from "lucide-react";
import { motion } from "framer-motion";

export default function BenefitsSection() {
  return (
    <section id="beneficios" className="py-20 bg-background transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="grid lg:grid-cols-2 gap-16 items-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.15 }
            }
          }}
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
            }}
          >
            <motion.h2
              className="text-4xl font-bold text-neutral-dark mb-8"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
              }}
            >
              ¿Por Qué Elegir Nuestro Servicio?
            </motion.h2>
            
            <motion.div className="space-y-6">
              {[0,1,2,3].map(i => (
                <motion.div
                  key={i}
                  className="flex items-start space-x-4 bg-white dark:bg-neutral-dark p-4 rounded-lg text-neutral-dark dark:text-foreground"
                  variants={{
                    hidden: { opacity: 0, x: -30 },
                    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } }
                  }}
                  whileHover={{ scale: 1.03 }}
                >
                  <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
                    {i === 0 && <DollarSign className="text-white h-6 w-6" />}
                    {i === 1 && <Target className="text-white h-6 w-6" />}
                    {i === 2 && <Clock className="text-white h-6 w-6" />}
                    {i === 3 && <Shield className="text-white h-6 w-6" />}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-neutral-dark mb-2">
                      {i === 0 && "Costo-Efectivo"}
                      {i === 1 && "Targeting Preciso"}
                      {i === 2 && "Disponibilidad 24/7"}
                      {i === 3 && "Garantía de Colocación"}
                    </h3>
                    <p className="text-neutral">
                      {i === 0 && "Llega a más clientes en Quito y Ecuador con una inversión menor que la publicidad tradicional."}
                      {i === 1 && "Seleccionamos ubicaciones estratégicas en Quito y otras ciudades ecuatorianas según tu público objetivo."}
                      {i === 2 && "Tus folletos trabajan por ti las 24 horas en los principales puntos de Quito y Ecuador."}
                      {i === 3 && "Garantizamos la colocación en los puntos acordados, con reportes fotográficos y cobertura local en Ecuador."}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
          
          <motion.div
            variants={{
              hidden: { opacity: 0, scale: 0.95 },
              visible: { opacity: 1, scale: 1, transition: { duration: 0.8, delay: 0.2, ease: "easeOut" } }
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1556155092-490a1ba16284?auto=format&fit=crop&w=800&h=600&q=80"
              alt="Mostrador de negocio con folletos profesionales"
              className="rounded-2xl shadow-xl w-full h-auto dark:shadow-green-900"
              loading="lazy"
              onError={e => (e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Imagen+no+disponible')}
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
