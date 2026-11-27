export function toggleMode() {
  const root = document.documentElement;
  const dark = !root.classList.contains("dark");
  const apply = () => {
    root.classList.toggle("dark", dark);
    localStorage.setItem("mode", dark ? "dark" : "light");
  };
  if (
    !("startViewTransition" in document) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    apply();
  else document.startViewTransition(apply);
}
