import { useCallback, useState } from "react";
import instance from "../services/api-client";

type AuthUser = {
  id: string;
  email: string;
  name: string;
};

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);

  const getUser = useCallback(async () => {
    try {
      const response = await instance.get<{ user: AuthUser }>("/user");
      setUser(response.data.user);
      return response.data.user;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  return { user, getUser };
}
