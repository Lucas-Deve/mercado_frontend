import { useLocation, useNavigate } from "react-router-dom";

export default function ResultadoInventario() {
  const location = useLocation();
  const navigate = useNavigate();
  const diferencas = location.state?.diferencas || [];

  const ajustarInventario = async () => {
    try {
      await fetch("http://localhost:3000/ajustar-inventario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          produtos: diferencas.map((item) => ({
            codigo: item.codigo,
            estoqueFisico: item.estoqueFisico,
          })),
        }),
      });

      await fetch("http://localhost:3000/bloquear-vendas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bloqueado: false }),
      });

      alert("Inventário ajustado com sucesso!");
      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Erro ao ajustar inventário");
    }
  };

  const finalizarSemAjustes = async () => {
    try {
      await fetch("http://localhost:3000/bloquear-vendas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bloqueado: false }),
      });

      alert("Inventário finalizado sem ajustes.");
      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Erro ao finalizar inventário");
    }
  };

  // ✅ Função para gerar o balanço em PDF
  const gerarBalancoEstoque = () => {
    const totalItens = diferencas.length;
    const divergentes = diferencas.filter((d) => d.diferenca !== 0).length;

    const totalAntes = diferencas.reduce(
      (soma, item) => soma + item.estoqueAtual * item.preco,
      0
    );
    const totalApos = diferencas.reduce(
      (soma, item) => soma + item.estoqueFisico * item.preco,
      0
    );

    const diferencaValor = totalApos - totalAntes;
    const dataAtual = new Date().toLocaleDateString("pt-BR");

    const html = `
      <html>
        <head>
          <title>Balanço de Estoque</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 30px; }
            h1 { text-align: center; margin-bottom: 5px; }
            .data { text-align: center; margin-bottom: 40px; color: #666; }
            .linha { margin-bottom: 12px; font-size: 18px; }
            .valor { font-weight: bold; color: #333; }
          </style>
        </head>
        <body>
          <h1>Balanço de Estoque</h1>
          <div class="data">Data: ${dataAtual}</div>
          <div class="linha">Foram contados: <span class="valor">${totalItens}</span> itens</div>
          <div class="linha">Itens com divergência: <span class="valor">${divergentes}</span></div>
          <div class="linha">Valor total em estoque <u>sem ajuste</u>: <span class="valor">R$ ${totalAntes.toFixed(2)}</span></div>
          <div class="linha">Valor total em estoque <u>após ajuste</u>: <span class="valor">R$ ${totalApos.toFixed(2)}</span></div>
          <div class="linha">Diferença de valor após ajuste: <span class="valor">R$ ${diferencaValor.toFixed(2)}</span></div>
        </body>
      </html>
    `;

    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
    win.print();
  };

  return (
    <div className="container">
      <h2>Divergências do Inventário</h2>

      {diferencas.length === 0 ? (
        <p>Nenhuma divergência encontrada.</p>
      ) : (
        <>
          <table className="product-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Descrição</th>
                <th>Estoque Atual</th>
                <th>Quantidade Física</th>
                <th>Diferença</th>
                <th>Preço</th>
                <th>Valor Venda</th>
                <th>Lucro</th>
              </tr>
            </thead>
            <tbody>
              {diferencas.map((item) => (
                <tr key={item.codigo}>
                  <td>{item.codigo}</td>
                  <td>{item.nome}</td>
                  <td>{item.estoqueAtual}</td>
                  <td>{item.estoqueFisico}</td>
                  <td
                    style={{
                      color: item.diferenca !== 0 ? "red" : "black",
                      fontWeight: item.diferenca !== 0 ? "bold" : "normal",
                    }}
                  >
                    {item.diferenca}
                  </td>
                  <td>R$ {item.preco.toFixed(2)}</td>
                  <td>R$ {item.valorVenda.toFixed(2)}</td>
                  <td>R$ {item.lucro.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ marginTop: "20px" }}>
            <button className="btn blue" onClick={ajustarInventario}>
              Ajustar Inventário
            </button>

            <button
              className="btn gray"
              style={{ marginLeft: "10px" }}
              onClick={finalizarSemAjustes}
            >
              Finalizar Sem Ajustes
            </button>

            <button
              className="btn green"
              style={{ marginLeft: "10px" }}
              onClick={gerarBalancoEstoque}
            >
              Balanço Estoque
            </button>
          </div>
        </>
      )}
    </div>
  );
}
