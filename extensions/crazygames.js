// Name: Crazygames SDK
// ID: crazygames
// Description: Blocks that interact with the Crazygames SDK. Unofficial.
// By: RedHarLy <https://scratch.mit.edu/users/RedHarLy/>
// License: MIT

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("CrazyGames SDK extension must run unsandboxed.");
  }

  const Cast = Scratch.Cast;
  const SDK_URL = "https://sdk.crazygames.com/crazygames-sdk-v3.js";

  const getCrazySdk = () => {
    if (window.CrazyGames && window.CrazyGames.SDK) return window.CrazyGames.SDK;
    if (window.Crazygames && window.Crazygames.SDK) return window.Crazygames.SDK;
    if (window.CrazySDK) return window.CrazySDK;
    if (window.crazysdk) return window.crazysdk;
    return null;
  };

  const hasMethod = (object, name) => object && typeof object[name] === "function";

  class CrazyGamesExtension {
    constructor() {
      this.sdk = getCrazySdk();
      this.loadingPromise = null;
      this.initialized = false;
      this.lastStatus = "not loaded";
      this.lastAdStatus = "none";
      this.lastRewarded = false;
      this.lastDataValue = "";
      this.lastLeaderboardResult = "";
    }

    getInfo() {
      return {
        id: "crazygames",
        name: "CrazyGames SDK",
        color1: "#5b3df5",
        color2: "#432cc6",
        color3: "#2f1c91",
        blocks: [
          {
            opcode: "loadSdk",
            blockType: Scratch.BlockType.COMMAND,
            text: "load CrazyGames SDK"
          },
          {
            opcode: "initSdk",
            blockType: Scratch.BlockType.COMMAND,
            text: "initialize CrazyGames SDK"
          },
          {
            opcode: "isReady",
            blockType: Scratch.BlockType.BOOLEAN,
            text: "CrazyGames SDK ready?"
          },
          {
            opcode: "status",
            blockType: Scratch.BlockType.REPORTER,
            text: "CrazyGames SDK status"
          },
          "---",
          {
            opcode: "requestAd",
            blockType: Scratch.BlockType.COMMAND,
            text: "show [TYPE] ad",
            arguments: {
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "adTypes",
                defaultValue: "midgame"
              }
            }
          },
          {
            opcode: "requestRewardedAd",
            blockType: Scratch.BlockType.COMMAND,
            text: "show rewarded ad"
          },
          {
            opcode: "wasRewarded",
            blockType: Scratch.BlockType.BOOLEAN,
            text: "last rewarded ad completed?"
          },
          {
            opcode: "adStatus",
            blockType: Scratch.BlockType.REPORTER,
            text: "last ad status"
          },
          "---",
          {
            opcode: "loadingStart",
            blockType: Scratch.BlockType.COMMAND,
            text: "loading start"
          },
          {
            opcode: "loadingStop",
            blockType: Scratch.BlockType.COMMAND,
            text: "loading stop"
          },
          {
            opcode: "gameplayStart",
            blockType: Scratch.BlockType.COMMAND,
            text: "gameplay start"
          },
          {
            opcode: "gameplayStop",
            blockType: Scratch.BlockType.COMMAND,
            text: "gameplay stop"
          },
          {
            opcode: "happytime",
            blockType: Scratch.BlockType.COMMAND,
            text: "happytime"
          },
          "---",
          {
            opcode: "setDataItem",
            blockType: Scratch.BlockType.COMMAND,
            text: "set data [KEY] to [VALUE]",
            arguments: {
              KEY: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "save"
              },
              VALUE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "0"
              }
            }
          },
          {
            opcode: "getDataItem",
            blockType: Scratch.BlockType.REPORTER,
            text: "data [KEY]",
            arguments: {
              KEY: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "save"
              }
            }
          },
          {
            opcode: "lastDataItem",
            blockType: Scratch.BlockType.REPORTER,
            text: "last data value"
          },
          {
            opcode: "removeDataItem",
            blockType: Scratch.BlockType.COMMAND,
            text: "remove data [KEY]",
            arguments: {
              KEY: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "save"
              }
            }
          },
          {
            opcode: "clearData",
            blockType: Scratch.BlockType.COMMAND,
            text: "clear all data"
          },
          "---",
          {
            opcode: "postLeaderboardScore",
            blockType: Scratch.BlockType.COMMAND,
            text: "post score [SCORE] to leaderboard [ID]",
            arguments: {
              SCORE: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 100
              },
              ID: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "main"
              }
            }
          },
          {
            opcode: "showLeaderboard",
            blockType: Scratch.BlockType.COMMAND,
            text: "show leaderboard [ID]",
            arguments: {
              ID: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "main"
              }
            }
          },
          {
            opcode: "getLeaderboardScore",
            blockType: Scratch.BlockType.REPORTER,
            text: "my score in leaderboard [ID]",
            arguments: {
              ID: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "main"
              }
            }
          },
          {
            opcode: "getLeaderboardScores",
            blockType: Scratch.BlockType.REPORTER,
            text: "scores in leaderboard [ID] limit [LIMIT]",
            arguments: {
              ID: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "main"
              },
              LIMIT: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 10
              }
            }
          },
          {
            opcode: "getLeaderboards",
            blockType: Scratch.BlockType.REPORTER,
            text: "leaderboards"
          },
          {
            opcode: "leaderboardResult",
            blockType: Scratch.BlockType.REPORTER,
            text: "last leaderboard result"
          },
          "---",
          {
            opcode: "showBanner",
            blockType: Scratch.BlockType.COMMAND,
            text: "show banner id [ID] width [WIDTH] height [HEIGHT] at [POSITION]",
            arguments: {
              ID: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "crazygames-banner"
              },
              WIDTH: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 320
              },
              HEIGHT: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 50
              },
              POSITION: {
                type: Scratch.ArgumentType.STRING,
                menu: "positions",
                defaultValue: "bottom"
              }
            }
          },
          {
            opcode: "showResponsiveBanner",
            blockType: Scratch.BlockType.COMMAND,
            text: "show responsive banner id [ID] at [POSITION]",
            arguments: {
              ID: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "crazygames-banner"
              },
              POSITION: {
                type: Scratch.ArgumentType.STRING,
                menu: "positions",
                defaultValue: "bottom"
              }
            }
          },
          {
            opcode: "clearBanner",
            blockType: Scratch.BlockType.COMMAND,
            text: "clear banner id [ID]",
            arguments: {
              ID: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "crazygames-banner"
              }
            }
          },
          {
            opcode: "clearAllBanners",
            blockType: Scratch.BlockType.COMMAND,
            text: "clear all banners"
          }
        ],
        menus: {
          adTypes: {
            acceptReporters: true,
            items: ["midgame", "rewarded"]
          },
          positions: {
            acceptReporters: true,
            items: ["bottom", "top", "center"]
          }
        }
      };
    }

    async loadSdk() {
      this.sdk = getCrazySdk();
      if (this.sdk) {
        this.lastStatus = "loaded";
        return;
      }

      if (!this.loadingPromise) {
        this.lastStatus = "loading";
        this.loadingPromise = new Promise((resolve, reject) => {
          const existing = document.querySelector(`script[src="${SDK_URL}"]`);
          const script = existing || document.createElement("script");
          let done = false;

          const finish = () => {
            if (done) return;
            this.sdk = getCrazySdk();
            if (this.sdk) {
              done = true;
              this.lastStatus = "loaded";
              resolve();
            }
          };

          const fail = (message) => {
            if (done) return;
            done = true;
            this.lastStatus = message;
            reject(new Error(message));
          };

          script.addEventListener("load", finish, { once: true });
          script.addEventListener("error", () => {
            fail("failed to load SDK");
          }, { once: true });

          if (!existing) {
            script.src = SDK_URL;
            script.async = true;
            document.head.appendChild(script);
          } else {
            window.setTimeout(finish, 0);
          }

          window.setTimeout(() => {
            finish();
            if (!done) fail("SDK script loaded, but SDK object was not found");
          }, 15000);
        });
      }

      await this.loadingPromise;
    }

    async initSdk() {
      await this.loadSdk();
      if (hasMethod(this.sdk, "init") && !this.initialized) {
        await this.sdk.init();
      }
      this.initialized = true;
      this.lastStatus = "ready";
    }

    isReady() {
      this.sdk = getCrazySdk() || this.sdk;
      return Boolean(this.sdk && this.initialized);
    }

    status() {
      return this.lastStatus;
    }

    async ensureReady() {
      if (!this.initialized) {
        await this.initSdk();
      }
    }

    async callGameMethod(methodName) {
      await this.ensureReady();
      if (!this.sdk.game || !hasMethod(this.sdk.game, methodName)) {
        this.lastStatus = `game.${methodName} is not available`;
        return;
      }
      await this.sdk.game[methodName]();
      this.lastStatus = `game.${methodName} called`;
    }
