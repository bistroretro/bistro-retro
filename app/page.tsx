"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useInView,
  useAnimation,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, Phone, Mail, MapPin, Pizza, User } from "lucide-react";

// Firebase imports
import { db } from "./lib/firebase/config";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

// Images
import AboutUs from "../public/images/about.png";
import Logo from "../public/images/logo.svg";
import LogoName from "../public/images/logo-name.svg";
import LandingPic from "../public/images/hero.jpg";
import Service1 from "../public/images/service1.png";
import Service2 from "../public/images/service2.png";
import Service3 from "../public/images/service3.png";
import KnowUs1 from "../public/images/service (1).png";
import KnowUs2 from "../public/images/service (2).png";
import KnowUs3 from "../public/images/service (3).png";
import KnowUs4 from "../public/images/service (4).png";
import KnowUs5 from "../public/images/service (5).png";
import KnowUs6 from "../public/images/service (6).png";
import KnowUs7 from "../public/images/service (7).png";
import { useRouter } from "next/navigation";

// Interface para definir os tipos das props do AnimatedSection
interface AnimatedSectionProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

// <<< NOVO >>> Interface para imagens da galeria
interface GalleryImage {
  id: string;
  title: string;
  description?: string;
  imageURL: string;
  order: number;
  isActive: boolean;
  ownerId?: string;
}

// Componente animado com a tipagem corrigida
const AnimatedSection = ({
  children,
  delay = 0,
  className = "",
}: AnimatedSectionProps) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.6, delay }}
    className={className}
  >
    {children}
  </motion.div>
);

const FloatingOrderButton = () => (
  <motion.div
    className="fixed bottom-6 right-6 z-50"
    initial={{ opacity: 0, y: 50 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 1.2, type: "spring" }}
  >
    <Link href="/cardapio">
      <motion.button
        className="flex items-center gap-2 bg-gradient-to-r from-[#DE991B] to-[#e6b04d] text-white font-bold py-3 px-5 rounded-full shadow-lg hover:shadow-xl transition-all"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Pizza className="w-5 h-5" />
        <span>Pedir Agora</span>
      </motion.button>
    </Link>
  </motion.div>
);

