// Name: Ink Render Blur
// ID: inkRenderBlur
// Description: Apply a gaussian blur to sprites or the stage, with per-target and global control.
// By: Redred-15 <https://scratch.mit.edu/users/Redred-15/>
// License: MIT

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("Ink Render Blur must run unsandboxed");
  }

  const I18N = {
    "Ink Render Blur": "Ink 渲染模糊",
    "Set [target] blur to [n]": "设置 [target] 的模糊为 [n]",
    "Get [target] blur": "[target] 的模糊值",
    "Reset [target]": "还原 [target]",
    "Clear All": "清理所有",
    "this sprite": "当前角色",
    Stage: "舞台",
    "all sprites": "全局",
  };

  const isZh = () => {
    try {
      if (typeof navigator !== "undefined" && navigator.language) {
        return navigator.language.toLowerCase().indexOf("zh") === 0;
      }
    } catch (e) {
      /* ignore */
    }
    return false;
  };

  const _origTranslate =
    typeof Scratch.translate === "function" ? Scratch.translate : null;

  const t = (key) => {
    if (isZh() && Object.prototype.hasOwnProperty.call(I18N, key))
      return I18N[key];
    if (_origTranslate) {
      try {
        const r = _origTranslate(key);
        if (r) return r;
      } catch (e) {
        /* ignore */
      }
    }
    return key;
  };

  const runtime = Scratch.vm.runtime;
  const renderer = runtime.renderer;
  const ArgumentType = Scratch.ArgumentType;

  class InkRenderBlur {
    constructor() {
      this.db = {};
      runtime.on("PROJECT_STOP_ALL", () => this.clearAll());
    }

    getInfo() {
      return {
        id: "inkRenderBlur",
        name: t("Ink Render Blur"),
        color1: "#1e88e5",
        color2: "#1565c0",
        color3: "#42a5f5",
        blocks: [
          {
            opcode: "setBlur",
            blockType: Scratch.BlockType.COMMAND,
            text: t("Set [target] blur to [n]"),
            arguments: {
              target: {
                type: ArgumentType.STRING,
                menu: "targets",
                defaultValue: "_self_",
              },
              n: { type: ArgumentType.NUMBER, defaultValue: 10 },
            },
          },
          {
            opcode: "getBlur",
            blockType: Scratch.BlockType.REPORTER,
            text: t("Get [target] blur"),
            arguments: {
              target: {
                type: ArgumentType.STRING,
                menu: "targets",
                defaultValue: "_self_",
              },
            },
          },
          {
            opcode: "reset",
            blockType: Scratch.BlockType.COMMAND,
            text: t("Reset [target]"),
            arguments: {
              target: {
                type: ArgumentType.STRING,
                menu: "targets",
                defaultValue: "_self_",
              },
            },
          },
          {
            opcode: "clear",
            blockType: Scratch.BlockType.COMMAND,
            text: t("Clear All"),
          },
        ],
        menus: {
          targets: { acceptReporters: true, items: "getTargets" },
        },
      };
    }

    getTargets() {
      const m = [
        { text: t("this sprite"), value: "_self_" },
        { text: t("Stage"), value: "_stage_" },
        { text: t("all sprites"), value: "_all_" },
      ];
      for (const target of runtime.targets) {
        if (target.isOriginal && !target.isStage) {
          m.push({ text: target.getName(), value: target.getName() });
        }
      }
      return m;
    }

    _resolveIds(val, util) {
      if (val === "_self_") return [util.target.drawableID];
      if (val === "_stage_") return [runtime.getTargetForStage().drawableID];
      if (val === "_all_") {
        return runtime.targets
          .map((x) => x.drawableID)
          .filter((id) => id !== undefined);
      }
      const found = runtime.targets.find(
        (x) => x.getName() === val && !x.isStage
      );
      return found ? [found.drawableID] : [];
    }

    _getBaseURI(skin) {
      if (skin._svgImage && skin._svgImage.src) return skin._svgImage.src;
      if (skin._silhouette) {
        if (skin._silhouette._lazyData)
          return skin._silhouette._lazyData.toDataURL();
        if (skin._silhouette._colorData) {
          const { _colorData: data, _width: w, _height: h } = skin._silhouette;
          const cv = document.createElement("canvas");
          cv.width = w;
          cv.height = h;
          cv.getContext("2d").putImageData(new ImageData(data, w, h), 0, 0);
          return cv.toDataURL();
        }
      }
      return null;
    }

    async _process(drawableId, blur) {
      const drawable = renderer._allDrawables[drawableId];
      if (!drawable || !drawable.skin) return;

      if (!this.db[drawableId]) {
        this.db[drawableId] = {
          baseSkinId: drawable.skin.id,
          fxSkinId: null,
          value: 0,
        };
      }
      const data = this.db[drawableId];

      if (blur <= 0 || isNaN(blur)) return this._restore(drawableId);
      blur = Math.min(blur, 50);

      const baseSkin = renderer._allSkins[data.baseSkinId];
      const uri = this._getBaseURI(baseSkin);
      if (!uri) return;

      const margin = Math.ceil(blur * 2);
      const w = baseSkin.size[0] + margin * 2;
      const h = baseSkin.size[1] + margin * 2;

      const cvs = document.createElement("canvas");
      cvs.width = Math.round(w);
      cvs.height = Math.round(h);
      const ctx = cvs.getContext("2d");

      // 图片源是本地生成的 data URL / 已加载的造型，不涉及网络请求
      // eslint-disable-next-line extension/check-can-fetch
      const img = new Image();
      img.src = uri;
      await img.decode();

      ctx.filter = "blur(" + blur + "px)";
      ctx.drawImage(img, margin, margin, baseSkin.size[0], baseSkin.size[1]);

      const fxDataURL = cvs.toDataURL("image/png");

      const svgWrapper =
        '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        w +
        '" height="' +
        h +
        '">' +
        '<image href="' +
        fxDataURL +
        '" width="' +
        w +
        '" height="' +
        h +
        '"/></svg>';
      const rc = baseSkin.rotationCenter.map((v) => v + margin);

      if (data.fxSkinId && renderer._allSkins[data.fxSkinId]) {
        renderer.destroySkin(data.fxSkinId);
      }
      data.fxSkinId = renderer.createSVGSkin(svgWrapper, rc);
      data.value = blur;

      const newSkin = renderer._allSkins[data.fxSkinId];
      if (newSkin) {
        await new Promise((resolve) => {
          const check = () => {
            if (newSkin._svgImage && newSkin._svgImage.complete) {
              drawable.skin = newSkin;
              runtime.requestRedraw();
              resolve();
            } else {
              requestAnimationFrame(check);
            }
          };
          check();
        });
      }
    }

    _restore(id) {
      const data = this.db[id];
      const drawable = renderer._allDrawables[id];
      if (data && drawable) {
        drawable.skin = renderer._allSkins[data.baseSkinId];
        data.value = 0;
        runtime.requestRedraw();
      }
    }

    clearAll() {
      for (const id in this.db) {
        this._restore(id);
        const d = this.db[id];
        if (d.fxSkinId && renderer._allSkins[d.fxSkinId]) {
          renderer.destroySkin(d.fxSkinId);
        }
      }
      this.db = {};
      runtime.requestRedraw();
    }

    async setBlur(args, util) {
      const ids = this._resolveIds(args.target, util);
      for (const id of ids) await this._process(id, Number(args.n));
    }

    getBlur(args, util) {
      const ids = this._resolveIds(args.target, util);
      return ids.length === 1 && this.db[ids[0]] ? this.db[ids[0]].value : 0;
    }

    reset(args, util) {
      const ids = this._resolveIds(args.target, util);
      for (const id of ids) this._restore(id);
    }

    clear() {
      this.clearAll();
    }
  }

  Scratch.extensions.register(new InkRenderBlur());
})(Scratch);
