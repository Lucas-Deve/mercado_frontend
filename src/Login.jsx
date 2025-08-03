import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import logo from "/src/assets/logo.png";

export default function Login() {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL; // pega URL da variável de ambiente

  const handleLogin = async () => {
    if (!usuario || !senha) {
      alert("Preencha usuário e senha");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: usuario, senha }),
      });

      if (!response.ok) {
        alert("Usuário ou senha inválidos");
        return;
      }

      const data = await response.json();

      if (data.tipo === "admin") {
        navigate("/Painel");
      } else if (data.tipo === "operador") {
        localStorage.setItem("usuarioLogado", usuario);
        navigate("/venda");
      } else {
        alert("Tipo de usuário não reconhecido");
      }
    } catch (error) {
      console.error("Erro ao fazer login:", error);
      alert("Erro ao conectar com o servidor");
    }
  };

  return (
    <div className="login-container">
      <img src={logo} alt="Logo Quebra Galho" className="logo" />
      <p className="slogan">Aqui você encontra de Tudo!</p>

      <div className="input-group">
        <span className="icon">👤</span>
        <input
          type="text"
          placeholder="Usuário"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
        />
      </div>

      <div className="input-group">
        <span className="icon">🔒</span>
        <input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
      </div>

      <button className="btn-login" onClick={handleLogin}>
        Entrar
      </button>
    </div>
  );
}
