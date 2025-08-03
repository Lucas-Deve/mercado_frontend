import React, { useState, useEffect } from "react";
import styles from "./venda.module.css";
import logo from "./assets/logo.png";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function Venda() {
  const [codigo, setCodigo] = useState("");
  const [itens, setItens] = useState([]);
  const [total, setTotal] = useState(0);
  const [bloqueado, setBloqueado] = useState(false);
  const [modalPagamentoAberto, setModalPagamentoAberto] = useState(false);
  const [operador, setOperador] = useState("Admin");
  const navigate = useNavigate();
  const [modalCancelarAberto, setModalCancelarAberto] = useState(false); // Estado para abrir/fechar modal cancelar item
  const [codigoCancelar, setCodigoCancelar] = useState(""); // Estado para o código digitado no modal cancelar
  

  // Função para confirmar o pagamento e finalizar a venda
  function confirmarPagamento(forma) {
    console.log("Pagamento por:", forma);
    alert(`Pagamento realizado por: ${forma}`);
    finalizarVenda();  // Finaliza a venda após confirmar pagamento
    setModalPagamentoAberto(false);
  }

  function itemComEstoqueInsuficiente() {
    return itens.find(item => item.quantidade > (item.estoque ?? 9999)) || null;
  }

  function confirmarCancelarItem() {
  if (itens.length === 0) {
    alert("Nenhum produto na lista!");
    setModalCancelarAberto(false);
    return;
  }

  const index = itens.findIndex(item => item.codigo === codigoCancelar.trim());

  if (index === -1) {
    alert("Código não encontrado na lista de produtos.");
    return;
  }

  setItens((prevItens) => {
    const novosItens = [...prevItens];
    if (novosItens[index].quantidade > 1) {
      novosItens[index] = {
        ...novosItens[index],
        quantidade: novosItens[index].quantidade - 1,
        subtotal: (novosItens[index].quantidade - 1) * novosItens[index].valor,
      };
    } else {
      novosItens.splice(index, 1);
    }
    setTotal(novosItens.reduce((acc, item) => acc + item.subtotal, 0));
    return novosItens;
  });

  setCodigoCancelar("");
  setModalCancelarAberto(false);
}

  useEffect(() => {
    const verificarBloqueio = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/status-vendas`);
        if (!response.ok) throw new Error("Erro ao verificar bloqueio");
        const data = await response.json();
        setBloqueado(data.bloqueado);
      } catch (error) {
        console.error(error);
        setBloqueado(false);
      }
    };
    verificarBloqueio();
  }, []);

  const buscarEAdicionarProduto = async (codigoDigitado) => {
    try {
      const response = await fetch(`${API_BASE_URL}/produtos/${codigoDigitado}`);
      if (!response.ok) throw new Error("Produto não encontrado");
      const produto = await response.json();

      const produtoFormatado = {
        codigo: produto.codigo || produto.id || produto.sku || codigoDigitado,
        descricao: produto.descricao || produto.nome || produto.title || "Sem descrição",
        valor: Number(produto.valor || produto.preco || produto.price || 0),
        estoque: produto.estoque ?? 9999, // Ajuste para validar estoque
      };

      setItens((prevItens) => {
        const existe = prevItens.find((item) => item.codigo === produtoFormatado.codigo);
        if (existe) {
          return prevItens.map((item) =>
            item.codigo === produtoFormatado.codigo
              ? {
                ...item,
                quantidade: item.quantidade + 1,
                subtotal: (item.quantidade + 1) * produtoFormatado.valor,
                estoque: produtoFormatado.estoque,
              }
              : item
          );
        } else {
          return [...prevItens, { ...produtoFormatado, quantidade: 1, subtotal: produtoFormatado.valor }];
        }
      });

      setTotal((prevTotal) => prevTotal + produtoFormatado.valor);
      setCodigo("");
    } catch (error) {
      console.error("Erro ao adicionar produto:", error);
      alert("Produto não encontrado");
    }
  };

  const cancelarProduto = () => {
    const index = itens.findIndex((item) => item.codigo === codigoCancelar);
    if (index === -1) {
      alert("Produto não encontrado na lista!");
      return;
    }

    setItens((prevItens) => {
      const novosItens = [...prevItens];
      if (novosItens[index].quantidade > 1) {
        novosItens[index] = {
          ...novosItens[index],
          quantidade: novosItens[index].quantidade - 1,
          subtotal:
            (novosItens[index].quantidade - 1) * novosItens[index].valor,
        };
      } else {
        novosItens.splice(index, 1);
      }
      setTotal(novosItens.reduce((acc, item) => acc + item.subtotal, 0));
      return novosItens;
    });

    setCodigoCancelar("");
    setModalCancelarAberto(false);
  };


  // Função para validar estoque antes de abrir modal
  function temEstoqueInsuficiente() {
    return itens.some(item => item.quantidade > (item.estoque ?? 9999));
  }

  const finalizarVenda = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ajustar-estoque`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itens }),
      });
      if (!response.ok) throw new Error("Erro ao ajustar estoque");

      await fetch(`${API_BASE_URL}/vendas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itens, total }),
      });

      alert("Venda finalizada e estoque atualizado!");
      imprimirVenda();
      setItens([]);
      setTotal(0);
    } catch (error) {
      console.error(error);
      alert("Erro ao finalizar venda");
    }
  };

  const imprimirVenda = () => {
    console.log("Imprimir venda:", itens);
  };

  const sair = () => {
    navigate("/");
  };

  return (
    <div className={styles.vendaContainer}>
      {bloqueado && (
        <div
          style={{
            backgroundColor: "#ffcccc",
            color: "#900",
            padding: "10px",
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: "15px",
            borderRadius: "5px",
          }}
        >
          Vendas temporariamente bloqueadas devido ao inventário. Por favor aguarde.
        </div>
      )}

      <div className={styles.sidebar}>
        <img src={logo} alt="Logo" className={styles.logo} />

        <div className={styles.inputGroup}>
          <label>Código:</label>
          <input
            type="text"
            placeholder="Bipe o código"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !bloqueado) {
                e.preventDefault();
                buscarEAdicionarProduto(codigo);
              }
            }}
            disabled={bloqueado}
          />
        </div>

        <div className={styles.buttons}>
          <button
            className={styles.cancel}
            onClick={() => {
              if (itens.length === 0) {
                alert("Nenhum produto na lista!");
              } else {
                setModalCancelarAberto(true);
              }
            }}
            disabled={bloqueado}
          >
            ❌ Cancelar item
          </button>
          <button
            className={styles.finalize}
            onClick={() => {
              if (itens.length === 0) {
                alert("Nenhum produto adicionado!");
                return;
              }
              const itemProblema = itemComEstoqueInsuficiente();
              if (itemProblema) {
                alert(`Estoque insuficiente para o produto: ${itemProblema.descricao}`);
                return;
              }
              setModalPagamentoAberto(true);
            }}
          >
            ✅ Finalizar Venda
          </button>
          <button className={styles.sair} onClick={sair}>
            🚪 Sair
          </button>
        </div>
      </div>

      <div className={styles.mainArea}>
        <div className={styles.header}>Caixa Livre</div>

        <table className={styles.table}>
          <thead>
            <tr>
              <th>Código</th>
              <th>Descrição</th>
              <th>QTD</th>
              <th>Valor unit.</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((item, index) => (
              <tr key={index}>
                <td>{item.codigo}</td>
                <td>{item.descricao}</td>
                <td>
                  <input
                    type="number"
                    value={item.quantidade}
                    onChange={(e) => {
                      const novaQuantidade = parseInt(e.target.value, 10) || 1;
                      if (novaQuantidade > (item.estoque ?? 9999)) {
                        alert("Estoque insuficiente");
                        return;
                      }
                      const novosItens = itens.map((i) =>
                        i.codigo === item.codigo
                          ? {
                            ...i,
                            quantidade: novaQuantidade,
                            subtotal: novaQuantidade * Number(i.valor),
                          }
                          : i
                      );
                      setItens(novosItens);
                      setTotal(novosItens.reduce((acc, i) => acc + i.subtotal, 0));
                    }}
                    disabled={bloqueado}
                    style={{ width: "50px" }}
                  />
                </td>
                <td>{Number(item.valor).toFixed(2)}</td>
                <td>{Number(item.subtotal).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={styles.footer}>
          <div className={styles.totalArea}>
            <span>Total:</span>
            <input value={total.toFixed(2)} readOnly />
          </div>
          <div className={styles.operator}>Operador: {operador}</div>
        </div>
      </div>

      {modalPagamentoAberto && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
          onClick={() => setModalPagamentoAberto(false)}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "30px",
              borderRadius: "8px",
              width: "320px",
              boxShadow: "0 0 10px rgba(0,0,0,0.3)",
              display: "flex",
              textAlign: "center",
              flexDirection: "column",
              gap: "15px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Selecione a forma de pagamento</h2>
            <button
              onClick={() => confirmarPagamento("dinheiro")}
              style={{
                padding: "5px",
                borderRadius: "5px",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              Dinheiro
            </button>
            <button
              onClick={() => confirmarPagamento("credito")}
              style={{
                padding: "5px",
                borderRadius: "5px",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              Crédito
            </button>
            <button
              onClick={() => confirmarPagamento("debito")}
              style={{
                padding: "5px",
                borderRadius: "5px",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              Débito
            </button>
            <button
              onClick={() => confirmarPagamento("pix")}
              style={{
                padding: "5px",
                borderRadius: "5px",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              Pix
            </button>
            <button
              onClick={() => setModalPagamentoAberto(false)}
              style={{
                padding: "5px",
                borderRadius: "5px",
                fontSize: "14px",
                cursor: "pointer",
                backgroundColor: "#FF0000",
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
      {modalCancelarAberto && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
          onClick={() => setModalCancelarAberto(false)}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "30px",
              borderRadius: "8px",
              width: "320px",
              boxShadow: "0 0 10px rgba(0,0,0,0.3)",
              display: "flex",
              textAlign: "center",
              flexDirection: "column",
              gap: "15px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Bipe o código do produto que deseja cancelar</h2>
            <input
              type="text"
              value={codigoCancelar}
              onChange={(e) => setCodigoCancelar(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  confirmarCancelarItem();
                }
              }}
              autoFocus
              style={{
                padding: "8px",
                fontSize: "14px",
                borderRadius: "5px",
                border: "1px solid #ccc",
                marginBottom: "10px",
              }}
            />
            <button
              onClick={confirmarCancelarItem}
              style={{
                padding: "5px",
                borderRadius: "5px",
                fontSize: "14px",
                cursor: "pointer",
                backgroundColor: "#5cb85c",
                color: "white",
                border: "none",
                fontWeight: "bold",
              }}
            >
              Confirmar Cancelamento
            </button>
            <button
              onClick={() => setModalCancelarAberto(false)}
              style={{
                padding: "5px",
                borderRadius: "5px",
                fontSize: "14px",
                cursor: "pointer",
                backgroundColor: "#FF0000",
                color: "white",
                border: "none",
                marginTop: "10px",
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
