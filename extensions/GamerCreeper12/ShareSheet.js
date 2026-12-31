// Name: ShareSheet
// ID: gamercreepernoobssharesheetextension
// Description: Share data from your browser.
// By: GamerCreeper12 <https://scratch.mit.edu/users/GamerCreeper12/>
// License: MPL-2.0

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("ShareSheet must run unsandboxed");
  }

  const Cast = Scratch.Cast;

  const MIME_EXTENSIONS = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/gif": "gif",
    "image/webp": "webp",
    "image/svg+xml": "svg",
    "image/bmp": "bmp",
    "image/avif": "avif",
  };

  const EXTENSION_MIME_TYPES = {};
  for (const [mimeType, extension] of Object.entries(MIME_EXTENSIONS)) {
    EXTENSION_MIME_TYPES[extension] = mimeType;
  }
  EXTENSION_MIME_TYPES.jpeg = "image/jpeg";

  const normalizeMimeType = (mimeType) =>
    typeof mimeType === "string"
      ? mimeType.split(";")[0].trim().toLowerCase()
      : "";

  const getExtensionFromName = (name) => {
    const fileName = Cast.toString(name).split(/[\\/]/).pop() || "";
    const match = /\.([a-z0-9]+)$/i.exec(fileName);
    return match ? match[1].toLowerCase() : "";
  };

  const getMimeType = (mimeType, fileName) => {
    const normalized = normalizeMimeType(mimeType);
    if (normalized) return normalized;
    return EXTENSION_MIME_TYPES[getExtensionFromName(fileName)] || "";
  };

  const getFileNameFromUrl = (url) => {
    try {
      const parsed = new URL(Cast.toString(url), location.href);
      const lastSegment = parsed.pathname.split("/").pop() || "";
      try {
        return decodeURIComponent(lastSegment);
      } catch (e) {
        return lastSegment;
      }
    } catch (e) {
      return "";
    }
  };

  const getMimeTypeFromDataUri = (dataUri) => {
    const match = /^data:([^;,]+)/i.exec(Cast.toString(dataUri));
    return match ? match[1] : "";
  };

  const makeFileName = (name, mimeType, fallbackName) => {
    let base = Cast.toString(name).split(/[\\/]/).pop() || "";
    try {
      base = decodeURIComponent(base);
    } catch (e) {
      // The name was not URI-encoded; leave it as-is.
    }
    const mimeExtension = MIME_EXTENSIONS[normalizeMimeType(mimeType)] || "";
    if (mimeExtension) {
      base = base.replace(/\.[^./\\]+$/, "");
    }
    base = base.replace(/[<>:"/\\|?*]/g, "_");
    base = Array.from(base)
      .filter((character) => character.charCodeAt(0) >= 32)
      .join("")
      .trim();
    if (!base) base = fallbackName;
    return mimeExtension ? `${base}.${mimeExtension}` : base;
  };

  const createImageFile = (blob, name, fallbackName, mimeTypeOverride) => {
    const mimeType = getMimeType(mimeTypeOverride || blob.type, name);
    const fileName = makeFileName(name, mimeType, fallbackName);
    return new File([blob], fileName, { type: mimeType });
  };

  const getErrorMessage = (err) => {
    if (err && typeof err.message === "string" && err.message) {
      return err.message;
    }
    return Cast.toString(err);
  };

  class GamerCreeperShareExtension {
    constructor() {
      this.resetState();
      Scratch.vm.runtime.on("PROJECT_START", () => this.resetState());
      Scratch.vm.runtime.on("PROJECT_LOADED", () => this.resetState());
    }

    resetState() {
      this.title = "";
      this.text = "";
      this.url = "";
      this.file = null;
      this.cancelled = false;
      this.hasError = false;
      this.errorMsg = "";
    }

    getInfo() {
      return {
        id: "gamercreepernoobssharesheetextension",
        name: Scratch.translate("ShareSheet"),
        color1: "#742DEB",
        color3: "#a176e8",
        blockIconURI:
          "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4KCjwhLS0gVXBsb2FkZWQgdG86IFNWRyBSZXBvLCB3d3cuc3ZncmVwby5jb20sIEdlbmVyYXRvcjogU1ZHIFJlcG8gTWl4ZXIgVG9vbHMgLS0+Cjxzdmcgd2lkdGg9IjgwMHB4IiBoZWlnaHQ9IjgwMHB4IiB2aWV3Qm94PSIwIDAgMjQgMjQiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGcgaWQ9IkNvbW11bmljYXRpb24gLyBTaGFyZV9pT1NfRXhwb3J0Ij4KICAgIDxwYXRoIGlkPSJWZWN0b3IiIGQ9Ik05IDZMMTIgM00xMiAzTDE1IDZNMTIgM1YxM003LjAwMDIzIDEwQzYuMDY4MzUgMTAgNS42MDI0MSAxMCA1LjIzNDg2IDEwLjE1MjJDNC43NDQ4MSAxMC4zNTUyIDQuMzU1MjMgMTAuNzQ0OCA0LjE1MjI0IDExLjIzNDlDNCAxMS42MDI0IDQgMTIuMDY4MSA0IDEzVjE3LjhDNCAxOC45MjAxIDQgMTkuNDc5OCA0LjIxNzk5IDE5LjkwNzZDNC40MDk3MyAyMC4yODM5IDQuNzE1NDcgMjAuNTkwNSA1LjA5MTggMjAuNzgyMkM1LjUxOTIgMjEgNi4wNzg5OSAyMSA3LjE5NjkxIDIxSDE2LjgwMzZDMTcuOTIxNSAyMSAxOC40ODA1IDIxIDE4LjkwNzkgMjAuNzgyMkMxOS4yODQyIDIwLjU5MDUgMTkuNTkwNSAyMC4yODM5IDE5Ljc4MjIgMTkuOTA3NkMyMCAxOS40ODAyIDIwIDE4LjkyMSAyMCAxNy44MDMxVjEzQzIwIDEyLjA2ODEgMTkuOTk5OSAxMS42MDI0IDE5Ljg0NzcgMTEuMjM0OUMxOS42NDQ3IDEwLjc0NDggMTkuMjU1NCAxMC4zNTUyIDE4Ljc2NTQgMTAuMTUyMkMxOC4zOTc4IDEwIDE3LjkzMTkgMTAgMTcgMTAiIHN0cm9rZT0iI0ZGRkZGRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIC8+CiAgPC9nPgo8L3N2Zz4=",
        blocks: [
          {
            opcode: "issupported",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("is share sheet supported?"),
          },
          {
            opcode: "settitleandtextto",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("set title to [TITLE]"),
            arguments: {
              TITLE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: Scratch.translate("Check out this file!"),
              },
            },
          },
          {
            opcode: "setdatatotxt",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("set text to [TXT]"),
            arguments: {
              TXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: Scratch.translate("Hello, World!"),
              },
            },
          },
          {
            opcode: "setdatatourl",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("set URL to [URL]"),
            arguments: {
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "https://example.com",
              },
            },
          },
          {
            opcode: "setdatatoimageurl",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("set image from URL [URL]"),
            arguments: {
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "https://example.com/image.png",
              },
            },
          },
          {
            opcode: "setdatatocostume",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("set image from costume [COSTUME]"),
            arguments: {
              COSTUME: {
                type: Scratch.ArgumentType.COSTUME,
              },
            },
          },
          {
            opcode: "share",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("share"),
          },
          {
            opcode: "isdatatosharesupported",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("is the data to share supported?"),
          },
          {
            opcode: "iscancelled",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("is sharing cancelled?"),
          },
          {
            opcode: "gotaerrortwhilesharing",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("got an error while sharing?"),
          },
          {
            opcode: "lasterrormsg",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("last error message"),
          },
        ],
      };
    }
    // helpers
    isShareSheetSupported() {
      return !!(navigator.share && navigator.canShare);
    }

    isShareSheetDataSupported(shareData) {
      if (!this.isShareSheetSupported()) return false;
      try {
        return !!navigator.canShare(shareData);
      } catch (err) {
        return false;
      }
    }

    clearError() {
      this.hasError = false;
      this.errorMsg = "";
    }

    setError(message) {
      this.hasError = true;
      this.errorMsg = message;
    }

    hasShareableData() {
      return !!(this.text || this.url || this.file);
    }

    buildShareData() {
      const shareData = {};
      if (this.title) shareData.title = this.title;
      if (this.text) shareData.text = this.text;
      if (this.url) shareData.url = this.url;
      if (this.file) shareData.files = [this.file];
      return shareData;
    }

    async shareDataForShareSheet() {
      this.cancelled = false;
      this.clearError();

      if (!this.isShareSheetSupported()) {
        this.setError(
          Scratch.translate("Sharing is not supported in this browser.")
        );
        return;
      }

      if (!this.hasShareableData()) {
        this.setError(Scratch.translate("There is no data to share."));
        return;
      }

      const shareData = this.buildShareData();
      if (!this.isShareSheetDataSupported(shareData)) {
        this.setError(Scratch.translate("The browser cannot share this data."));
        return;
      }

      try {
        await navigator.share(shareData);
      } catch (err) {
        if (err && err.name === "AbortError") {
          this.cancelled = true;
        } else {
          this.setError(getErrorMessage(err));
        }
      }
    }

    // blocks
    issupported() {
      return Cast.toBoolean(this.isShareSheetSupported());
    }

    settitleandtextto({ TITLE: title }) {
      this.title = Cast.toString(title);
    }

    setdatatotxt({ TXT: text }) {
      this.clearError();
      this.text = Cast.toString(text);
    }

    setdatatourl({ URL: url }) {
      this.clearError();
      this.url = Cast.toString(url);
    }

    async setdatatoimageurl({ URL: url }) {
      this.clearError();
      this.file = null;

      const urlString = Cast.toString(url);
      if (!urlString) return;

      try {
        const response = await Scratch.fetch(urlString);
        if (!response.ok) {
          throw new Error(
            Scratch.translate(
              {
                default: "Could not load the image (HTTP {status}).",
                description: "{status} is an HTTP status code",
              },
              { status: Cast.toString(response.status) }
            )
          );
        }
        const blob = await response.blob();
        this.file = createImageFile(
          blob,
          getFileNameFromUrl(urlString),
          "image"
        );
      } catch (err) {
        this.setError(getErrorMessage(err));
      }
    }

    async setdatatocostume({ COSTUME: costumeName }, util) {
      this.clearError();
      this.file = null;

      const name = Cast.toString(costumeName);
      const target = util.target;
      const costumeIndex = target.getCostumeIndexByName(name);
      if (costumeIndex === -1) {
        this.setError(
          Scratch.translate(
            {
              default: 'Costume "{costume}" was not found.',
              description: "{costume} is the name of a costume",
            },
            { costume: name }
          )
        );
        return;
      }

      const costume = target.sprite.costumes[costumeIndex];
      if (!costume || !costume.asset) {
        this.setError(
          Scratch.translate(
            "The costume's image is not available in this project."
          )
        );
        return;
      }

      try {
        const dataUri = costume.asset.encodeDataURI();
        const response = await Scratch.fetch(dataUri);
        const blob = await response.blob();
        const mimeType =
          blob.type ||
          (costume.asset.assetType && costume.asset.assetType.contentType) ||
          getMimeTypeFromDataUri(dataUri);
        this.file = createImageFile(blob, costume.name, "costume", mimeType);
      } catch (err) {
        this.setError(getErrorMessage(err));
      }
    }

    async share() {
      await this.shareDataForShareSheet();
    }

    isdatatosharesupported() {
      if (!this.hasShareableData()) return false;
      return Cast.toBoolean(
        this.isShareSheetDataSupported(this.buildShareData())
      );
    }

    iscancelled() {
      return this.cancelled;
    }

    gotaerrortwhilesharing() {
      return this.hasError;
    }

    lasterrormsg() {
      return this.errorMsg;
    }
  }
  Scratch.extensions.register(new GamerCreeperShareExtension());
})(Scratch);
