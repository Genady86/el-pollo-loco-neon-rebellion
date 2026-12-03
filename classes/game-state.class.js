/** Stores the game time and pause state. */
class GameState {
    static isPaused = false;
    static pausedAt = 0;
    static pausedDuration = 0;

    /**
     * Returns the game time without paused time.
     * @returns {number} Game time in milliseconds.
     */
    static now() {
        const time = this.isPaused ? this.pausedAt : Date.now();
        return time - this.pausedDuration;
    }

    /**
     * Pauses or resumes the game.
     * @param {boolean} paused - True to pause the game.
     */
    static setPaused(paused) {
        if (paused === this.isPaused) return;
        if (paused) this.pausedAt = Date.now();
        else this.pausedDuration += Date.now() - this.pausedAt;
        this.isPaused = paused;
    }

    /** Resets the game time. */
    static reset() {
        this.isPaused = false;
        this.pausedAt = 0;
        this.pausedDuration = 0;
    }
}
