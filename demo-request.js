const form = document.querySelector("[data-demo-form]");

if (form) {
    const sector = form.elements.namedItem("sector");
    for (const link of document.querySelectorAll("[data-demo-interest]")) {
        link.addEventListener("click", () => {
            sector.value = link.dataset.demoInterest;
        });
    }

    const emailButton = form.querySelector("[data-demo-email]");
    emailButton.hidden = false;
    emailButton.addEventListener("click", () => {
        if (!form.reportValidity()) return;

        const isArabic = document.documentElement.lang === "ar";
        const fields = new FormData(form);
        const pairs = isArabic
            ? [["الاسم", "name"], ["المؤسسة", "institution"], ["بريد العمل", "email"], ["ملاحظات", "message"]]
            : [["Name", "name"], ["Institution", "institution"], ["Work email", "email"], ["Notes", "message"]];
        const body = pairs
            .map(([label, key]) => [label, fields.get(key).trim()])
            .filter(([, value]) => value)
            .map(([label, value]) => `${label} - ${value}`);
        body.splice(3, 0, `${isArabic ? "نوع المؤسسة" : "Institution type"} - ${sector.selectedOptions[0].text}`);

        const subject = isArabic ? "طلب عرض من موقع مسارك الذكية" : "Demo request from the Masark Smart website";
        location.href = `mailto:info@masarkai.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.join("\r\n"))}`;
    });

    const url = new URL(location.href);
    if (url.searchParams.get("request") === "received") {
        const confirmation = form.querySelector("[data-demo-confirmation]");
        confirmation.hidden = false;
        confirmation.focus();
        url.searchParams.delete("request");
        history.replaceState(null, "", url);
    }
}
