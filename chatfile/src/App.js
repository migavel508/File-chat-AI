import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import Home from './pages/Home';
import ExcelPage from './pages/ExcelPage';
import PDFPage from './pages/PDFPage';
import PPTPage from './pages/PPTPage';
import WebPage from './pages/WebPage';
import WordPage from './pages/WordPage';

const App = () => {
  return (
    <Router>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/excel" element={<ExcelPage />} />
        <Route path="/pdf" element={<PDFPage />} />
        <Route path="/ppt" element={<PPTPage />} />
        <Route path="/web" element={<WebPage />} />
        <Route path="/word" element={<WordPage />} />
      </Routes>
    </Router>
  );
};

export default App;
