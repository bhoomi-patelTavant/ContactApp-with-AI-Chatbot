import { useNavigate } from "react-router-dom";
import { useState } from "react";
import AuthForm from "../components/auth/AuthForm";
import { useRoleStore } from "../store/store";
import { loginUser } from "../services/userService";

interface LoginProps {
    onLogin: () => void;
}

function Login({ onLogin }: LoginProps) {
    const [form, setForm] = useState({
        username: "",
        password: "",
    });
    const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    //const { setUserRole } = useUserRoleContext();
    const setUserDetails = useRoleStore((state) => state.setUserDetails);
    const setProfilePhoto = useRoleStore((state) => state.setProfilePhoto);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const loginBody = {
            "username": form.username,
            "password": form.password
        }
        setLoading(true);
        try {
            const response = await loginUser(loginBody);
            if (response.status !== 200) {
                setAlert({ type: "error", message: response.message || "Login failed" });
                return;
            }
            setUserDetails({
                username: response?.data?.username,
                email: response?.data?.email,
                userRole: response?.data?.user_role || "user",
                userId: response?.data?.id || 0,
            });
            setProfilePhoto(response?.data?.profile_image || null);
            sessionStorage.setItem("isLoggedIn", "true");
            setAlert({ type: "success", message: "Login successful" });
            onLogin();
            navigate("/contacts");

        } catch (loginError: any) {
            const errorMessage =
                loginError?.error ||
                loginError?.response?.data?.message ||
                loginError?.message ||
                "Login failed";

            sessionStorage.setItem("isLoggedIn", "false");
            setAlert({ type: "error", message: errorMessage });
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthForm
            mode="login"
            form={form}
            onChange={handleChange}
            onSubmit={handleSubmit}
            alert={alert}
            footerLinkTo="/signup"
            showRememberMe
            isLoading={loading}
        />
    );
}

export default Login;