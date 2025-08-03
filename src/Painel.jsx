import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaCashRegister, FaWarehouse, FaChartLine } from "react-icons/fa";
import styles from "./Painel.module.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function Painel() {
  const navigate = useNavigate();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [nome, setNome] = useState("");
  const [senha, setSenha] = useState("");
  const [tipo, setTipo] = useState("");
  const [usuarios, setUsuarios] = useState([]);

  // Carregar usuários já cadastrados quando abrir modal
  useEffect(() => {
    if (mostrarModal) carregarUsuarios();
  }, [mostrarModal]);

  const carregarUsuarios = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/usuarios`);
      if (!response.ok) throw new Error("Erro ao carregar usuários");
      const data = await response.json();
      setUsuarios(data);
    } catch (error) {
      console.error("Erro ao carregar usuários:", error);
    }
  };

  const cadastrarUsuario = async () => {
    if (!nome || !senha || !tipo) {
      alert("Preencha todos os campos");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/usuarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, senha, tipo }),
      });

      if (!response.ok) throw new Error("Erro ao salvar usuário");

      alert("Usuário cadastrado com sucesso!");
      setNome("");
      setSenha("");
      setTipo("");
      carregarUsuarios(); // atualiza a lista
    } catch (error) {
      console.error(error);
      alert("Erro ao cadastrar usuário");
    }
  };

  const excluirUsuario = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir este usuário?")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Erro ao excluir");

      carregarUsuarios(); // atualiza a lista
    } catch (error) {
      console.error("Erro ao excluir usuário:", error);
      alert("Erro ao excluir usuário");
    }
  };

  return (
    <div
      style={{
        textAlign: "center",
        background: "linear-gradient(to bottom, #59c28c 50%,#00a650 50%)",
        minHeight: "100vh",
        paddingTop: "5px",
      }}
    >
      <h1 style={{ color: "white", fontSize: "75px", marginBottom: "20px" }}>Painel do Administrador</h1>
      <h2 style={{ color: "white", fontSize: "22px", marginBottom: "40px" }}>Selecione uma das opções</h2>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "40px",
          flexWrap: "wrap",
          paddingTop: "55px",
        }}
      >
        <div onClick={() => setMostrarModal(true)} style={cardStyle}>
          <FaUser size={50} style={iconStyle} />
          <p>Adicionar Operador / Administrador</p>
        </div>

        <div onClick={() => navigate("/venda")} style={cardStyle}>
          <FaCashRegister size={50} style={iconStyle} />
          <p>Abrir Caixa</p>
        </div>

        <div onClick={() => navigate("/estoque")} style={cardStyle}>
          <FaWarehouse size={50} style={iconStyle} />
          <p>Abrir Estoque</p>
        </div>

        <div onClick={() => navigate("/financeiro")} style={cardStyle}>
          <FaChartLine size={50} style={iconStyle} />
          <p>Abrir Financeiro</p>
        </div>
      </div>

      {mostrarModal && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <h3>Novo Usuário</h3>

            <label>Nome:</label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Digite o nome"
            />

            <label>Senha:</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite a senha"
            />

            <label>Tipo de Usuário:</label>
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="">Selecione</option>
              <option value="operador">Operador</option>
              <option value="admin">Administrador</option>
            </select>

            <div className={styles.modalButtons}>
              <button onClick={cadastrarUsuario}>Salvar</button>
              <button onClick={() => setMostrarModal(false)}>Fechar</button>
            </div>

            <hr style={{ margin: "20px 0" }} />
            <h4>Usuários cadastrados:</h4>
            <ul style={{ maxHeight: "200px", overflowY: "auto", paddingLeft: 0 }}>
              {usuarios.map((usuario) => (
                <li
                  key={usuario.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "5px",
                  }}
                >
                  <span>
                    {usuario.nome} ({usuario.tipo})
                  </span>
                  <button
                    onClick={() => excluirUsuario(usuario.id)}
                    style={{
                      backgroundColor: "red",
                      color: "white",
                      border: "none",
                      borderRadius: "5px",
                      padding: "4px 8px",
                      cursor: "pointer",
                    }}
                  >
                    Excluir
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

const cardStyle = {
  backgroundColor: "#0a9b56",
  color: "white",
  width: "180px",
  height: "150px",
  borderRadius: "10px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  cursor: "pointer",
  boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
  transition: "background 0.3s",
  fontWeight: "bold",
  fontSize: "14px",
};

const iconStyle = {
  marginBottom: "10px",
};
