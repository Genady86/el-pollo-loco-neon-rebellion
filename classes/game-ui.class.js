/** Handles menus, buttons and displays. */
class GameUI {
    /** Starts a new game. */
    static startGame() {
        if (world) world.dispose();
        GameState.reset();
        GameControls.clearKeyboard();
        this.hideOverlays();
        document.getElementById('game-screen').hidden = false;
        document.body.classList.add('game-active');
        this.resizeFullscreenCanvas();
        world = new World(canvas, keyboard);
        this.updateHUD(world);
        this.setForgeStatus('⚒️ Neon-Schmiede: Sammle 3 Münzen!');
        this.updateGameButtons();
        audioManager.updatePlayback();
    }

    /** Updates the pause and sound buttons. */
    static updateGameButtons() {
        this.updatePauseButton();
        this.updateSoundButton();
    }

    /** Shows the home screen and stops the game. */
    static showHome() {
        this.leaveFullscreen();
        if (world) world.dispose();
        world = null;
        GameControls.clearKeyboard();
        audioManager.stopAll();
        this.hideOverlays();
        document.getElementById('game-screen').hidden = true;
        document.body.classList.remove('game-active');
        document.getElementById('home-screen').hidden = false;
    }

    /**
     * Shows victory or game over.
     * @param {boolean} victory - True if Pico wins.
     */
    static showResult(victory) {
        const dialog = document.getElementById('result-screen');
        document.getElementById('result-title').textContent = victory ? 'SIEG!' : 'GAME OVER';
        document.getElementById('result-text').textContent = victory
            ? 'El Gallo Supremo ist besiegt!'
            : 'Pico braucht einen neuen Versuch.';
        dialog.className = victory ? 'result-screen is-victory' : 'result-screen is-defeat';
        dialog.hidden = false;
        GameControls.clearKeyboard();
        document.getElementById('restart-btn').focus();
    }

    /**
     * Updates coins, bottles and health.
     * @param {World} game - Current game world.
     */
    static updateHUD(game) {
        document.getElementById('coin-count').textContent =
            `${game.collectedCoins} / ${game.coins.length}`;
        document.getElementById('bottle-count').textContent = String(game.bottleCount);
        document.getElementById('life-count').textContent = `${game.energy} / 100`;
        document.getElementById('boss-count').textContent = `${game.endboss.energy} / 100`;
        game.updateBars();
        this.updateForgeHint(game);
    }

    /**
     * Shows the available coins.
     * @param {World} game - Current game world.
     */
    static updateForgeHint(game) {
        const element = document.getElementById('forge-status');
        if (!element || !game.forge) return;
        const available = game.collectedCoins - game.coinsSpent;
        const ready = available >= game.forge.price;
        element.classList.toggle('forge-ready', ready);
        element.textContent = ready
            ? '⚒️ 3 Münzen vorhanden! Gehe zur Neon-Schmiede und drücke E (+2 Flaschen).'
            : '⚒️ Schmiede: ' + available + '/3 verfügbare Münzen.';
    }

    /**
     * Shows a forge message.
     * @param {string} message - Message text.
     */
    static setForgeStatus(message) {
        document.getElementById('forge-status').textContent = message;
    }

    /** Opens the help menu. */
    static showHelp() {
        document.getElementById('help-dialog').hidden = false;
    }

    /** Pauses or resumes the game. */
    static togglePause() {
        if (!world || world.ended) return;
        GameState.setPaused(!GameState.isPaused);
        GameControls.clearKeyboard();
        audioManager.updatePlayback();
        this.updatePauseButton();
    }

    /** Updates the pause button. */
    static updatePauseButton() {
        const button = document.getElementById('pause-btn');
        button.textContent = GameState.isPaused ? '▶ Weiter' : '⏸ Pause';
        button.setAttribute('aria-pressed', String(GameState.isPaused));
    }

    /** Turns sound on or off. */
    static toggleSound() {
        audioManager.setEnabled(!audioManager.enabled);
        this.updateSoundButton();
    }

    /** Updates the sound button. */
    static updateSoundButton() {
        const button = document.getElementById('sound-btn');
        button.textContent = audioManager.enabled ? '🔊 Ton an' : '🔇 Ton aus';
        button.setAttribute('aria-pressed', String(audioManager.enabled));
    }

