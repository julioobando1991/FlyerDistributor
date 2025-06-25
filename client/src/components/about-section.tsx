export default function AboutSection() {
  const stats = [
    { value: "5+", label: "Años de Experiencia" },
    { value: "500+", label: "Negocios Aliados" },
    { value: "1000+", label: "Campañas Exitosas" },
    { value: "98%", label: "Tasa de Retención" }
  ];

  return (
    <section id="nosotros" className="py-20 bg-neutral-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <img
              src="https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600"
              alt="Oficina moderna con equipo profesional"
              className="rounded-2xl shadow-xl w-full h-auto"
              onError={e => (e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Imagen+no+disponible')}
            />
          </div>
          <div>
            <h2 className="text-4xl font-bold text-neutral-dark mb-6">Sobre FlyerDistribución</h2>
            <p className="text-lg text-neutral mb-6">
              Somos una empresa especializada en marketing directo con más de 5 años de experiencia 
              ayudando a negocios de todos los tamaños a expandir su alcance comercial.
            </p>
            <p className="text-lg text-neutral mb-8">
              Nuestra red de más de 500 negocios aliados nos permite ofrecer ubicaciones estratégicas 
              en toda la ciudad, garantizando la máxima visibilidad para tus folletos promocionales.
            </p>
            
            <div className="grid md:grid-cols-2 gap-6">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white p-6 rounded-lg shadow-lg">
                  <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-neutral">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
