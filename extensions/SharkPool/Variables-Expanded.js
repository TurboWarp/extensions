// Name: Variables Expanded
// ID: DICandSPmonitorsPlus
// Description: Adds new monitor types and useful variable blocks.
// By: SharkPool and DogeIsCut
// License: MIT

// Version 1.6.0

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("Variables Expanded must run unsandboxed!");
  }

  const Cast = Scratch.Cast;
  const vm = Scratch.vm;
  const runtime = vm.runtime;
  const isPM = Scratch.extensions.isPenguinMod;
  const MonitorKey = Symbol("DICandSPmonitorsPlus_monitorType");
  const DataKey = Symbol("DICandSPmonitorsPlus_monitorData");

  const menuIconURI =
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMjEiIGhlaWdodD0iMzIxIiB2aWV3Qm94PSIwIDAgMzIxIDMyMSI+PGcgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIj48cGF0aCBkPSJNMTQuNSAxNjAuNWMwLTgwLjYzNCA2NS4zNjYtMTQ2IDE0Ni0xNDZzMTQ2IDY1LjM2NiAxNDYgMTQ2LTY1LjM2NiAxNDYtMTQ2IDE0Ni0xNDYtNjUuMzY2LTE0Ni0xNDYiIGZpbGw9IiNmZjhjMWEiLz48cGF0aCBkPSJNODkuNTg3IDY0LjU0YzYuMjE1IDIuNzMgOS4wNDUgOS45NzcgNi4zMjcgMTYuMTk3YTE3MS43IDE3MS43IDAgMCAwLTE0LjMxNSA2OC45MjZjMCAyNC41MyA1LjEyIDQ3LjgzIDE0LjMyNyA2OC45MjYgMi40NzMgNi4xNzQtLjQwNSAxMy4xOTUtNi41IDE1Ljg1N3MtMTMuMjAxIDAtMTYuMDQ5LTYuMDFhMTk2LjMgMTk2LjMgMCAwIDEtMTYuMzk0LTc4Ljc3M2MwLTI3Ljk4OSA1Ljg0Ni01NC42NDggMTYuMzk0LTc4Ljc3MmExMi4zMSAxMi4zMSAwIDAgMSAxNi4yMS02LjM1MW0xMDIuMjk0IDQ4LjE5OWEzNi45MiAzNi45MiAwIDAgMC0yOC44MjYgMTMuODU5bC00LjAzNyA1LjA0Ni0xLjM2Ni0zLjQzNGEyNC42MiAyNC42MiAwIDAgMC0yMi44NDQtMTUuNDcxaC0zLjk3NmMtNi43OTcgMC0xMi4zMDggNS41MS0xMi4zMDggMTIuMzA4czUuNTEgMTIuMzA4IDEyLjMwOCAxMi4zMDhoMy45NzZsNi41NDggMTYuMzctMTIuNzQgMTUuOTRhMTIuMyAxMi4zIDAgMCAxLTkuNjEyIDQuNjE1aC0uNDhjLTYuNzk4IDAtMTIuMzA4IDUuNTEtMTIuMzA4IDEyLjMwOHM1LjUxIDEyLjMwOCAxMi4zMDggMTIuMzA4aC40OGEzNi45MiAzNi45MiAwIDAgMCAyOC44MjYtMTMuODU5bDQuMDM3LTUuMDQ2IDEuMzY2IDMuNDM0YTI0LjYyIDI0LjYyIDAgMCAwIDIyLjg1NiAxNS40NzFoMy45NzZjNi43OTggMCAxMi4zMDgtNS41MSAxMi4zMDgtMTIuMzA4cy01LjUxLTEyLjMwOC0xMi4zMDgtMTIuMzA4aC0zLjk3NmwtNi41NDctMTYuMzcgMTIuNzM5LTE1Ljk0YTEyLjMgMTIuMyAwIDAgMSA5LjYxMi00LjYxNWguNDhjNi43OTggMCAxMi4zMDgtNS41MSAxMi4zMDgtMTIuMzA4cy01LjUxLTEyLjMwOC0xMi4zMDgtMTIuMzA4aC0uNDh6bTIzLjA2Ni0zMi4wMDJjLTIuNjc3LTYuMjIuMTc2LTEzLjQzNSA2LjM4My0xNi4xNDQgNi4yMDctMi43MSAxMy40MzYuMTA1IDE2LjE3NyA2LjI5OGExOTYuMyAxOTYuMyAwIDAgMSAxNi40MDcgNzguNzcyYzAgMjcuOTktNS44NDYgNTQuNjQ5LTE2LjM5NCA3OC43NzNhMTIuMzA4IDEyLjMwOCAwIDEgMS0yMi41NDktOS44NDcgMTcxLjcgMTcxLjcgMCAwIDAgMTQuMzI3LTY4LjkyNmMwLTI0LjUzLTUuMTItNDcuODMtMTQuMzQtNjguOTI2eiIgZmlsbD0iI2ZmZiIgZmlsbC1ydWxlPSJldmVub2RkIi8+PHBhdGggZD0iTTIxNS42MDUgMjg5LjQ5MWMtMTAuMjYxIDAtMTguNTgtOC4zMTktMTguNTgtMTguNTh2LTkwLjQyNWMwLTEwLjI2MiA4LjMxOS0xOC41OCAxOC41OC0xOC41OGgxLjIzOWMxMC4yNjIgMCAxOC41OCA4LjMxOCAxOC41OCAxOC41OHY5MC40MjVjMCAxMC4yNjEtOC4zMTggMTguNTgtMTguNTggMTguNTh6IiBmaWxsPSIjZmY4YzFhIiBzdHJva2U9IiNmZjhjMWEiIHN0cm9rZS13aWR0aD0iMTIuNSIvPjxwYXRoIGQ9Ik0xNTIuNDMyIDIyNS4wNzljMC0xMC4yNjIgOC4zMTktMTguNTggMTguNTgtMTguNThoOTAuNDI1YzEwLjI2MiAwIDE4LjU4IDguMzE4IDE4LjU4IDE4LjU4djEuMjM5YzAgMTAuMjYxLTguMzE4IDE4LjU4LTE4LjU4IDE4LjU4aC05MC40MjVjLTEwLjI2MSAwLTE4LjU4LTguMzE5LTE4LjU4LTE4LjU4eiIgZmlsbD0iI2ZmOGMxYSIgc3Ryb2tlPSIjZmY4YzFhIiBzdHJva2Utd2lkdGg9IjEyLjUiLz48cGF0aCBkPSJNMTYwLjM4IDIyNS4yOWMwLTYuNzYzIDUuNDgzLTEyLjI0NiAxMi4yNDctMTIuMjQ2aDg3LjI5OWM2Ljc2MyAwIDEyLjI0NiA1LjQ4MyAxMi4yNDYgMTIuMjQ2di44MTdjMCA2Ljc2My01LjQ4MyAxMi4yNDYtMTIuMjQ2IDEyLjI0NmgtODcuM2MtNi43NjMgMC0xMi4yNDYtNS40ODMtMTIuMjQ2LTEyLjI0NnoiIGZpbGw9IiNmZmYiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTIxNi42ODQgMTY5LjgwMmM2Ljc2NCAwIDEyLjI0NyA1LjQ4MyAxMi4yNDcgMTIuMjQ3djg3LjI5OWMwIDYuNzYzLTUuNDgzIDEyLjI0Ni0xMi4yNDcgMTIuMjQ2aC0uODE2Yy02Ljc2NCAwLTEyLjI0Ni01LjQ4My0xMi4yNDYtMTIuMjQ2di04Ny4yOTljMC02Ljc2NCA1LjQ4Mi0xMi4yNDcgMTIuMjQ2LTEyLjI0N3oiIGZpbGw9IiNmZmYiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTcuNSAxNjAuNWMwLTg0LjUgNjguNS0xNTMgMTUzLTE1M3MxNTMgNjguNSAxNTMgMTUzLTY4LjUgMTUzLTE1MyAxNTMtMTUzLTY4LjUtMTUzLTE1M3oiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2RiNmUwMCIgc3Ryb2tlLXdpZHRoPSIxNSIvPjwvZz48L3N2Zz4=";

  const BUILT_IN_FONTS = [
    ...new Set(Array.from(document.fonts).map((f) => f.family)),
  ].map((f) => ({ text: f, value: f }));

  const COLOR_HEX_REGEX = /^#([0-9A-F]{3}){1,2}$/i;

  const validMonitors = [
    {
      text: Scratch.translate("normal readout"),
      value: "normal readout",
      builtinMode: "default",
    },
    {
      text: Scratch.translate("large readout"),
      value: "large readout",
      builtinMode: "large",
    },
    {
      text: Scratch.translate("slider"),
      value: "slider",
      builtinMode: "slider",
    },
    { text: Scratch.translate("text"), value: "text" },
    { text: Scratch.translate("number"), value: "number" },
    { text: Scratch.translate("date"), value: "date" },
    { text: Scratch.translate("month"), value: "month" },
    { text: Scratch.translate("time"), value: "time" },
    { text: Scratch.translate("checkbox"), value: "checkbox" },
    { text: Scratch.translate("color"), value: "color" },
    { text: Scratch.translate("button"), value: "button" },
    { text: Scratch.translate("file"), value: "file" },
    { text: Scratch.translate("image"), value: "image" },
    { text: Scratch.translate("audio"), value: "audio" },
  ];

  const validEffects = [
    { text: Scratch.translate("blur"), value: "blur" },
    { text: Scratch.translate("brightness"), value: "brightness" },
    { text: Scratch.translate("ghost"), value: "ghost" },
    { text: Scratch.translate("saturation"), value: "saturation" },
    { text: Scratch.translate("hue"), value: "hue" },
    { text: Scratch.translate("invert"), value: "invert" },
    { text: Scratch.translate("sepia"), value: "sepia" },
    { text: Scratch.translate("contrast"), value: "contrast" },
    { text: Scratch.translate("direction"), value: "direction" },
    { text: Scratch.translate("scale x"), value: "scale x" },
    { text: Scratch.translate("scale y"), value: "scale y" },
    { text: Scratch.translate("skew x"), value: "skew x" },
    { text: Scratch.translate("skew y"), value: "skew y" },
  ];

  const varUpdateListener = {};
  const buttonMonitors = {
    clicks: new Set(),
    holds: new Set(),
  };

  const initMonitorData = (varObj, opt_clearEffects) => {
    const hasData = varObj[DataKey];

    if (!hasData) {
      varObj[DataKey] = {
        label: null,
        fontSize: null,
        font: null,
        background: null,
        borderColor: null,
        effects: null,
      };
    }

    if (!hasData || opt_clearEffects) {
      varObj[DataKey].effects = {
        blur: 0,
        brightness: 0,
        ghost: 0,
        saturation: 100,
        invert: 0,
        sepia: 0,
        contrast: 100,
        hue: 0,
        direction: 90,
        scalex: 100,
        scaley: 100,
        skewx: 0,
        skewy: 0,
      };
    }

    return varObj[DataKey];
  };

  const setVariable = (varObj, value) => {
    varObj.value = value;

    if (varObj.isCloud) {
      runtime.ioDevices.cloud.requestUpdateVariable(varObj.name, value);
    }
  };

  class VariablesExpanded {
    constructor() {
      runtime.on("BEFORE_EXECUTE", () => {
        runtime.startHats("DICandSPmonitorsPlus_whenButtonPressed");
      });

      runtime.on("MONITORS_UPDATE", (monitorList) => {
        // Sync custom monitor type to visible monitors.
        const list = isPM
          ? Object.entries(monitorList.toJSON())
          : monitorList.map;
        for (const [id, state] of list) {
          const fakeUtil = {
            target: state.targetId
              ? runtime.getTargetById(state.targetId)
              : runtime.getTargetForStage(),
          };

          const varObj = fakeUtil.target.lookupVariableById(id);
          if (!varObj) continue;

          this._updateMonitorStyle(varObj);

          const monitorType = varObj[MonitorKey];
          if (monitorType) {
            this.setMonitor(varObj.name, fakeUtil, monitorType);
          }
        }

        // Handle custom monitors
        for (const [id, func] of Object.entries(varUpdateListener)) {
          func();

          if (typeof scaffolding === "undefined") {
            // Fix Custom Monitors that were potentially double-clicked.
            const varMonitor = document.querySelector(
              `div[data-id="${id}"][class*="monitor"]`
            );
            if (!varMonitor) continue;

            Array.from(varMonitor.children).forEach((child) => {
              if (
                !child.className.includes("monitor_SPmonitorPlus") &&
                !child.style.display
              ) {
                delete varUpdateListener[id];

                const custMon = varMonitor.querySelector(
                  `div[class^="monitor_default-monitor_SPmonitorPlus"`
                );
                if (custMon) varMonitor.removeChild(custMon);
              }
            });
          }
        }
      });
    }
    getInfo() {
      return {
        id: "DICandSPmonitorsPlus",
        name: Scratch.translate("Variables Expanded"),
        color1: "#FF8C1A",
        color2: "#e67e17",
        color3: "#cc7015",
        menuIconURI,
        blocks: [
          {
            opcode: "exists",
            blockType: Scratch.BlockType.BOOLEAN,
            extensions: ["colours_data"],
            text: Scratch.translate("does [VARIABLE] exist?"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "my variable",
              },
            },
          },
          {
            opcode: "isShowing",
            blockType: Scratch.BlockType.BOOLEAN,
            extensions: ["colours_data"],
            text: Scratch.translate("is [VARIABLE] showing?"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            opcode: "setVis",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("[VIS] variable [VAR]"),
            arguments: {
              VAR: { type: Scratch.ArgumentType.STRING, menu: "variableMenu" },
              VIS: { type: Scratch.ArgumentType.STRING, menu: "VISIBLE" },
            },
          },
          "---",
          {
            opcode: "setString",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("set [VARIABLE] to [STRING]"),
            arguments: {
              STRING: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 0,
                exemptFromNormalization: true,
              },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            opcode: "setColor",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("set [VARIABLE] to [COLOR]"),
            arguments: {
              COLOR: { type: Scratch.ArgumentType.COLOR },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            opcode: "swapVars",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("swap [VAR1] with [VAR2]"),
            arguments: {
              VAR1: { type: Scratch.ArgumentType.STRING, menu: "variableMenu" },
              VAR2: { type: Scratch.ArgumentType.STRING, menu: "variableMenu" },
            },
          },
          {
            opcode: "reportVal",
            blockType: Scratch.BlockType.REPORTER,
            extensions: ["colours_data"],
            text: Scratch.translate("value of [VARIABLE]"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          "---",
          {
            opcode: "makeVariable",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("create variable named [VARIABLE] [TYPE]"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "my variable 2",
              },
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableTypeCreate",
              },
            },
          },
          {
            opcode: "deleteVariable",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("delete variable named [VARIABLE]"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "my variable 2",
              },
            },
          },
          {
            blockType: Scratch.BlockType.LABEL,
            text: Scratch.translate("Positioning"),
          },
          {
            opcode: "setPosition",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate(
              "set position of [VARIABLE] to x: [X] y: [Y]"
            ),
            arguments: {
              X: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            opcode: "currentPos",
            blockType: Scratch.BlockType.REPORTER,
            extensions: ["colours_data"],
            text: Scratch.translate("current [POSITION] of [VARIABLE]"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
              POSITION: {
                type: Scratch.ArgumentType.STRING,
                menu: "POSITIONS",
              },
            },
          },
          {
            blockType: Scratch.BlockType.LABEL,
            text: Scratch.translate("Monitors"),
          },
          {
            opcode: "setVariableToType",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("set [VARIABLE] monitor type to [TYPE]"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variablesTypeMenu",
              },
            },
          },
          {
            opcode: "getVariableType",
            blockType: Scratch.BlockType.REPORTER,
            extensions: ["colours_data"],
            text: Scratch.translate("monitor type of [VARIABLE]"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            blockType: Scratch.BlockType.LABEL,
            text: Scratch.translate("Sliders"),
          },
          {
            opcode: "setSliderMinMaxOfVaribleTo",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate(
              "set slider min [MIN] and max [MAX] of [VARIABLE]"
            ),
            arguments: {
              MIN: { type: Scratch.ArgumentType.NUMBER, defaultValue: -100 },
              MAX: { type: Scratch.ArgumentType.NUMBER, defaultValue: 100 },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            opcode: "sliderMinMaxOfVarible",
            blockType: Scratch.BlockType.REPORTER,
            extensions: ["colours_data"],
            text: Scratch.translate("slider [MINMAX] of [VARIABLE]"),
            arguments: {
              MINMAX: { type: Scratch.ArgumentType.STRING, menu: "sliderMenu" },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            blockType: Scratch.BlockType.LABEL,
            text: Scratch.translate("Buttons"),
          },
          {
            opcode: "whenButtonPressed",
            blockType: Scratch.BlockType.HAT,
            isEdgeActivated: false,
            extensions: ["colours_data"],
            text: Scratch.translate("when [VARIABLE] button [TYPE]"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
              TYPE: { type: Scratch.ArgumentType.STRING, menu: "BUTTON_CLICK" },
            },
          },
          {
            opcode: "isButtonPressed",
            blockType: Scratch.BlockType.BOOLEAN,
            extensions: ["colours_data"],
            text: Scratch.translate("is [VARIABLE] button [TYPE]?"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
              TYPE: { type: Scratch.ArgumentType.STRING, menu: "BUTTON_CLICK" },
            },
          },
          {
            blockType: Scratch.BlockType.LABEL,
            text: Scratch.translate("Visuals"),
          },
          {
            opcode: "setDisplay",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("set display name of [VARIABLE] to [NAME]"),
            arguments: {
              NAME: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "my cooler variable",
              },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            opcode: "setFont",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("set font of [VARIABLE] to [FONT]"),
            arguments: {
              FONT: { type: Scratch.ArgumentType.STRING, menu: "allFonts" },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            opcode: "setFontSize",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("set font size of [VARIABLE] to [SIZE]"),
            arguments: {
              SIZE: { type: Scratch.ArgumentType.NUMBER, defaultValue: 15 },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            opcode: "setInpColor",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate(
              "set [THING] color of [VARIABLE] to [VALUE]"
            ),
            arguments: {
              VALUE: { type: Scratch.ArgumentType.COLOR },
              THING: { type: Scratch.ArgumentType.STRING, menu: "elementMenu" },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          "---",
          {
            opcode: "resetEffect",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("reset effects of [VARIABLE]"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            opcode: "setEffect",
            blockType: Scratch.BlockType.COMMAND,
            extensions: ["colours_data"],
            text: Scratch.translate("set [EFFECT] of [VARIABLE] to [AMOUNT]"),
            arguments: {
              AMOUNT: { type: Scratch.ArgumentType.NUMBER, defaultValue: 5 },
              EFFECT: { type: Scratch.ArgumentType.STRING, menu: "EFFECTS" },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
            },
          },
          {
            opcode: "currentEffect",
            blockType: Scratch.BlockType.REPORTER,
            extensions: ["colours_data"],
            text: Scratch.translate("[EFFECT] of [VARIABLE]"),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: "variableMenu",
              },
              EFFECT: { type: Scratch.ArgumentType.STRING, menu: "EFFECTS" },
            },
          },
        ],
        menus: {
          variableMenu: { acceptReporters: true, items: "getVariables" },
          allFonts: { acceptReporters: true, items: "getFonts" },
          sliderMenu: [
            { text: Scratch.translate("min"), value: "min" },
            { text: Scratch.translate("max"), value: "max" },
          ],
          variableTypeCreate: [
            { text: Scratch.translate("globally"), value: "globally" },
            {
              text: Scratch.translate("for this sprite only"),
              value: "for this sprite only",
            },
          ],
          POSITIONS: [
            { text: Scratch.translate("x"), value: "x" },
            { text: Scratch.translate("y"), value: "y" },
          ],
          BUTTON_CLICK: [
            { text: Scratch.translate("clicked"), value: "clicked" },
            { text: Scratch.translate("held"), value: "held" },
          ],
          VISIBLE: {
            acceptReporters: true,
            items: [
              { text: Scratch.translate("show"), value: "show" },
              { text: Scratch.translate("hide"), value: "hide" },
            ],
          },
          elementMenu: {
            acceptReporters: true,
            items: [
              { text: Scratch.translate("input"), value: "input" },
              { text: Scratch.translate("border"), value: "border" },
            ],
          },
          variablesTypeMenu: {
            acceptReporters: true,
            items: validMonitors,
          },
          EFFECTS: {
            acceptReporters: true,
            items: validEffects,
          },
        },
      };
    }

    // Helper Funcs
    getVariables() {
      const globalVars = Object.values(
        runtime.getTargetForStage().variables
      ).filter((x) => x.type == "");
      const localVars = Object.values(vm.editingTarget.variables).filter(
        (x) => x.type == ""
      );
      const uniqueVars = [...new Set([...globalVars, ...localVars])];

      if (uniqueVars.length === 0) return ["make a variable"];
      return uniqueVars.map((i) => Cast.toString(i.name));
    }

    getFonts() {
      const custFonts = runtime.fontManager
        ? runtime.fontManager
            .getFonts()
            .map((i) => ({ text: i.name, value: i.family }))
        : [];
      return [...BUILT_IN_FONTS, ...custFonts];
    }

    _refreshToolbox() {
      // Use to force refresh the toolbox to show new/deleted variables
      if (typeof scaffolding === "undefined") {
        Scratch.gui.getBlockly().then((SB) => {
          vm.emitWorkspaceUpdate();

          const workspace = SB.getMainWorkspace();
          workspace.toolboxRefreshEnabled_ = true;
          workspace.refreshToolboxSelection_();
          workspace.toolboxRefreshEnabled_ = false;
          setTimeout(() => runtime.requestBlocksUpdate(), 10);
        });
      }
    }

    _genUID() {
      // Used for creating IDs for variables
      const soup =
        "!#%()*+,-./:;=?@[]^_`{|}~ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
      const id = [];
      for (let i = 0; i < 20; i++) {
        id.push(soup.charAt(Math.random() * soup.length));
      }

      return id.join("");
    }

    _validateColor(color, callback) {
      const match = Cast.toString(color)
        .toLowerCase()
        .match(/^url\(['"]?([A-Za-z0-9\-_.!~*'();/?:@&=+$,#%]+)['"]?\)$/);

      if (!match) callback(color);
      else {
        const url = match[1];
        return Scratch.canFetch(url).then((allowed) => {
          if (allowed) callback(color);
        });
      }
    }

    _getVarID(varName, util) {
      const stage = runtime.getTargetForStage();
      varName = Cast.toString(varName);

      // Cloud variables
      const cloudID = stage.lookupVariableByNameAndType("☁ " + varName, "");
      if (cloudID) return cloudID.id;

      // Local variables
      const localVariable = util.target.lookupVariableByNameAndType(
        varName,
        "",
        true
      );
      if (localVariable) return localVariable.id;

      // Global variables
      const variable = stage.lookupVariableByNameAndType(varName, "");
      return variable ? variable.id : null;
    }

    _getVarInfo(varName, util) {
      const varId = this._getVarID(varName, util);
      if (!varId) return null;

      const varObj = util.target.lookupVariableById(varId);
      if (!varObj) return null;

      const data = initMonitorData(varObj);
      return {
        id: varId,
        obj: varObj,
        data,
      };
    }

    getMonitor(varName, util) {
      const varId = this._getVarID(varName, util);
      if (!varId) return "normal readout";

      const varMonitor = document.querySelector(
        `div[data-id="${varId}"][class*="monitor"]`
      );
      if (!varMonitor) return "normal readout";

      const input = varMonitor.querySelector(`[id*="${varId}"]`);
      if (input !== null) return input.type;
      else {
        if (varMonitor.querySelector("img")) {
          return "image";
        } else if (varMonitor.querySelector("audio")) {
          return "audio";
        } else if (varMonitor.querySelector(`[class*="monitor_slider_"]`)) {
          return "slider";
        } else if (
          varMonitor.querySelector(`div[class^="monitor_large-value_"]`)
        ) {
          return "large readout";
        } else {
          return "normal readout";
        }
      }
    }

    setMonitor(varName, util, type) {
      const monitorType = validMonitors.find(
        (m) => Cast.compare(m.value, type) === 0
      );
      if (!monitorType) return;

      const info = this._getVarInfo(varName, util);
      if (!info) return;

      const varId = info.id;
      const varObj = info.obj;
      const state = runtime.getMonitorState().get(varId);
      const varMonitor = document.querySelector(
        `div[data-id="${varId}"][class*="monitor"]`
      );
      if (!varMonitor) return;

      let container;

      // Note: This Class name must stat as is to preserve normal monitor CSS.
      container = varMonitor.querySelector(
        `div[class^="monitor_default-monitor_SPmonitorPlus"`
      );
      if (container) varMonitor.removeChild(container);
      delete varUpdateListener[varId];

      if (monitorType.builtinMode) {
        /* Built-in Monitors */
        varObj[MonitorKey] = null;
        const stateUpdate = isPM
          ? state.set("mode", monitorType.builtinMode)
          : { id: varId, mode: monitorType.builtinMode };

        varMonitor.firstChild.style.display = "";
        runtime.requestUpdateMonitor(stateUpdate);
        this._updateMonitorStyle(varObj);
        return;
      }

      /* Custom Monitors */
      const monType = monitorType.value;

      // Check if Custom CSS Exists
      const newStyles = document.querySelector(
        `style[class="shovelcss-style"]`
      );
      container = document.createElement("div");
      container.className = "monitor_default-monitor_SPmonitorPlus";
      container.style.padding = "5px 5px 5px 5px";

      // Hide the normal monitor nodes, deleting them causes a crash.
      Array.from(varMonitor.children).forEach((child) => {
        child.style.display = "none";
      });

      // Label
      const label = document.createElement("div");
      label.className = "monitor_row";
      const innerLabel = document.createElement("div");
      innerLabel.className = "monitor_label";
      innerLabel.textContent = varName;
      innerLabel.style.fontWeight = 700;
      innerLabel.style.margin = "0px 5px 0px 5px";
      innerLabel.style.color = newStyles ? "auto" : "#575E75";
      label.appendChild(innerLabel);

      // Input
      let input = document.createElement("input");
      input.type = monType;
      input.id = `${monType}_${varId}`;
      input.className = "no-drag"; // Mimic the Slider Behaviour in-editor

      input.style.marginTop = "2px";
      input.style.width = "100%";
      input.style.borderRadius = "5px";
      input.style.border = "solid 1px";

      switch (monType) {
        case "audio":
        case "image": {
          const nodeType = monType === "image" ? "img" : "audio";

          input = document.createElement(nodeType);
          Scratch.canFetch(varObj.value).then((allowed) => {
            input.src = varObj.value;
          });

          if (nodeType === "audio") {
            input.controls = true;
            input.style.border = "";
          }

          varUpdateListener[varId] = () => {
            Scratch.canFetch(varObj.value).then((allowed) => {
              input.src = varObj.value;
            });
          };
          break;
        }
        case "checkbox":
          input.checked = Cast.toBoolean(varObj.value);
          input.style.width = "25px";
          input.style.height = "25px";

          if (
            !navigator.userAgent.includes("Chrome") &&
            navigator.userAgent.includes("Safari")
          ) {
            input.style.margin = "10px";
            input.style.width = "auto";
            input.style.transform = "scale(2.5)";
          }

          label.insertBefore(input, label.firstChild);
          container.style.display = "flex";
          container.style.alignItems = "center";
          container.appendChild(label);
          varUpdateListener[varId] = () => {
            input.checked = Cast.toBoolean(varObj.value);
          };
          break;
        case "file":
          input.value = "";
          input.addEventListener("change", (event) => {
            const file = event.target.files[0];
            if (file) {
              const reader = new FileReader();
              reader.readAsDataURL(file);
              reader.onload = () => {
                setVariable(varObj, reader.result);
              };
              reader.onerror = (e) => {
                console.error(e);
              };
            }
          });
          break;
        case "color": {
          input.value = COLOR_HEX_REGEX.test(varObj.value)
            ? varObj.value
            : "#000";
          input.style.height = "30px";

          const colorStyle = document.createElement("style");
          colorStyle.textContent = `
            input[type="color"]::-webkit-color-swatch {
              border: black solid 1px;
              margin: 2px;
              border-radius: 5px;
            }
            input[type="color"]::-webkit-color-swatch-wrapper {
              padding: 0px;
            }
            input[type="color"]::-moz-color-swatch {
              border: black solid 1px;
              margin: 2px;
              border-radius: 5px;
            }
          `;
          input.append(colorStyle);
          break;
        }
        case "button": {
          input.value = varObj.value;
          container.appendChild(input);

          const handleBtnEvent = (down) => {
            if (down) {
              input.style.filter = "brightness(90%)";
              buttonMonitors.holds.add(varId);
            } else {
              input.style.filter = "";
              buttonMonitors.holds.delete(varId);
            }
          };

          input.addEventListener("pointerdown", () => handleBtnEvent(true));
          input.addEventListener("pointerup", () => handleBtnEvent(false));
          input.addEventListener("pointerleave", () => handleBtnEvent(false));
          input.addEventListener("click", () => {
            buttonMonitors.clicks.add(varId);
            runtime.once("AFTER_EXECUTE", () => {
              buttonMonitors.clicks.delete(varId);
            });
          });
          break;
        }
        case "number":
          input.value = Cast.toNumber(varObj.value);
          input.max = state.get("sliderMax");
          input.min = state.get("sliderMin");
          break;
        default:
          input.value = varObj.value;
      }

      if (monType !== "button" || monType !== "checkbox") {
        input.style.minWidth = monType === "audio" ? "275px" : "20px";
        container.append(label, input);

        if (!["audio", "image", "file"].includes(monType)) {
          varUpdateListener[varId] = () => {
            input.value = varObj.value;
          };
        }
      }

      if (!["audio", "image", "button", "file"].includes(monType)) {
        input.addEventListener("input", () => {
          setVariable(
            varObj,
            monType === "checkbox" ? input.checked : input.value
          );
        });
      }

      varObj[MonitorKey] = monType;
      varMonitor.appendChild(container);
      this._updateMonitorStyle(varObj);
    }

    _updateMonitorStyle(varObj) {
      const data = varObj[DataKey];
      if (!data) return;

      const monitor = document.querySelector(
        `div[data-id="${varObj.id}"][class*="monitor"]`
      );
      if (!monitor) return;

      const inputs = [
        ...monitor.querySelectorAll("input"),
        ...monitor.querySelectorAll("img"),
      ];

      if (data.font !== null) {
        monitor.style.setProperty("font-family", data.font);
      }
      if (data.fontSize !== null) {
        monitor.style.setProperty("font-size", data.fontSize + "px");
      }
      if (data.background !== null) {
        monitor.style.setProperty("accent-color", data.background);
        Array.from(inputs).forEach((input) => {
          input.style.setProperty("background", data.background);
        });
      }
      if (data.borderColor !== null) {
        Array.from(inputs).forEach((input) => {
          input.style.setProperty("border-color", data.borderColor);
        });
      }

      if (data.label !== null) {
        const labels = monitor.querySelectorAll(`[class*="label"]`);
        for (const label of labels) {
          label.textContent = data.label;
        }
      }

      // Compile effects in one
      let filter = "";
      let transform = data._hasInitPosition ? "translate(-50%, -50%) " : "";
      for (const effect in data.effects) {
        const value = Cast.toNumber(data.effects[effect]);
        switch (effect) {
          case "blur":
            filter += `blur(${Math.max(0, value)}px) `;
            break;
          case "brightness":
            filter += `brightness(${Math.max(0, value + 100)}%) `;
            break;
          case "ghost":
            filter += `opacity(${Math.max(0, 100 - value)}%) `;
            break;
          case "saturation":
            filter += `saturate(${Math.max(0, value)}%) `;
            break;
          case "invert":
            filter += `invert(${Math.max(0, value)}%) `;
            break;
          case "sepia":
            filter += `sepia(${Math.max(0, value)}%) `;
            break;
          case "contrast":
            filter += `contrast(${Math.max(0, value)}%) `;
            break;
          case "hue":
            filter += `hue-rotate(${value}deg) `;
            break;
          case "direction":
            transform += `rotate(${value - 90}deg) `;
            break;
          case "scalex":
            transform += `scaleX(${value / 100}) `;
            break;
          case "scaley":
            transform += `scaleY(${value / 100}) `;
            break;
          case "skewx":
            transform += `skewX(${value * 0.9}deg) `;
            break;
          case "skewy":
            transform += `skewY(${value * 0.9}deg) `;
            break;
        }
      }

      monitor.style.setProperty("filter", filter.trim());
      monitor.style.setProperty("transform", transform.trim());
    }

    // Block Funcs
    isShowing(args, util) {
      const info = runtime
        .getMonitorState()
        .get(this._getVarID(args.VARIABLE, util));

      if (!info) return false;
      else return info.get("visible");
    }

    exists(args, util) {
      return Cast.toBoolean(this._getVarID(args.VARIABLE, util));
    }

    setVis(args, util) {
      const varId = this._getVarID(args.VAR, util);
      if (varId) {
        runtime.monitorBlocks.changeBlock(
          {
            id: varId,
            element: "checkbox",
            value: args.VIS === "show",
          },
          runtime
        );
      }
    }

    setString(args, util) {
      const info = this._getVarInfo(args.VARIABLE, util);
      if (info) setVariable(info.obj, args.STRING);
    }

    setColor(args, util) {
      this.setString(
        {
          VARIABLE: args.VARIABLE,
          STRING: args.COLOR,
        },
        util
      );
    }

    swapVars(args, util) {
      const info1 = this._getVarInfo(args.VAR1, util);
      const info2 = this._getVarInfo(args.VAR2, util);
      if (!info1 || !info2) return;

      const temp = info1.obj.value;
      setVariable(info1.obj, info2.obj.value);
      setVariable(info2.obj, temp);
    }

    reportVal(args, util) {
      const varId = this._getVarID(args.VARIABLE, util);

      if (!varId) return "";
      return util.target.lookupVariableById(varId).value;
    }

    makeVariable(args, util) {
      const name = Cast.toString(args.VARIABLE);
      if (this._getVarID(name, util)) return;

      if (args.TYPE === "for this sprite only") {
        util.target.createVariable(this._genUID(), name, "", false);
      } else {
        runtime.createNewGlobalVariable(name, "");
      }

      this._refreshToolbox();
    }

    deleteVariable(args, util) {
      const varId = this._getVarID(args.VARIABLE, util);
      if (varId) {
        this.setVis({ VAR: args.VARIABLE, VIS: false }, util);

        queueMicrotask(() => {
          runtime.getTargetForStage().deleteVariable(varId);
          util.target.deleteVariable(varId);
          this._refreshToolbox();
        });
      }
    }

    setPosition(args, util) {
      const info = this._getVarInfo(args.VARIABLE, util);
      if (!info) return;

      const state = runtime.getMonitorState().get(info.id);
      if (!state) return;

      const width = runtime.stageWidth / 2;
      const height = runtime.stageHeight / 2;

      const stateChange = {
        id: info.id,
        x: Cast.toNumber(args.X) + width,
        y: -Cast.toNumber(args.Y) + height,
      };

      info.data._hasInitPosition = true;
      this._updateMonitorStyle(info.obj);
      if (isPM) {
        runtime.requestUpdateMonitor(new Map(Object.entries(stateChange)));
      } else {
        runtime.requestUpdateMonitor(stateChange);
      }

      const varMonitor = document.querySelector(
        `div[data-id="${info.id}"][class*="monitor"]`
      );
      if (varMonitor) {
        varMonitor.style.left = stateChange.x + "px";
        varMonitor.style.top = stateChange.y + "px";
      }
    }

    currentPos(args, util) {
      const varId = this._getVarID(args.VARIABLE, util);
      const info = runtime.getMonitorState().get(varId);
      if (!varId || !info) return "";

      if (args.POSITION === "x") {
        const width = runtime.stageWidth / 2;
        return info.get("x") - width;
      } else {
        const height = runtime.stageHeight / 2;
        return -(info.get("y") - height);
      }
    }

    setSliderMinMaxOfVaribleTo(args, util) {
      const name = Cast.toString(args.VARIABLE);
      const varId = this._getVarID(name, util);
      if (!varId) return;

      const state = runtime.getMonitorState().get(varId);
      if (!state) return;

      const currentMonitorType = this.getMonitor(name, util);

      const stateChange = {
        id: varId,
        sliderMin: Cast.toNumber(args.MIN),
        sliderMax: Cast.toNumber(args.MAX),
      };

      if (isPM) {
        runtime.requestUpdateMonitor(new Map(Object.entries(stateChange)));
      } else {
        runtime.requestUpdateMonitor(stateChange);
      }

      this.setMonitor(
        name,
        util,
        currentMonitorType === "number" ? "number" : "slider"
      );
    }

    sliderMinMaxOfVarible(args, util) {
      const varId = this._getVarID(args.VARIABLE, util);
      const info = runtime.getMonitorState().get(varId);

      if (!varId || !info) return "";
      return info.get(args.MINMAX === "min" ? "sliderMin" : "sliderMax");
    }

    setVariableToType(args, util) {
      this.setMonitor(args.VARIABLE, util, Cast.toString(args.TYPE));
    }

    getVariableType(args, util) {
      return this.getMonitor(args.VARIABLE, util);
    }

    whenButtonPressed(args, util) {
      return this.isButtonPressed(args, util);
    }

    isButtonPressed(args, util) {
      const varId = this._getVarID(args.VARIABLE, util);

      if (args.TYPE === "held") {
        return buttonMonitors.holds.has(varId);
      } else {
        return buttonMonitors.clicks.has(varId);
      }
    }

    setDisplay(args, util) {
      const info = this._getVarInfo(args.VARIABLE, util);
      if (!info) return;

      info.data.label = Cast.toString(args.NAME) || info.obj.name;
      this._updateMonitorStyle(info.obj);
    }

    setFont(args, util) {
      const info = this._getVarInfo(args.VARIABLE, util);
      if (!info) return;

      info.data.font = Cast.toString(args.FONT);
      this._updateMonitorStyle(info.obj);
    }

    setFontSize(args, util) {
      const info = this._getVarInfo(args.VARIABLE, util);
      if (!info) return;

      info.data.fontSize = Cast.toNumber(args.SIZE);
      this._updateMonitorStyle(info.obj);
    }

    setInpColor(args, util) {
      const info = this._getVarInfo(args.VARIABLE, util);
      if (!info) return;

      const value = Cast.toString(args.VALUE);
      if (args.THING === "input") {
        this._validateColor(value, (color) => {
          info.data.background = color;
          this._updateMonitorStyle(info.obj);
        });
      } else if (args.THING === "border") {
        info.data.borderColor = value;
        this._updateMonitorStyle(info.obj);
      }
    }

    resetEffect(args, util) {
      const varId = this._getVarID(args.VARIABLE, util);
      if (varId) {
        const varObj = util.target.lookupVariableById(varId);
        initMonitorData(varObj, true);
        this._updateMonitorStyle(varObj);
      }
    }

    setEffect(args, util) {
      const info = this._getVarInfo(args.VARIABLE, util);
      if (!info) return;

      const effect = Cast.toString(args.EFFECT);
      const isValid = validEffects.find(
        (e) => Cast.compare(e.value, effect) === 0
      );

      if (!isValid) return;

      info.data.effects[effect.replaceAll(" ", "")] = Cast.toNumber(
        args.AMOUNT
      );
      this._updateMonitorStyle(info.obj);
    }

    currentEffect(args, util) {
      const info = this._getVarInfo(args.VARIABLE, util);
      if (!info) return "";

      const effect = Cast.toString(args.EFFECT);
      const isValid = validEffects.find(
        (e) => Cast.compare(e.value, effect) === 0
      );

      return isValid ? info.data.effects[effect.replaceAll(" ", "")] : "";
    }
  }

  Scratch.extensions.register(new VariablesExpanded());
})(Scratch);
