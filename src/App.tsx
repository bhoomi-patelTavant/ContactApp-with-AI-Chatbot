import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import { lazy, Suspense, useState } from "react";
import CssBaseline from '@mui/material/CssBaseline';
import { Spinner } from "./components/spinner/Spinner";

const Navbar = lazy(() => import('./components/NavBar/NavBar'));
const Login = lazy(() => import('./pages/Login'));
const SignUp = lazy(() => import('./pages/SignUp'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const Footer = lazy(() => import('./components/Footer/Footer'));
const VoiceAssistant = lazy(() => import('./pages/MiTeams'));

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => sessionStorage.getItem("isLoggedIn") === "true");

  const handleAuthChange = (value: boolean) => {
    sessionStorage.setItem("isLoggedIn", String(value));
    setIsLoggedIn(value);
  };

  return (
    <>
      <CssBaseline />
      <Navbar isLoggedIn={isLoggedIn} onLogout={() => handleAuthChange(false)} />
      <main className="app-main">
        <Suspense fallback={<Spinner show={true} message="" />}>
          <Routes>
            <Route
              path="/"
              element={
                isLoggedIn ? <Dashboard /> : <Navigate to="/login" replace />
              }
            />
            <Route path="/login" element={<Login onLogin={() => handleAuthChange(true)} />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/contacts" element={<Dashboard />} />
            <Route path="/about" element={<About />} />
            <Route path="/profile" element={isLoggedIn ? <Profile /> : <Navigate to="/login" replace />} />
            <Route path="/miTeams" element={isLoggedIn ? <VoiceAssistant /> : <Navigate to="/login" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense >
      </main>

      <Footer isLoggedIn={isLoggedIn} />

    </>
  );
}

export default App;