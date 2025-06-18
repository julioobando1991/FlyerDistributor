import { Star } from "lucide-react";

export default function TestimonialsSection() {
  const testimonials = [
    {
      name: "María Contreras",
      position: "Directora de Marketing, Clínica Dental Sonrisa",
      initials: "MC",
      text: "Gracias a FlyerDistribución, hemos incrementado nuestro flujo de clientes en un 40%. El servicio es profesional y los reportes muy detallados."
    },
    {
      name: "Jorge Ramírez",
      position: "Gerente General, Restaurante El Buen Sabor",
      initials: "JR",
      text: "Una inversión muy rentable. Por una fracción del costo de la publicidad tradicional, llegamos a nuestro público objetivo de manera efectiva."
    },
    {
      name: "Ana Soto",
      position: "Fundadora, Academia de Idiomas Global",
      initials: "AS",
      text: "El equipo es muy profesional y cumple con todos los compromisos. Los reportes fotográficos nos dan total transparencia del servicio."
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-neutral-dark mb-4">Lo Que Dicen Nuestros Clientes</h2>
          <p className="text-xl text-neutral">Testimonios reales de empresas que han confiado en nuestro servicio</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-neutral-light p-8 rounded-xl">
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
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