// loading functions
    loadingStart() {
      return this.callGameMethod("loadingStart");
    }

    loadingStop() {
      return this.callGameMethod("loadingStop");
    }
// SDK gameplay elements.
    gameplayStart() {
      return this.callGameMethod("gameplayStart");
    }

    gameplayStop() {
      return this.callGameMethod("gameplayStop");
    }
// adds confetti effects to the crazygames site
    happytime() {
      return this.callGameMethod("happytime");
    }

    async requestAd(args) {
      const type = Cast.toString(args.TYPE || "midgame").toLowerCase();
      await this.showAd(type);
    }

    async requestRewardedAd() {
      await this.showAd("rewarded");
    }

    async showAd(type) {
      await this.ensureReady();
      this.lastRewarded = false;

      if (!this.sdk.ad || !hasMethod(this.sdk.ad, "requestAd")) {
        this.lastAdStatus = "ad.requestAd is not available";
        return;
      }

      this.lastAdStatus = `${type} requested`;

      await new Promise((resolve) => {
        let settled = false;
        const settle = (status, rewarded) => {
          if (settled) return;
          settled = true;
          this.lastAdStatus = status;
          this.lastRewarded = Boolean(rewarded);
          resolve();
        };

        const callbacks = {
          adStarted: () => {
            this.lastAdStatus = `${type} started`;
          },
          adError: (error) => {
            const message = error && error.message ? error.message : "ad error";
            settle(`${type} error: ${message}`, false);
          },
          adFinished: () => {
            settle(`${type} finished`, type === "rewarded");
          }
        };

        try {
          const result = this.sdk.ad.requestAd(type, callbacks);
          if (result && typeof result.then === "function") {
            result.then(() => {
              if (!settled) settle(`${type} finished`, type === "rewarded");
            }).catch((error) => {
              const message = error && error.message ? error.message : "ad error";
              settle(`${type} error: ${message}`, false);
            });
          }
        } catch (error) {
          const message = error && error.message ? error.message : "ad error";
          settle(`${type} error: ${message}`, false);
        }

        window.setTimeout(() => {
          if (!settled) settle(`${type} timed out`, false);
        }, 120000);
      });
    }

    wasRewarded() {
      return this.lastRewarded;
    }

    adStatus() {
      return this.lastAdStatus;
    }

    getDataModule() {
      return this.sdk && this.sdk.data ? this.sdk.data : null;
    }

    async setDataItem(args) {
      await this.ensureReady();
      const data = this.getDataModule();
      if (!data || !hasMethod(data, "setItem")) {
        this.lastStatus = "data.setItem is not available";
        return;
      }

      const key = Cast.toString(args.KEY);
      const value = Cast.toString(args.VALUE);
      await data.setItem(key, value);
      this.lastDataValue = value;
      this.lastStatus = `data ${key} saved`;
    }

    async getDataItem(args) {
      await this.ensureReady();
      const data = this.getDataModule();
      if (!data || !hasMethod(data, "getItem")) {
        this.lastStatus = "data.getItem is not available";
        return "";
      }

      const key = Cast.toString(args.KEY);
      const value = await data.getItem(key);
      this.lastDataValue = value === null || typeof value === "undefined" ? "" : Cast.toString(value);
      this.lastStatus = `data ${key} loaded`;
      return this.lastDataValue;
    }

    lastDataItem() {
      return this.lastDataValue;
    }

    async removeDataItem(args) {
      await this.ensureReady();
      const data = this.getDataModule();
      if (!data || !hasMethod(data, "removeItem")) {
        this.lastStatus = "data.removeItem is not available";
        return;
      }

      const key = Cast.toString(args.KEY);
      await data.removeItem(key);
      this.lastDataValue = "";
      this.lastStatus = `data ${key} removed`;
    }

    async clearData() {
      await this.ensureReady();
      const data = this.getDataModule();
      if (!data || !hasMethod(data, "clear")) {
        this.lastStatus = "data.clear is not available";
        return;
      }

      await data.clear();
      this.lastDataValue = "";
      this.lastStatus = "data cleared";
    }

    getLeaderboardModule() {
      if (!this.sdk) return null;
      return this.sdk.leaderboard || this.sdk.leaderboards || null;
    }

    stringifyResult(value) {
      if (value === null || typeof value === "undefined") return "";
      if (typeof value === "string") return value;
      try {
        return JSON.stringify(value);
      } catch (error) {
        return Cast.toString(value);
      }
    }

    async tryLeaderboardCall(calls) {
      let lastError = null;

      for (const call of calls) {
        const target = call.target;
        if (!target || !hasMethod(target, call.method)) continue;

        try {
          return {
            ok: true,
            value: await target[call.method].apply(target, call.args || []),
            method: call.method
          };
        } catch (error) {
          lastError = error;
        }
      }

      if (lastError) {
        return {
          ok: false,
          error: lastError
        };
      }

      return {
        ok: false,
        error: new Error("leaderboard module is not available")
      };
    }

    async postLeaderboardScore(args) {
      await this.ensureReady();
      const id = Cast.toString(args.ID || "main");
      const score = Number(args.SCORE) || 0;
      const leaderboard = this.getLeaderboardModule();

      const result = await this.tryLeaderboardCall([
        { target: leaderboard, method: "postScore", args: [id, score] },
        { target: leaderboard, method: "postScore", args: [{ id, score }] },
        { target: leaderboard, method: "submitScore", args: [id, score] },
        { target: leaderboard, method: "submitScore", args: [{ id, score }] },
        { target: this.sdk.user, method: "submitScore", args: [{ score }] },
        { target: this.sdk.user, method: "addScore", args: [score] }
      ]);

      if (result.ok) {
        this.lastLeaderboardResult = this.stringifyResult(result.value) || `score posted with ${result.method}`;
        this.lastStatus = `leaderboard score posted`;
      } else {
        const message = result.error && result.error.message ? result.error.message : Cast.toString(result.error);
        this.lastLeaderboardResult = message;
        this.lastStatus = `leaderboard post failed: ${message}`;
      }
    }

    async showLeaderboard(args) {
      await this.ensureReady();
      const id = Cast.toString(args.ID || "main");
      const leaderboard = this.getLeaderboardModule();

      const result = await this.tryLeaderboardCall([
        { target: leaderboard, method: "showLeaderboard", args: [id] },
        { target: leaderboard, method: "showLeaderboard", args: [{ id }] },
        { target: leaderboard, method: "show", args: [id] },
        { target: leaderboard, method: "show", args: [{ id }] }
      ]);

      if (result.ok) {
        this.lastLeaderboardResult = this.stringifyResult(result.value) || `leaderboard shown with ${result.method}`;
        this.lastStatus = "leaderboard shown";
      } else {
        const message = result.error && result.error.message ? result.error.message : Cast.toString(result.error);
        this.lastLeaderboardResult = message;
        this.lastStatus = `leaderboard show failed: ${message}`;
      }
    }

    async getLeaderboardScore(args) {
      await this.ensureReady();
      const id = Cast.toString(args.ID || "main");
      const leaderboard = this.getLeaderboardModule();

      const result = await this.tryLeaderboardCall([
        { target: leaderboard, method: "getScore", args: [id] },
        { target: leaderboard, method: "getScore", args: [{ id }] },
        { target: leaderboard, method: "getUserScore", args: [id] },
        { target: leaderboard, method: "getUserScore", args: [{ id }] }
      ]);

      if (result.ok) {
        this.lastLeaderboardResult = this.stringifyResult(result.value);
        this.lastStatus = "leaderboard score loaded";
        return this.lastLeaderboardResult;
      }

      const message = result.error && result.error.message ? result.error.message : Cast.toString(result.error);
      this.lastLeaderboardResult = message;
      this.lastStatus = `leaderboard score failed: ${message}`;
      return "";
    }

    async getLeaderboardScores(args) {
      await this.ensureReady();
      const id = Cast.toString(args.ID || "main");
      const limit = Math.max(1, Math.round(Number(args.LIMIT) || 10));
      const leaderboard = this.getLeaderboardModule();

      const result = await this.tryLeaderboardCall([
        { target: leaderboard, method: "getScores", args: [id, { limit }] },
        { target: leaderboard, method: "getScores", args: [{ id, limit }] },
        { target: leaderboard, method: "getLeaderboard", args: [id, { limit }] },
        { target: leaderboard, method: "getLeaderboard", args: [{ id, limit }] }
      ]);

      if (result.ok) {
        this.lastLeaderboardResult = this.stringifyResult(result.value);
        this.lastStatus = "leaderboard scores loaded";
        return this.lastLeaderboardResult;
      }

      const message = result.error && result.error.message ? result.error.message : Cast.toString(result.error);
      this.lastLeaderboardResult = message;
      this.lastStatus = `leaderboard scores failed: ${message}`;
      return "";
    }

    async getLeaderboards() {
      await this.ensureReady();
      const leaderboard = this.getLeaderboardModule();

      const result = await this.tryLeaderboardCall([
        { target: leaderboard, method: "getLeaderboards", args: [] },
        { target: leaderboard, method: "listLeaderboards", args: [] },
        { target: leaderboard, method: "list", args: [] }
      ]);

      if (result.ok) {
        this.lastLeaderboardResult = this.stringifyResult(result.value);
        this.lastStatus = "leaderboards loaded";
        return this.lastLeaderboardResult;
      }

      const message = result.error && result.error.message ? result.error.message : Cast.toString(result.error);
      this.lastLeaderboardResult = message;
      this.lastStatus = `leaderboards failed: ${message}`;
      return "";
    }

    leaderboardResult() {
      return this.lastLeaderboardResult;
    }

    prepareBannerElement(id, width, height, position) {
      const bannerId = Cast.toString(id).trim() || "crazygames-banner";
      let element = document.getElementById(bannerId);

      if (!element) {
        element = document.createElement("div");
        element.id = bannerId;
        document.body.appendChild(element);
      }

      const style = element.style;
      style.position = "fixed";
      style.zIndex = "2147483647";
      style.width = `${Math.max(1, Math.round(Number(width) || 320))}px`;
      style.height = `${Math.max(1, Math.round(Number(height) || 50))}px`;
      style.left = "50%";
      style.transform = "translateX(-50%)";
      style.display = "block";
      style.pointerEvents = "auto";

      if (position === "top") {
        style.top = "0";
        style.bottom = "";
      } else if (position === "center") {
        style.top = "50%";
        style.bottom = "";
        style.transform = "translate(-50%, -50%)";
      } else {
        style.top = "";
        style.bottom = "0";
      }

      return bannerId;
    }

    async showBanner(args) {
      await this.ensureReady();
      if (!this.sdk.banner || !hasMethod(this.sdk.banner, "requestBanner")) {
        this.lastStatus = "banner.requestBanner is not available";
        return;
      }

      const id = this.prepareBannerElement(args.ID, args.WIDTH, args.HEIGHT, Cast.toString(args.POSITION));
      await this.sdk.banner.requestBanner({
        id,
        width: Math.max(1, Math.round(Number(args.WIDTH) || 320)),
        height: Math.max(1, Math.round(Number(args.HEIGHT) || 50))
      });
      this.lastStatus = `banner ${id} requested`;
    }

    async showResponsiveBanner(args) {
      await this.ensureReady();
      if (!this.sdk.banner || !hasMethod(this.sdk.banner, "requestResponsiveBanner")) {
        this.lastStatus = "banner.requestResponsiveBanner is not available";
        return;
      }

      const id = this.prepareBannerElement(args.ID, 320, 50, Cast.toString(args.POSITION));
      await this.sdk.banner.requestResponsiveBanner(id);
      this.lastStatus = `responsive banner ${id} requested`;
    }

    async clearBanner(args) {
      await this.ensureReady();
      const id = Cast.toString(args.ID).trim() || "crazygames-banner";

      if (this.sdk.banner && hasMethod(this.sdk.banner, "clearBanner")) {
        await this.sdk.banner.clearBanner(id);
      }

      const element = document.getElementById(id);
      if (element) element.remove();
      this.lastStatus = `banner ${id} cleared`;
    }

    async clearAllBanners() {
      await this.ensureReady();

      if (this.sdk.banner && hasMethod(this.sdk.banner, "clearAllBanners")) {
        await this.sdk.banner.clearAllBanners();
      }

      document.querySelectorAll("[id^='crazygames-banner']").forEach((element) => {
        element.remove();
      });
      this.lastStatus = "all banners cleared";
    }
  }

  Scratch.extensions.register(new CrazyGamesExtension());
})(Scratch);
