"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type ItemSelecionado = {
  id: number;
  nome: string;
  categoria: string;
  preco: number;
  quantidade: number;
};

type EquipamentosContextType = {
  itens: ItemSelecionado[];
  adicionar: (item: Omit<ItemSelecionado, "quantidade">) => void;
  remover: (id: number) => void;
  alterarQuantidade: (id: number, quantidade: number) => void;
  limpar: () => void;
};

const EquipamentosContext = createContext<EquipamentosContextType | undefined>(
  undefined
);

export const EquipamentosProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [itens, setItens] = useState<ItemSelecionado[]>([]);

  // carregar do localStorage na inicialização
  useEffect(() => {
    const saved = localStorage.getItem("equipamentos");
    if (saved) {
      setItens(JSON.parse(saved));
    }
  }, []);

  // salvar no localStorage sempre que mudar
  useEffect(() => {
    localStorage.setItem("equipamentos", JSON.stringify(itens));
  }, [itens]);

  const adicionar: EquipamentosContextType["adicionar"] = (item) => {
    setItens((prev) => {
      const existe = prev.find((i) => i.id === item.id);
      if (existe) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantidade: i.quantidade + 1 } : i
        );
      }
      return [...prev, { ...item, quantidade: 1 }];
    });
  };

  const remover: EquipamentosContextType["remover"] = (id) => {
    setItens((prev) => prev.filter((i) => i.id !== id));
  };

  const alterarQuantidade: EquipamentosContextType["alterarQuantidade"] = (
    id,
    quantidade
  ) => {
    setItens((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantidade } : i))
    );
  };

  const limpar = () => setItens([]);

  return (
    <EquipamentosContext.Provider
      value={{ itens, adicionar, remover, alterarQuantidade, limpar }}
    >
      {children}
    </EquipamentosContext.Provider>
  );
};

export const useEquipamentosSelecionados = () => {
  const ctx = useContext(EquipamentosContext);
  if (!ctx)
    throw new Error(
      "useEquipamentosSelecionados deve ser usado dentro do EquipamentosProvider"
    );
  return ctx;
};
