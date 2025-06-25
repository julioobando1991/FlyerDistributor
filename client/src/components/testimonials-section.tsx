import { Star } from "lucide-react";
import { motion } from "framer-motion";

export default function TestimonialsSection() {
  const testimonials = [
    {
      name: "Gabriela Cevallos",
      position: "Gerente de Marketing, Clínica Dental QuitoSonríe",
      initials: "GC",
      text: "Gracias a Publicitas, nuestra clínica en Quito ha visto un aumento significativo de pacientes. El servicio es eficiente y los reportes nos dan total confianza."
    },
    {
      name: "Carlos Andrade",
      position: "Propietario, Restaurante Sabor Quiteño",
      initials: "CA",
      text: "La distribución de folletos en Quito fue clave para el éxito de nuestra campaña. Llegamos a más clientes y el retorno fue inmediato."
    },
    {
      name: "María Fernanda Torres",
      position: "Directora, Academia de Idiomas Andes",
      initials: "MT",
      text: "El equipo de Publicitas entiende el mercado ecuatoriano. La transparencia y el profesionalismo nos convencieron de seguir trabajando juntos."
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
          <h2 className="text-4xl font-bold text-neutral-dark mb-4">Lo Que Dicen Nuestros Clientes</h2>
          <p className="text-xl text-neutral">Testimonios reales de empresas que han confiado en nuestro servicio</p>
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
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              className="bg-neutral-light dark:bg-neutral p-8 rounded-xl text-neutral-dark dark:text-foreground"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
              }}
              whileHover={{ scale: 1.04 }}
            >
              <div className="flex items-center mb-4">
                <div className="text-yellow-400 text-xl flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-neutral-dark mb-6 italic">
                "{testimonial.text}"
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-semibold mr-4">
                  {testimonial.initials}
                </div>
                <div>
                  <div className="font-semibold text-neutral-dark">{testimonial.name}</div>
                  <div className="text-neutral text-sm">{testimonial.position}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
