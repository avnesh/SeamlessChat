import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const [, navigate] = useLocation();

  useEffect(() => {
    // Redirect to chat page for authenticated users
    navigate("/chat");
  }, [navigate]);

  return null;
}
