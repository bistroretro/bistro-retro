"use client";
import React, { useState, useEffect, FormEvent, ChangeEvent } from "react";
// Certifique-se de que seu arquivo de config exporta o 'storage'
import { auth, db, storage } from "@/app/lib/firebase/config";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  addDoc,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
} from "firebase/firestore";
// NOVOS IMPORTS para upload de imagem
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { motion, AnimatePresence } from "framer-motion";
import {
  Edit,
  Trash2,
  PlusCircle,
  LogOut,
  Loader,
  Eye,
  EyeOff,
  Pizza,
  Phone,
  Truck,
} from "lucide-react";
import Lottie from "react-lottie";
import Food from "@/public/animation/Food.json";
import {
  showSuccess,
  showError,
  showLoading,
  promiseToast,
  dismissToast,
} from "../lib/toast";
import ConfirmationModal from "../components/ConfirmationModal";

// --- INTERFACES DE DADOS (ATUALIZADAS) ---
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
  ownerId?: string;
}

// <<< NOVO >>> INTERFACE PARA IMAGENS DA GALERIA
interface GalleryImage {
  id: string;
  title: string;
  description?: string;
  imageURL: string;
  order: number;
  isActive: boolean;
  ownerId?: string;
}

// <<< NOVO >>> INTERFACE PARA TAXAS DE ENTREGA
interface DeliveryFee {
  id: string;
  locationName: string;
  fee: number;
  hasFreeDelivery: boolean; // Anula a taxa para um local específico
  ownerId?: string;
}

// <<< ATUALIZADO >>> INTERFACE DE CONFIGURAÇÃO
interface AppConfig {
  id?: string;
  contactPhone?: string;
  borderPrice: number;
  availableBorders: string[];
  defaultPizzaPrices: PizzaPrice;
  globalFreeDelivery: boolean; // NOVO CAMPO
  ownerId?: string;
}

interface Category {
  id: string;
  name: string;
  order: number;
  ownerId?: string;
}

