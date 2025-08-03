import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

export default function Inventario() {
  const navigate = useNavigate();
  const [modo, setModo] = useState("geral");
  const [codigos, setCodigos] = useState("");
  const [produtos, setProdutos] = useState([]);
  const [impresso, setImpresso] = useState(false);
  const [bloqueado, setBloqueado] = useState(false); // 🔒 Bloqueio do fluxo

  const handleIniciar = () => {
    let url = "http://localhost:3000/produtos";

    if (modo === "parcial" && codigos.trim() !== "") {
      const codigosParam = codigos.split(",").map(c => c.trim()).join(",");
      url = `http://localhost:3000/produtos?codigos=${encodeURIComponent(codigosParam)}`;
    }

    fetch(url)
      .then(res => res.json())
      .then(data => {
        setProdutos(data);
        setImpresso(false);
        setBloqueado(true); // 🔒 Após gerar a lista, bloqueia o fluxo
      })
      .catch(err => {
        console.error("Erro ao buscar produtos:", err);
        alert("Erro ao buscar produtos");
      });
  };

  const handleImprimir = () => {
    window.print();
    setImpresso(true);
  };

  const handleLancar = () => {
    navigate("/lancar-inventario", { state: { produtos } });
  };

  return (
    <div className="container">
      <div className="header no-print">
        <div className="top-bar-buttons">
          <button className="btn blue" onClick={handleIniciar} disabled={bloqueado}>
            Gerar Lista
          </button>

          <button className="btn green" onClick={handleImprimir} disabled={!produtos.length}>
            Imprimir
          </button>

          <button
            className="btn back"
            onClick={() => navigate("/Estoque")}
            disabled={bloqueado}
          >
            Voltar
          </button>
        </div>
        <div className="logo">Inventário</div>
      </div>

      {!bloqueado && (
        <div className="form-inline no-print">
          <div className="form-group">
            <label>Modo de Inventário:</label>
            <select value={modo} onChange={(e) => setModo(e.target.value)}>
              <option value="geral">Inventário Geral</option>
              <option value="parcial">Selecionar produtos por código</option>
            </select>
          </div>

          {modo === "parcial" && (
            <div className="form-group">
              <label>Informe os códigos separados por vírgula:</label>
              <input
                type="text"
                value={codigos}
                onChange={(e) => setCodigos(e.target.value)}
                placeholder="Ex: 123,456,789"
              />
            </div>
          )}
        </div>
      )}

      {produtos.length > 0 && (
        <>
          <table className="product-table" style={{ marginTop: "20px" }}>
            <thead>
              <tr>
                <th>Código do produto</th>
                <th>Descrição do produto</th>
                <th>Quantidade física</th>
              </tr>
            </thead>
            <tbody>
              {produtos.map(produto => (
                <tr key={produto.codigo}>
                  <td>{produto.codigo}</td>
                  <td>{produto.nome}</td>
                  <td>______________________</td>
                </tr>
              ))}
            </tbody>
          </table>

          {impresso && (
            <div className="no-print" style={{ marginTop: "20px" }}>
              <button className="btn blue" onClick={handleLancar}>Lançar Quantidades</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
