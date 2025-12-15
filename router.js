const content = document.getElementById("content");
const links = document.querySelectorAll(".menu a");

const scriptMap = {
    recipes: "recipes.js",
    calculator: "calculator.js"
};

async function loadPage(page) {
    try {
        const response = await fetch(`pages/${page}.html`);
        const html = await response.text();
        content.innerHTML = html;

        links.forEach(a => a.classList.toggle("active", a.dataset.page === page));


        removeCurrentPageScript();


        const scriptFile = scriptMap[page];
        if (scriptFile) {
            loadAndInitScript(scriptFile, page);
        }

        history.pushState({ page }, "", `#${page}`);
    } catch (e) {
        content.innerHTML = "<p>Ошибка загрузки страницы.</p>";
        console.error(e);
    }
}

function removeCurrentPageScript() {
    const existing = document.querySelector('script[data-page-script="true"]');
    if (existing) {
        existing.remove();
    }
}

function loadAndInitScript(scriptFile, page) {
    const already = Array.from(document.scripts).find(s => s.src && s.src.endsWith(scriptFile));
    if (already) {
        callInitForPage(page);
        return;
    }

    const script = document.createElement("script");
    script.src = scriptFile;
    script.setAttribute("data-page-script", "true");
    script.onload = () => {
        callInitForPage(page);
    };
    script.onerror = () => {
        console.error("Не удалось загрузить скрипт страницы:", scriptFile);
    };
    document.body.appendChild(script);
}

function callInitForPage(page) {
    try {
        if (page === "recipes" && typeof window.initRecipesPage === "function") {
            window.initRecipesPage();
        } else if (page === "calculator" && typeof window.initCalculatorPage === "function") {
            window.initCalculatorPage();
        }
    } catch (e) {
        console.error("Ошибка при инициализации страницы", page, e);
    }
}

links.forEach(a => a.addEventListener("click", (ev) => {
    ev.preventDefault();
    loadPage(a.dataset.page);
}));

const start = location.hash.replace("#", "") || "calculator";
loadPage(start);

window.addEventListener("popstate", e => {
    loadPage(e.state?.page || "calculator");
});
