import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { FaPrint } from "react-icons/fa";
import styles from "./Financeiro.module.css";
import { useNavigate } from "react-router-dom";

export default function Financeiro() {
  const [modalAberto, setModalAberto] = useState(false);
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");

  const [totalVendas, setTotalVendas] = useState(0);
  const [totalLucro, setTotalLucro] = useState(0);
  const [totalEstoque, setTotalEstoque] = useState(0);
  const navigate = useNavigate();

  const dadosGrafico = [
    { nome: "Total Vendido", valor: totalVendas },
    { nome: "Total Lucro", valor: totalLucro },
  ];

  const dadosEstoque = [
    { nome: "Estoque (R$)", valor: totalEstoque },
  ];

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

  const buscarTotais = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/lucro-vendas`);
      if (!res.ok) throw new Error("Erro ao buscar dados");
      const json = await res.json();
      setTotalVendas(json.totalVendas || 0);
      setTotalLucro(json.totalLucro || 0);
    } catch (err) {
      console.error(err);
      alert("Erro ao buscar vendas/lucro");
    }
  };

  const buscarTotalEstoque = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/total-estoque`);
      if (!res.ok) throw new Error("Erro ao buscar estoque");
      const json = await res.json();
      setTotalEstoque(json.totalEstoque || 0);
    } catch (err) {
      console.error(err);
      alert("Erro ao buscar estoque");
    }
  };

  useEffect(() => {
    buscarTotais();
    buscarTotalEstoque();
  }, []);

  const gerarRelatorio = async () => {
    if (!dataInicio || !dataFim) {
      alert("Por favor, informe o período completo.");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/vendas?inicio=${dataInicio}&fim=${dataFim}`
      );
      if (!response.ok) throw new Error("Erro ao buscar vendas");

      const vendas = await response.json();
      let totalGeral = 0;

      let html = `
        <html>
        <head>
          <title>Relatório de Vendas</title>
          <style>
            body { font-family: Arial; padding: 20px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
            th { background-color: #f0f0f0; }
            .totalVenda, .totalGeral { font-weight: bold; margin-top: 10px; }
          </style>
        </head>
        <body>
          <h1>Relatório de Vendas - ${new Date().toLocaleDateString()}</h1>
          <h3>Período: ${dataInicio} até ${dataFim}</h3>
      `;

      vendas.forEach((venda) => {
        totalGeral += venda.total;
        html += `
          <h2>Venda #${venda.id}</h2>
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Quantidade</th>
                <th>Valor Unitário (R$)</th>
                <th>Subtotal (R$)</th>
              </tr>
            </thead>
            <tbody>
        `;
        (venda.itens || []).forEach((item) => {
          html += `
            <tr>
              <td>${item.codigo}</td>
              <td>${item.quantidade}</td>
              <td>${item.valor.toFixed(2)}</td>
              <td>${item.subtotal.toFixed(2)}</td>
            </tr>
          `;
        });
        html += `
            </tbody>
          </table>
          <div class="totalVenda">Total da venda: R$ ${venda.total.toFixed(2)}</div>
          <hr>
        `;
      });

      html += `<div class="totalGeral">Total Geral das Vendas: R$ ${totalGeral.toFixed(2)}</div>`;
      html += `</body></html>`;

      const win = window.open("", "_blank");
      win.document.write(html);
      win.document.close();
      win.focus();
      win.print();

      setModalAberto(false);
      setDataInicio("");
      setDataFim("");
    } catch (error) {
      console.error(error);
      alert("Erro ao gerar relatório");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button
          className={styles.backButton}
          onClick={() => navigate("/Painel")}
          title="Voltar para o Painel"
        >
          ⬅ Voltar para o Painel
        </button>
        <button
          className={styles.report}
          onClick={() => setModalAberto(true)}
          title="Gerar relatório de vendas"
        >
          <FaPrint size={20} /> Relatório de vendas
        </button>
        <h1 className={styles.title}>Financeiro</h1>
      </div>

      <div className={styles.summary}>
        <p>Venda total: R$ {totalVendas.toFixed(2)}</p>
        <p>Lucro total: R$ {totalLucro.toFixed(2)}</p>
        <p>Valor total em estoque: R$ {totalEstoque.toFixed(2)}</p>
      </div>

      <div className={styles.card}>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dadosGrafico}>
            <XAxis dataKey="nome" stroke="#fff" tick={{ fill: "#fff", fontWeight: "bold" }} />
            <YAxis stroke="#fff" tick={{ fill: "#fff", fontWeight: "bold" }} />
            <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} contentStyle={{ backgroundColor: "#222", borderRadius: 5 }} itemStyle={{ color: "#fff" }} />
            <Bar dataKey="valor" fill="#0a3d62" barSize={80} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className={styles.card} style={{ marginTop: 40 }}>
        <h2 className={styles.subTitle}>Valor Total em Estoque</h2>
        {totalEstoque === 0 ? (
          <p style={{ color: "#fff" }}>Nenhum dado de estoque.</p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dadosEstoque}>
              <XAxis dataKey="nome" stroke="#fff" tick={{ fill: "#fff", fontWeight: "bold" }} />
              <YAxis stroke="#fff" tick={{ fill: "#fff", fontWeight: "bold" }} />
              <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} contentStyle={{ backgroundColor: "#222", borderRadius: 5 }} itemStyle={{ color: "#fff" }} />
              <Bar dataKey="valor" fill="#3C6382" barSize={80} radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {modalAberto && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <h2>Selecione o Período</h2>
            <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
            <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
            <div className={styles.modalButtons}>
              <button onClick={gerarRelatorio} className={styles.confirm}>Gerar PDF</button>
              <button onClick={() => setModalAberto(false)} className={styles.cancel}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
