import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertContactInquirySchema, type InsertContactInquiry } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { MapPin, Phone, Mail, Send } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";

export default function ContactSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  
  const form = useForm<InsertContactInquiry>({
    resolver: zodResolver(insertContactInquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      businessType: "",
      flyerQuantity: "",
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (data: InsertContactInquiry) => {
      if (!recaptchaToken) {
        throw new Error("Por favor, completa la verificación reCAPTCHA");
      }
      return apiRequest("POST", "/api/contact", { ...data, recaptchaToken });
    },
    onSuccess: () => {
      toast({
        title: "¡Consulta enviada!",
        description: "Te contactaremos en menos de 24 horas.",
      });
      form.reset();
      setRecaptchaToken(null);
      queryClient.invalidateQueries({ queryKey: ["/api/contact"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo enviar la consulta. Intenta de nuevo.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertContactInquiry) => {
    if (!recaptchaToken) {
      toast({
        title: "Verificación requerida",
        description: "Por favor, completa la verificación reCAPTCHA",
        variant: "destructive",
      });
      return;
    }
    mutation.mutate(data);
  };

  const handleRecaptchaChange = (token: string | null) => {
    setRecaptchaToken(token);
  };

  return (
    <section id="contacto" className="py-20 bg-neutral-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-neutral-dark mb-4">Comienza Tu Campaña Hoy</h2>
          <p className="text-xl text-neutral">Completa el formulario y te contactaremos en menos de 24 horas</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16">
          <div>
            <div className="bg-white p-8 rounded-2xl shadow-xl">
              <h3 className="text-2xl font-semibold text-neutral-dark mb-6">Solicitar Presupuesto</h3>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre *</FormLabel>
                          <FormControl>
                            <Input placeholder="Tu nombre completo" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="company"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Empresa</FormLabel>
                          <FormControl>
                            <Input placeholder="Nombre de tu empresa" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="tu@email.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Teléfono *</FormLabel>
                          <FormControl>
                            <Input type="tel" placeholder="+34 600 000 000" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="businessType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo de Negocio</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona una opción" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="restaurante">Restaurante/Gastronomía</SelectItem>
                            <SelectItem value="medico">Servicios Médicos</SelectItem>
                            <SelectItem value="educacion">Educación/Capacitación</SelectItem>
                            <SelectItem value="retail">Retail/Comercio</SelectItem>
                            <SelectItem value="profesional">Servicios Profesionales</SelectItem>
                            <SelectItem value="otro">Otro</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="flyerQuantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cantidad de Folletos</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona cantidad" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="500-1000">500 - 1,000 folletos</SelectItem>
                            <SelectItem value="1000-2500">1,000 - 2,500 folletos</SelectItem>
                            <SelectItem value="2500-5000">2,500 - 5,000 folletos</SelectItem>
                            <SelectItem value="5000+">Más de 5,000 folletos</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mensaje</FormLabel>
                        <FormControl>
                          <Textarea 
                            rows={4} 
                            placeholder="Cuéntanos sobre tu proyecto, objetivos y cualquier requerimiento especial..." 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* reCAPTCHA */}
                  <div className="flex justify-center">
                    <ReCAPTCHA
                      sitekey={process.env.NODE_ENV === 'production' ? '6Lc5uGwrAAAAAGVyWzgknZ85AWmVdvh0EbBuIAoa' : '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'}
                      onChange={handleRecaptchaChange}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={mutation.isPending || !recaptchaToken}
                    className="w-full bg-primary text-white py-4 rounded-lg font-semibold hover:bg-primary-dark transition-colors h-auto"
                  >
                    <Send className="h-5 w-5 mr-2" />
                    {mutation.isPending ? "Enviando..." : "Enviar Consulta"}
                  </Button>
                </form>
              </Form>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white p-8 rounded-2xl shadow-xl">
              <h3 className="text-2xl font-semibold text-neutral-dark mb-6">Información de Contacto</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <Phone className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-dark">Teléfono</p>
                    <p className="text-neutral">+34 600 000 000</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <Mail className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-dark">Email</p>
                    <p className="text-neutral">info@flyerdistribucion.com</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <MapPin className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-dark">Ubicación</p>
                    <p className="text-neutral">Madrid, España</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-xl">
              <h3 className="text-2xl font-semibold text-neutral-dark mb-6">¿Por qué elegirnos?</h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="bg-green-100 p-2 rounded-full mt-1">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-dark">Entrega Rápida</p>
                    <p className="text-neutral text-sm">Distribución en 24-48 horas</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-green-100 p-2 rounded-full mt-1">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-dark">Cobertura Completa</p>
                    <p className="text-neutral text-sm">Toda la Comunidad de Madrid</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-green-100 p-2 rounded-full mt-1">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-dark">Reportes Detallados</p>
                    <p className="text-neutral text-sm">Seguimiento completo de la campaña</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
