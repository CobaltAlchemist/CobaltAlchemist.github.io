if (["dark", "light", "system"].indexOf(localStorage.getItem("theme")) === -1) {
    localStorage.setItem("theme", "system");
}
const savedTheme = localStorage.getItem("theme");
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
let initialTheme = savedTheme;
if (initialTheme === null || initialTheme === "system") {
    initialTheme = systemPrefersDark ? "dark" : "light";
}
document.documentElement.setAttribute("data-theme", initialTheme);
const rotation = {
    "dark": "light",
    "light": "system",
    "system": "dark"
}
const icon = {
    "dark": "fa-solid fa-moon",
    "light": "fa-solid fa-sun",
    "system": "fa-solid fa-circle-half-stroke"
}
document.addEventListener("DOMContentLoaded", () => {
    const themeToggle = document.querySelector(".theme-toggle");
    if (themeToggle) {
        const showTheme = (name) => {
            themeToggle.innerHTML = '<i class="' + icon[name] + '"></i>';
            themeToggle.title = "Theme: " + name;
        };
        themeToggle.addEventListener("click", () => {
            const current = localStorage.getItem("theme") || "system";
            const next = rotation[current];
            const newTheme = next === "system" ? (systemPrefersDark ? "dark" : "light") : next;
            document.documentElement.setAttribute("data-theme", newTheme);
            localStorage.setItem("theme", next);
            showTheme(next);
        });
        showTheme(savedTheme);
    }
});