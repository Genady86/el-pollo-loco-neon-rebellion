/** Pico kann laufen, springen und Schaden bekommen. */
class Character extends MovableObject {
    /**
     * Erstellt ein Objekt der Klasse Character.
     * @param {Keyboard} keyboard - Status der Tastatur
     */
    constructor(keyboard) {
        super();
        this.keyboard = keyboard;
        this.setupPosition();
        this.setupState();
        this.setupHitbox();
        this.loadAllImages();
    }

    /**
     * Bewegt Pico und zeigt das passende Bild.
     * @param {number} dt - Zeit seit dem letzten Bild in Sekunden
     */
    update(dt) {
        if (this.isDead) return;
        this.checkJump();
        this.updateMovement(dt);
        this.applyGravity(dt);
        this.updateAnimation();
    }

    /** Pico springt nur, wenn er auf dem Boden steht. */
    checkJump() {
        if (this.keyboard.SPACE && !this.jumpKeyWasDown && !this.isAboveGround()) {
            this.jump();
            audioManager.playSound('jump');
        }
        this.jumpKeyWasDown = this.keyboard.SPACE;
    }

    /** Gibt Pico Schwung nach oben. */
    jump() {
        this.speedY = 640;
    }

    /**
     * Zieht Pico nach dem Sprung wieder nach unten.
     * @param {number} dt - Zeit seit dem letzten Bild in Sekunden
     */
    applyGravity(dt) {
        this.previousY = this.y;
        if (this.isAboveGround() || this.speedY > 0) {
            this.y -= this.speedY * dt;
            this.speedY -= this.acceleration * dt;
        }
        if (this.y >= this.groundY) {
            this.y = this.groundY;
            this.speedY = 0;
        }
    }

    /**
     * Prüft, ob Pico in der Luft ist.
     * @returns {boolean} true, wenn sich Pico ueber dem Boden befindet.
     */
    isAboveGround() {
        return this.y < this.groundY;
    }

    /**
     * Bewegt Pico nach links oder rechts.
     * @param {number} dt - Zeit seit dem letzten Bild in Sekunden
     */
    updateMovement(dt) {
        const direction = Number(this.keyboard.RIGHT) - Number(this.keyboard.LEFT);
        this.isMoving = direction !== 0;
        if (this.isMoving) this.moveCharacter(direction * 300 * dt);
        if (this.isMoving || this.keyboard.SPACE || this.isAboveGround()) this.resetIdleState();
    }

    /**
     * Verhindert, dass Pico durch Hindernisse läuft.
     * @param {number} step - Strecke der Bewegung
     */
    moveCharacter(step) {
        const nextX = Math.max(0, Math.min(this.levelWidth - this.width, this.x + step));
        this.otherDirection = step < 0;
        if (this.canMoveTo(nextX)) this.x = nextX;
    }

    /**
     * Prüft, ob der nächste Schritt möglich ist.
     * @param {number} nextX - naechste X-Position
     * @returns {boolean} true, wenn die neue Position nicht blockiert ist.
     */
    canMoveTo(nextX) {
        const oldX = this.x;
        this.x = nextX;
        const blocked = this.obstacles.some((obstacle) => {
            const newOverlap = this.horizontalOverlap(obstacle);
            this.x = oldX;
            const oldOverlap = this.horizontalOverlap(obstacle);
            this.x = nextX;
            return this.isColliding(obstacle) && newOverlap > oldOverlap;
        });
        this.x = oldX;
        return !blocked;
    }

    /**
     * Misst, wie stark zwei Figuren sich berühren.
     * @param {Obstacle} obstacle - Hindernis
     * @returns {number} Breite der Ueberlappung in Pixeln.
     */
    horizontalOverlap(obstacle) {
        const mine = this.hitbox();
        const other = obstacle.hitbox();
        return Math.max(0, Math.min(mine.right, other.right) - Math.max(mine.left, other.left));
    }

    /**
     * Prüft, ob Pico auf einen Gegner springt.
     * @param {Chicken} enemy - zu pruefender Gegner
     * @returns {boolean} true, wenn Pico den Gegner von oben trifft.
     */
    isStomping(enemy) {
        const top = enemy.y + enemy.offsetTop;
        const before = this.previousY + this.height - this.offsetBottom;
        const now = this.y + this.height - this.offsetBottom;
        return this.speedY < 0 && before <= top && now >= top && this.isColliding(enemy);
    }

    /**
     * Merkt sich, wann Pico getroffen wurde.
     */
    hit() {
        this.hurtUntil = GameState.now() + 850;
        this.resetIdleState();
    }

    /**
     * Prüft, ob Pico gerade verletzt ist.
     * @returns {boolean} true waehrend des Trefferschutzes.
     */
    isHurt() {
        return GameState.now() < this.hurtUntil;
    }

    /** Stoppt Pico, wenn er keine Leben mehr hat. */
    die() {
        this.isDead = true;
        this.speedY = 0;
        this.isSleeping = false;
        this.currentAnimation = 'death';
    }

    /** Legt Picos Startposition und Sprungwerte fest. */
    setupPosition() {
        const pico = this;
        pico.x = 90;
        pico.y = 290;
        pico.groundY = 290;
        pico.previousY = pico.y;
        pico.levelWidth = 2480;
        pico.obstacles = [];
        pico.speedY = 0;
        pico.acceleration = 1450;
    }

