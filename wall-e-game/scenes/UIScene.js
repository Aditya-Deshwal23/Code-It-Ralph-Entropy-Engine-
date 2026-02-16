export default class UIScene extends Phaser.Scene {
  constructor() {
    super("UIScene");
  }

  create() {
    this.batteryText = this.add.text(20, 20, "Battery: 100", {
      fontSize: "20px",
      color: "#00ff00"
    });

    this.scrapText = this.add.text(20, 50, "Scrap: 0", {
      fontSize: "20px",
      color: "#ffff00"
    });

    const gameScene = this.scene.get("GameScene");

    gameScene.events.on("batteryChanged", (val) => {
      this.batteryText.setText("Battery: " + val);
    });

    gameScene.events.on("coinsChanged", (val) => {
      this.scrapText.setText("Scrap: " + val);
    });

    const quitBtn = this.add.text(780, 20, "QUIT", {
      fontSize: "20px",
      color: "#ff0000",
      backgroundColor: "#000000"
    }).setOrigin(1, 0).setInteractive({ useHandCursor: true });

    quitBtn.on("pointerdown", () => {
      this.scene.stop("GameScene");
      this.scene.start("MenuScene");
    });
  }
}