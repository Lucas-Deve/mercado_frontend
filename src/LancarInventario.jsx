import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";

export default function LancarInventario() {
  const location = useLocation();
  const navigate = useNavigate();
  const produtos = location.state?.produtos || [];
  const [quantidades, setQuantidades] = useState({});

  const handleChange = (codigo, valor) => {
    setQuantidades({ ...quantidades, [codigo]: valor });
  };

  const handleConfirmar = async () => {
    try {
      // 1. Ativa o bloqueio das vendas
      await fetch("http://localhost:3000/bloquear-vendas", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ bloqueado: true }),
});


      // 2. Prepara os dados do inventário
      const produtosConferidos = produtos.map((produto) => ({
        codigo: produto.codigo,
        nome: produto.nome,
        estoqueAtual: produto.estoque,
        preco: produto.preco,
        valorVenda: produto.valorVenda,
        lucro: produto.lucro,
        estoqueFisico: parseInt(quantidades[produto.codigo]) || 0,
        diferenca:
          (parseInt(quantidades[produto.codigo]) || 0) - (produto.estoque ?? 0),
      }));

      navigate("/resultado-inventario", { state: { diferencas: produtosConferidos } });
    } catch (error) {
      console.error(error);
      alert("Erro ao iniciar inventário");
    }
  };

  return (
    <div className="container">
      <h2>Digite a quantidade física</h2>
      <table className="product-table">
        <thead>
          <tr>
            <th>Código</th>
            <th>Descrição</th>
            <th>Qtde Física</th>
          </tr>
        </thead>
        <tbody>
          {produtos.map((produto) => (
            <tr key={produto.codigo}>
              <td>{produto.codigo}</td>
              <td>{produto.nome}</td>
              <td>
                <input
                  type="number"
                  value={quantidades[produto.codigo] || ""}
                  onChange={(e) => handleChange(produto.codigo, e.target.value)}
                  placeholder="Qtd física"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ height: "30px", display: "inline-block" }}></div>

      <button className="btn blue" onClick={handleConfirmar}>
        Confirmar Conferência
      </button>
    </div>
  );
}
