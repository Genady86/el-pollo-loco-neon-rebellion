/** Handles keyboard and touch controls. */
class GameControls {
    /** Releases all keys. */
    static clearKeyboard() {
        keyboard.LEFT = false;
        keyboard.RIGHT = false;
        keyboard.SPACE = false;
        keyboard.THROW = false;
        if (world) world.character.jumpKeyWasDown = false;
        if (world) world.throwWasDown = false;
    }

    /**
     * Handles keyboard input.
     * @param {Event} event - Input event.
     * @param {boolean} pressed - True if the key is pressed.
     */
    static handleKey(event, pressed) {
        const keys = { ArrowLeft: 'LEFT', KeyA: 'LEFT', ArrowRight: 'RIGHT',
            KeyD: 'RIGHT', Space: 'SPACE', ArrowUp: 'SPACE', KeyF: 'THROW' };
        if (event.code === 'KeyE') return this.handleForgeKey(event, pressed);
        const key = keys[event.code];
        if (!key) return;
        keyboard[key] = pressed;
        event.preventDefault();
        this.handleImmediateKey(key, pressed);
    }

    /**
     * Uses the forge with E.
     * @param {Event} event - Input event.
     * @param {boolean} pressed - True if the key is pressed.
     */
    static handleForgeKey(event, pressed) {
        event.preventDefault();
        if (!pressed || event.repeat || !world || world.ended || GameState.isPaused) return;
        world.interactWithForge();
    }

    /**
     * Handles jump and throw input.
     * @param {string} key - Key or action.
     * @param {boolean} pressed - True if the key is pressed.
     */
    static handleImmediateKey(key, pressed) {
        if (!world || world.ended || GameState.isPaused) return;
        if (key === 'THROW') this.tryThrow(pressed);
        if (key === 'SPACE') this.tryJump(pressed);
    }

    /**
     * Throws a bottle.
     * @param {boolean} pressed - True if the key is pressed.
     */
    static tryThrow(pressed) {
        if (pressed) world.checkThrowInput();
        else world.throwWasDown = false;
    }

    /**
     * Makes Pico jump.
     * @param {boolean} pressed - True if the key is pressed.
     */
    static tryJump(pressed) {
        if (pressed) world.character.checkJump();
        else world.character.jumpKeyWasDown = false;
    }

    /** Connects the touch buttons. */
    static bindTouch() {
        document.querySelectorAll('[data-key]').forEach((button) => {
            const key = button.dataset.key;
            button.addEventListener('contextmenu', (event) => event.preventDefault());
            button.addEventListener('dragstart', (event) => event.preventDefault());
            button.addEventListener('pointerdown', (event) => this.touchKey(event, key, true));
            button.addEventListener('pointerup', (event) => this.touchKey(event, key, false));
            button.addEventListener('pointercancel', (event) => this.touchKey(event, key, false));
            button.addEventListener('pointerleave', (event) => this.touchKey(event, key, false));
        });
    }

    /**
     * Handles touch input.
     * @param {Event} event - Input event.
     * @param {string} key - Key or action.
     * @param {boolean} pressed - True if the key is pressed.
     */
    static touchKey(event, key, pressed) {
        event.preventDefault();
        if (key === 'FORGE') {
            if (pressed && world && !world.ended && !GameState.isPaused) {
                world.interactWithForge();
            }
            return;
        }
        keyboard[key] = pressed;
        this.handleImmediateKey(key, pressed);
    }

    /** Starts the controls. */
    static init() {
        this.bindTouch();
        window.addEventListener('keydown', (event) => this.handleKey(event, true));
        window.addEventListener('keyup', (event) => this.handleKey(event, false));
        window.addEventListener('blur', () => this.clearKeyboard());
    }
}
