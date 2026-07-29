export function setupUserMenu(user, onLogout) {
  const menu = document.querySelector(".user-menu");
  if (!menu || !user) return;

  const name = user.displayName || "Pengguna";
  const button = menu.querySelector(".user-menu-button");
  menu.hidden = false;
  menu.querySelector(".user-avatar").textContent = name.charAt(0).toUpperCase();
  menu.querySelector(".user-menu-name").textContent = name.split(" ")[0];
  menu.querySelector(".dropdown-name").textContent = name;
  menu.querySelector(".dropdown-email").textContent = user.email || "";

  button.addEventListener("click", event => {
    event.stopPropagation();
    const open = menu.classList.toggle("open");
    button.setAttribute("aria-expanded", String(open));
  });

  menu.querySelector("[data-logout]").addEventListener("click", onLogout);
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) {
      menu.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
    }
  });
}