// --- SUB-COMPONENTE: TELA DE LOGIN (Sem alterações) ---
const LoginPage = ({ onLoginSuccess }: { onLoginSuccess: () => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      showSuccess("Login realizado com sucesso!");
      onLoginSuccess();
    } catch (err: any) {
      setError("Falha no login. Verifique seu e-mail e senha.");
      showError("Falha no login. Verifique seu e-mail e senha.");
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-lg shadow-lg"
      >
        <div className="text-center">
          <Pizza className="mx-auto h-12 w-12 text-[#DE991B]" />
          <h1 className="text-2xl font-bold mt-2">Painel Administrativo</h1>
          <p className="text-gray-400">Acesse para gerenciar o cardápio</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-[#DE991B]"
              required
            />
          </div>
          <div className="relative">
            <label className="block text-sm font-medium text-gray-300">
              Senha
            </label>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-[#DE991B]"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 top-6 pr-3 flex items-center text-gray-400"
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-[#DE991B] hover:bg-yellow-600 rounded-md font-semibold text-white disabled:bg-gray-500 transition-colors"
          >
            {loading ? <Loader className="animate-spin mx-auto" /> : "Entrar"}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

// --- SUB-COMPONENTE: FORMULÁRIO DE CATEGORIA (MODAL) (Sem alterações) ---
const CategoryFormModal = ({
  isOpen,
  onClose,
  category,
  userId,
}: {
  isOpen: boolean;
  onClose: () => void;
  category: Category | null;
  userId: string;
}) => {
  const [name, setName] = useState("");
  const [order, setOrder] = useState(0);
  const [id, setId] = useState("");

  useEffect(() => {
    if (category) {
      setName(category.name);
      setOrder(category.order);
      setId(category.id);
    } else {
      setName("");
      setOrder(0);
      setId("");
    }
  }, [category, isOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || !name) {
      showError("ID e Nome são obrigatórios.");
      return;
    }

    const data = {
      name,
      order: Number(order),
      ownerId: userId,
    };

    try {
      await setDoc(doc(db, "categories", id), data);
      showSuccess(
        `Categoria ${category ? "atualizada" : "criada"} com sucesso!`
      );
      onClose();
    } catch (error) {
      console.error("Error saving category:", error);
      showError("Erro ao salvar categoria. Verifique as permissões.");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-gray-800 p-6 rounded-lg w-full max-w-lg"
          >
            <h2 className="text-2xl font-bold mb-4">
              {category ? "Editar Categoria" : "Nova Categoria"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome da Categoria (Ex: Pizzas Salgadas)"
                className="w-full bg-gray-700 p-2 rounded-md"
                required
              />
              <input
                value={id}
                onChange={(e) =>
                  setId(e.target.value.toLowerCase().replace(/\s+/g, "_"))
                }
                disabled={!!category}
                placeholder="ID (Ex: pizzas_salgadas)"
                className="w-full bg-gray-700 p-2 rounded-md disabled:bg-gray-600"
                required
              />
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                placeholder="Ordem de Exibição (Ex: 10)"
                className="w-full bg-gray-700 p-2 rounded-md"
                required
              />
              <div className="flex justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-gray-600 px-4 py-2 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-green-600 px-4 py-2 rounded-md"
                >
                  Salvar
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// --- SUB-COMPONENTE: FORMULÁRIO DE ITEM DO MENU (MODAL) (Sem alterações) ---
const MenuItemForm = ({
  isOpen,
  onClose,
  item,
  categories,
  userId,
}: {
  isOpen: boolean;
  onClose: () => void;
  item: MenuItem | null;
  categories: Category[];
  userId: string;
}) => {
  const [formData, setFormData] = useState<Partial<MenuItem>>({});
  const [isPizza, setIsPizza] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    const initialCategory = categories.length > 0 ? categories[0].id : "";
    if (item) {
      setFormData({ ...item });
      setIsPizza(
        item.category === "pizzas_salgadas" || item.category === "pizzas_doces"
      );
      setImagePreview(item.imageURL || null);
    } else {
      setFormData({
        name: "",
        description: "",
        category: initialCategory,
        imageURL: "",
        isIllustrative: false,
        price: 0,
        additionalPrice: 0,
        additionalPriceCondition: "",
        isVegetarian: false,
        isSpicy: false,
        ownerId: userId,
      });
      setIsPizza(
        initialCategory === "pizzas_salgadas" ||
          initialCategory === "pizzas_doces"
      );
      setImagePreview(null);
    }
    setImageFile(null);
    setIsUploading(false);
  }, [item, isOpen, categories, userId]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const target = e.target as HTMLInputElement;
    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: target.checked }));
    } else if (type === "number") {
      setFormData((prev) => ({ ...prev, [name]: parseFloat(value) || 0 }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    if (name === "category") {
      setIsPizza(value === "pizzas_salgadas" || value === "pizzas_doces");
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    let finalImageURL = formData.imageURL || "";

    if (imageFile) {
      // Check file size (5MB = 5 * 1024 * 1024 bytes)
      const maxSizeInBytes = 5 * 1024 * 1024;
      if (imageFile.size > maxSizeInBytes) {
        showError("A imagem deve ter no máximo 5MB.");
        setIsUploading(false);
        return;
      }

      try {
        const storageRef = ref(
          storage,
          `menu_images/${userId}/${Date.now()}_${imageFile.name}`
        );
        const snapshot = await uploadBytes(storageRef, imageFile);
        finalImageURL = await getDownloadURL(snapshot.ref);
      } catch (error) {
        console.error("Error uploading image: ", error);
        showError("Falha ao enviar a imagem. Tente novamente.");
        setIsUploading(false);
        return;
      }
    }

    const dataToSave: Partial<MenuItem> = {
      ...formData,
      imageURL: finalImageURL,
      ownerId: userId,
    };

    if (isPizza) {
      delete dataToSave.price;
    }

    try {
      if (item) {
        await updateDoc(doc(db, "menuItems", item.id), dataToSave);
        showSuccess("Item atualizado com sucesso!");
      } else {
        await addDoc(collection(db, "menuItems"), dataToSave);
        showSuccess("Item criado com sucesso!");
      }
      onClose();
    } catch (error) {
      console.error("Error saving menu item:", error);
      showError("Erro ao salvar item. Verifique as permissões.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-gray-800 p-6 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-bold mb-4">
              {item ? "Editar Item" : "Novo Item"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                name="name"
                placeholder="Nome do Item"
                value={formData.name || ""}
                onChange={handleChange}
                className="w-full bg-gray-700 p-2 rounded-md"
                required
              />
              <textarea
                name="description"
                placeholder="Descrição"
                value={formData.description || ""}
                onChange={handleChange}
                className="w-full bg-gray-700 p-2 rounded-md"
                required
              />
              <select
                name="category"
                value={formData.category || ""}
                onChange={handleChange}
                className="w-full bg-gray-700 p-2 rounded-md"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Imagem do Produto
                </label>
                <div className="mt-1 flex items-center gap-4">
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-20 h-20 rounded-md object-cover"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-700 file:text-white hover:file:bg-gray-600"
                  />
                </div>
                <label className="flex items-center gap-2 mt-2">
                  <input
                    type="checkbox"
                    name="isIllustrative"
                    checked={formData.isIllustrative || false}
                    onChange={handleChange}
                  />
                  Imagem meramente ilustrativa
                </label>
              </div>

              {!isPizza && (
                <div>
                  <label>Preço Fixo (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="price"
                    value={formData.price || 0}
                    onChange={handleChange}
                    className="w-full bg-gray-700 p-2 rounded-md"
                  />
                </div>
              )}

              <div>
                <label>Valor Adicional (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  name="additionalPrice"
                  placeholder="Ex: 8.00"
                  value={formData.additionalPrice || ""}
                  onChange={handleChange}
                  className="w-full bg-gray-700 p-2 rounded-md"
                />
                <p className="text-xs text-gray-400 mt-1">
                  {isPizza
                    ? "O preço final será o Padrão da Pizza + este valor. Deixe 0 se não houver."
                    : "Valor a ser somado ao preço fixo sob certas condições. Deixe 0 se não houver."}
                </p>
              </div>

              <div>
                <label>Condição para o Valor Adicional</label>
                <input
                  name="additionalPriceCondition"
                  placeholder="Ex: Adicional de Bacon, Borda Recheada"
                  value={formData.additionalPriceCondition || ""}
                  onChange={handleChange}
                  className="w-full bg-gray-700 p-2 rounded-md"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Descreva quando este valor adicional se aplica. Ex: "Para
                  borda de catupiry".
                </p>
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="isVegetarian"
                    checked={formData.isVegetarian || false}
                    onChange={handleChange}
                  />{" "}
                  Vegetariano
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="isSpicy"
                    checked={formData.isSpicy || false}
                    onChange={handleChange}
                  />{" "}
                  Picante
                </label>
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-gray-600 px-4 py-2 rounded-md"
                  disabled={isUploading}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-green-600 px-4 py-2 rounded-md w-28 flex items-center justify-center"
                  disabled={isUploading}
                >
                  {isUploading ? <Loader className="animate-spin" /> : "Salvar"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// <<< NOVO >>> SUB-COMPONENTE: FORMULÁRIO DE IMAGEM DA GALERIA (MODAL)
const GalleryImageFormModal = ({
  isOpen,
  onClose,
  image,
  userId,
}: {
  isOpen: boolean;
  onClose: () => void;
  image: GalleryImage | null;
  userId: string;
}) => {
  const [formData, setFormData] = useState<Partial<GalleryImage>>({});
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (image) {
      setFormData({ ...image });
      setImagePreview(image.imageURL || null);
    } else {
      setFormData({
        title: "",
        description: "",
        imageURL: "",
        order: 0,
        isActive: true,
        ownerId: userId,
      });
      setImagePreview(null);
    }
    setImageFile(null);
    setIsUploading(false);
  }, [image, isOpen, userId]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const target = e.target as HTMLInputElement;
    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: target.checked }));
    } else if (type === "number") {
      setFormData((prev) => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    let finalImageURL = formData.imageURL || "";

    if (imageFile) {
      // Check file size (5MB = 5 * 1024 * 1024 bytes)
      const maxSizeInBytes = 5 * 1024 * 1024;
      if (imageFile.size > maxSizeInBytes) {
        showError("A imagem deve ter no máximo 5MB.");
        setIsUploading(false);
        return;
      }

      try {
        const storageRef = ref(
          storage,
          `gallery_images/${userId}/${Date.now()}_${imageFile.name}`
        );
        const snapshot = await uploadBytes(storageRef, imageFile);
        finalImageURL = await getDownloadURL(snapshot.ref);
      } catch (error) {
        console.error("Error uploading image: ", error);
        showError("Falha ao enviar a imagem. Tente novamente.");
        setIsUploading(false);
        return;
      }
    }

    const dataToSave: Partial<GalleryImage> = {
      ...formData,
      imageURL: finalImageURL,
      ownerId: userId,
    };

    try {
      if (image) {
        await updateDoc(doc(db, "galleryImages", image.id), dataToSave);
        showSuccess("Imagem da galeria atualizada com sucesso!");
      } else {
        await addDoc(collection(db, "galleryImages"), dataToSave);
        showSuccess("Imagem da galeria criada com sucesso!");
      }
      onClose();
    } catch (error) {
      console.error("Error saving gallery image:", error);
      showError("Erro ao salvar imagem da galeria. Verifique as permissões.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-gray-800 p-6 rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-bold mb-4">
              {image ? "Editar Imagem da Galeria" : "Nova Imagem da Galeria"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Título da Imagem
                </label>
                <input
                  name="title"
                  placeholder="Ex: Ambiente Principal"
                  value={formData.title || ""}
                  onChange={handleChange}
                  className="w-full bg-gray-700 p-2 rounded-md"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Descrição (opcional)
                </label>
                <textarea
                  name="description"
                  placeholder="Ex: Nossa área de jantar principal com decoração retrô"
                  value={formData.description || ""}
                  onChange={handleChange}
                  className="w-full bg-gray-700 p-2 rounded-md"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Ordem de Exibição
                </label>
                <input
                  type="number"
                  name="order"
                  value={formData.order || 0}
                  onChange={handleChange}
                  placeholder="Ex: 1"
                  className="w-full bg-gray-700 p-2 rounded-md"
                  min="0"
                  required
                />
                <p className="text-xs text-gray-400 mt-1">
                  Imagens com menor número aparecem primeiro
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Imagem
                </label>
                <div className="mt-1 flex items-center gap-4">
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-20 h-20 rounded-md object-cover"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-700 file:text-white hover:file:bg-gray-600"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive || false}
                    onChange={handleChange}
                    className="w-4 h-4 text-green-500 bg-gray-700 border-gray-600 rounded focus:ring-green-600"
                  />
                  Imagem ativa (visível na galeria)
                </label>
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-gray-600 px-4 py-2 rounded-md"
                  disabled={isUploading}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-green-600 px-4 py-2 rounded-md w-28 flex items-center justify-center"
                  disabled={isUploading}
                >
                  {isUploading ? <Loader className="animate-spin" /> : "Salvar"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const Dashboard = ({
  onLogout,
  user,
}: {
  onLogout: () => void;
  user: User;
}) => {
  // Estados existentes
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [config, setConfig] = useState<AppConfig>({
    contactPhone: "",
    borderPrice: 0,
    availableBorders: [],
    defaultPizzaPrices: { broto: 0, media: 0, grande: 0 },
    globalFreeDelivery: false,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<MenuItem | null>(null);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);

  const [deliveryFees, setDeliveryFees] = useState<DeliveryFee[]>([]);
  const [newLocationName, setNewLocationName] = useState("");
  const [newLocationFee, setNewLocationFee] = useState<number | string>("");

  // <<< NOVO >>> Estados para gerenciamento da galeria
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [currentGalleryImage, setCurrentGalleryImage] =
    useState<GalleryImage | null>(null);

  // Confirmation modal states
  const [deleteItemModal, setDeleteItemModal] = useState<{
    isOpen: boolean;
    itemId: string | null;
  }>({ isOpen: false, itemId: null });
  const [deleteCategoryModal, setDeleteCategoryModal] = useState<{
    isOpen: boolean;
    categoryId: string | null;
  }>({ isOpen: false, categoryId: null });
  const [deleteDeliveryFeeModal, setDeleteDeliveryFeeModal] = useState<{
    isOpen: boolean;
    feeId: string | null;
  }>({ isOpen: false, feeId: null });
  const [deleteGalleryImageModal, setDeleteGalleryImageModal] = useState<{
    isOpen: boolean;
    imageId: string | null;
  }>({ isOpen: false, imageId: null });
  const [logoutModal, setLogoutModal] = useState(false);

  useEffect(() => {
    setLoading(true);
    const listeners = [
      onSnapshot(
        query(collection(db, "menuItems"), orderBy("name")),
        (snapshot) =>
          setMenuItems(
            snapshot.docs.map(
              (doc) => ({ id: doc.id, ...doc.data() } as MenuItem)
            )
          )
      ),
      onSnapshot(doc(db, "configuration", "appSettings"), (doc) => {
        if (doc.exists()) {
          const data = doc.data() as AppConfig;
          setConfig({
            contactPhone: data.contactPhone || "",
            borderPrice: data.borderPrice || 0,
            availableBorders: data.availableBorders || [],
            defaultPizzaPrices: data.defaultPizzaPrices || {
              broto: 0,
              media: 0,
              grande: 0,
            },
            globalFreeDelivery: data.globalFreeDelivery || false, // <<< NOVO >>>
          });
        }
      }),
      onSnapshot(
        query(collection(db, "categories"), orderBy("order")),
        (snapshot) =>
          setCategories(
            snapshot.docs.map(
              (doc) => ({ id: doc.id, ...doc.data() } as Category)
            )
          )
      ),
      // <<< NOVO >>> Listener para Taxas de Entrega
      onSnapshot(
        query(collection(db, "deliveryFees"), orderBy("locationName")),
        (snapshot) => {
          setDeliveryFees(
            snapshot.docs.map(
              (doc) => ({ id: doc.id, ...doc.data() } as DeliveryFee)
            )
          );
        }
      ),
      // <<< NOVO >>> Listener para Imagens da Galeria
      onSnapshot(
        query(collection(db, "galleryImages"), orderBy("order")),
        (snapshot) => {
          setGalleryImages(
            snapshot.docs.map(
              (doc) => ({ id: doc.id, ...doc.data() } as GalleryImage)
            )
          );
        }
      ),
    ];
    setLoading(false);
    // Show welcome toast when dashboard loads
    showSuccess(`Bem-vindo ao painel administrativo, ${user.email}!`);
    return () => listeners.forEach((unsubscribe) => unsubscribe());
  }, [user.email]);

  const handleSaveConfig = async () => {
    const loadingToastId = showLoading("Salvando configurações...");
    try {
      const configWithOwner = {
        ...config,
        ownerId: user.uid,
      };
      await setDoc(doc(db, "configuration", "appSettings"), configWithOwner, {
        merge: true,
      });
      // Dismiss loading toast and show success
      dismissToast(loadingToastId);
      showSuccess("Configurações salvas com sucesso!");
    } catch (error) {
      console.error("Error saving config:", error);
      // Dismiss loading toast and show error
      dismissToast(loadingToastId);
      showError("Erro ao salvar configurações. Verifique as permissões.");
    }
  };

  const handleDefaultPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig((prevConfig) => ({
      ...prevConfig,
      defaultPizzaPrices: {
        ...prevConfig.defaultPizzaPrices,
        [name]: parseFloat(value) || 0,
      },
    }));
  };

  const handleOpenMenuModal = (item: MenuItem | null = null) => {
    setCurrentItem(item);
    setIsMenuModalOpen(true);
  };

  const handleDeleteItem = async (id: string) => {
    setDeleteItemModal({ isOpen: true, itemId: id });
  };

  const confirmDeleteItem = async () => {
    if (!deleteItemModal.itemId) return;

    try {
      await deleteDoc(doc(db, "menuItems", deleteItemModal.itemId));
      showSuccess("Item removido com sucesso!");
      setDeleteItemModal({ isOpen: false, itemId: null });
    } catch (error) {
      console.error("Error deleting item:", error);
      showError("Erro ao remover item.");
    }
  };

  const handleOpenCategoryModal = (category: Category | null = null) => {
    setCurrentCategory(category);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategory = async (id: string) => {
    setDeleteCategoryModal({ isOpen: true, categoryId: id });
  };

  const confirmDeleteCategory = async () => {
    if (!deleteCategoryModal.categoryId) return;

    try {
      await deleteDoc(doc(db, "categories", deleteCategoryModal.categoryId));
      showSuccess("Categoria removida com sucesso!");
      setDeleteCategoryModal({ isOpen: false, categoryId: null });
    } catch (error) {
      console.error("Error deleting category:", error);
      showError("Erro ao remover categoria.");
    }
  };

  const handleAddDeliveryFee = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !newLocationName ||
      (typeof newLocationFee === "string" && newLocationFee.trim() === "")
    ) {
      showError("Por favor, preencha o nome do local e a taxa.");
      return;
    }

    const feeValue = Number(newLocationFee);
    if (isNaN(feeValue) || feeValue < 0) {
      showError("O valor da taxa deve ser um número válido.");
      return;
    }

    try {
      await addDoc(collection(db, "deliveryFees"), {
        locationName: newLocationName,
        fee: feeValue,
        hasFreeDelivery: false,
        ownerId: user.uid,
      });
      showSuccess("Local de entrega adicionado com sucesso!");
      setNewLocationName("");
      setNewLocationFee("");
    } catch (error) {
      console.error("Error adding delivery fee:", error);
      showError("Erro ao adicionar taxa de entrega.");
    }
  };

  const handleUpdateDeliveryFee = async (
    id: string,
    updates: Partial<DeliveryFee>
  ) => {
    try {
      await updateDoc(doc(db, "deliveryFees", id), updates);
      showSuccess("Taxa de entrega atualizada com sucesso!");
    } catch (error) {
      console.error("Error updating delivery fee:", error);
      showError("Erro ao atualizar taxa.");
    }
  };

  const handleDeleteDeliveryFee = async (id: string) => {
    setDeleteDeliveryFeeModal({ isOpen: true, feeId: id });
  };

  const confirmDeleteDeliveryFee = async () => {
    if (!deleteDeliveryFeeModal.feeId) return;

    try {
      await deleteDoc(doc(db, "deliveryFees", deleteDeliveryFeeModal.feeId));
      showSuccess("Local de entrega removido com sucesso!");
      setDeleteDeliveryFeeModal({ isOpen: false, feeId: null });
    } catch (error) {
      console.error("Error deleting delivery fee:", error);
      showError("Erro ao remover taxa.");
    }
  };

  // <<< NOVO >>> Funções para gerenciamento da galeria
  const handleOpenGalleryModal = (image: GalleryImage | null = null) => {
    setCurrentGalleryImage(image);
    setIsGalleryModalOpen(true);
  };

  const handleDeleteGalleryImage = async (id: string) => {
    setDeleteGalleryImageModal({ isOpen: true, imageId: id });
  };

  const confirmDeleteGalleryImage = async () => {
    if (!deleteGalleryImageModal.imageId) return;

    try {
      // First get the image data to access the imageURL
      const imageToDelete = galleryImages.find(
        (img) => img.id === deleteGalleryImageModal.imageId
      );

      // Delete from Firestore
      await deleteDoc(
        doc(db, "galleryImages", deleteGalleryImageModal.imageId)
      );

      // Delete from Storage if imageURL exists
      if (imageToDelete?.imageURL) {
        try {
          const imageRef = ref(storage, imageToDelete.imageURL);
          await deleteObject(imageRef);
        } catch (storageError) {
          console.error("Error deleting image from storage:", storageError);
          // Don't show error to user as Firestore deletion was successful
        }
      }

      showSuccess("Imagem da galeria removida com sucesso!");
      setDeleteGalleryImageModal({ isOpen: false, imageId: null });
    } catch (error) {
      console.error("Error deleting gallery image:", error);
      showError("Erro ao remover imagem da galeria.");
    }
  };

  const handleUpdateGalleryImageOrder = async (
    id: string,
    newOrder: number
  ) => {
    try {
      await updateDoc(doc(db, "galleryImages", id), { order: newOrder });
      showSuccess("Ordem da imagem atualizada com sucesso!");
    } catch (error) {
      console.error("Error updating gallery image order:", error);
      showError("Erro ao atualizar ordem da imagem.");
    }
  };

  const handleToggleGalleryImageStatus = async (
    id: string,
    isActive: boolean
  ) => {
    try {
      await updateDoc(doc(db, "galleryImages", id), { isActive });
      showSuccess(`Imagem ${isActive ? "ativada" : "desativada"} com sucesso!`);
    } catch (error) {
      console.error("Error toggling gallery image status:", error);
      showError("Erro ao alterar status da imagem.");
    }
  };

  const groupedItems = categories.map((cat) => ({
    ...cat,
    items: menuItems.filter((item) => item.category === cat.id),
  }));

  return (
    <div className="p-4 md:p-8 bg-gray-900 min-h-screen text-white">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-400 text-sm">Logado como: {user.email}</p>
        </div>
        <button
          onClick={() => setLogoutModal(true)}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md"
        >
          <LogOut size={18} /> Sair
        </button>
      </header>

      {loading ? (
        <Loader className="animate-spin mx-auto text-4xl mt-20" />
      ) : (
        <>
          <section className="bg-gray-800 p-6 rounded-lg mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              Configurações Gerais
            </h2>
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="flex items-center gap-2 mb-1">
                    <Phone size={16} /> Número de Contato (WhatsApp)
                  </label>
                  <input
                    type="tel"
                    placeholder="5549999999999"
                    value={config.contactPhone || ""}
                    onChange={(e) =>
                      setConfig({ ...config, contactPhone: e.target.value })
                    }
                    className="w-full bg-gray-700 rounded-md p-2"
                  />
                </div>
                <div>
                  <label>Preço Adicional da Borda (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={config.borderPrice}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        borderPrice: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full mt-1 bg-gray-700 rounded-md p-2"
                  />
                </div>
              </div>
              <div>
                <label>Sabores de Borda (separados por vírgula)</label>
                <input
                  type="text"
                  value={config.availableBorders.join(", ")}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      availableBorders: e.target.value
                        .split(",")
                        .map((s) => s.trim()),
                    })
                  }
                  className="w-full mt-1 bg-gray-700 rounded-md p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Preços Padrão para Novas Pizzas
                </label>
                <div className="grid grid-cols-3 gap-4 p-4 border border-gray-600 rounded-md">
                  <div>
                    <label>Preço Broto</label>
                    <input
                      type="number"
                      step="0.01"
                      name="broto"
                      value={config.defaultPizzaPrices?.broto || 0}
                      onChange={handleDefaultPriceChange}
                      className="w-full bg-gray-700 p-2 rounded-md"
                    />
                  </div>
                  <div>
                    <label>Preço Média</label>
                    <input
                      type="number"
                      step="0.01"
                      name="media"
                      value={config.defaultPizzaPrices?.media || 0}
                      onChange={handleDefaultPriceChange}
                      className="w-full bg-gray-700 p-2 rounded-md"
                    />
                  </div>
                  <div>
                    <label>Preço Grande</label>
                    <input
                      type="number"
                      step="0.01"
                      name="grande"
                      value={config.defaultPizzaPrices?.grande || 0}
                      onChange={handleDefaultPriceChange}
                      className="w-full bg-gray-700 p-2 rounded-md"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={config.globalFreeDelivery || false}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        globalFreeDelivery: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 text-green-500 bg-gray-700 border-gray-600 rounded focus:ring-green-600"
                  />
                  Ativar taxa de entrega grátis para TODOS os locais hoje?
                </label>
                <p className="text-xs text-gray-400 mt-1 pl-6">
                  Marcando esta opção, todas as taxas de entrega cadastradas
                  abaixo serão ignoradas.
                </p>
              </div>
            </div>
            <button
              onClick={handleSaveConfig}
              className="mt-6 bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-md"
            >
              Salvar Configurações
            </button>
          </section>

          {/* <<< NOVO >>> SEÇÃO DE TAXAS DE ENTREGA */}
          <section className="bg-gray-800 p-6 rounded-lg mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <Truck size={24} /> Gerenciar Taxas de Entrega
              </h2>
            </div>

            {/* Formulário para adicionar */}
            <form
              onSubmit={handleAddDeliveryFee}
              className="space-y-4 md:space-y-0 md:flex md:items-end md:gap-4 mb-6 p-4 border border-gray-700 rounded-lg"
            >
              <div className="flex-grow">
                <label
                  htmlFor="locationName"
                  className="block text-sm font-medium text-gray-300"
                >
                  Nome do Bairro/Local
                </label>
                <input
                  id="locationName"
                  type="text"
                  value={newLocationName}
                  onChange={(e) => setNewLocationName(e.target.value)}
                  placeholder="Ex: Centro"
                  className="w-full mt-1 bg-gray-700 p-2 rounded-md"
                />
              </div>
              <div className="w-full md:w-40">
                <label
                  htmlFor="locationFee"
                  className="block text-sm font-medium text-gray-300"
                >
                  Taxa (R$)
                </label>
                <input
                  id="locationFee"
                  type="number"
                  step="0.01"
                  min="0"
                  value={newLocationFee}
                  onChange={(e) => setNewLocationFee(e.target.value)}
                  placeholder="Ex: 5.00"
                  className="w-full mt-1 bg-gray-700 p-2 rounded-md"
                />
              </div>
              <button
                type="submit"
                className="w-full md:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md"
              >
                <PlusCircle size={18} /> Adicionar Local
              </button>
            </form>

            {/* Lista de taxas cadastradas */}
            <div className="space-y-2">
              {deliveryFees.length > 0 ? (
                deliveryFees.map((fee) => (
                  <div
                    key={fee.id}
                    className="bg-gray-700 p-3 rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-3"
                  >
                    <span className="font-bold flex-1">{fee.locationName}</span>
                    <div className="flex items-center gap-4 w-full md:w-auto">
                      <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="checkbox"
                            checked={fee.hasFreeDelivery}
                            onChange={() =>
                              handleUpdateDeliveryFee(fee.id, {
                                hasFreeDelivery: !fee.hasFreeDelivery,
                              })
                            }
                            className="w-4 h-4 text-green-500 bg-gray-700 border-gray-600 rounded focus:ring-green-600"
                          />
                          Taxa grátis hoje
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400">R$</span>
                        <input
                          type="number"
                          step="0.01"
                          defaultValue={fee.fee.toFixed(2)}
                          onBlur={(e) =>
                            handleUpdateDeliveryFee(fee.id, {
                              fee: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-20 bg-gray-600 p-1 rounded-md text-right"
                          disabled={fee.hasFreeDelivery}
                        />
                      </div>
                      <button
                        onClick={() => handleDeleteDeliveryFee(fee.id)}
                        className="text-red-500 hover:text-red-400"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 p-4 bg-gray-800 rounded-lg text-center">
                  Nenhum local de entrega cadastrado.
                </p>
              )}
            </div>
          </section>

          {/* <<< NOVO >>> SEÇÃO DE GERENCIAMENTO DA GALERIA */}
          <section className="bg-gray-800 p-6 rounded-lg mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                🖼️ Gerenciar Galeria de Imagens
              </h2>
              <button
                onClick={() => handleOpenGalleryModal()}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-md"
              >
                <PlusCircle size={18} /> Nova Imagem
              </button>
            </div>

            <div className="space-y-4">
              {galleryImages.length > 0 ? (
                galleryImages.map((image) => (
                  <div
                    key={image.id}
                    className="bg-gray-700 p-4 rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={image.imageURL}
                          alt={image.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">{image.title}</h3>
                        {image.description && (
                          <p className="text-gray-400 text-sm">
                            {image.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-sm text-gray-400">
                            Ordem: {image.order}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              image.isActive
                                ? "bg-green-600 text-white"
                                : "bg-gray-600 text-gray-300"
                            }`}
                          >
                            {image.isActive ? "Ativa" : "Inativa"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={image.order}
                        onChange={(e) =>
                          handleUpdateGalleryImageOrder(
                            image.id,
                            Number(e.target.value)
                          )
                        }
                        className="w-20 bg-gray-600 p-2 rounded-md text-center"
                        min="0"
                      />
                      <button
                        onClick={() =>
                          handleToggleGalleryImageStatus(
                            image.id,
                            !image.isActive
                          )
                        }
                        className={`px-3 py-2 rounded-md text-sm font-medium ${
                          image.isActive
                            ? "bg-yellow-600 hover:bg-yellow-700"
                            : "bg-green-600 hover:bg-green-700"
                        }`}
                      >
                        {image.isActive ? "Desativar" : "Ativar"}
                      </button>
                      <button
                        onClick={() => handleOpenGalleryModal(image)}
                        className="text-blue-400 hover:text-blue-300 p-2"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteGalleryImage(image.id)}
                        className="text-red-500 hover:text-red-400 p-2"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 p-4 bg-gray-800 rounded-lg text-center">
                  Nenhuma imagem na galeria. Adicione a primeira imagem!
                </p>
              )}
            </div>
          </section>

          <section className="bg-gray-800 p-6 rounded-lg mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">Gerenciar Categorias</h2>
              <button
                onClick={() => handleOpenCategoryModal()}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-md"
              >
                <PlusCircle size={18} /> Nova Categoria
              </button>
            </div>
            <div className="space-y-2">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-gray-700 p-4 rounded-lg flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold">{cat.name}</span>
                    <span className="text-sm text-gray-400 ml-4">
                      Ordem: {cat.order}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleOpenCategoryModal(cat)}
                      className="text-blue-400"
                    >
                      <Edit />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="text-red-500"
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">Itens do Cardápio</h2>
              <button
                onClick={() => handleOpenMenuModal()}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md"
              >
                <PlusCircle size={18} /> Adicionar Item
              </button>
            </div>
            <div className="space-y-6">
              {groupedItems.map((category) => (
                <div key={category.id}>
                  <h3 className="text-xl font-bold text-[#DE991B] mb-2">
                    {category.name}
                  </h3>
                  <div className="space-y-2">
                    {category.items.length > 0 ? (
                      category.items.map((item) => (
                        <div
                          key={item.id}
                          className="bg-gray-800 p-4 rounded-lg flex items-center justify-between"
                        >
                          <p>{item.name}</p>
                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => handleOpenMenuModal(item)}
                              className="text-blue-400"
                            >
                              <Edit />
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="text-red-500"
                            >
                              <Trash2 />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 p-4 bg-gray-800 rounded-lg">
                        Nenhum item.
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
      <MenuItemForm
        isOpen={isMenuModalOpen}
        onClose={() => setIsMenuModalOpen(false)}
        item={currentItem}
        categories={categories}
        userId={user.uid}
      />
      <CategoryFormModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        category={currentCategory}
        userId={user.uid}
      />
      <GalleryImageFormModal
        isOpen={isGalleryModalOpen}
        onClose={() => setIsGalleryModalOpen(false)}
        image={currentGalleryImage}
        userId={user.uid}
      />
      <ConfirmationModal
        isOpen={deleteItemModal.isOpen}
        onClose={() => setDeleteItemModal({ isOpen: false, itemId: null })}
        onConfirm={confirmDeleteItem}
        title="Confirmar Exclusão"
        confirmText="Excluir"
        cancelText="Cancelar"
        confirmColor="danger"
      >
        Tem certeza que deseja excluir este item?
      </ConfirmationModal>
      <ConfirmationModal
        isOpen={deleteCategoryModal.isOpen}
        onClose={() =>
          setDeleteCategoryModal({ isOpen: false, categoryId: null })
        }
        onConfirm={confirmDeleteCategory}
        title="Confirmar Exclusão"
        confirmText="Excluir"
        cancelText="Cancelar"
        confirmColor="danger"
      >
        Tem certeza que deseja excluir esta categoria? Itens desta categoria
        também serão removidos.
      </ConfirmationModal>
      <ConfirmationModal
        isOpen={deleteDeliveryFeeModal.isOpen}
        onClose={() =>
          setDeleteDeliveryFeeModal({ isOpen: false, feeId: null })
        }
        onConfirm={confirmDeleteDeliveryFee}
        title="Confirmar Exclusão"
        confirmText="Excluir"
        cancelText="Cancelar"
        confirmColor="danger"
      >
        Tem certeza que deseja remover este local de entrega?
      </ConfirmationModal>
      <ConfirmationModal
        isOpen={deleteGalleryImageModal.isOpen}
        onClose={() =>
          setDeleteGalleryImageModal({ isOpen: false, imageId: null })
        }
        onConfirm={confirmDeleteGalleryImage}
        title="Confirmar Exclusão"
        confirmText="Excluir"
        cancelText="Cancelar"
        confirmColor="danger"
      >
        Tem certeza que deseja remover esta imagem da galeria?
      </ConfirmationModal>
      <ConfirmationModal
        isOpen={logoutModal}
        onClose={() => setLogoutModal(false)}
        onConfirm={onLogout}
        title="Confirmar Logout"
        confirmText="Sair"
        cancelText="Cancelar"
        confirmColor="danger"
      >
        Tem certeza que deseja sair do painel administrativo?
      </ConfirmationModal>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL DA ROTA (Sem alterações) ---
export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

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

  return user ? (
    <Dashboard onLogout={() => signOut(auth)} user={user} />
  ) : (
    <LoginPage onLoginSuccess={() => {}} />
  );
}
