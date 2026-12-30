// Name: Gemini
// ID: benjaGemini
// Description: Connects TurboWarp projects to Google's Gemini AI API.
// By: Benja
// License: MPL-2.0

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("Gemini requiere modo sin sandbox.");
  }

  class Gemini {
    constructor() {
      this.apiKey = "";
      this.model = "gemini-2.5-flash";
      this.instructions = "";
      this.history = [];
      this.lastAnswer = "";
      this.lastError = "";
      this.lastJSON = "";
      this.httpStatus = 0;
      this.isBusy = false;
      this.connectionStatus = "Sin comprobar";
    }

    getInfo() {
      return {
        id: "benjaGemini",
        name: Scratch.translate("Gemini"),
        color1: "#4285F4",
        color2: "#3367D6",
        color3: "#174EA6",
        blocks: [
          {
            opcode: "setKey",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("configurar clave API [KEY]"),
            arguments: {
              KEY: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: ""
              }
            }
          },
          {
            opcode: "setModel",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("cambiar modelo a [MODEL]"),
            arguments: {
              MODEL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "gemini-2.5-flash"
              }
            }
          },
          {
            opcode: "currentModel",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("modelo actual")
          },
          {
            opcode: "setInstructions",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("establecer instrucciones [TEXT]"),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "Respondé en español."
              }
            }
          },
          {
            opcode: "ask",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("preguntar a Gemini [PROMPT]"),
            arguments: {
              PROMPT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "¡Hola!"
              }
            }
          },
          {
            opcode: "answer",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("respuesta de Gemini")
          },
          {
            opcode: "busy",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("Gemini está respondiendo")
          },
          {
            opcode: "clear",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("borrar conversación")
          },
          {
            opcode: "checkConnection",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("comprobar conexión")
          },
          {
            opcode: "connection",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("estado de conexión")
          },
          {
            opcode: "status",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("estado HTTP")
          },
          {
            opcode: "error",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("error de Gemini API")
          },
          {
            opcode: "json",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("dato JSON [PATH]"),
            arguments: {
              PATH: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "candidates.0.finishReason"
              }
            }
          }
        ]
      };
    }

    setKey(args) {
      this.apiKey = String(args.KEY).trim();
      this.connectionStatus = "Sin comprobar";
    }

    setModel(args) {
      this.model = String(args.MODEL).trim().replace(/^models\//, "");
      this.connectionStatus = "Sin comprobar";
    }

    currentModel() {
      return this.model;
    }

    setInstructions(args) {
      this.instructions = String(args.TEXT);
    }

    answer() {
      return this.lastAnswer;
    }

    busy() {
      return this.isBusy;
    }

    connection() {
      return this.connectionStatus;
    }

    status() {
      return this.httpStatus;
    }

    error() {
      return this.lastError;
    }

    json(args) {
      try {
        let value = JSON.parse(this.lastJSON);

        for (const key of String(args.PATH).split(".")) {
          value = value?.[key];
        }

        return typeof value === "object"
          ? JSON.stringify(value)
          : String(value ?? "");
      } catch {
        return "";
      }
    }

    async checkConnection() {
      if (!this.apiKey) {
        this.lastError = "Falta configurar la clave API.";
        this.connectionStatus = "Error";
        return;
      }

      this.isBusy = true;
      this.lastError = "";
      this.connectionStatus = "Comprobando...";

      try {
        const response = await Scratch.fetch(
          "https://generativelanguage.googleapis.com/v1beta/models",
          {
            headers: {
              "x-goog-api-key": this.apiKey
            }
          }
        );

        this.httpStatus = response.status;
        const data = await response.json();
        this.lastJSON = JSON.stringify(data);

        if (!response.ok) {
          throw new Error(data.error?.message || "Error HTTP");
        }

        this.connectionStatus = "Conectado";
      } catch (e) {
        this.lastError = e.message;
        this.connectionStatus = "Error";
      } finally {
        this.isBusy = false;
      }
    }

    async ask(args) {
      if (!this.apiKey) {
        this.lastError = "Falta configurar la clave API.";
        return;
      }

      this.isBusy = true;
      this.lastError = "";
      this.lastAnswer = "";

      const userMessage = {
        role: "user",
        parts: [{ text: String(args.PROMPT) }]
      };

      const body = {
        contents: [...this.history, userMessage]
      };

      if (this.instructions) {
        body.systemInstruction = {
          parts: [{ text: this.instructions }]
        };
      }

      try {
        const response = await Scratch.fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" +
            encodeURIComponent(this.model) +
            ":generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": this.apiKey
            },
            body: JSON.stringify(body)
          }
        );

        this.httpStatus = response.status;
        const data = await response.json();
        this.lastJSON = JSON.stringify(data);

        if (!response.ok) {
          throw new Error(data.error?.message || "Error HTTP");
        }

        this.lastAnswer = (
          data.candidates?.[0]?.content?.parts || []
        )
          .filter(part => typeof part.text === "string")
          .map(part => part.text)
          .join("\n");

        if (this.lastAnswer) {
          this.history.push(userMessage);
          this.history.push({
            role: "model",
            parts: [{ text: this.lastAnswer }]
          });
        }
      } catch (e) {
        this.lastError = e.message;
      } finally {
        this.isBusy = false;
      }
    }

    clear() {
      this.history = [];
      this.lastAnswer = "";
      this.lastError = "";
    }
  }

  Scratch.extensions.register(new Gemini());
})(Scratch);
