import { motion } from "framer-motion";

export default function AboutSection() {
  const stats = [
    { value: "5+", label: "Años de Experiencia" },
    { value: "500+", label: "Negocios Aliados" },
    { value: "1000+", label: "Campañas Exitosas" },
    { value: "98%", label: "Tasa de Retención" }
  ];

  return (
    <section id="nosotros" className="py-20 bg-background transition-colors">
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
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <img
              src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&h=600&q=80"
              alt="Oficina moderna con equipo profesional"
              className="rounded-2xl shadow-xl w-full h-auto"
              loading="lazy"
              onError={e => (e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Imagen+no+disponible')}
            />
          </motion.div>
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
            }}
          >
            <motion.h2
              className="text-4xl font-bold text-neutral-dark mb-6"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
              }}
            >
              Sobre FlyerDistribución
            </motion.h2>
            <motion.p
              className="text-lg text-neutral mb-6"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.1, ease: "easeOut" } }
              }}
            >
              Somos una empresa especializada en marketing directo con más de 5 años de experiencia ayudando a negocios de todos los tamaños a expandir su alcance comercial.
            </motion.p>
            <motion.p
              className="text-lg text-neutral mb-8"
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.2, ease: "easeOut" } }
              }}
            >
              Nuestra red de más de 500 negocios aliados nos permite ofrecer ubicaciones estratégicas en toda la ciudad, garantizando la máxima visibilidad para tus folletos promocionales.
            </motion.p>
            <motion.div
              className="grid md:grid-cols-2 gap-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.12 }
                }
              }}
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  className="bg-white dark:bg-neutral-dark p-6 rounded-lg shadow-lg text-neutral-dark dark:text-foreground"
                  variants={{
                    hidden: { opacity: 0, y: 30 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
                  }}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-neutral">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
