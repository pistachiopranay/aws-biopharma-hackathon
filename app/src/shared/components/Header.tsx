import { useLocation } from "react-router";
import { twJoin } from "tailwind-merge";
import { Link } from "wasp/client/router";
import { Icon, type IconName } from "./Icon";

const tabs: { label: string; to: "/" | "/tasks"; icon: IconName }[] = [
  { label: "Congresses", to: "/", icon: "layers" },
  { label: "Tasks", to: "/tasks", icon: "target" },
];

export function Header() {
  const { pathname } = useLocation();

  return (
    <header className="bg-ink-950 sticky top-0 z-10 text-white">
      <div className="flex h-14 w-full items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <Icon name="pulse" className="size-6 text-white" />
          <span className="text-xl tracking-tight">compiler</span>
        </Link>

        <nav>
          <ul className="flex items-center gap-1">
            {tabs.map((tab) => {
              const isActive =
                tab.to === "/" ? pathname !== "/tasks" : pathname === tab.to;
              return (
                <li key={tab.to}>
                  <Link
                    to={tab.to}
                    className={twJoin(
                      "flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium tracking-widest uppercase transition-colors",
                      isActive
                        ? "bg-ink-800 text-white"
                        : "text-white/55 hover:text-white/85",
                    )}
                  >
                    <Icon name={tab.icon} className="size-4" />
                    {tab.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="text-right text-xs leading-tight">
          <div className="font-medium">Medical Affairs</div>
          <div className="text-white/50">Congress planning</div>
        </div>
      </div>
    </header>
  );
}
