import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function Editar() {
  const { codigo } = useParams();
  const navigate = useNavigate();

  const [descricao, setDescricao] = useState("");
  const [valorUnitario, setValorUnitario] = useState("");
  const [valorVenda, setValorVenda] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [lucro, setLucro] = useState(0);

  useEffect(() => {
    // Buscar produto pelo código
    fetch(`${API_BASE_URL}/produtos/${codigo}`)
      .then((res) => {
        if (!res.ok) throw new Error("Produto não encontrado");
        return res.json();
      })
      .then((data) => {
        setDescricao(data.nome || "");
        setValorUnitario(data.preco?.toString() || "");
        setValorVenda(data.valorVenda?.toString() || "");
        setQuantidade(data.estoque?.toString() || "");
        setLucro(data.lucro ?? 0);
      })
      .catch((err) => {
        alert(err.message);
        navigate("/");
      });
  }, [codigo, navigate]);

  // Recalcular lucro sempre que valorUnitario ou valorVenda mudarem
  useEffect(() => {
    const unitario = parseFloat(valorUnitario) || 0;
    const venda = parseFloat(valorVenda) || 0;
    setLucro((venda - unitario).toFixed(2));
  }, [valorUnitario, valorVenda]);

  const handleSalvar = async () => {
    const produtoAtualizado = {
      nome: descricao,
      preco: parseFloat(valorUnitario),
      valorVenda: parseFloat(valorVenda),
      estoque: parseInt(quantidade),
      lucro: parseFloat(lucro),
    };

    try {
      const response = await fetch(`${API_BASE_URL}/produtos/${codigo}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(produtoAtualizado),
      });

      if (!response.ok) {
        throw new Error("Erro ao atualizar produto");
      }

      alert("Produto atualizado com sucesso!");
      navigate("/estoque");
    } catch (error) {
      alert("Falha ao atualizar produto: " + error.message);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <div className="top-bar-buttons">
          <button className="btn green" onClick={handleSalvar}>
            Salvar
          </button>
          <button className="btn back" onClick={() => navigate("/estoque")}>
            Voltar
          </button>
        </div>
        <div className="logo">Meu logo aqui</div>
      </div>

      <div className="form-inline">
        <div className="form-group">
          <label>Código:</label>
          <input type="text" value={codigo} readOnly />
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
