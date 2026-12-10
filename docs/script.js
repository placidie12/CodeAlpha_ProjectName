document.documentElement.classList.add("js");

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

function closeMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    primaryNav.classList.toggle("is-open", isOpen);
});

primaryNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
});

const revealItems = document.querySelectorAll("[data-reveal]");

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
}

const resumeFileInput = document.querySelector("#resume-file");
const resumeFileStatus = document.querySelector("[data-resume-status]");
const resumeFileOpen = document.querySelector("[data-resume-open]");
let resumeFileUrl = "";

if (resumeFileInput && resumeFileStatus && resumeFileOpen) {
    resumeFileInput.addEventListener("change", () => {
        const file = resumeFileInput.files[0];

        if (resumeFileUrl) URL.revokeObjectURL(resumeFileUrl);
        resumeFileUrl = "";

        if (!file) {
            resumeFileStatus.textContent = "No file selected";
            resumeFileOpen.hidden = true;
            return;
        }

        resumeFileStatus.textContent = file.name;
        resumeFileUrl = URL.createObjectURL(file);
        resumeFileOpen.href = resumeFileUrl;
        resumeFileOpen.hidden = false;
    });

    window.addEventListener("beforeunload", () => {
        if (resumeFileUrl) URL.revokeObjectURL(resumeFileUrl);
    });
}

const contactForm = document.querySelector("[data-contact-form]");

if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!contactForm.reportValidity()) return;

        const formData = new FormData(contactForm);
        const message = [
            "Hello Mwizerwa, I'd like to get in touch.",
            "",
            `Name: ${formData.get("name")}`,
            `Email: ${formData.get("email")}`,
            `Topic: ${formData.get("topic")}`,
            "",
            "Message:",
            formData.get("message")
        ].join("\n");
        const whatsappNumber = contactForm.dataset.whatsapp;

        window.location.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    });
}
