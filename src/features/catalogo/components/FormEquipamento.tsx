"use client";

import { useId, useState, type FormEvent } from "react";
import { EyeOff, Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Campo } from "@/components/ui/campo";
import { Input } from "@/components/ui/input";
import { Painel } from "@/components/ui/painel";
import { lerValorEmReais, mensagemDeErro, valorParaCampo } from "@/lib/formatacao";
import {
  definirEquipamentoAtivo,
  salvarEquipamento,
  SEM_CATEGORIA,
  validarEquipamento,
  type Equipamento,
} from "../api";

type Erros = ReturnType<typeof validarEquipamento>;

/** Cadastrar (sem `equipamento`) ou editar um equipamento. */
export function FormEquipamento({
  equipamento,
  categorias,
  onFechar,
  onSalvo,
}: {
  equipamento?: Equipamento;
  categorias: string[];
  onFechar: () => void;
  onSalvo: () => void;
}) {
  const idLista = useId();
  const [nome, setNome] = useState(equipamento?.nome ?? "");
  const [categoria, setCategoria] = useState(
    equipamento && equipamento.categoria !== SEM_CATEGORIA ? equipamento.categoria : "",
  );
  const [preco, setPreco] = useState(equipamento ? valorParaCampo(equipamento.precoDiaria) : "");
  const [erros, setErros] = useState<Erros>({});
  const [ocupado, setOcupado] = useState(false);
  const [erroGeral, setErroGeral] = useState<string>();

  const executar = async (acao: () => Promise<unknown>) => {
    setOcupado(true);
    setErroGeral(undefined);
    try {
      await acao();
      onSalvo();
    } catch (e) {
      setErroGeral(mensagemDeErro(e));
      setOcupado(false);
    }
  };

  const salvar = (e: FormEvent) => {
    e.preventDefault();
    const precoDiaria = lerValorEmReais(preco);
    const encontrados = validarEquipamento({ nome, categoria, precoDiaria });
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0 || precoDiaria === null) return;
    void executar(() => salvarEquipamento({ nome, categoria, precoDiaria }, equipamento?.id));
  };

  const alternarAtivo = () => {
    if (!equipamento) return;
    const desativando = equipamento.ativo;
    if (
      desativando &&
      !window.confirm(
        `Desativar “${equipamento.nome}”? Ele some do catálogo, mas continua nos orçamentos antigos. Dá para reativar depois.`,
      )
    ) {
      return;
    }
    void executar(() => definirEquipamentoAtivo(equipamento.id, !desativando));
  };

  const idForm = `${idLista}-form`;

  return (
    <Painel
      aberto
      onFechar={onFechar}
      titulo={equipamento ? "Editar equipamento" : "Novo equipamento"}
      descricao={equipamento && !equipamento.ativo ? "Este equipamento está desativado." : undefined}
      rodape={
        <div className="flex gap-2">
          {equipamento && (
            <Button type="button" variant="outline" size="lg" disabled={ocupado} onClick={alternarAtivo}>
              {equipamento.ativo ? <EyeOff /> : <RotateCcw />}
              {equipamento.ativo ? "Desativar" : "Reativar"}
            </Button>
          )}
          <Button type="submit" form={idForm} size="lg" className="flex-1" disabled={ocupado}>
            {ocupado && <Loader2 className="animate-spin" />}
            {ocupado ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      }
    >
      <form id={idForm} onSubmit={salvar} noValidate className="space-y-4 pt-2">
        <Campo id="eq-nome" rotulo="Nome" obrigatorio erro={erros.nome}>
          <Input value={nome} onChange={(e) => setNome(e.target.value)} autoCapitalize="sentences" />
        </Campo>
        <Campo id="eq-categoria" rotulo="Categoria" obrigatorio erro={erros.categoria} dica="Escolha uma existente ou digite uma nova.">
          <Input list={idLista} value={categoria} onChange={(e) => setCategoria(e.target.value)} autoComplete="off" />
        </Campo>
        <datalist id={idLista}>
          {categorias.filter((c) => c !== SEM_CATEGORIA).map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <Campo id="eq-preco" rotulo="Valor da diária (R$)" obrigatorio erro={erros.precoDiaria}>
          <Input inputMode="decimal" placeholder="0,00" value={preco} onChange={(e) => setPreco(e.target.value)} />
        </Campo>
        {equipamento && (
          <p className="text-xs text-muted-foreground">
            Mudar o preço vale só para orçamentos novos. Os já salvos mantêm o valor da época.
          </p>
        )}
        {erroGeral && (
          <p role="alert" className="rounded-lg bg-destructive-soft p-3 text-sm text-destructive">
            {erroGeral}
          </p>
        )}
      </form>
    </Painel>
  );
}
