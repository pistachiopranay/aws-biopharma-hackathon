import { Outlet } from "react-router";
import "./App.css";
import { Header } from "./shared/components/Header";

export function App() {
  return (
    <main className="bg-surface flex min-h-screen w-full flex-col text-neutral-800">
      <Header />
      <Outlet />
    </main>
  );
}
