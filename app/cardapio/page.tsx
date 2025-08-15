"use client";
import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingCart,
  Plus,
  Minus,
  X,
  MessageCircle,
  ChevronDown,
  Trash2,
  Truck,
} from "lucide-react";

// Importações do Firebase e Logo
import { db } from "../lib/firebase/config";
import { getDocs, collection, query, orderBy } from "firebase/firestore";
import Logo from "../../public/images/logo.svg";
import Lottie from "react-lottie";
import Food from "@/public/animation/Food.json";
import ConfirmationModal from "../components/ConfirmationModal";
import LogoName from "@/public/images/logo-name.svg";

// --- INTERFACES E TIPOS (sem alterações) ---
interface PizzaPrice {
  broto: number;
  media: number;
  grande: number;
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  imageURL: string;
  isIllustrative: boolean;
  category: string;
  price?: number;
  additionalPrice?: number;
  additionalPriceCondition?: string;
  isVegetarian?: boolean;
  isSpicy?: boolean;
}

interface CartItem {
  cartId: string;
  quantity: number;
  id: string;
  name: string;
  description: string;
  imageURL: string;
  category: string;
  price: number;
  size?: "broto" | "media" | "grande";
  flavors?: string[];
  border?: string;
}

interface Category {
  id: string;
  name: string;
  order: number;
}

interface DeliveryFee {
  id: string;
  locationName: string;
  fee: number;
  hasFreeDelivery: boolean;
}

interface AppConfig {
  id?: string;
  borderPrice: number;
  availableBorders: string[];
  defaultPizzaPrices: PizzaPrice;
  contactPhone?: string;
  globalFreeDelivery?: boolean;
}

