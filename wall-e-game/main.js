import BootScene from "./scenes/BootScene.js";
import MenuScene from "./scenes/MenuScene.js";
import IntroScene from "./scenes/IntroScene.js";
import GameScene from "./scenes/GameScene.js";
import UIScene from "./scenes/UIScene.js";
import GameOverScene from "./scenes/GameOverScene.js";

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: "game-container",
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 500 },
      debug: false,
    },
  },
  scene: [BootScene, MenuScene, IntroScene, GameScene, UIScene, GameOverScene],
};

new Phaser.Game(config);