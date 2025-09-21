import { BrowserRouter,Routes, Route } from "react-router-dom";
import LandingPage from "./landing_pages/first_landing_page";
import Auth from "./components/userAuthentication";
import AdminDashboard from "./landing_pages/admin_dashboard";
import ResidentDashboard from "./landing_pages/user_dashboard";



function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/user_authentication" element={<Auth />} />
      <Route path="/admin_dashboard" element={<AdminDashboard />} />
      <Route path="/user_dashboard" element={<ResidentDashboard />} />
    </Routes>
    </BrowserRouter>
  );
}

export default App;
