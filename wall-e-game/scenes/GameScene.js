export default class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
  }

  create() {
    this.cursors = this.input.keyboard.createCursorKeys();

    this.platformHeight = 40;
    this.platformGap = 40; // Packed: gap equals height

    // GROUPS - Initialize BEFORE generating platforms
    this.platforms = this.physics.add.staticGroup();
    this.enemies = this.physics.add.group();
    this.chests = this.physics.add.group({ immovable: true, allowGravity: false });
    this.coinsGroup = this.physics.add.group();

    this.generateInitialPlatforms();

    // PLAYER - spawning higher so they don't get stuck immediately
    this.player = this.physics.add.sprite(400, 200, "player");
    // Scale down Wall-E sprite
    this.player.setDisplaySize(35, 35); // Force size to match enemies roughly
    this.player.setCollideWorldBounds(false); // Disable world bounds so we can go down indefinitely
    this.player.currentPlatform = null; // Track current platform

    this.physics.add.collider(this.player, this.platforms, this.onLand, null, this);
    this.physics.add.collider(this.enemies, this.platforms, this.onObjectLand, null, this);
    this.physics.add.collider(this.chests, this.platforms, this.onObjectLand, null, this);
    this.physics.add.collider(this.coinsGroup, this.platforms, this.onObjectLand, null, this);

    this.physics.add.overlap(this.player, this.coinsGroup, this.collectCoin, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.hitEnemy, null, this);
    this.physics.add.overlap(this.player, this.chests, this.openChest, null, this);

    // stats
    this.battery = 100;
    this.coins = 0;
    this.events.emit("batteryChanged", this.battery);
    this.events.emit("coinsChanged", this.coins);

    // battery drain
    this.time.addEvent({
      delay: 1000,
      callback: () => {
        this.battery--;
        this.events.emit("batteryChanged", this.battery);
        if (this.battery <= 0) this.gameOver();
      },
      loop: true,
    });

    // Ensure UI is running
    this.scene.launch("UIScene");
  }

  generateInitialPlatforms() {
    const colors = [0xffc857, 0x6ec1e4, 0xc3f584, 0xff8fab, 0xff9f1c, 0x2ec4b6];

    // Start spawning from y=400 downwards
    const startY = 400;
    for (let i = 0; i < 20; i++) { // Spawn more initial platforms to fill screen
      const y = startY + i * this.platformGap;
      const color = Phaser.Utils.Array.GetRandom(colors);

      // Use tileSprite for the sand texture
      const platform = this.add.tileSprite(400, y, 800, this.platformHeight, "platform");
      platform.setTint(color); // Apply color tint to the sand texture

      this.physics.add.existing(platform, true);
      this.platforms.add(platform);

      // Only spawn objects on deeper platforms, not the very first ones
      if (i > 5) this.spawnObjectsOnPlatform(y, platform);
    }
  }

  spawnObjectsOnPlatform(y, platform) {
    platform.attachedObjects = [];

    // enemy drone - Increased chance
    if (Phaser.Math.Between(0, 100) < 60) {
      const enemy = this.add.rectangle(Phaser.Math.Between(100, 700), y - 40, 30, 30, 0xff0000);
      this.physics.add.existing(enemy);
      enemy.body.setAllowGravity(false);
      this.enemies.add(enemy);
      platform.attachedObjects.push(enemy);

      this.startEnemyTween(enemy);
    }

    // chest
    if (Phaser.Math.Between(0, 100) < 20) {
      const chest = this.add.rectangle(Phaser.Math.Between(100, 700), y - 35, 35, 35, 0x888888);
      this.physics.add.existing(chest);
      chest.body.setAllowGravity(false);
      this.chests.add(chest);
      platform.attachedObjects.push(chest);
    }

    // coins
    for (let i = 0; i < Phaser.Math.Between(1, 3); i++) {
      const coin = this.add.circle(Phaser.Math.Between(50, 750), y - 60, 6, 0xffff00);
      this.physics.add.existing(coin);
      coin.body.setAllowGravity(false);
      this.coinsGroup.add(coin);
      platform.attachedObjects.push(coin);
    }
  }

  startEnemyTween(enemy) {
    if (enemy.moveTween) {
      enemy.moveTween.stop();
      enemy.moveTween = null;
    }

    // Determine random direction/range
    const duration = Phaser.Math.Between(2000, 4000);
    const targetX = enemy.x < 400 ? 700 : 100;

    enemy.moveTween = this.tweens.add({
      targets: enemy,
      x: targetX,
      duration: duration,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    enemy.isFalling = false;
  }

  onLand(player, platform) {
    if (player.body.velocity.y > 0 || player.body.touching.down) {
      player.currentPlatform = platform;
    }
  }

  onObjectLand(object, platform) {
    // If object was falling (implied by gravity being enabled), stop it and re-attach?
    // Actually, just re-enable behavior if it's an enemy

    if (object.body.touching.down && object.active) {
      // Stop gravity so it stays on platform
      // object.body.setAllowGravity(false); 
      // ^ Actually keep gravity ON so it naturally stays on top if platform moves? 
      // But platforms are static. So we can disable gravity again to be safe/efficient.

      object.body.setVelocityY(0);
      object.body.setAllowGravity(false);

      // Re-attach to the new platform so it falls again later?
      if (!platform.attachedObjects) platform.attachedObjects = [];
      if (!platform.attachedObjects.includes(object)) {
        platform.attachedObjects.push(object);
      }

      // If it's an enemy and has no tween, restart it
      // We can check if it's in the enemies group
      if (this.enemies.contains(object) && !object.moveTween) {
        this.startEnemyTween(object);
      }
    }
  }

  spawnNewPlatformBelow() {
    const lowest = this.getLowestPlatformY();
    const colors = [0xffc857, 0x6ec1e4, 0xc3f584, 0xff8fab, 0xff9f1c, 0x2ec4b6];

    const newY = lowest + this.platformGap;
    const color = Phaser.Utils.Array.GetRandom(colors);

    const platform = this.add.tileSprite(400, newY, 800, this.platformHeight, "platform");
    platform.setTint(color);

    this.physics.add.existing(platform, true);
    this.platforms.add(platform);

    this.spawnObjectsOnPlatform(newY, platform);
  }

  getLowestPlatformY() {
    let maxY = -99999;
    this.platforms.getChildren().forEach(p => {
      if (p.y > maxY) maxY = p.y;
    });
    // If no platforms exist (rare edge case), return startY
    if (maxY === -99999) return 400;
    return maxY;
  }

  collectCoin(player, coin) {
    coin.destroy();
    this.coins += 1;
    this.events.emit("coinsChanged", this.coins);
  }

  hitEnemy(player, enemy) {
    // STOMP MECHANIC
    // Check if player is falling and is above the enemy
    if (player.body.velocity.y > 0 && player.y < enemy.y - enemy.height / 2) {
      // Kill enemy
      if (enemy.moveTween) enemy.moveTween.stop(); // Stop any movement tween
      enemy.destroy();

      // Bounce player
      player.setVelocityY(-350);

      // Visual feedback for stomp (simple particle)
      this.createDebrisEffect(enemy.x, enemy.y, 0xff0000);
    } else {
      // Hit by enemy
      if (enemy.moveTween) enemy.moveTween.stop(); // Stop any movement tween
      enemy.destroy();
      this.battery -= 10;
      this.cameras.main.shake(200, 0.01);
      this.events.emit("batteryChanged", this.battery);
      if (this.battery <= 0) this.gameOver();
    }
  }

  openChest(player, chest) {
    chest.destroy();

    const coinsFound = Phaser.Math.Between(5, 15);
    this.coins += coinsFound;
    this.events.emit("coinsChanged", this.coins);

    // Also give some battery
    this.battery = Math.min(100, this.battery + 15);
    this.events.emit("batteryChanged", this.battery);

    const txt = this.add.text(this.player.x, this.player.y - 60, `+${coinsFound} Scrap!`, {
      fontSize: "16px",
      color: "#ffff00",
      stroke: "#000000",
      strokeThickness: 2
    }).setOrigin(0.5);

    this.tweens.add({
      targets: txt,
      y: txt.y - 50,
      alpha: 0,
      duration: 1000,
      onComplete: () => txt.destroy()
    });
  }

  createDebrisEffect(x, y, color) {
    // Simple debris effect
    for (let i = 0; i < 8; i++) {
      const debris = this.add.rectangle(x + Phaser.Math.Between(-40, 40), y, 10, 10, color);
      this.physics.add.existing(debris);
      debris.body.setVelocity(Phaser.Math.Between(-100, 100), Phaser.Math.Between(-200, 0));
      debris.body.setGravityY(500);

      this.tweens.add({
        targets: debris,
        alpha: 0,
        duration: 800,
        onComplete: () => debris.destroy()
      });
    }
  }

  update() {
    if (!this.player) return;

    if (this.cursors.left.isDown) this.player.setVelocityX(-200);
    else if (this.cursors.right.isDown) this.player.setVelocityX(200);
    else this.player.setVelocityX(0);

    // JUMP
    if (this.cursors.up.isDown && this.player.body.touching.down) {
      this.player.setVelocityY(-420);

      // Animation: Squash and Stretch
      const currentScaleX = this.player.scaleX;
      const currentScaleY = this.player.scaleY;

      this.tweens.add({
        targets: this.player,
        scaleY: currentScaleY * 0.8,
        scaleX: currentScaleX * 1.2,
        duration: 100,
        yoyo: true,
        ease: 'Sine.easeInOut'
      });

      // Break the platform we just jumped from
      if (this.player.currentPlatform && this.player.currentPlatform.active) {
        const platformToBreak = this.player.currentPlatform;

        this.createDebrisEffect(this.player.x, platformToBreak.y, platformToBreak.fillColor);

        if (platformToBreak.attachedObjects) {
          platformToBreak.attachedObjects.forEach(obj => {
            // Enable gravity so they fall
            if (obj.body) {
              obj.body.setAllowGravity(true);
              obj.body.setVelocityY(100); // Small nudge down
            }
            // Stop patrol movement
            if (obj.moveTween) {
              obj.moveTween.stop();
              obj.moveTween = null;
            }
          });
        }

        this.platforms.remove(platformToBreak);
        platformToBreak.destroy();

        // Spawn new platform to keep the infinite loop going
        this.spawnNewPlatformBelow();
      }

      this.player.currentPlatform = null;
    }

    this.cameras.main.scrollY = this.player.y - 300;

    // Cleanup platforms that fall below visibility (optional optimization)
    // this.cleanupPlatforms(); 
  }

  gameOver() {
    this.scene.stop("UIScene");
    this.scene.stop("GameScene");
    this.scene.start("GameOverScene", { coins: this.coins });
  }
}
