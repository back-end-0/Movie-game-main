// ===== Navigation System =====
const Navigation = {
    currentScreen: "mainMenu",

    navigateTo(screenId) {
        const currentEl = document.getElementById(this.currentScreen);
        const targetEl = document.getElementById(screenId);
        if (!targetEl) return;

        // Leave current game
        if (window.GameRegistry[this.currentScreen]?.onLeave) {
            window.GameRegistry[this.currentScreen].onLeave();
        }

        // Hide current, show target
        if (currentEl) currentEl.classList.remove("active");
        targetEl.classList.add("active");
        this.currentScreen = screenId;

        // Enter new game
        if (window.GameRegistry[screenId]?.onEnter) {
            window.GameRegistry[screenId].onEnter();
        }

        // Scroll to top
        window.scrollTo(0, 0);
    },

    goHome() {
        // Hide modal if open (without triggering callback)
        document.getElementById("modalOverlay").classList.remove("active");
        modalCallback = null;
        this.navigateTo("mainMenu");
    },
};

// Menu card click handlers
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".menu-card").forEach((card) => {
        card.addEventListener("click", () => {
            const game = card.dataset.game;
            if (game) Navigation.navigateTo(game);
        });
    });
});
