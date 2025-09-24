"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

pdfMake.vfs = pdfFonts.vfs;

interface GerarPdfProps {
  resumo: {
    solicitador: string;
    telefone?: string;
    projeto?: string;
    dataSaida: string;
    dataProjeto: string;
    dataDevolucao: string;
    diarias: number;
    equipamentos: { nome: string; quantidade: number; valor: number }[];
    totalSemDesconto: number;
    desconto: number;
    total: number;
  };
}

function formatarDataBR(data: string) {
  const d = new Date(data);
  if (isNaN(d.getTime())) return data;
  return d.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

const GerarPdf: React.FC<GerarPdfProps> = ({ resumo }) => {
  const handleGerarPdf = () => {
    const {
      solicitador,
      telefone,
      projeto,
      dataSaida,
      dataProjeto,
      dataDevolucao,
      diarias,
      equipamentos,
      totalSemDesconto,
      desconto,
      total,
    } = resumo;

    const documentDefinition: Record<string, unknown> = {
      content: [
        // Cabeçalho

        {
          style: "empresa",
          margin: [0, 0, 0, 20],
          table: {
            widths: ["*"],
            body: [
              [
                {
                  text: "JCPC SILVA SERVIÇOS DIVERSOS E LOCAÇÃO",
                  bold: true,
                  alignment: "center",
                },
              ],
              [
                {
                  text: "CNPJ: 27.110.851/0001-43",
                  alignment: "center",
                },
              ],
            ],
          },
          layout: "noBorders",
        },

        {
          text: "ORÇAMENTO DE LOCAÇÃO DE EQUIPAMENTOS",
          style: "header",
        },

        // Dados do solicitador
        {
          style: "dados",
          margin: [0, 20, 0, 20],
          table: {
            widths: ["auto", "*"],
            body: [
              ["Solicitador:", solicitador],
              ["Telefone:", telefone || "—"],
              ["Projeto:", projeto || "—"],
              ["Data de Saída:", formatarDataBR(dataSaida)],
              ["Data do Projeto:", formatarDataBR(dataProjeto)],
              ["Data de Devolução:", formatarDataBR(dataDevolucao)],
              ["Número de Diárias:", diarias.toString()],
            ],
          },
          layout: "noBorders",
        },

        // Tabela de equipamentos
        {
          table: {
            headerRows: 1,
            widths: ["*", "auto", "auto", "auto"],
            body: [
              [
                { text: "Equipamento", style: "tableHeader" },
                { text: "Qtd.", style: "tableHeader" },
                { text: "Valor Unitário", style: "tableHeader" },
                { text: "Subtotal", style: "tableHeader" },
              ],
              ...equipamentos.map((eq) => [
                eq.nome,
                eq.quantidade,
                eq.valor.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }),
                (eq.valor * eq.quantidade * diarias).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }),
              ]),
            ],
          },
          layout: "lightHorizontalLines",
        },

        // Totais
        {
          margin: [0, 20, 0, 0],
          table: {
            widths: ["*", "auto"],
            body: [
              [
                "Valor sem desconto:",
                totalSemDesconto.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }),
              ],
              ["Desconto aplicado:", `R$ ${desconto.toFixed(2)}`],
              [
                { text: "Valor total a pagar:", bold: true },
                {
                  text: total.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }),
                  bold: true,
                },
              ],
            ],
          },
          layout: "lightHorizontalLines",
        },

        // Observações
        {
          text: "Observações:",
          style: "subheader",
          margin: [0, 20, 0, 5],
        },
        {
          text: "Este orçamento é válido por 7 dias. Valores sujeitos a alteração sem aviso prévio.",
          fontSize: 10,
          italics: true,
        },

        // Assinatura
        {
          text: "____________________________________\nAssinatura do Cliente",
          alignment: "center",
          margin: [0, 50, 0, 0],
        },
      ],

      styles: {
        header: { fontSize: 18, bold: true, alignment: "center" },
        subheader: { fontSize: 12, bold: true },
        tableHeader: { bold: true, fontSize: 11, color: "black" },
        dados: { fontSize: 11, margin: [0, 5, 0, 5] },
      },
      defaultStyle: { fontSize: 11 },
    };

    pdfMake.createPdf(documentDefinition).download("orcamento.pdf");
  };

  return (
    <button className="botao-voltar" onClick={handleGerarPdf}>
      Gerar PDF
    </button>
  );
};

export default GerarPdf;
