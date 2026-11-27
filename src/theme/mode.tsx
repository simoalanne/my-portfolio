import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useMessages } from "@/i18n/use-messages";

const script = `(function () {
  try {
    var mode = localStorage.getItem("mode");
    if (mode === "dark" || (!mode && matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
})();`;

export function ModeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

export function ModeToggle() {
  const t = useMessages();
  return (
    <Button variant="ghost" size="icon" aria-label={t.toggleMode} data-mode-toggle>
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
    </Button>
  );
}
