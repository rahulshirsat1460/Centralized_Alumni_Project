import {
  createContext,
  PropsWithChildren,
  useEffect,
  useMemo,
  useState
} from "react";
import toast from "react-hot-toast";
import api from "../services/api";
import { User } from "../types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (payload: { email: string; password: string; role: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch {
      localStorage.removeItem("alumni-token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (localStorage.getItem("alumni-token")) {
      void refreshUser();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (payload: { email: string; password: string; role: string }) => {
    const { data } = await api.post("/auth/login", payload);
    localStorage.setItem("alumni-token", data.token);
    setUser(data.user);
    toast.success("Login successful");
  };

  const logout = () => {
    localStorage.removeItem("alumni-token");
    setUser(null);
    toast.success("Logged out");
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      refreshUser,
      setUser
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
