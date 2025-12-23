import { BrowserRouter, Routes, Route } from "react-router-dom";
import IndiaLayout from "./pages/IndiaLayout";

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<IndiaLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
