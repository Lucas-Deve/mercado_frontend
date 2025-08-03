import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function Cadastro() {
  const navigate = useNavigate();

  const [codigo, setCodigo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valorUnitario, setValorUnitario] = useState("");
  const [valorVenda, setValorVenda] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [lucro, setLucro] = useState(0);

  useEffect(() => {
    const unitario = parseFloat(valorUnitario) || 0;
    const venda = parseFloat(valorVenda) || 0;
    const resultado = venda - unitario;
    setLucro(resultado.toFixed(2));
  }, [valorUnitario, valorVenda]);

  const handleSalvar = async () => {
    if (!codigo.trim() || !descricao.trim()) {
      alert("Código e descrição são obrigatórios.");
      return;
    }

    const novoProduto = {
      codigo,
      nome: descricao,
      preco: parseFloat(valorUnitario) || 0,
      estoque: parseInt(quantidade) || 0,
      valorVenda: parseFloat(valorVenda) || 0,
      lucro: parseFloat(lucro) || 0,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/produtos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoProduto),
      });

      if (!response.ok) {
        const erro = await response.json();
        throw new Error(erro.mensagem || "Erro ao salvar o produto");
      }

      alert("Produto salvo com sucesso!");
      console.log("Produto cadastrado na API:", novoProduto);

      // Limpar os campos
      setCodigo("");
      setDescricao("");
      setValorUnitario("");
      setValorVenda("");
      setQuantidade("");
      setLucro(0);

      // Opcional: navegar para lista
      // navigate("/estoque");
    } catch (error) {
      console.error(error);
      alert("Falha ao salvar o produto: " + error.message);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <div className="top-bar-buttons">
          <button className="btn green" onClick={handleSalvar}>Salvar</button>
          <button className="btn back" onClick={() => navigate("/estoque")}>Voltar</button>
        </div>
      </div>

      <div className="form-inline">
        <div className="form-group">
          <label>Código:</label>
          <input
            type="text"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Código"
          />
        </div>

        <div className="form-group">
          <label>Descrição:</label>
          <input
            type="text"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descrição"
          />
        </div>

        <div className="form-group">
          <label>Valor Unitário:</label>
          <input
            type="number"
            value={valorUnitario}
            onChange={(e) => setValorUnitario(e.target.value)}
            placeholder="Unitário"
          />
        </div>

        <div className="form-group">
          <label>Valor Venda:</label>
          <input
            type="number"
            value={valorVenda}
            onChange={(e) => setValorVenda(e.target.value)}
            placeholder="Venda"
          />
        </div>

        <div className="form-group">
          <label>Lucro:</label>
          <input type="text" value={lucro} readOnly />
        </div>

        <div className="form-group">
          <label>Quantidade:</label>
          <input
            type="number"
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
            placeholder="Qtde"
          />
        </div>
      </div>
    </div>
  );
}
