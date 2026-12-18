const form = document.querySelector("[data-demo-form]");

if (form) {
    const sector = form.elements.namedItem("sector");
    for (const link of document.querySelectorAll("[data-demo-interest]")) {
        link.addEventListener("click", () => {
            sector.value = link.dataset.demoInterest;
        });
    }

    const url = new URL(location.href);
    if (url.searchParams.get("request") === "received") {
        const confirmation = form.querySelector("[data-demo-confirmation]");
        confirmation.hidden = false;
        confirmation.focus();
        url.searchParams.delete("request");
        history.replaceState(null, "", url);
    }
}
