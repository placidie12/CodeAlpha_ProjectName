


const filterButtons = document.querySelectorAll(".filter-btn");
const galleryCards = document.querySelectorAll(".gallery-card");

const lightbox = document.getElementById("lightbox");

const lightboxImage = document.getElementById("lightboxImage");
const lightboxVideo = document.getElementById("lightboxVideo");

const imageCaption = document.getElementById("imageCaption");

const closeBtn = document.getElementById("closeBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

let visibleCards = [];
let currentIndex = 0;




function updateVisibleCards() {
    visibleCards = [...galleryCards].filter(card => {
        return !card.classList.contains("hidden");
    });
}




filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        const selectedCategory = button.dataset.filter;

        
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        
        galleryCards.forEach(card => {

            const category = card.dataset.category;

            if (
                selectedCategory === "all" ||
                category === selectedCategory
            ) {
                card.classList.remove("hidden");
            } else {
                card.classList.add("hidden");
            }

        });

        updateVisibleCards();

    });

});




function showMedia() {

    const card = visibleCards[currentIndex];

    const media = card.querySelector("img, video");
    const title = card.querySelector("h3");

    
    lightboxVideo.pause();
    lightboxVideo.removeAttribute("src");
    lightboxVideo.load();

    
    lightboxImage.classList.remove("show");
    lightboxVideo.classList.remove("show");

   
    if (media.tagName === "IMG") {

        lightboxImage.src = media.src;
        lightboxImage.alt = media.alt;
        lightboxImage.classList.add("show");

    }

    
    else if (media.tagName === "VIDEO") {

        const source = media.querySelector("source");

        lightboxVideo.src = source?.src || media.src;
        lightboxVideo.classList.add("show");

        lightboxVideo.load();
        lightboxVideo.play().catch(() => {
           
        });

    }

    imageCaption.textContent = title.textContent;

}




function openLightbox(index) {

    updateVisibleCards();

    if (visibleCards.length === 0) return;

    currentIndex = index;

    showMedia();

    if (!lightbox.open) {
        lightbox.showModal();
    }

}




galleryCards.forEach(card => {

    card.addEventListener("click", () => {

        updateVisibleCards();

        const index = visibleCards.indexOf(card);

        openLightbox(index);

    });

    card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            card.click();
        }
    });

});




nextBtn.addEventListener("click", () => {

    currentIndex = (currentIndex + 1) % visibleCards.length;

    showMedia();

});




prevBtn.addEventListener("click", () => {

    currentIndex =
        (currentIndex - 1 + visibleCards.length) %
        visibleCards.length;

    showMedia();

});




closeBtn.addEventListener("click", () => {

    lightbox.close();

});



lightbox.addEventListener("close", () => {

    lightboxVideo.pause();
    lightboxVideo.removeAttribute("src");
    lightboxVideo.load();
    lightboxImage.removeAttribute("src");

});


lightbox.addEventListener("click", event => {

    if (event.target === lightbox) {
        lightbox.close();
    }

});




document.addEventListener("keydown", event => {

    if (!lightbox.open) return;

    if (event.key === "ArrowRight") {
        nextBtn.click();
    }

    if (event.key === "ArrowLeft") {
        prevBtn.click();
    }

});
