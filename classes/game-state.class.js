/** Zentrale pausierbare Spielzeit. */
class GameState {
    static isPaused = false;
    static pausedAt = 0;
    static pausedDuration = 0;

    /**
     * Liefert die aktuelle Spielzeit ohne Pausendauer.
     * @returns {number} Spielzeit in Millisekunden ohne Pausendauer.
     */
    static now() {
        const time = this.isPaused ? this.pausedAt : Date.now();
        return time - this.pausedDuration;
    }

    /**
     * Schaltet die Spielpause ein oder aus.
     * @param {boolean} paused - Pause ein- oder ausschalten
     */
    static setPaused(paused) {
        if (paused === this.isPaused) return;
        if (paused) this.pausedAt = Date.now();
        else this.pausedDuration += Date.now() - this.pausedAt;
        this.isPaused = paused;
    }

    /**
     * Setzt die gemeinsame Spielzeit zurueck.
     */
    static reset() {
        this.isPaused = false;
        this.pausedAt = 0;
        this.pausedDuration = 0;
    }
}
