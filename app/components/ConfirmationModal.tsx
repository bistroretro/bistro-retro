"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

// Define as propriedades que o modal vai aceitar
interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: React.ReactNode; // Permite passar texto ou outros componentes como corpo da mensagem
  confirmText?: string;
  cancelText?: string;
  confirmColor?: 'primary' | 'danger'; // Para estilizar o botão de confirmação
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  children,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  confirmColor = 'primary',
}: ConfirmationModalProps) {

  // Define a cor do botão de confirmação com base na prop
  const confirmButtonClass = {
    primary: "bg-green-600 hover:bg-green-700",
    danger: "bg-red-600 hover:bg-red-700",
  }[confirmColor];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          // Fundo semi-transparente que fecha o modal ao ser clicado
          onClick={onClose}
          className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            // Impede que o clique dentro do modal o feche
            onClick={(e) => e.stopPropagation()}
            className="bg-gray-800 rounded-xl p-6 w-full max-w-md text-white shadow-lg"
          >
            <div className="flex flex-col items-center text-center">
              {/* Ícone de Alerta */}
              <div className="mb-4">
                  <AlertTriangle size={48} className="text-yellow-400" />
              </div>

              {/* Título */}
              <h2 className="text-2xl font-bold mb-2">{title}</h2>

              {/* Corpo da Mensagem */}
              <div className="text-gray-300 mb-6">
                {children}
              </div>

              {/* Botões de Ação */}
              <div className="flex justify-center gap-4 w-full">
                <button
                  onClick={onClose}
                  className="flex-1 py-3 px-4 bg-gray-600 hover:bg-gray-500 rounded-lg font-semibold transition-colors"
                >
                  {cancelText}
                </button>
                <button
                  onClick={onConfirm}
                  className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${confirmButtonClass}`}
                >
                  {confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}