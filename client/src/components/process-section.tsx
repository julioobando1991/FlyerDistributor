import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { motion } from "framer-motion";

const MotionButton = motion(Button);

export default function ProcessSection() {
  const scrollToContact = () => {
    const element = document.getElementById("contacto");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="proceso" className="py-20 bg-background transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <h2 className="text-4xl font-bold text-neutral-dark mb-4">Cómo Funciona</h2>
          <p className="text-xl text-neutral max-w-3xl mx-auto">
            Un proceso simple y transparente para que comiences a distribuir tus folletos hoy mismo
          </p>
        </motion.div>
        <motion.div
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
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
          {[0,1,2,3].map((_, index) => (
            <motion.div
              key={index}
              className="text-center bg-card p-6 rounded-xl text-card-foreground"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
              }}
              whileHover={{ scale: 1.05 }}
            >
              <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-white text-2xl font-bold">{index + 1}</span>
              </div>
              <h3 className="text-xl font-semibold text-neutral-dark mb-4">
                {index === 0 ? "Consulta Inicial" : index === 1 ? "Selección de Ubicaciones" : index === 2 ? "Distribución" : "Seguimiento"}
              </h3>
              <p className="text-neutral">
                {index === 0 ? "Conversamos sobre tus objetivos, público objetivo y presupuesto para diseñar la estrategia perfecta." : index === 1 ? "Identificamos las mejores ubicaciones en Quito y Ecuador según tu mercado objetivo y área de cobertura deseada." : index === 2 ? "Nuestro equipo se encarga de la colocación estratégica de tus folletos en todas las ubicaciones acordadas." : "Recibe reportes regulares con fotografías y métricas del rendimiento de tu campaña."}
              </p>
            </motion.div>
          ))}
        </motion.div>
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
        >
          <MotionButton
            onClick={scrollToContact}
            className="bg-primary text-white px-8 py-4 rounded-lg font-semibold hover:bg-primary-dark transition-colors h-auto"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.97 }}
          >
            <Send className="h-5 w-5 mr-2" />
            Iniciar Mi Campaña
          </MotionButton>
        </motion.div>
      </div>
    </section>
  );
}
