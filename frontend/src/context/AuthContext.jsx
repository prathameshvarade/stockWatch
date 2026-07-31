import { createContext, useContext, useEffect, useState } from "react";

import { getCurrentUser } from "../services/userService";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    localStorage.getItem("access_token")
  );

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!token;

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();

        setUser(currentUser);
      } catch (error) {
        console.error(error);

        localStorage.removeItem("access_token");

        setToken(null);

        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [token]);

  const login = (accessToken) => {
    localStorage.setItem("access_token", accessToken);

    setToken(accessToken);
  };

  const logout = () => {
    localStorage.removeItem("access_token");

    setToken(null);

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}