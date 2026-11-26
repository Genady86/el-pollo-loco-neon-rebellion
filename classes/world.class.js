/** Hier laufen die Teile des Spiels zusammen. */
class World {
    /**
     * Erstellt ein Objekt der Klasse World.
     * @param {HTMLCanvasElement} canvas - Spielflaeche im Browser
     * @param {Keyboard} keyboard - Status der Tastatur
     */
    constructor(canvas, keyboard) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.keyboard = keyboard;
        this.level = createLevel1();
        this.setup = new WorldSetup(this);
        this.setup.loadLevel();
        this.setup.createCharacter();
        this.setup.createStatusBars();
        this.setupManagers();
        this.renderer = new WorldRenderer(this);
        this.setup.prepareGame();
    }

    /** Erstellt die drei Manager fuer die Spielwelt. */
    setupManagers() {
        this.collisionManager = new CollisionManager(this);
        this.projectileManager = new ProjectileManager(this);
        this.particleManager = new ParticleManager(this);
    }

    /** Stoppt die alte Spielrunde. */
    dispose() {
        this.disposed = true;
        cancelAnimationFrame(this.frameId);
    }

    /**
     * Zeichnet das Spiel immer wieder neu.
     * @param {number} now - aktueller Zeitstempel
     */
    draw(now) {
        if (this.disposed) return;
        const dt = this.lastFrameAt ? Math.min((now - this.lastFrameAt) / 1000, .05) : 0;
        this.lastFrameAt = now;
        if (!GameState.isPaused && !this.ended) this.update(dt);
        this.updateCamera();
        this.renderer.draw();
        this.frameId = requestAnimationFrame((time) => this.draw(time));
    }

    /**
     * Aktualisiert Pico, Gegner und die Spielwelt.
     * @param {number} dt - Zeit seit dem letzten Bild in Sekunden
     */
    update(dt) {
        this.character.update(dt);
        this.enemies.forEach((enemy) => enemy.update(dt, this.character.x));
        this.endboss.update(dt, this.character.x);
        this.clouds.forEach((cloud) => cloud.update(dt, this.levelWidth));
        this.checkCollisions();
        this.checkThrowInput();
        this.updateProjectiles(dt);
        this.updateParticles(dt);
        this.updateLanding();
        this.updateBars();
    }

    /** Die Kamera folgt Pico durch das Level. */
    updateCamera() {
        const center = this.character.x + this.character.width / 2 - this.canvas.width / 2;
        this.cameraX = Math.max(0, Math.min(center, this.levelWidth - this.canvas.width));
    }

    /** Lässt die Zusammenstöße prüfen. */
    checkCollisions() {
        this.collisionManager.checkCollisions();
    }

    /** Lässt eingesammelte Münzen prüfen. */
    collectCoins() {
        this.collisionManager.collectCoins();
    }

    /** Lässt eingesammelte Flaschen prüfen. */
    collectBottles() {
        this.collisionManager.collectBottles();
    }

    /**
     * Prüft den Kontakt mit einem Gegner.
     * @param {Chicken} enemy - zu pruefender Gegner
     */
    checkEnemyCollision(enemy) {
        this.collisionManager.checkEnemyCollision(enemy);
    }

    /** Prüft den Kontakt mit dem Endboss. */
    checkBossCollision() {
        this.collisionManager.checkBossCollision();
    }

    /**
     * Prüft, ob Pico einen Gegner von oben trifft.
     * @param {Chicken} enemy - zu pruefender Gegner
     */
    reportCollision(enemy) {
        this.collisionManager.reportCollision(enemy);
    }

    /**
     * Zieht Pico bei einem Treffer Leben ab.
     * @param {number} amount - Schadenspunkte
     */
    damageCharacter(amount) {
        this.collisionManager.damageCharacter(amount);
    }

    /** Prüft Entfernung und verfügbare Münzen. */
    interactWithForge() {
        if (!this.forge || this.ended || GameState.isPaused) return;
        const center = this.character.x + this.character.width / 2;
        const forgeCenter = this.forge.x + this.forge.width / 2;
        if (Math.abs(center - forgeCenter) > 150) {
            return GameUI.setForgeStatus('⚒️ Gehe näher an die Schmiede.');
        }
        if (this.collectedCoins - this.coinsSpent < this.forge.price) {
            return GameUI.setForgeStatus('⚒️ Nicht genug Münzen für +2 Flaschen.');
        }
        this.craftBottles();
    }

    /** Tauscht drei Münzen gegen zwei Flaschen. */
    craftBottles() {
        this.coinsSpent += this.forge.price;
        this.bottleCount += 2;
        this.emitParticles(this.forge.x + 85, this.forge.y + 60, '#52e9ff');
        audioManager.playSound('coin');
        GameUI.updateHUD(this);
        GameUI.setForgeStatus('⚒️ Geschmiedet! +2 Flaschen, 3 Münzen eingesetzt.');
    }

    /** Prüft, ob Pico eine Flasche werfen will. */
    checkThrowInput() { this.projectileManager.checkThrowInput(); }

    /** Wirft eine Flasche. */
    throwBottle() { this.projectileManager.throwBottle(); }

    /**
     * Bewegt alle geworfenen Flaschen.
     * @param {number} dt - Zeit seit dem letzten Bild in Sekunden
     */
    updateProjectiles(dt) { this.projectileManager.updateProjectiles(dt); }

    /**
     * Prüft, ob eine Flasche etwas trifft.
     * @param {ThrowableObject} bottle - geworfene Flasche
     */
    checkProjectileHit(bottle) { this.projectileManager.checkProjectileHit(bottle); }

    /**
     * Trifft einen Gegner mit einer Flasche.
     * @param {ThrowableObject} bottle - geworfene Flasche
     * @param {Chicken} enemy - zu pruefender Gegner
     */
    hitEnemyWithBottle(bottle, enemy) { this.projectileManager.hitEnemyWithBottle(bottle, enemy); }

    /**
     * Trifft den Endboss mit einer Flasche.
     * @param {ThrowableObject} bottle - geworfene Flasche
     */
    hitBossWithBottle(bottle) { this.projectileManager.hitBossWithBottle(bottle); }

    /**
     * Lässt eine Flasche zerbrechen.
     * @param {ThrowableObject} bottle - geworfene Flasche
     */
    breakBottle(bottle) { this.projectileManager.breakBottle(bottle); }

    /**
     * Zeigt kleine Effekte an.
     * @param {number} x - X-Position in Pixeln
     * @param {number} y - Y-Position in Pixeln
     * @param {string} color - Farbe des Effekts
     */
    emitParticles(x, y, color) { this.particleManager.emitParticles(x, y, color); }

    /**
     * Bewegt die kleinen Effekte.
     * @param {number} dt - Zeit seit dem letzten Bild in Sekunden
     */
    updateParticles(dt) { this.particleManager.updateParticles(dt); }

    /** Zeigt einen Effekt beim Landen. */
    updateLanding() { this.particleManager.updateLanding(); }

    /** Aktualisiert die Balken für Leben und Flaschen. */
    updateBars() {
        this.playerBar.setPercentage(this.energy);
        this.bottleBar.setPercentage(this.bottleCount * 20);
        this.bossBar.setPercentage(this.endboss.energy);
    }

    /**
     * Zeigt den Boss-Balken erst in seiner Nähe.
     * @returns {boolean} true, wenn die Boss-Anzeige eingeblendet werden soll.
     */
    isBossVisible() {
        return !this.endboss.isDead && this.character.x > this.endboss.x - 680;
    }

    /**
     * Beendet das Spiel bei Sieg oder Niederlage.
     * @param {boolean} victory - true bei Sieg, false bei Game Over
     */
    endGame(victory) {
        if (this.ended) return;
        this.ended = true;
        if (!victory) this.character.die();
        audioManager.updatePlayback(true);
        GameUI.showResult(victory);
    }
}
