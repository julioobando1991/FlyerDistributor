import { Button } from "@/components/ui/button";
import { Rocket, Play } from "lucide-react";
import { motion } from "framer-motion";

const MotionButton = motion(Button);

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
    <section className="py-20 bg-gradient-to-br from-blue-900 via-green-400 to-white dark:from-blue-950 dark:via-green-900 dark:to-neutral-dark bg-background transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="grid lg:grid-cols-2 gap-16 items-center"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.15
              }
            }
          }}
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
            }}
          >
            <motion.h1
              className="text-5xl font-extrabold text-primary mb-6 leading-tight dark:text-accent"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
              }}
            >
              Publicitas: <span className="text-accent">Publicidad Directa</span> en Ecuador
            </motion.h1>
            <motion.p
              className="text-xl text-neutral mb-8 dark:text-neutral"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.1, ease: "easeOut" } }
              }}
            >
              Llega a miles de clientes en Quito y todo Ecuador con la mejor red de distribución de folletos y material promocional. ¡Impulsa tu negocio hoy!
            </motion.p>
            <motion.div
              className="flex flex-col sm:flex-row gap-4"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.2, ease: "easeOut" } }
              }}
            >
              <MotionButton
                onClick={scrollToContact}
                className="bg-accent text-white px-8 py-4 rounded-lg font-semibold hover:bg-green-700 transition-colors h-auto shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
              >
                <Rocket className="h-5 w-5 mr-2" />
                Comenzar Ahora
              </MotionButton>
              <MotionButton
                variant="outline"
                onClick={scrollToProcess}
                className="border-2 border-accent text-accent px-8 py-4 rounded-lg font-semibold hover:bg-accent hover:text-white hover:border-accent transition-colors h-auto"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
              >
                <Play className="h-5 w-5 mr-2" />
                Ver Cómo Funciona
              </MotionButton>
            </motion.div>
            <motion.div
              className="flex items-center mt-8 space-x-8"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.3, ease: "easeOut" } }
              }}
            >
              <motion.div className="text-center" whileHover={{ scale: 1.08 }}>
                <div className="text-3xl font-bold text-green-600 dark:text-green-300">1000+</div>
                <div className="text-green-900 text-sm dark:text-green-200">Negocios Aliados</div>
              </motion.div>
              <motion.div className="text-center" whileHover={{ scale: 1.08 }}>
                <div className="text-3xl font-bold text-green-600">100k+</div>
                <div className="text-green-900 text-sm">Folletos Distribuidos</div>
              </motion.div>
              <motion.div className="text-center" whileHover={{ scale: 1.08 }}>
                <div className="text-3xl font-bold text-green-600">98%</div>
                <div className="text-green-900 text-sm">Satisfacción Cliente</div>
              </motion.div>
            </motion.div>
          </motion.div>
          <motion.div
            className="lg:pl-8"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          >
            <img
              src="https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=800&q=80"
              alt="Promoción de Publicitas en Ecuador"
              className="rounded-2xl shadow-2xl w-full h-auto"
              loading="lazy"
              onError={e => (e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Imagen+no+disponible')}
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