export default function CardapioPage() {
  const [mounted, setMounted] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  // <<< ESTADOS DE ENDEREÇO ATUALIZADOS >>>
  const [isDelivery, setIsDelivery] = useState(false);
  const [selectedDeliveryLocationId, setSelectedDeliveryLocationId] =
    useState<string>(""); // Guarda o ID do local selecionado
  const [streetAddress, setStreetAddress] = useState(""); // Guarda a rua, número, etc.

  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);

  const [deliveryFees, setDeliveryFees] = useState<DeliveryFee[]>([]);

  // Estados do modal de pizza
  const [isPizzaModalOpen, setIsPizzaModalOpen] = useState(false);
  const [selectedPizza, setSelectedPizza] = useState<MenuItem | null>(null);
  const [pizzaSize, setPizzaSize] = useState<"broto" | "media" | "grande">(
    "grande"
  );
  const [pizzaFlavors, setPizzaFlavors] = useState<MenuItem[]>([]);
  const [pizzaBorder, setPizzaBorder] = useState<string>("Nenhuma");

  // Estados do modal de opções para itens simples
  const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);
  const [selectedItemForOptions, setSelectedItemForOptions] =
    useState<MenuItem | null>(null);

  // Confirmation modal state
  const [clearCartModal, setClearCartModal] = useState(false);

  // <<< ATUALIZADO >>> Efeito para carregar dados iniciais e do localStorage
  useEffect(() => {
    setMounted(true);
    try {
      const savedCart = localStorage.getItem("restaurant-cart");
      if (savedCart) setCart(JSON.parse(savedCart));

      // Carrega os dados de endereço salvos
      const savedLocationId = localStorage.getItem("delivery-location-id");
      if (savedLocationId) setSelectedDeliveryLocationId(savedLocationId);

      const savedStreetAddress = localStorage.getItem(
        "delivery-street-address"
      );
      if (savedStreetAddress) setStreetAddress(savedStreetAddress);
    } catch (error) {
      console.error("Failed to parse from localStorage", error);
    }

    const fetchInitialData = async () => {
      try {
        const [
          menuSnapshot,
          categorySnapshot,
          configSnapshot,
          deliveryFeesSnapshot,
        ] = await Promise.all([
          getDocs(query(collection(db, "menuItems"), orderBy("name"))),
          getDocs(query(collection(db, "categories"), orderBy("order"))),
          getDocs(collection(db, "configuration")),
          getDocs(
            query(collection(db, "deliveryFees"), orderBy("locationName"))
          ),
        ]);

        const items = menuSnapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as MenuItem)
        );
        setMenuItems(items);

        const fetchedCategories = categorySnapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Category)
        );
        setCategories(fetchedCategories);
        if (fetchedCategories.length > 0) {
          setActiveCategory(fetchedCategories[0].id);
        }

        if (!configSnapshot.empty) {
          setAppConfig(configSnapshot.docs[0].data() as AppConfig);
        }

        const fees = deliveryFeesSnapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as DeliveryFee)
        );
        setDeliveryFees(fees);
      } catch (error) {
        console.error("Error fetching data from Firestore:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  // <<< ATUALIZADO >>> Efeitos para salvar dados de endereço no localStorage
  useEffect(() => {
    if (mounted) localStorage.setItem("restaurant-cart", JSON.stringify(cart));
  }, [cart, mounted]);

  useEffect(() => {
    if (mounted)
      localStorage.setItem("delivery-location-id", selectedDeliveryLocationId);
  }, [selectedDeliveryLocationId, mounted]);

  useEffect(() => {
    if (mounted) localStorage.setItem("delivery-street-address", streetAddress);
  }, [streetAddress, mounted]);

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  // <<< ATUALIZADO >>> Lógica para calcular a taxa de entrega baseada na SELEÇÃO
  const deliveryInfo = useMemo(() => {
    if (!isDelivery) return null;

    if (appConfig?.globalFreeDelivery) {
      return { text: "Entrega Grátis (Promoção!)", value: 0 };
    }

    if (!selectedDeliveryLocationId) {
      return { text: "Selecione o seu bairro", value: 0 };
    }

    const matchedFee = deliveryFees.find(
      (fee) => fee.id === selectedDeliveryLocationId
    );

    if (matchedFee) {
      if (matchedFee.hasFreeDelivery) {
        return { text: "Entrega Grátis", value: 0 };
      }
      return {
        text: `Taxa de Entrega (${matchedFee.locationName})`,
        value: matchedFee.fee,
      };
    }

    // Caso não encontre o ID (pouco provável)
    return { text: "Selecione o seu bairro", value: 0 };
  }, [isDelivery, selectedDeliveryLocationId, deliveryFees, appConfig]);

  const finalTotal = useMemo(() => {
    const deliveryCost = deliveryInfo?.value || 0;
    return cartTotal + deliveryCost;
  }, [cartTotal, deliveryInfo]);

  const getItemsByCategory = (categoryId: string): MenuItem[] =>
    menuItems.filter((item) => item.category === categoryId);

  // --- LÓGICA DO CARRINHO (sem alterações) ---
  const addToCart = (item: CartItem) => setCart((prev) => [...prev, item]);
  const updateQuantity = (cartId: string, amount: number) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: Math.max(0, item.quantity + amount) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };
  const handleClearCart = () => {
    setClearCartModal(true);
  };

  const confirmClearCart = () => {
    setCart([]);
    setClearCartModal(false);
  };
  const openCartModal = () => setIsCartModalOpen(true);
  const closeCartModal = () => setIsCartModalOpen(false);

  // --- LÓGICA DO MODAL DE PIZZA (sem alterações) ---
  const handleOpenPizzaModal = (pizza: MenuItem) => {
    setSelectedPizza(pizza);
    setPizzaFlavors([pizza]);
    setPizzaSize("grande");
    setPizzaBorder("Nenhuma");
    setIsPizzaModalOpen(true);
  };
  const handleClosePizzaModal = () => {
    setIsPizzaModalOpen(false);
    setSelectedPizza(null);
    setPizzaFlavors([]);
  };
  const handleFlavorToggle = (flavor: MenuItem) => {
    if (flavor.id === selectedPizza?.id) return;
    setPizzaFlavors((prev) => {
      const isSelected = prev.some((f) => f.id === flavor.id);
      if (isSelected) return prev.filter((f) => f.id !== flavor.id);
      if (prev.length < 4) return [...prev, flavor];
      return prev;
    });
  };
  const calculatedPizzaPrice = useMemo(() => {
    if (!pizzaFlavors.length || !appConfig?.defaultPizzaPrices) return 0;
    const basePrice = appConfig.defaultPizzaPrices[pizzaSize];
    const maxAdditionalPrice = Math.max(
      ...pizzaFlavors.map((f) => f.additionalPrice || 0)
    );
    const borderPrice = pizzaBorder !== "Nenhuma" ? appConfig.borderPrice : 0;
    return basePrice + maxAdditionalPrice + borderPrice;
  }, [pizzaFlavors, pizzaSize, pizzaBorder, appConfig]);

  const handleAddPizzaToCart = () => {
    if (!selectedPizza) return;
    const sizeName = pizzaSize.charAt(0).toUpperCase() + pizzaSize.slice(1);
    const newCartItem: CartItem = {
      cartId: `pizza-${Date.now()}`,
      id: pizzaFlavors.map((f) => f.id).join("-"),
      name: `Pizza ${sizeName}`,
      description: `Sabores: ${pizzaFlavors
        .map((f) => f.name)
        .join(", ")}. Borda: ${pizzaBorder}`,
      imageURL: pizzaFlavors[0].imageURL,
      category: selectedPizza.category,
      quantity: 1,
      price: calculatedPizzaPrice,
      size: pizzaSize,
      flavors: pizzaFlavors.map((f) => f.name),
      border: pizzaBorder,
    };
    addToCart(newCartItem);
    handleClosePizzaModal();
  };

  // --- LÓGICA DE ADIÇÃO DE ITENS (sem alterações) ---
  const addSimpleItemToCart = (item: MenuItem) => {
    const existingItem = cart.find((ci) => ci.id === item.id && !ci.flavors);
    if (existingItem) {
      updateQuantity(existingItem.cartId, 1);
    } else {
      addToCart({
        cartId: `item-${Date.now()}`,
        ...item,
        price: item.price || 0,
        quantity: 1,
      });
    }
  };

  const handleAddItemClick = (item: MenuItem) => {
    if (item.category.includes("pizza")) {
      handleOpenPizzaModal(item);
      return;
    }
    if (item.additionalPrice && item.additionalPrice > 0) {
      setSelectedItemForOptions(item);
      setIsOptionsModalOpen(true);
      return;
    }
    addSimpleItemToCart(item);
  };

  // --- LÓGICA DO PEDIDO WHATSAPP (<<< ATUALIZADO >>>) ---
  const generateWhatsAppMessage = () => {
    let message = "Olá! Gostaria de fazer o seguinte pedido:\n\n";
    cart.forEach((item) => {
      message += `*${item.quantity}x ${item.name}*\n`;
      message += `  - ${item.description}\n`;
      message += `  _Subtotal: R$ ${(item.price * item.quantity).toFixed(
        2
      )}_\n\n`;
    });

    message += `*Subtotal dos itens: R$ ${cartTotal.toFixed(2)}*\n`;

    if (isDelivery && deliveryInfo) {
      message += `*${deliveryInfo.text.split("(")[0].trim()}: ${
        deliveryInfo.value > 0
          ? `R$ ${deliveryInfo.value.toFixed(2)}`
          : "Grátis"
      }*\n`;
      message += `*Total (com entrega): R$ ${finalTotal.toFixed(2)}*\n\n`;
      message += `*Tipo de Pedido:* Para Entrega 🛵\n`;
      const selectedLocation = deliveryFees.find(
        (fee) => fee.id === selectedDeliveryLocationId
      );
      message += `*Endereço:* ${streetAddress}, ${
        selectedLocation?.locationName || ""
      }\n\n`;
    } else {
      message += `*Total do pedido: R$ ${cartTotal.toFixed(2)}*\n\n`;
      message += `*Tipo de Pedido:* Para Retirar no Local 🙏\n\n`;
    }

    message += "Aguardo confirmação. Obrigado!";
    return encodeURIComponent(message);
  };

  const sendWhatsAppOrder = () => {
    const phoneNumber = appConfig?.contactPhone || "5549991603215";
    window.open(
      `https://wa.me/${phoneNumber}?text=${generateWhatsAppMessage()}`,
      "_blank"
    );
    closeCartModal();
  };

  if (loading) {
    return (
      <div className="bg-[#0f1312] text-white min-h-screen flex items-center justify-center">
        <Lottie
          options={{
            loop: true,
            autoplay: true,
            animationData: Food,
            rendererSettings: {
              preserveAspectRatio: "xMidYMid slice",
            },
          }}
          height={400}
          width={400}
        />
      </div>
    );
  }

  // --- COMPONENTE DO MODAL DE OPÇÕES (sem alterações) ---
  const ItemWithOptionsModal = () => {
    if (!selectedItemForOptions) return null;

    const [quantity, setQuantity] = useState(1);
    const [includeAdditional, setIncludeAdditional] = useState(false);

    const handleClose = () => {
      setIsOptionsModalOpen(false);
      setSelectedItemForOptions(null);
    };

    const finalPrice = useMemo(() => {
      const base = selectedItemForOptions.price || 0;
      const additional = includeAdditional
        ? selectedItemForOptions.additionalPrice || 0
        : 0;
      return base + additional;
    }, [includeAdditional, selectedItemForOptions]);

    const handleAddToCartWithOptions = () => {
      let finalDescription = selectedItemForOptions.description;
      if (includeAdditional) {
        finalDescription += ` (Com: ${selectedItemForOptions.additionalPriceCondition})`;
      }

      const existingItem = cart.find(
        (ci) =>
          ci.id === selectedItemForOptions.id &&
          ci.price === finalPrice &&
          ci.description === finalDescription
      );

      if (existingItem) {
        updateQuantity(existingItem.cartId, quantity);
      } else {
        const newCartItem: CartItem = {
          cartId: `item-options-${Date.now()}`,
          id: selectedItemForOptions.id,
          name: selectedItemForOptions.name,
          imageURL: selectedItemForOptions.imageURL,
          category: selectedItemForOptions.category,
          quantity: quantity,
          price: finalPrice,
          description: finalDescription,
        };
        addToCart(newCartItem);
      }
      handleClose();
    };

    return (
      <AnimatePresence>
        {isOptionsModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50"
            onClick={handleClose}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#1c1f1e] rounded-xl p-6 w-full max-w-md max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">
                  {selectedItemForOptions.name}
                </h2>
                <motion.button
                  onClick={handleClose}
                  whileHover={{ rotate: 90 }}
                >
                  <X />
                </motion.button>
              </div>
              <div className="space-y-4">
                <p className="text-gray-400">
                  {selectedItemForOptions.description}
                </p>
                <div className="bg-[#0f1312] p-3 rounded-lg">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <p className="font-semibold text-white">
                        Incluir:{" "}
                        {selectedItemForOptions.additionalPriceCondition}
                      </p>
                      <p className="text-sm text-yellow-500 font-bold">
                        + R${" "}
                        {selectedItemForOptions.additionalPrice?.toFixed(2)}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={includeAdditional}
                      onChange={(e) => setIncludeAdditional(e.target.checked)}
                      className="h-6 w-6 rounded bg-gray-700 border-gray-500 text-[#DE991B] focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1c1f1e] focus:ring-[#DE991B]"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-4 pt-2">
                  <span className="font-semibold">Quantidade:</span>
                  <div className="flex items-center gap-2">
                    <motion.button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="bg-gray-700 hover:bg-red-600 p-2 rounded-full"
                    >
                      <Minus size={16} />
                    </motion.button>
                    <span className="font-bold text-lg w-8 text-center">
                      {quantity}
                    </span>
                    <motion.button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="bg-gray-700 hover:bg-green-600 p-2 rounded-full"
                    >
                      <Plus size={16} />
                    </motion.button>
                  </div>
                </div>
              </div>
              <div className="mt-auto pt-6 border-t border-gray-700 flex justify-between items-center">
                <span className="text-2xl font-bold text-[#DE991B]">
                  R$ {(finalPrice * quantity).toFixed(2)}
                </span>
                <motion.button
                  onClick={handleAddToCartWithOptions}
                  className="bg-green-600 px-6 py-3 rounded-lg font-bold"
                >
                  Adicionar ao Carrinho
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };
  // O restante do seu componente (Header, Main, Modais...) continua abaixo
  return (
    <div className="bg-[#0f1312] text-white min-h-screen font-sans">
      <header className="flex justify-between items-center p-6 md:px-16 sticky top-0 bg-[#0f1312] z-30 border-b border-gray-800">
        <div className="flex items-center gap-4">
          <Link href="/" className="hover:text-[#DE991B]">
            <ArrowLeft size={24} />
          </Link>
          <Image src={Logo} alt="Logo" width={40} height={40} />
          <h1 className="text-xl font-bold">Cardápio</h1>
        </div>
        {cart.length > 0 && (
          <motion.button
            onClick={openCartModal}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            whileTap={{ scale: 0.95 }}
            className="hidden md:flex items-center gap-2 bg-[#DE991B] px-4 py-2 rounded-full hover:bg-yellow-600"
          >
            <ShoppingCart size={20} />
            <span className="font-semibold">
              {cart.reduce((s, i) => s + i.quantity, 0)} itens - R${" "}
              {cartTotal.toFixed(2)}
            </span>
          </motion.button>
        )}
      </header>

      <div className="flex flex-col lg:flex-row">
        <aside className="hidden lg:block lg:w-64 bg-[#1c1f1e] p-6 lg:min-h-screen">
          <h2 className="text-lg font-semibold mb-6">Categorias</h2>
          <nav className="space-y-2">
            {categories.map((c) => (
              <motion.button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full text-left px-4 py-3 rounded-lg ${
                  activeCategory === c.id
                    ? "bg-[#DE991B] text-white"
                    : "hover:bg-gray-700 text-gray-300"
                }`}
              >
                {c.name}
              </motion.button>
            ))}
          </nav>
        </aside>
        <div className="lg:hidden relative mx-6 mt-4 mb-6">
          <button
            onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
            className="w-full flex justify-between items-center bg-[#1c1f1e] px-4 py-3 rounded-lg"
          >
            <span>{categories.find((c) => c.id === activeCategory)?.name}</span>
            <motion.div animate={{ rotate: isCategoryDropdownOpen ? 180 : 0 }}>
              <ChevronDown size={20} />
            </motion.div>
          </button>
          <AnimatePresence>
            {isCategoryDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="absolute z-10 w-full mt-1 bg-[#1c1f1e] rounded-lg shadow-xl overflow-hidden"
              >
                {categories.map((c) => (
                  <motion.button
                    key={c.id}
                    onClick={() => {
                      setActiveCategory(c.id);
                      setIsCategoryDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 ${
                      activeCategory === c.id
                        ? "bg-[#DE991B] text-white"
                        : "hover:bg-gray-700 text-gray-300"
                    }`}
                  >
                    {c.name}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <main className="flex-1 p-6 md:p-16">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold mb-8 hidden lg:block">
              {categories.find((c) => c.id === activeCategory)?.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {getItemsByCategory(activeCategory).map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="bg-[#1c1f1e] rounded-xl shadow-lg flex flex-col"
                >
                  <div className="relative h-48 w-full">
                    {item.imageURL ? (
                      <Image
                        src={item.imageURL}
                        alt={item.name}
                        fill
                        className="object-cover rounded-t-xl"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        priority
                      />
                    ) : (
                      // Se quiser, exiba uma imagem padrão, ou nada
                      <div className="w-full h-full bg-gray-700 rounded-t-xl flex items-center justify-center">
                        <Image
                          src={LogoName}
                          alt="Logo"
                          width={150}
                          height={150}
                          priority={index < 3}
                        />
                      </div>
                    )}

                    {item.isIllustrative && (
                      <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded-md">
                        Imagem Ilustrativa
                      </div>
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-xl font-semibold mb-2">{item.name}</h3>
                    <p className="text-gray-400 text-sm mb-4 flex-grow">
                      {item.description}
                    </p>
                    {(item.additionalPrice ?? 0) > 0 &&
                      !item.category.includes("pizza") && (
                        <div className="bg-[#0f1312] p-2 rounded-md mb-4 text-sm">
                          <p className="font-semibold text-gray-300">
                            Opção Adicional:
                          </p>
                          <p className="text-gray-400">
                            {item.additionalPriceCondition || "Adicional"}
                            <span className="text-yellow-500 font-bold ml-2">
                              + R$ {item.additionalPrice?.toFixed(2)}
                            </span>
                          </p>
                        </div>
                      )}

                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-[#DE991B] text-xl font-bold">
                        {
                          item.category.includes("pizza")
                            ? // For pizzas, we calculate the starting price by adding the specific flavor's additional price to the base price.
                              `A partir de R$ ${(
                                (appConfig?.defaultPizzaPrices.broto || 0) +
                                (item.additionalPrice || 0)
                              ).toFixed(2)}`
                            : // For non-pizza items with an additional price, show the combined total.
                            item.additionalPrice && item.additionalPrice > 0
                            ? `R$ ${(
                                (item.price || 0) + item.additionalPrice
                              ).toFixed(2)}`
                            : // For simple items, show the base price, ensuring it's not null or undefined.
                            item.price != null
                            ? `R$ ${item.price.toFixed(2)}`
                            : "" /* Hide price if not available */
                        }
                      </span>
                      <motion.button
                        onClick={() => handleAddItemClick(item)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-[#DE991B] hover:bg-yellow-600 text-white px-4 py-2 rounded-lg font-semibold"
                      >
                        Adicionar
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </main>
      </div>

      {cart.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="fixed bottom-6 left-6 right-6 lg:hidden z-20"
        >
          <motion.button
            onClick={openCartModal}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-[#DE991B] hover:bg-yellow-600 text-white py-4 rounded-xl font-semibold text-lg shadow-lg flex items-center justify-center gap-2"
          >
            <ShoppingCart size={24} />
            <span>
              Ver Carrinho ({cart.reduce((s, i) => s + i.quantity, 0)}) - R${" "}
              {cartTotal.toFixed(2)}
            </span>
          </motion.button>
        </motion.div>
      )}

      {/* --- MODAIS (<<< CARRINHO COM UI ATUALIZADA >>>) --- */}
      <ItemWithOptionsModal />
      <AnimatePresence>
        {isCartModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50"
            onClick={closeCartModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#1c1f1e] rounded-xl p-6 w-full max-w-5xl max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6 flex-shrink-0">
                <h2 className="text-2xl font-bold">Seu Carrinho</h2>
                <div className="flex items-center gap-2">
                  {cart.length > 0 && (
                    <motion.button
                      onClick={handleClearCart}
                      title="Esvaziar carrinho"
                      className="text-gray-400 hover:text-red-500 p-2"
                    >
                      <Trash2 size={20} />
                    </motion.button>
                  )}
                  <motion.button
                    onClick={closeCartModal}
                    whileHover={{ rotate: 90 }}
                    className="text-gray-400 hover:text-white p-2"
                  >
                    <X size={24} />
                  </motion.button>
                </div>
              </div>
              {cart.length === 0 ? (
                <div className="text-center py-8 flex-grow flex items-center justify-center">
                  <p className="text-gray-400 text-lg">
                    Seu carrinho está vazio
                  </p>
                </div>
              ) : (
                <div className="flex flex-col lg:flex-row gap-8 overflow-y-auto">
                  <div className="w-full lg:w-3/5 lg:order-1">
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <motion.div
                          key={item.cartId}
                          layout
                          className="flex items-start gap-4 p-4 bg-[#0f1312] rounded-lg"
                        >
                          <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                            <Image
                              src={item.imageURL}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold">{item.name}</h3>
                            <p className="text-gray-400 text-sm">
                              {item.description}
                            </p>
                            <p className="text-[#DE991B] font-bold mt-1">
                              R$ {item.price.toFixed(2)}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex items-center gap-2">
                              <motion.button
                                onClick={() => updateQuantity(item.cartId, -1)}
                                className="bg-red-500 hover:bg-red-600 text-white p-1 rounded-full"
                              >
                                <Minus size={16} />
                              </motion.button>
                              <span className="font-semibold min-w-[30px] text-center">
                                {item.quantity}
                              </span>
                              <motion.button
                                onClick={() => updateQuantity(item.cartId, 1)}
                                className="bg-green-500 hover:bg-green-600 text-white p-1 rounded-full"
                              >
                                <Plus size={16} />
                              </motion.button>
                            </div>
                            <p className="font-bold text-lg">
                              R$ {(item.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                  <div className="w-full lg:w-2/5 lg:order-2 flex flex-col">
                    <div className="bg-[#0f1312] p-4 rounded-lg space-y-4">
                      <h3 className="text-lg font-semibold">
                        Opções de Pedido
                      </h3>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isDelivery}
                          onChange={(e) => setIsDelivery(e.target.checked)}
                          className="h-5 w-5 rounded bg-gray-700 border-gray-500 text-[#DE991B] focus:ring-[#DE991B]"
                        />
                        <span className="font-semibold">É para entrega?</span>
                      </label>
                      <AnimatePresence>
                        {isDelivery && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-4 pl-8"
                          >
                            {/* <<< NOVO DROPDOWN PARA SELEÇÃO DE LOCAL >>> */}
                            <div>
                              <label
                                htmlFor="location-select"
                                className="text-sm font-medium text-gray-300 block mb-1"
                              >
                                1. Selecione seu bairro/local
                              </label>
                              <select
                                id="location-select"
                                value={selectedDeliveryLocationId}
                                onChange={(e) =>
                                  setSelectedDeliveryLocationId(e.target.value)
                                }
                                className="w-full p-2 bg-gray-900 rounded-md border border-gray-600 focus:ring-1 focus:ring-[#DE991B] focus:border-[#DE991B]"
                              >
                                <option value="" disabled>
                                  Selecione...
                                </option>
                                {deliveryFees.map((fee) => (
                                  <option key={fee.id} value={fee.id}>
                                    {fee.locationName} -{" "}
                                    {fee.hasFreeDelivery ||
                                    appConfig?.globalFreeDelivery
                                      ? "Grátis"
                                      : `R$ ${fee.fee.toFixed(2)}`}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* <<< CAMPO DE TEXTO APARECE APÓS SELECIONAR >>> */}
                            <AnimatePresence>
                              {selectedDeliveryLocationId && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="space-y-2"
                                >
                                  <label
                                    htmlFor="address"
                                    className="text-sm font-medium text-gray-300"
                                  >
                                    2. Digite sua rua, número e complemento
                                  </label>
                                  <textarea
                                    id="address"
                                    value={streetAddress}
                                    onChange={(e) =>
                                      setStreetAddress(e.target.value)
                                    }
                                    placeholder="Ex: Rua das Flores, 123, Apto 45"
                                    className="w-full p-2 bg-gray-900 rounded-md border border-gray-600 focus:ring-1 focus:ring-[#DE991B] focus:border-[#DE991B]"
                                    rows={2}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <div className="pt-6 bg-[#0f1312] p-4 rounded-lg mt-4">
                      <div className="space-y-2 mb-4 text-gray-300">
                        <div className="flex justify-between items-center">
                          <span>Subtotal dos itens</span>
                          <span>R$ {cartTotal.toFixed(2)}</span>
                        </div>
                        {deliveryInfo && (
                          <div className="flex justify-between items-center">
                            <span>
                              {deliveryInfo.text.split("(")[0].trim()}
                            </span>
                            <span
                              className={
                                deliveryInfo.value > 0 ? "" : "text-green-400"
                              }
                            >
                              {deliveryInfo.value > 0
                                ? `R$ ${deliveryInfo.value.toFixed(2)}`
                                : "Grátis"}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                        <span className="text-xl font-bold">Total:</span>
                        <span className="text-2xl font-bold text-[#DE991B]">
                          R$ {finalTotal.toFixed(2)}
                        </span>
                      </div>
                      <motion.button
                        onClick={sendWhatsAppOrder}
                        // <<< LÓGICA DO BOTÃO ATUALIZADA >>>
                        disabled={
                          isDelivery &&
                          (!selectedDeliveryLocationId || !streetAddress.trim())
                        }
                        className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 disabled:bg-gray-500 disabled:cursor-not-allowed"
                      >
                        <MessageCircle size={24} />
                        Fazer Pedido via WhatsApp
                      </motion.button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL DE PIZZA (sem alterações) */}
      <AnimatePresence>
        {isPizzaModalOpen && selectedPizza && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50"
            onClick={handleClosePizzaModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#1c1f1e] rounded-xl p-6 w-full max-w-2xl max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Monte sua Pizza</h2>
                <motion.button
                  onClick={handleClosePizzaModal}
                  whileHover={{ rotate: 90 }}
                >
                  <X />
                </motion.button>
              </div>
              <div className="overflow-y-auto space-y-6 pr-2">
                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    1. Escolha o Tamanho
                  </h3>
                  <div className="flex gap-2">
                    {(["broto", "media", "grande"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setPizzaSize(s)}
                        className={`flex-1 py-2 rounded-lg ${
                          pizzaSize === s ? "bg-[#DE991B]" : "bg-gray-700"
                        }`}
                      >
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    2. Escolha até mais 3 sabores
                  </h3>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                    {getItemsByCategory(selectedPizza.category).map((f) => {
                      const isPrimary = f.id === selectedPizza.id;
                      const isSelected = pizzaFlavors.some(
                        (pf) => pf.id === f.id
                      );
                      const btnClass = `p-2 rounded-lg text-left ${
                        isPrimary
                          ? "bg-orange-500 text-white cursor-not-allowed"
                          : isSelected
                          ? "bg-[#DE991B] text-white"
                          : "bg-gray-700 hover:bg-gray-600"
                      }`;
                      return (
                        <button
                          key={f.id}
                          onClick={() => handleFlavorToggle(f)}
                          disabled={isPrimary}
                          className={btnClass}
                        >
                          {f.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    3. Adicione uma Borda (Opcional)
                  </h3>
                  <select
                    value={pizzaBorder}
                    onChange={(e) => setPizzaBorder(e.target.value)}
                    className="w-full p-2 rounded-lg bg-gray-700 text-white border-gray-600"
                  >
                    <option value="Nenhuma">Nenhuma</option>
                    {appConfig?.availableBorders.map((b) => (
                      <option key={b} value={b}>
                        {b} (+ R$ {appConfig?.borderPrice.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-auto pt-6 border-t border-gray-600 flex justify-between items-center">
                <span className="text-2xl font-bold text-[#DE991B]">
                  R$ {calculatedPizzaPrice.toFixed(2)}
                </span>
                <motion.button
                  onClick={handleAddPizzaToCart}
                  whileHover={{ scale: 1.05 }}
                  className="bg-green-600 px-6 py-3 rounded-lg font-bold"
                >
                  Adicionar ao Carrinho
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL DE CONFIRMAÇÃO DE LIMPEZA DO CARRINHO */}
      <AnimatePresence>
        {clearCartModal && (
          <ConfirmationModal
            isOpen={clearCartModal}
            onClose={() => setClearCartModal(false)}
            onConfirm={confirmClearCart}
            title="Limpar Carrinho"
            confirmText="Sim, limpar"
            cancelText="Não, manter"
            confirmColor="danger"
          >
            Tem certeza que deseja esvaziar o carrinho?
          </ConfirmationModal>
        )}
      </AnimatePresence>
    </div>
  );
}
