import { ScriptOnce } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";
import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { useMessages } from "@/i18n/use-messages";

// Runs before hydration so the first paint already has the right mode.
const script = `(function () {
  try {
    var mode = localStorage.getItem("mode");
    if (mode === "dark" || (!mode && matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
})();`;

export function ModeScript() {
  return <ScriptOnce>{script}</ScriptOnce>;
}

function toggle() {
  const root = document.documentElement;
  const dark = !root.classList.contains("dark");
  const apply = () => {
    root.classList.toggle("dark", dark);
    localStorage.setItem("mode", dark ? "dark" : "light");
  };
  // Firefox only has startViewTransition since 144 (Oct 2025); drop the check once older versions no longer matter.
  if (
    !("startViewTransition" in document) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    apply();
  else document.startViewTransition(apply);
}

// Both icons render on the server; CSS picks one, so there's no hydration mismatch.
export function ModeToggle(props: ComponentProps<typeof Button>) {
  const t = useMessages();
  return (
    <Button variant="ghost" size="icon" aria-label={t.toggleMode} onClick={toggle} {...props}>
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
    </Button>
  );
}
