import { Building, ShoppingCart, Stethoscope, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const MotionButton = motion(Button);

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
      title: "Centro Norte de Quito",
      description: "Oficinas corporativas, bancos y centros de negocios en el corazón de Quito"
    },
    {
      icon: ShoppingCart,
      title: "Centros Comerciales",
      description: "Malls, plazas comerciales y áreas de retail en Quito y alrededores"
    },
    {
      icon: Stethoscope,
      title: "Zona Médica",
      description: "Consultorios, clínicas y centros de salud en Quito"
    },
    {
      icon: GraduationCap,
      title: "Zona Educativa",
      description: "Universidades, institutos y centros de capacitación en Quito"
    }
  ];

  return (
    <section className="py-20 bg-background transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <h2 className="text-4xl font-bold text-neutral-dark mb-4">Áreas de Cobertura en Quito</h2>
          <p className="text-xl text-neutral">Operamos en las principales zonas comerciales y residenciales de Quito y Ecuador</p>
        </motion.div>
        <motion.div
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.13 }
            }
          }}
        >
          {areas.map((area, index) => {
            const IconComponent = area.icon;
            return (
              <motion.div
                key={index}
                className="text-center p-6 bg-neutral-light dark:bg-neutral rounded-xl text-neutral-dark dark:text-foreground"
                variants={{
                  hidden: { opacity: 0, y: 40 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
                }}
                whileHover={{ scale: 1.05 }}
              >
                <IconComponent className="h-16 w-16 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-neutral-dark mb-2">{area.title}</h3>
                <p className="text-neutral">{area.description}</p>
              </motion.div>
            );
          })}
        </motion.div>
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
        >
          <p className="text-lg text-neutral mb-6">
            ¿No encuentras tu zona? Contáctanos para evaluar nuevas ubicaciones en Ecuador
          </p>
          <MotionButton
            onClick={scrollToContact}
            className="bg-primary text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.97 }}
          >
            Consultar Disponibilidad
          </MotionButton>
        </motion.div>
      </div>
    </section>
  );
}
