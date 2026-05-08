import React from "react";
import { BrowserRouter,Routes,Route } from "react-router-dom";
import Home from "./pages/Home"
import Chatbot from "./pages/Chatbot"
function App() {
  return (
    <div>
      <BrowserRouter>
      <Routes>
        
        <Route path="/" element={<Home/>}/>
        <Route path="/chatbot" element={<Chatbot />} />
      </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
