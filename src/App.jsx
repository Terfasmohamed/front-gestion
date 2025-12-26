import React from 'react'
import Entrées from '../comonents/enrées.jsx';
import Navbar from '../comonents/navbar.jsx';
import Employes from '../comonents/employés.jsx';
import Bons from '../comonents/bons.jsx';
import Statistiques from '../comonents/statistiques.jsx';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';


    function App() {
      return (
        <Router>
          <Navbar />
          <Routes>
            <Route path="/" element={<Entrées />} />
            <Route path="/entrees" element={<Entrées />} />
            <Route path="/employes" element={<Employes />} />
            <Route path="/achats" element={<Bons />} />
            <Route path="/statistiques" element={<Statistiques />} />
          </Routes>
        </Router>
      )
    }

export default App