    /** Setzt Pico am Anfang auf normal. */
    setupState() {
        const pico = this;
        pico.jumpKeyWasDown = false;
        pico.isMoving = false;
        pico.isDead = false;
        pico.isSleeping = false;
        pico.otherDirection = false;
        pico.hurtUntil = 0;
        this.setupIdleState();
    }

    /** Legt fest, wann Pico zuletzt gewartet hat. */
    setupIdleState() {
        const pico = this;
        pico.idleSince = GameState.now();
        pico.danceSince = 0;
        pico.dancePlayed = false;
        pico.currentAnimation = '';
        pico.lastAnimationAt = 0;
    }

    /** Legt fest, wo Pico getroffen werden kann. */
    setupHitbox() {
        const pico = this;
        pico.offsetLeft = 25;
        pico.offsetRight = 25;
        pico.offsetTop = 20;
        pico.offsetBottom = 15;
    }

    /**
     * Erstellt die Namen der Bilddateien.
     * @param {string} prefix - Anfang des Bildpfads
     * @param {number} count - Anzahl der Bilder
     * @returns {string[]} Liste der Bildpfade fuer die Animation.
     */
    imagePaths(prefix, count) {
        const paths = [];
        for (let i = 1; i <= count; i++) {
            paths.push(prefix + i + '.png');
        }
        return paths;
    }

    /** Legt fest, welche Bilder Pico benutzt. */
    setImagePaths() {
        const pico = this;
        pico.IMAGES_WALKING = this.imagePaths('img/player/player-run-0', 6);
        pico.IMAGES_IDLE = this.imagePaths('img/player/idle-premium/pico-idle-premium-0', 7);
        pico.IMAGES_DANCE = this.imagePaths('img/player/dance/pico-idle-funny-0', 6);
        pico.IMAGES_JUMPING = this.imagePaths('img/player/jump/pico-jump-0', 3);
        pico.IMAGES_FALLING = this.imagePaths('img/player/fall/pico-fall-0', 3);
    }

    /** Lädt alle Bilder für Picos Bewegungen. */
    loadAllImages() {
        const pico = this;
        this.setImagePaths();
        pico.loadImages(pico.IMAGES_WALKING);
        pico.loadImages(pico.IMAGES_IDLE);
        pico.loadImages(pico.IMAGES_DANCE);
        pico.loadImages(pico.IMAGES_JUMPING);
        pico.loadImages(pico.IMAGES_FALLING);
        pico.img = pico.imageCache[pico.IMAGES_IDLE[0]];
    }

    /** Wählt das passende Bild für Pico aus. */
    updateAnimation() {
        const pico = this;
        const now = GameState.now();
        if (pico.isAboveGround()) this.selectAirAnimation(now);
        else if (pico.isMoving) this.showAnimation('walk', pico.IMAGES_WALKING, now);
        else this.updateIdleAnimation(now);
    }

    /**
     * Prüft, ob Pico hoch- oder runterfällt.
     * @param {number} now - aktueller Zeitstempel
     */
    selectAirAnimation(now) {
        const pico = this;
        if (pico.speedY > 0) this.showAnimation('jump', pico.IMAGES_JUMPING, now);
        else this.showAnimation('fall', pico.IMAGES_FALLING, now);
    }

    /**
     * Wechselt zum nächsten Bild.
     * @param {string} state - Name der Animation
     * @param {string[]} images - Bildpfade fuer die Animation
     * @param {number} now - aktueller Zeitstempel
     */
    showAnimation(state, images, now) {
        const pico = this;
        if (pico.currentAnimation !== state) {
            pico.currentAnimation = state;
            pico.currentImage = 0;
            pico.lastAnimationAt = 0;
        }
        if (now - pico.lastAnimationAt < 130) return;
        pico.playAnimation(images);
        pico.lastAnimationAt = now;
    }

    /** Startet die Wartezeit wieder bei null. */
    resetIdleState() {
        const pico = this;
        if (pico.isSleeping) audioManager.stopSound('snore');
        pico.idleSince = GameState.now();
        pico.isSleeping = false;
        pico.dancePlayed = false;
        pico.danceSince = 0;
        pico.currentAnimation = '';
    }

    /**
     * Pico tanzt nach 10 Sekunden und ruht nach 15 Sekunden.
     * @param {number} now - aktueller Zeitstempel
     */
    updateIdleAnimation(now) {
        const pico = this;
        const idleFor = now - pico.idleSince;
        if (idleFor >= 15000 && !pico.isSleeping) audioManager.playSound('snore');
        pico.isSleeping = idleFor >= 15000;
        if (pico.isSleeping) return this.showAnimation('sleep', pico.IMAGES_IDLE, now);
        if (!pico.dancePlayed && idleFor >= 10000) this.startDance(now);
        if (pico.dancePlayed && now - pico.danceSince < 3000) {
            return this.showAnimation('dance', pico.IMAGES_DANCE, now);
        }
        this.showAnimation('idle', pico.IMAGES_IDLE, now);
    }

    /**
     * Lässt Pico einmal tanzen.
     * @param {number} now - aktueller Zeitstempel
     */
    startDance(now) {
        const pico = this;
        pico.dancePlayed = true;
        pico.danceSince = now;
        pico.currentAnimation = '';
    }
}
