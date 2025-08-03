import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function Excluir() {
  const { codigo } = useParams();
  const navigate = useNavigate();
  const [produto, setProduto] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/produtos/${codigo}`)
      .then((res) => {
        if (!res.ok) throw new Error("Produto não encontrado");
        return res.json();
      })
      .then((data) => {
        setProduto(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        alert("Erro ao carregar o produto: " + error.message);
        navigate("/estoque");
      });
  }, [codigo, navigate]);

  const handleConfirmarExclusao = async () => {
    if (!window.confirm(`Tem certeza que deseja excluir o produto ${produto.nome}?`)) return;

    try {
      const response = await fetch(`${API_BASE_URL}/produtos/${codigo}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Erro ao excluir produto");

      alert("Produto excluído com sucesso!");
      navigate("/estoque");
    } catch (error) {
      console.error(error);
      alert("Erro ao excluir o produto: " + error.message);
    }
  };

  if (loading) return <div className="container">Carregando produto...</div>;

  return (
    <div className="container">
      <div className="header">
        <div className="top-bar-buttons">
          <button className="btn red" onClick={handleConfirmarExclusao}>
            Confirmar Exclusão
          </button>
          <button className="btn back" onClick={() => navigate("/estoque")}>
            Voltar
          </button>
        </div>
        <div className="logo">Excluir Produto</div>
      </div>

      <div className="form-inline">
        <div className="form-group"><strong>Código:</strong> {produto.codigo}</div>
        <div className="form-group"><strong>Nome:</strong> {produto.nome}</div>
        <div className="form-group">
          <strong>Preço Unitário:</strong> R$ {(produto.preco ?? 0).toFixed(2)}
        </div>
        <div className="form-group"><strong>Quantidade:</strong> {produto.estoque ?? 0}</div>
        <div className="form-group">
          <strong>Valor de Venda:</strong> R$ {(produto.valorVenda ?? 0).toFixed(2)}
        </div>
        <div className="form-group">
          <strong>Lucro:</strong> R$ {(produto.lucro ?? 0).toFixed(2)}
        </div>
      </div>
    </div>
  );
}