export default function Home() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // <<< NOVO >>> Estado para imagens da galeria
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);

  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const mainControls = useAnimation();

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // <<< NOVO >>> useEffect para buscar imagens da galeria
  useEffect(() => {
    const fetchGalleryImages = async () => {
      try {
        setGalleryLoading(true);
        const galleryQuery = query(
          collection(db, "galleryImages"),
          orderBy("order")
        );
        const snapshot = await getDocs(galleryQuery);
        const images = snapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() } as GalleryImage))
          .filter((image) => image.isActive); // Apenas imagens ativas
        setGalleryImages(images);
      } catch (error) {
        console.error("Error fetching gallery images:", error);
      } finally {
        setGalleryLoading(false);
      }
    };

    if (mounted) {
      fetchGalleryImages();
    }
  }, [mounted]);

  useEffect(() => {
    if (isInView) {
      mainControls.start("visible");
    }
  }, [isInView, mainControls]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  // Itens de navegação ajustados para corresponder ao conteúdo da página
  const navigationItems = [
    "Cardápio",
    "Serviços",
    "Galeria",
    "Sobre Nós",
    "Contato",
  ];

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="bg-black/50 text-white min-h-screen overflow-x-hidden">
      <FloatingOrderButton />

      <header className="w-full top-0 z-50 backdrop-blur-md bg-black/50 border-b border-[#ffffff10]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={mounted ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5 }}
              className="flex items-center space-x-3"
            >
              <motion.div
                whileHover={{ rotate: -5, scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <Image
                  src={Logo}
                  alt="Bistrô Retrô Logo"
                  width={40}
                  height={40}
                  className="md:w-12 md:h-12"
                  priority
                />
              </motion.div>
            </motion.div>

            <nav className="hidden lg:flex items-center space-x-8">
              {navigationItems.map((item, index) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, y: -10 }}
                  animate={mounted ? { opacity: 1, y: 0 } : {}}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.1,
                  }}
                >
                  <Link
                    href={
                      item === "Cardápio"
                        ? "/cardapio"
                        : `#${item.toLowerCase().replace(" ", "-")}`
                    }
                    className="relative px-3 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors duration-200 group"
                  >
                    {item}
                    <motion.span
                      className="absolute bottom-0 left-0 w-full h-0.5 bg-[#DE991B] origin-left"
                      initial={{ scaleX: 0 }}
                      whileHover={{ scaleX: 1 }}
                      transition={{ duration: 0.2 }}
                    />
                  </Link>
                </motion.div>
              ))}
            </nav>

            <motion.button
              className="lg:hidden relative !z-[9999] p-2 rounded-lg hover:bg-[#DE991B]/20 transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              whileTap={{ scale: 0.95 }}
              aria-label="Toggle menu"
            >
              <AnimatePresence mode="wait">
                {isMobileMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X size={24} className="text-white " />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu size={24} className="text-gray-300" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden fixed inset-0 z-50 bg-[#0f1312] overflow-y-auto pb-8"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X size={24} className="text-white relative top-5 left-[90%]" />
            </motion.div>

            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="px-6 pt-16" // Adicionado padding-top para não ficar colado no topo
              onClick={(e) => e.stopPropagation()}
            >
              <nav className="space-y-1 mb-12">
                {navigationItems.map((item, index) => (
                  <motion.div
                    key={item}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{
                      duration: 0.3,
                      delay: index * 0.1 + 0.2,
                    }}
                  >
                    <Link
                      href={
                        item === "Cardápio"
                          ? "/cardapio"
                          : `#${item.toLowerCase().replace(" ", "-")}`
                      }
                      className="block px-4 py-4 text-lg font-medium text-gray-200 hover:text-white hover:bg-[#DE991B]/10 rounded-lg transition-all duration-200"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <motion.span
                        whileHover={{ x: 5 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="flex items-center gap-2"
                      >
                        {item}
                      </motion.span>
                    </Link>
                  </motion.div>
                ))}
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="pt-6 md:pt-14 pb-16 md:pb-24 grid grid-cols-1 md:grid-cols-2 items-center px-4 sm:px-6 md:px-16 gap-8">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={mounted ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="flex justify-center mb-6 md:mb-0 order-2 md:order-1"
        >
          <div className="w-96 h-64 sm:w-80 sm:h-80 md:w-[320px] md:h-[320px] lg:w-[580px] lg:h-[480px] rounded-2xl overflow-hidden shadow-lg">
            <Image
              src={LandingPic}
              alt="Bistrô Retrô"
              width={1200}
              height={1200}
              className="w-full h-full object-cover"
              priority
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={mounted ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-left order-1 md:order-2"
        >
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={mounted ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.6 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4"
          >
            Bistrô <span className="text-[#DE991B] italic">Retrô</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={mounted ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.8 }}
            className="text-gray-300 mb-6 text-lg sm:text-xl max-w-lg"
          >
            Bem-vindo ao sabor da nostalgia, onde cada prato é uma viagem no
            tempo 🍷
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={mounted ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 1.0 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link
              href="/cardapio"
              className="flex flex-row gap-2 items-center bg-gradient-to-r from-[#DE991B] to-[#e6b04d] text-white font-semibold px-6 py-3 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-[#DE991B]/30 text-center justify-center"
            >
              Fazer um pedido <Pizza className="w-5 h-5" />
            </Link>

            <a
              href="#contato"
              className="flex flex-row gap-2 items-center bg-transparent border border-[#DE991B] text-[#DE991B] font-semibold px-6 py-3 rounded-lg transition-all duration-300 hover:bg-[#DE991B]/10 text-center justify-center"
            >
              Reservar
            </a>
          </motion.div>
        </motion.div>
      </section>

      <section
        id="serviços"
        className="px-4 md:px-16 py-16 md:py-24 text-center bg-gradient-to-b from-[#0f1312] to-[#0a0d0c]"
      >
        <AnimatedSection delay={0.1}>
          <div className="flex flex-col items-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Nossos Serviços
            </h2>
            <div className="w-20 h-1 bg-[#DE991B] rounded-full"></div>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[
            {
              title: "Alta gastronomia",
              desc: "Pratos elaborados com ingredientes selecionados e técnicas refinadas.",
              icon: Service1,
            },
            {
              title: "Na sua casa!",
              desc: "Entregamos a experiência Bistrô Retrô diretamente na sua residência.",
              icon: Service2,
            },
            {
              title: "Conforto e qualidade",
              desc: "Ambiente aconchegante com atendimento personalizado e atenção aos detalhes.",
              icon: Service3,
            },
          ].map((service, i) => (
            <AnimatedSection key={i} delay={i * 0.2 + 0.2} className="h-full">
              <motion.div
                className="h-full p-6 bg-[#1a1f1d] rounded-xl border border-[#ffffff08] shadow-lg hover:shadow-xl transition-all flex flex-col"
                whileHover={{ y: -10 }}
              >
                <div className="relative w-32 h-32 mx-auto mb-6 rounded-full overflow-hidden border-4 border-[#DE991B]/20">
                  <Image
                    src={service.icon}
                    alt={`Service Icon ${i + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
                <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                <p className="text-gray-300 mb-6 flex-grow">{service.desc}</p>
              </motion.div>
            </AnimatedSection>
          ))}
        </div>
      </section>

      <section id="sobre-nós" className="px-4 md:px-16 py-16 md:py-24">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <AnimatedSection delay={0.2} className="order-2 lg:order-1 relative">
            <div className="p-8 rounded-xl">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Sobre Nós</h2>
              <p className="text-gray-300 mb-6 leading-relaxed">
                No nosso restaurante cada detalhe foi pensado para te levar de
                volta aos inesquecíveis anos 80 e 90 — da trilha sonora que
                embala os momentos à decoração retrô que faz você se sentir
                dentro de um filme antigo.
              </p>
              <p className="text-gray-300 mb-8 leading-relaxed">
                Aqui a comida tem sabor de lembrança boa: lanches caprichados,
                porções generosas, pizzas artesanais e drinks que combinam com
                boas risadas.
              </p>
            </div>
          </AnimatedSection>
          <AnimatedSection
            delay={0.4}
            className="order-1 lg:order-2 flex justify-center"
          >
            <Image
              src={AboutUs}
              alt="Sobre Nós"
              width={500}
              height={500}
              className="w-full max-w-md h-auto rounded-lg"
            />
          </AnimatedSection>
        </div>
      </section>

      <section
        id="galeria"
        className="px-4 md:px-16 py-16 md:py-24 bg-[#0a0d0c]"
      >
        <AnimatedSection className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Conheça nosso espaço
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Ambiente acolhedor que combina nostalgia com conforto moderno
          </p>
        </AnimatedSection>

        {galleryLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#DE991B]"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
            {galleryImages.length > 0 ? (
              galleryImages.map((image, index) => (
                <AnimatedSection
                  key={image.id}
                  delay={index * 0.1}
                  className="relative aspect-square overflow-hidden rounded-xl cursor-pointer"
                >
                  <motion.div
                    className="relative w-full h-full"
                    whileHover={{ scale: 1.05 }}
                  >
                    <Image
                      src={image.imageURL}
                      alt={image.title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end p-4">
                      <div className="text-white">
                        <h3 className="font-medium text-sm">{image.title}</h3>
                        {image.description && (
                          <p className="text-xs text-gray-200 mt-1">
                            {image.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </AnimatedSection>
              ))
            ) : (
              // Fallback para quando não há imagens na galeria
              <>
                {[
                  KnowUs1,
                  KnowUs2,
                  KnowUs3,
                  KnowUs4,
                  KnowUs5,
                  KnowUs6,
                  KnowUs7,
                ].map((img, index) => (
                  <AnimatedSection
                    key={index}
                    delay={index * 0.1}
                    className="relative aspect-square overflow-hidden rounded-xl cursor-pointer"
                  >
                    <motion.div
                      className="relative w-full h-full"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Image
                        src={img}
                        alt={`Gallery image ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end p-4">
                        <span className="text-white font-medium">
                          Ambiente {index + 1}
                        </span>
                      </div>
                    </motion.div>
                  </AnimatedSection>
                ))}
              </>
            )}

            <AnimatedSection
              delay={0.7}
              className="relative aspect-square overflow-hidden rounded-xl"
            >
              <motion.div
                className="w-full h-full bg-[#1a1f1d] border-2 border-dashed border-[#DE991B]/30 rounded-xl flex flex-col items-center justify-center p-6 text-center"
                whileHover={{ scale: 1.03 }}
              >
                <div className="text-4xl text-[#DE991B] mb-3">+</div>
                <h3 className="text-xl font-bold mb-2">Ver mais</h3>
                <p className="text-gray-400 text-sm">
                  {galleryImages.length > 0
                    ? "Explore nossa galeria completa de fotos"
                    : "Adicione imagens através do painel administrativo"}
                </p>
              </motion.div>
            </AnimatedSection>
          </div>
        )}
      </section>

      <footer
        id="contato"
        className="bg-black text-gray-400 px-4 md:px-16 py-16"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <AnimatedSection delay={0.1}>
            <div className="mb-4">
              <Image
                src={LogoName}
                alt="Bistrô Retrô Logo"
                width={140}
                height={60}
              />
            </div>
            <p className="text-gray-400 mb-6">
              Sabores únicos que conquistam o paladar mais exigente.
            </p>
          </AnimatedSection>
          <AnimatedSection delay={0.2}>
            <p className="text-white font-semibold mb-4 text-lg">
              Links Rápidos
            </p>
            <ul className="space-y-3">
              {navigationItems.map((item) => (
                <motion.li key={item} whileHover={{ x: 5 }}>
                  <a
                    href={
                      item === "Cardápio"
                        ? "/cardapio"
                        : `#${item.toLowerCase().replace(" ", "-")}`
                    }
                    className="hover:text-[#DE991B] transition-colors"
                  >
                    {item}
                  </a>
                </motion.li>
              ))}
            </ul>
          </AnimatedSection>
          <AnimatedSection delay={0.3}>
            <p className="text-white font-semibold mb-4 text-lg">Contato</p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Phone
                  size={18}
                  className="text-[#DE991B] mt-1 flex-shrink-0"
                />
                <div>
                  <p className="font-medium">Telefone</p>
                  <p>(49) 99160-3215</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={18} className="text-[#DE991B] mt-1 flex-shrink-0" />
                <div>
                  <p className="font-medium">Email</p>
                  <p>contato.bistro.retro@gmail.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User size={18} className="text-[#DE991B] mt-1 flex-shrink-0" />
                <div>
                  <p className="font-medium">Faça login</p>
                  <p
                    className="cursor-pointer text-[#DE991B]"
                    onClick={() => router.push("/admin")}
                  >
                    Sou administrador
                  </p>
                </div>
              </div>
            </div>
          </AnimatedSection>
          <AnimatedSection delay={0.4}>
            <p className="text-white font-semibold mb-4 text-lg">
              Horário de Funcionamento
            </p>
            <div className="space-y-2 mb-6">
              <p>
                <span className="font-medium">Terça a Sexta:</span> 18:00 -
                22:00
              </p>
              <p>
                <span className="font-medium">Sábado:</span> 18:00 - 22:00
              </p>
              <p>
                <span className="font-medium">Domingo:</span> 18:00 - 22:00
              </p>
            </div>
            <p className="text-white font-semibold mb-3">Endereço</p>
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-[#DE991B] mt-1 flex-shrink-0" />
              <p>
                Rua Padre Roque Gonzales - Em frente à praça - Tunápolis, SC
              </p>
            </div>
          </AnimatedSection>
        </div>
        <div className="pt-8 mt-8 border-t border-gray-800 text-center">
          <p>
            © {new Date().getFullYear()} Bistrô Retrô. Todos os direitos
            reservados.
          </p>
        </div>
        <p className="text-center text-gray-400 text-sm">
          Desenvolvido por{" "}
          <a
            href="https://matheusfernandes.me"
            className="text-[#DE991B] hover:underline"
          >
            Matheus Fernandes
          </a>
        </p>
      </footer>
    </div>
  );
}
