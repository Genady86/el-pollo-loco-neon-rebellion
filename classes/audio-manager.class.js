/** Musik und Sounds; Mute-Status bleibt in Local Storage erhalten. */
class AudioManager {
    /**
     * Erstellt ein Objekt der Klasse AudioManager.
     */
    constructor() {
        this.music = new Audio('audio/music/PICO_NEON_FIESTA_RUSH_Game_Audio.ogg');
        this.music.loop = true;
        this.music.volume = .25;
        this.sounds = this.createSounds();
        this.sounds.snore.loop = true;
        this.enabled = this.readMutePreference();
    }

    /**
     * Ordnet vorhandene Audiodateien den Spielaktionen zu.
     * @returns {Object} Die Soundeffekte.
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
     * Liest die vorige Benutzereinstellung robust ein.
     * @returns {boolean} true, wenn die Soundausgabe eingeschaltet ist.
     */
    readMutePreference() {
        try { return localStorage.getItem('epl-sound-enabled') === 'true'; }
        catch { return false; }
    }

    /**
     * Speichert den Soundzustand.
     * @param {boolean} enabled - Ton einschalten oder ausschalten
     */
    setEnabled(enabled) {
        this.enabled = Boolean(enabled);
        try { localStorage.setItem('epl-sound-enabled', String(this.enabled)); }
        catch { /* Private-Surfen kann Storage sperren. */ }
        this.updatePlayback();
    }

    /**
     * Erzeugt Sounds aus vorhandenen Projektdateien.
     * @param {string} path - Dateipfad
     * @param {number} volume - Lautstaerke von 0 bis 1
     * @returns {HTMLAudioElement} Geladenes Audioelement fuer den Sound.
     */
    createSound(path, volume) {
        const sound = new Audio(path);
        sound.volume = volume;
        sound.preload = 'auto';
        return sound;
    }

    /**
     * Spielt benannte Effekte nur bei aktivem Sound ab.
     * @param {string} name - Name des Sounds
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
     * Stoppt einen einzelnen Sound.
     * @param {string} name - Name des Sounds
     */
    stopSound(name) {
        const sound = this.sounds[name];
        if (!sound) return;
        sound.pause();
        sound.currentTime = 0;
    }

    /**
     * Stoppt Musik und alle Sounds bei Pause, Ende oder Mute.
     * @param {boolean} forceStop - Ton sofort stoppen
     */
    updatePlayback(forceStop = false) {
        if (!this.enabled || GameState.isPaused || forceStop) return this.stopAll();
        this.music.play().catch(() => {});
        if (world && world.character && world.character.isSleeping) this.playSound('snore');
    }

    /** Stoppt alle Tonquellen sofort. */
    stopAll() {
        this.music.pause();
        Object.values(this.sounds).forEach((sound) => {
            sound.pause();
            sound.currentTime = 0;
        });
    }
}
