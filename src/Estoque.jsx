import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function Estoque() {
  const navigate = useNavigate();
  const [produtos, setProdutos] = useState([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [termoBusca, setTermoBusca] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/produtos`)
      .then((res) => {
        if (!res.ok) throw new Error("Erro ao buscar produtos");
        return res.json();
      })
      .then((data) => {
        setProdutos(data);
      })
      .catch((error) => {
        console.error("Erro ao buscar produtos:", error);
        alert("Erro ao carregar produtos: " + error.message);
      });
  }, []);

const exportarExcel = async () => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Estoque");

  // Cabeçalhos
  worksheet.columns = [
    { header: "Código", key: "codigo", width: 15 },
    { header: "Nome", key: "nome", width: 30 },
    { header: "Preço Unitário", key: "preco", width: 20 },
    { header: "Estoque", key: "estoque", width: 15 },
    { header: "Valor Estoque", key: "valorEstoque", width: 20 },
    { header: "Valor Venda", key: "valorVenda", width: 20 },
    { header: "Lucro", key: "lucro", width: 15 },
  ];

  // Adiciona dados
  produtos.forEach((produto) => {
    worksheet.addRow({
      codigo: produto.codigo,
      nome: produto.nome,
      preco: produto.preco?.toFixed(2),
      estoque: produto.estoque,
      valorEstoque: (produto.preco ?? 0 * produto.estoque ?? 0).toFixed(2),
      valorVenda: produto.valorVenda?.toFixed(2),
      lucro: produto.lucro?.toFixed(2),
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(blob, "estoque.xlsx");
};

  const produtosFiltrados = produtos.filter((produto) => {
    const termo = termoBusca.toLowerCase();
    return (
      produto.nome?.toLowerCase().includes(termo) ||
      String(produto.codigo).includes(termo)
    );
  });

  return (
    <div className="container">
   <div className="header">
  <div className="barra-acoes">

    {/* Botão voltar à esquerda */}
    <div className="coluna-esquerda">
      <button className="btn back" onClick={() => navigate("/painel")}>
        ⬅ Voltar ao Painel
      </button>
    </div>

    {/* Botões ao centro */}
    <div className="coluna-centro">
      <button className="btn blue" onClick={() => navigate("/cadastro")}>Incluir</button>
      <button className="btn gray" onClick={() => {
        if (!produtoSelecionado) return alert("Selecione um produto para alterar");
        navigate(`/editar/${produtoSelecionado}`);
      }}>Alterar</button>
      <button className="btn red" onClick={() => {
        if (!produtoSelecionado) return alert("Selecione um produto para excluir");
        navigate(`/excluir/${produtoSelecionado}`);
      }}>Excluir</button>
      <button className="btn gray" onClick={() => navigate("/inventario")}>
        Iniciar Inventário
      </button>
      <button className="btn green" onClick={exportarExcel}>
  Exportar Excel
</button>
    </div>

    {/* Campo de busca à direita */}
    <div className="coluna-direita">
      <input
        type="text"
        placeholder="Buscar produto..."
        value={termoBusca}
        onChange={(e) => setTermoBusca(e.target.value)}
        className="barra-pesquisa"
      />
    </div>
  </div>
</div>



      <table className="product-table">
        <thead>
          <tr>
            <th>Código do produto</th>
            <th>Descrição do produto</th>
            <th>Valor Unitário</th>
            <th>Quantidade em estoque</th>
            <th>Valor em estoque</th>
            <th>Valor de venda</th>
            <th>Lucro sobre o produto</th>
          </tr>
        </thead>
        <tbody>
          {produtosFiltrados.map((produto) => (
            <tr
              key={produto.codigo}
              onClick={() => setProdutoSelecionado(produto.codigo)}
              className={produtoSelecionado === produto.codigo ? "selected-row" : ""}
              style={{ cursor: "pointer" }}
            >
              <td>{produto.codigo}</td>
              <td>{produto.nome}</td>
              <td>R$ {(produto.preco ?? 0).toFixed(2)}</td>
              <td>{produto.estoque}</td>
              <td>R$ {((produto.preco ?? 0) * (produto.estoque ?? 0)).toFixed(2)}</td>
              <td>R$ {(produto.valorVenda ?? 0).toFixed(2)}</td>
              <td>R$ {(produto.lucro ?? 0).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
