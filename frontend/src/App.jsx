import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import QuizPlayPage from "./pages/QuizPlayPage";
import ResultPage from "./pages/ResultPage";
import AdminStoryUploadPage from "./pages/AdminStoryUploadPage"; // ⬅️ baru

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/quiz/:storyId" element={<QuizPlayPage />} />
        <Route path="/result" element={<ResultPage />} />
        {/* Halaman admin upload cerita */}
        <Route path="/admin/stories" element={<AdminStoryUploadPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
