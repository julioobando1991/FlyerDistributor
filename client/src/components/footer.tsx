import { Send } from "lucide-react";
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";
import WhatsappButton from "@/components/whatsapp-button";

export default function Footer() {
  const WHATSAPP_NUMBER = "+593984098213";
  const WHATSAPP_MESSAGE = encodeURIComponent(
    "Hola, quiero recibir información sobre la distribución de folletos. ¿Me pueden asesorar?"
  );
  const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER.replace(/[^\d]/g, "")}?text=${WHATSAPP_MESSAGE}`;

  // Estado para modales legales
  const [openModal, setOpenModal] = useState<string | null>(null);

  // Banner de cookies
  const [showCookieBanner, setShowCookieBanner] = useState(() => {
    if (typeof window !== "undefined") {
      return !localStorage.getItem("cookieConsent");
    }
    return true;
  });
  const handleCookieConsent = (consent: string) => {
    localStorage.setItem("cookieConsent", consent);
    setShowCookieBanner(false);
  };

  return (
    <footer className="bg-footer pt-16 pb-8 relative">
      {/* Banner de cookies neutro */}
      {showCookieBanner && (
        <div className="fixed bottom-0 left-0 w-full bg-neutral-light border-t border-border shadow-lg z-50 flex flex-col md:flex-row items-center justify-between px-4 py-4 gap-4 text-neutral-dark text-sm">
          <span>
            Usamos cookies para mejorar tu experiencia y analizar el tráfico. Puedes aceptar, rechazar o personalizar tus preferencias. Consulta nuestra <button className="underline" onClick={() => setOpenModal("cookies")}>Política de Cookies</button>.
          </span>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded bg-neutral hover:bg-neutral-dark text-white transition" onClick={() => handleCookieConsent("rejected")}>Rechazar</button>
            <button className="px-4 py-2 rounded bg-primary text-white hover:bg-primary-dark transition" onClick={() => handleCookieConsent("accepted")}>Aceptar</button>
            <button className="px-4 py-2 rounded border border-neutral hover:bg-neutral-light transition" onClick={() => setOpenModal("personalizar")}>Personalizar</button>
          </div>
        </div>
      )}

      {/* Botón de WhatsApp ajustado */}
      <WhatsappButton style={showCookieBanner ? { bottom: 96 } : {}} />

      {/* Modales legales con fondo sólido y texto claro */}
      <Dialog open={openModal === "privacidad"} onOpenChange={v => setOpenModal(v ? "privacidad" : null)}>
        <DialogContent className="bg-card text-card-foreground">
          <DialogTitle>Política de Privacidad</DialogTitle>
          <div className="max-h-[60vh] overflow-y-auto text-sm text-card-foreground">
            {/* Aquí va el texto legal adaptado a Publicitas */}
            <p><b>Responsable:</b> Publicitas. Email: jobbyjc@gmail.com</p>
            <p>Recopilamos datos personales solo para responder a tus consultas y mejorar tu experiencia. No compartimos tus datos con terceros salvo obligación legal. Puedes ejercer tus derechos de acceso, rectificación y supresión escribiéndonos.</p>
            <p>Utilizamos cookies para analítica y funcionamiento básico. Consulta la sección de cookies para más detalles.</p>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={openModal === "terminos"} onOpenChange={v => setOpenModal(v ? "terminos" : null)}>
        <DialogContent className="bg-card text-card-foreground">
          <DialogTitle>Términos y Condiciones</DialogTitle>
          <div className="max-h-[60vh] overflow-y-auto text-sm text-card-foreground">
            <p>El uso de este sitio implica la aceptación de estos términos. Publicitas ofrece servicios de distribución de folletos en Ecuador. La información proporcionada es orientativa y puede cambiar sin previo aviso. No nos responsabilizamos por el uso indebido del sitio.</p>
            <p>El usuario se compromete a proporcionar información veraz y a no utilizar el sitio para fines ilícitos.</p>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={openModal === "cookies"} onOpenChange={v => setOpenModal(v ? "cookies" : null)}>
        <DialogContent className="bg-card text-card-foreground">
          <DialogTitle>Política de Cookies</DialogTitle>
          <div className="max-h-[60vh] overflow-y-auto text-sm text-card-foreground">
            <p>Este sitio utiliza cookies propias y de terceros para mejorar la experiencia de usuario y analizar el tráfico. Puedes aceptar, rechazar o personalizar el uso de cookies no esenciales.</p>
            <ul className="list-disc pl-5">
              <li><b>Cookies esenciales:</b> necesarias para el funcionamiento del sitio.</li>
              <li><b>Cookies de analítica:</b> nos ayudan a entender cómo navegas y mejorar el sitio.</li>
              <li><b>Cookies de marketing:</b> permiten mostrarte publicidad relevante (no usamos actualmente).</li>
            </ul>
            <p>Puedes cambiar tus preferencias en cualquier momento desde este banner.</p>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={openModal === "personalizar"} onOpenChange={v => setOpenModal(v ? "personalizar" : null)}>
        <DialogContent className="bg-card text-card-foreground">
          <DialogTitle>Preferencias de Cookies</DialogTitle>
          <div className="max-h-[60vh] overflow-y-auto text-sm text-card-foreground space-y-2">
            <div>
              <input type="checkbox" checked disabled className="mr-2" />
              <b>Cookies esenciales</b> (siempre activas)
            </div>
            <div>
              <input type="checkbox" id="analytics" className="mr-2" />
              <label htmlFor="analytics">Cookies de analítica</label>
            </div>
            <div>
              <input type="checkbox" id="marketing" className="mr-2" disabled />
              <label htmlFor="marketing">Cookies de marketing (no usamos actualmente)</label>
            </div>
            <div className="flex gap-2 mt-4">
              <button className="px-4 py-2 rounded bg-primary text-white hover:bg-primary-dark transition" onClick={() => handleCookieConsent("personalizado")}>Guardar preferencias</button>
              <button className="px-4 py-2 rounded border border-neutral hover:bg-neutral-light transition" onClick={() => setOpenModal(null)}>Cancelar</button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <div className="flex items-center mb-4">
              <svg className="h-8 w-8 text-primary mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13"></path><path d="M22 2L15 22L11 13L2 9L22 2Z"></path></svg>
              <span className="text-2xl font-bold text-white">Publicitas</span>
            </div>
            <p className="text-secondary mb-6">Tu partner estratégico en distribución de folletos. Conectamos tu negocio con clientes potenciales a través de ubicaciones estratégicas.</p>
            <div className="flex space-x-4 text-secondary">
              <a 
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-300 hover:text-white transition-colors"
                aria-label="Chatea por WhatsApp"
              >
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Servicios</h3>
            <ul className="space-y-2 text-secondary">
              <li><a href="#" className="hover:text-[#90D5FF] transition-colors">Distribución de Folletos</a></li>
              <li><a href="#" className="hover:text-[#90D5FF] transition-colors">Ubicaciones Premium</a></li>
              <li><a href="#" className="hover:text-[#90D5FF] transition-colors">Reportes y Seguimiento</a></li>
              <li><a href="#" className="hover:text-[#90D5FF] transition-colors">Consultoría de Marketing</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Empresa</h3>
            <ul className="space-y-2 text-secondary">
              <li><a href="#" className="hover:text-[#90D5FF] transition-colors">Sobre Nosotros</a></li>
              <li><a href="#" className="hover:text-[#90D5FF] transition-colors">Nuestro Equipo</a></li>
              <li><a href="#" className="hover:text-[#90D5FF] transition-colors">Casos de Éxito</a></li>
              <li><a href="#" className="hover:text-[#90D5FF] transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-[#90D5FF] transition-colors">Trabajar con Nosotros</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Contacto</h3>
            <ul className="space-y-2 text-secondary">
              <li><span className="inline-flex items-center"><svg className="h-4 w-4 mr-2 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 12.414a2 2 0 0 0-2.828 0l-4.243 4.243a8 8 0 1 1 11.314 0z"></path><circle cx="12" cy="12" r="3"></circle></svg>Av. Amazonas y Ayora, Quito</span></li>
              <li><span className="inline-flex items-center"><svg className="h-4 w-4 mr-2 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 16.92V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2.08"></path><path d="M16 2v4"></path><path d="M8 2v4"></path><path d="M2 10h20"></path></svg>+593 000000000</span></li>
              <li><span className="inline-flex items-center"><svg className="h-4 w-4 mr-2 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16v16H4z"></path><path d="M22 6l-10 7L2 6"></path></svg>jobbyjc@gmail.com</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-secondary text-sm">© 2025 Publicitas. Todos los derechos reservados.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <button className="text-secondary hover:text-[#90D5FF] text-sm transition-colors" onClick={() => setOpenModal("privacidad")}>Política de Privacidad</button>
              <button className="text-secondary hover:text-[#90D5FF] text-sm transition-colors" onClick={() => setOpenModal("terminos")}>Términos de Servicio</button>
              <button className="text-secondary hover:text-[#90D5FF] text-sm transition-colors" onClick={() => setOpenModal("cookies")}>Cookies</button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