    /** Closes the menus. */
    static hideOverlays() {
        ['home-screen', 'result-screen', 'help-dialog'].forEach((id) => {
            document.getElementById(id).hidden = true;
        });
    }

    /** Connects the buttons. */
    static bindButtons() {
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
        document.getElementById('game-restart-btn').addEventListener('click', () => this.startGame());
        document.getElementById('home-btn').addEventListener('click', () => this.showHome());
        document.getElementById('sound-btn').addEventListener('click', () => this.toggleSound());
        document.getElementById('pause-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('help-btn').addEventListener('click', () => this.showHelp());
        document.getElementById('help-close').addEventListener('click', () => this.closeHelp());
        document.getElementById('fullscreen-btn').addEventListener('click', () => this.fullscreen());
    }

    /** Closes the help menu. */
    static closeHelp() {
        document.getElementById('help-dialog').hidden = true;
    }

    /** Toggles native fullscreen or the viewport-filling fallback. */
    static async fullscreen() {
        if (this.fullscreenPending) return;
        this.fullscreenPending = true;
        try {
            if (document.body.classList.contains('game-fullscreen')) {
                await this.leaveFullscreen();
            } else {
                await this.enterFullscreen();
            }
        } finally {
            this.fullscreenPending = false;
        }
    }

    /** Opens fullscreen or uses the CSS layout. */
    static async enterFullscreen() {
        const page = document.querySelector('main');
        const request = page.requestFullscreen || page.webkitRequestFullscreen;
        if (request) {
            try {
                await request.call(page);
            } catch (error) {
                // Use the CSS fallback.
            }
        }
        this.syncFullscreen();
        this.setFullscreen(true);
    }

    /** Leaves native fullscreen or closes the CSS fallback. */
    static async leaveFullscreen() {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (this.fullscreenElement() && exit) {
            try { await exit.call(document); } catch (error) { return; }
        }
        this.nativeFullscreen = false;
        this.setFullscreen(false);
    }

    /** @returns {Element|null} The current native fullscreen element. */
    static fullscreenElement() {
        return document.fullscreenElement || document.webkitFullscreenElement || null;
    }

    /** Keeps the layout in sync when the browser enters or exits fullscreen. */
    static syncFullscreen() {
        if (this.fullscreenElement() === document.querySelector('main')) {
            this.nativeFullscreen = true;
            this.setFullscreen(true);
        } else if (this.nativeFullscreen) {
            this.nativeFullscreen = false;
            this.setFullscreen(false);
        }
    }

    /**
     * Updates the fullscreen layout and its button.
     * @param {boolean} active - Whether the fullscreen layout is active.
     */
    static setFullscreen(active) {
        document.body.classList.toggle('game-fullscreen', active);
        const button = document.getElementById('fullscreen-btn');
        button.textContent = active ? 'Vollbild beenden' : 'Vollbild';
        button.setAttribute('aria-pressed', String(active));
        this.resizeFullscreenCanvas();
    }

    /** Fits the camera width to the available space without changing world height. */
    static resizeFullscreenCanvas() {
        const active = document.body.classList.contains('game-fullscreen');
        if (active && (!canvas.clientWidth || !canvas.clientHeight)) return;
        const width = active
            ? Math.max(720, Math.min(1268, Math.round(480 * canvas.clientWidth / canvas.clientHeight)))
            : 720;
        if (canvas.width !== width) canvas.width = width;
    }

    /** Connects browser fullscreen and resize events. */
    static bindFullscreenEvents() {
        document.addEventListener('fullscreenchange', () => this.syncFullscreen());
        document.addEventListener('webkitfullscreenchange', () => this.syncFullscreen());
        window.addEventListener('resize', () => this.resizeFullscreenCanvas());
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !this.fullscreenElement() &&
                document.body.classList.contains('game-fullscreen')) {
                this.setFullscreen(false);
            }
        });
    }

    /** Starts the user interface. */
    static init() {
        this.bindButtons();
        this.bindFullscreenEvents();
        GameControls.init();
        document.querySelectorAll('[data-close-help]').forEach((item) => {
            item.addEventListener('click', () => this.closeHelp());
        });
        this.updateSoundButton();
        this.showHome();
    }
}
