/** Handles music and sound effects. */
class AudioManager {
    /** Creates the audio manager. */
    constructor() {
        this.music = new Audio(versionedResource('audio/music/PICO_NEON_FIESTA_RUSH_Game_Audio.ogg'));
        this.music.loop = true;
        this.music.volume = .25;
        this.sounds = this.createSounds();
        this.sounds.snore.loop = true;
        this.enabled = this.readMutePreference();
    }

    /**
     * Creates the game sounds.
     * @returns {Object} Game sounds.
     */
    createSounds() {
        return {
            jump: this.createSound('audio/sfx/character/characterJump.ogg', .30),
            coin: this.createSound('audio/sfx/collectibles/collectSound.ogg', .48),
            pickupBottle: this.createSound('audio/sfx/collectibles/bottleCollectSound.ogg', .40),
            bandit: this.createSound('audio/sfx/chicken/chickenDead.ogg', .48),
            hurt: this.createSound('audio/sfx/character/characterDamage.ogg', .30),
            dead: this.createSound('audio/sfx/character/characterDead.ogg', .40),
            snore: this.createSound('audio/sfx/character/characterSnoring.ogg', .24),
            boss: this.createSound('audio/sfx/endboss/endbossApproach.ogg', .30),
            bottle: this.createSound('audio/sfx/throwable/bottleBreak.ogg', .30),
        };
    }

    /**
     * Reads the saved sound setting.
     * @returns {boolean} True if sound is enabled.
     */
    readMutePreference() {
        try { return localStorage.getItem('epl-sound-enabled') === 'true'; }
        catch { return false; }
    }

    /**
     * Turns sound on or off.
     * @param {boolean} enabled - True if sound is on.
     */
    setEnabled(enabled) {
        this.enabled = Boolean(enabled);
        try { localStorage.setItem('epl-sound-enabled', String(this.enabled)); }
        catch { /* Private-Surfen kann Storage sperren. */ }
        this.updatePlayback();
    }

    /**
     * Creates an audio element.
     * @param {string} path - Image or sound path.
     * @param {number} volume - Volume from 0 to 1.
     * @returns {HTMLAudioElement} The audio element.
     */
    createSound(path, volume) {
        const sound = new Audio(versionedResource(path));
        sound.volume = volume;
        sound.preload = 'auto';
        return sound;
    }

    /**
     * Plays a sound if sound is enabled.
     * @param {string} name - Sound name.
     */
    playSound(name) {
        if (!this.enabled || GameState.isPaused) return;
        const sound = this.sounds[name];
        if (!sound) return;
        sound.pause();
        sound.currentTime = 0;
        sound.play().catch(() => {});
    }

    /**
     * Stops one sound.
     * @param {string} name - Sound name.
     */
    stopSound(name) {
        const sound = this.sounds[name];
        if (!sound) return;
        sound.pause();
        sound.currentTime = 0;
    }

    /**
     * Stops sounds when the game is paused or over.
     * @param {boolean} forceStop - True to stop sound.
     */
    updatePlayback(forceStop = false) {
        if (!this.enabled || GameState.isPaused || forceStop) return this.stopAll();
        this.music.play().catch(() => {});
        if (world && world.character && world.character.isSleeping) this.playSound('snore');
    }

    /** Stops all sounds. */
    stopAll() {
        this.music.pause();
        Object.values(this.sounds).forEach((sound) => {
            sound.pause();
            sound.currentTime = 0;
        });
    }
}
