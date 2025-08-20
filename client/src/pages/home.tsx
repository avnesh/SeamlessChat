import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const [, navigate] = useLocation();

  useEffect(() => {
    // All authenticated users are redirected to chat
    navigate("/chat");
  }, [navigate]);

  return null;
}
