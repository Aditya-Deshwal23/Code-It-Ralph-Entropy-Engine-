export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super("GameOverScene");
  }

  init(data) {
    this.finalCoins = data.coins || 0;
  }

  create() {
    const { width, height } = this.scale;

    this.add.text(width / 2, height / 2 - 40, "GAME OVER", {
      fontSize: "40px",
      color: "#ff4444"
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 10, "Scrap Collected: " + this.finalCoins, {
      fontSize: "24px",
      color: "#ffffff"
    }).setOrigin(0.5);

    const restart = this.add.text(width / 2, height / 2 + 80, "RESTART", {
      fontSize: "26px",
      color: "#00ffcc"
    }).setOrigin(0.5).setInteractive();

    restart.on("pointerdown", () => {
      this.scene.stop("GameScene");
      this.scene.stop("UIScene");
      this.scene.start("IntroScene");
    });
  }
}