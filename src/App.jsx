import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// IMPORTS DAS SUAS TELAS
import Login from "./Login.jsx";
import Cadastro from "./Cadastro.jsx";
import Editar from "./Editar.jsx";
import Excluir from "./Excluir.jsx";
import Inventario from "./Inventario.jsx";
import LancarInventario from "./LancarInventario.jsx";
import ResultadoInventario from "./ResultadoInventario.jsx";
import Estoque from "./Estoque.jsx";
import Venda from "./Venda.jsx";
import Painel from "./Painel.jsx";
import Financeiro from "./Financeiro.jsx";

// COMPONENTE PRINCIPAL COM AS ROTAS
export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/editar/:codigo" element={<Editar />} />
        <Route path="/excluir/:codigo" element={<Excluir />} />
        <Route path="/inventario" element={<Inventario />} />
        <Route path="/lancar-inventario" element={<LancarInventario />} />
        <Route path="/resultado-inventario" element={<ResultadoInventario />} />
        <Route path="/estoque" element={<Estoque />} />
        <Route path="/venda" element={<Venda />} />
        <Route path="/Painel" element={<Painel />} />
        <Route path="/Financeiro" element={<Financeiro />} />
      </Routes>
    </Router>
  );
}

