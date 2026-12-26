// Name: Tween
// ID: jeremygamerTweening
// Description: Easing methods for smooth animations.
// By: JeremyGamer13 <https://scratch.mit.edu/users/JeremyGamer13/>
// By: Fath11 <https://scratch.mit.edu/users/Fath11/>
// License: MIT

(function (Scratch) {
  "use strict";

  const BlockType = Scratch.BlockType;
  const ArgumentType = Scratch.ArgumentType;
  const Cast = Scratch.Cast;

  const regeneratedReporters = ["jeremygamerTweening_inlineTweenVal"];
  if (Scratch.gui)
    Scratch.gui.getBlockly().then((SB) => {
      const originalCheck = SB.scratchBlocksUtils.isShadowArgumentReporter;
      SB.scratchBlocksUtils.isShadowArgumentReporter = function (block) {
        if (originalCheck(block)) return true;
        return block.isShadow() && regeneratedReporters.includes(block.type);
      };
    });

  /**
   * @param {number} time should be 0-1
   * @param {number} a value at 0
   * @param {number} b value at 1
   * @returns {number}
   */
  const interpolate = (time, a, b) => {
    // don't restrict range of time as some easing functions are expected to go outside the range
    const multiplier = b - a;
    const result = time * multiplier + a;
    return result;
  };

  const linear = (x) => x;

  const sine = (x, dir) => {
    switch (dir) {
      case "in": {
        return 1 - Math.cos((x * Math.PI) / 2);
      }
      case "out": {
        return Math.sin((x * Math.PI) / 2);
      }
      case "in out": {
        return -(Math.cos(Math.PI * x) - 1) / 2;
      }
      default:
        return 0;
    }
  };

  const quad = (x, dir) => {
    switch (dir) {
      case "in": {
        return x * x;
      }
      case "out": {
        return 1 - (1 - x) * (1 - x);
      }
      case "in out": {
        return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      }
      default:
        return 0;
    }
  };

  const cubic = (x, dir) => {
    switch (dir) {
      case "in": {
        return x * x * x;
      }
      case "out": {
        return 1 - Math.pow(1 - x, 3);
      }
      case "in out": {
        return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      }
      default:
        return 0;
    }
  };

  const quart = (x, dir) => {
    switch (dir) {
      case "in": {
        return x * x * x * x;
      }
      case "out": {
        return 1 - Math.pow(1 - x, 4);
      }
      case "in out": {
        return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
      }
      default:
        return 0;
    }
  };

  const quint = (x, dir) => {
    switch (dir) {
      case "in": {
        return x * x * x * x * x;
      }
      case "out": {
        return 1 - Math.pow(1 - x, 5);
      }
      case "in out": {
        return x < 0.5
          ? 16 * x * x * x * x * x
          : 1 - Math.pow(-2 * x + 2, 5) / 2;
      }
      default:
        return 0;
    }
  };

  const expo = (x, dir) => {
    switch (dir) {
      case "in": {
        return x === 0 ? 0 : Math.pow(2, 10 * x - 10);
      }
      case "out": {
        return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
      }
      case "in out": {
        return x === 0
          ? 0
          : x === 1
            ? 1
            : x < 0.5
              ? Math.pow(2, 20 * x - 10) / 2
              : (2 - Math.pow(2, -20 * x + 10)) / 2;
      }
      default:
        return 0;
    }
  };

  const circ = (x, dir) => {
    switch (dir) {
      case "in": {
        return 1 - Math.sqrt(1 - Math.pow(x, 2));
      }
      case "out": {
        return Math.sqrt(1 - Math.pow(x - 1, 2));
      }
      case "in out": {
        return x < 0.5
          ? (1 - Math.sqrt(1 - Math.pow(2 * x, 2))) / 2
          : (Math.sqrt(1 - Math.pow(-2 * x + 2, 2)) + 1) / 2;
      }
      default:
        return 0;
    }
  };

  const back = (x, dir) => {
    switch (dir) {
      case "in": {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return c3 * x * x * x - c1 * x * x;
      }
      case "out": {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
      }
      case "in out": {
        const c1 = 1.70158;
        const c2 = c1 * 1.525;
        return x < 0.5
          ? (Math.pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2
          : (Math.pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2;
      }
      default:
        return 0;
    }
  };

  const elastic = (x, dir) => {
    switch (dir) {
      case "in": {
        const c4 = (2 * Math.PI) / 3;
        return x === 0
          ? 0
          : x === 1
            ? 1
            : -Math.pow(2, 10 * x - 10) * Math.sin((x * 10 - 10.75) * c4);
      }
      case "out": {
        const c4 = (2 * Math.PI) / 3;
        return x === 0
          ? 0
          : x === 1
            ? 1
            : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
      }
      case "in out": {
        const c5 = (2 * Math.PI) / 4.5;
        return x === 0
          ? 0
          : x === 1
            ? 1
            : x < 0.5
              ? -(Math.pow(2, 20 * x - 10) * Math.sin((20 * x - 11.125) * c5)) /
                2
              : (Math.pow(2, -20 * x + 10) * Math.sin((20 * x - 11.125) * c5)) /
                  2 +
                1;
      }
      default:
        return 0;
    }
  };

  const bounce = (x, dir) => {
    switch (dir) {
      case "in": {
        return 1 - bounce(1 - x, "out");
      }
      case "out": {
        const n1 = 7.5625;
        const d1 = 2.75;
        if (x < 1 / d1) {
          return n1 * x * x;
        } else if (x < 2 / d1) {
          return n1 * (x -= 1.5 / d1) * x + 0.75;
        } else if (x < 2.5 / d1) {
          return n1 * (x -= 2.25 / d1) * x + 0.9375;
        } else {
          return n1 * (x -= 2.625 / d1) * x + 0.984375;
        }
      }
      case "in out": {
        return x < 0.5
          ? (1 - bounce(1 - 2 * x, "out")) / 2
          : (1 + bounce(2 * x - 1, "out")) / 2;
      }
      default:
        return 0;
    }
  };

  const EasingMethods = {
    linear,
    sine,
    quad,
    cubic,
    quart,
    quint,
    expo,
    circ,
    back,
    elastic,
    bounce,
  };

  class Tween {
    getInfo() {
      return {
        id: "jeremygamerTweening",
        name: Scratch.translate("Tweening"),
        externalCommunication: false,
        blocks: [
          {
            opcode: "tweenValue",
            text: Scratch.translate(
              "[MODE] ease [DIRECTION] [START] to [END] by [AMOUNT]%"
            ),
            disableMonitor: true,
            blockType: BlockType.REPORTER,
            arguments: {
              MODE: {
                type: ArgumentType.STRING,
                menu: "modes",
              },
              DIRECTION: {
                type: ArgumentType.STRING,
                menu: "direction",
              },
              START: {
                type: ArgumentType.NUMBER,
                defaultValue: 0,
              },
              END: {
                type: ArgumentType.NUMBER,
                defaultValue: 100,
              },
              AMOUNT: {
                type: ArgumentType.NUMBER,
                defaultValue: 50,
              },
            },
          },
          {
            opcode: "tweenVariable",
            text: Scratch.translate(
              "tween variable [VAR] to [VALUE] over [SEC] seconds using [MODE] ease [DIRECTION]"
            ),
            blockType: BlockType.COMMAND,
            arguments: {
              VAR: {
                type: ArgumentType.STRING,
                menu: "vars",
              },
              VALUE: {
                type: ArgumentType.NUMBER,
                defaultValue: 100,
              },
              SEC: {
                type: ArgumentType.NUMBER,
                defaultValue: 1,
              },
              MODE: {
                type: ArgumentType.STRING,
                menu: "modes",
              },
              DIRECTION: {
                type: ArgumentType.STRING,
                menu: "direction",
              },
            },
          },
          {
            opcode: "tweenXY",
            text: Scratch.translate(
              "tween to x: [X] y: [Y] over [SEC] seconds using [MODE] ease [DIRECTION]"
            ),
            blockType: BlockType.COMMAND,
            arguments: {
              X: {
                type: ArgumentType.NUMBER,
                defaultValue: 100,
              },
              Y: {
                type: ArgumentType.NUMBER,
                defaultValue: 100,
              },
              SEC: {
                type: ArgumentType.NUMBER,
                defaultValue: 1,
              },
              MODE: {
                type: ArgumentType.STRING,
                menu: "modes",
              },
              DIRECTION: {
                type: ArgumentType.STRING,
                menu: "direction",
              },
            },
          },
          {
            opcode: "tweenProperty",
            text: Scratch.translate(
              "tween [PROPERTY] to [VALUE] over [SEC] seconds using [MODE] ease [DIRECTION]"
            ),
            blockType: BlockType.COMMAND,
            arguments: {
              PROPERTY: {
                type: ArgumentType.STRING,
                menu: "properties",
              },
              VALUE: {
                type: ArgumentType.NUMBER,
                defaultValue: 100,
              },
              SEC: {
                type: ArgumentType.NUMBER,
                defaultValue: 1,
              },
              MODE: {
                type: ArgumentType.STRING,
                menu: "modes",
              },
              DIRECTION: {
                type: ArgumentType.STRING,
                menu: "direction",
              },
            },
          },
          "---",
          {
            blockType: Scratch.BlockType.XML,
            xml: `
            <block type="jeremygamerTweening_inlineTween">
              <value name="CHANGE"><shadow type="jeremygamerTweening_inlineTweenVal"></shadow></value>
              <value name="SEC"><shadow type="math_number"><field name="NUM">1</field></shadow></value>
              <value name="START"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
              <value name="END"><shadow type="math_number"><field name="NUM">100</field></shadow></value>
              <value name="MODE"><shadow type="jeremygamerTweening_menu_modes"><field name="modes">linear</field></shadow></value>
              <value name="DIRECTION"><shadow type="jeremygamerTweening_menu_direction"><field name="direction">in</field></shadow></value>
            </block>`,
          },
          {
            opcode: "inlineTween",
            blockType: Scratch.BlockType.LOOP,
            text: Scratch.translate(
              "[MODE] ease [DIRECTION] [CHANGE] [START] to [END] in [SEC] secs"
            ),
            hideFromPalette: true,
            arguments: {
              MODE: {
                type: ArgumentType.STRING,
                menu: "modes",
              },
              DIRECTION: {
                type: ArgumentType.STRING,
                menu: "direction",
              },
              CHANGE: {},
              START: {
                type: ArgumentType.NUMBER,
                defaultValue: 0,
              },
              END: {
                type: ArgumentType.NUMBER,
                defaultValue: 100,
              },
              SEC: {
                type: ArgumentType.NUMBER,
                defaultValue: 1,
              },
            },
          },
          {
            opcode: "inlineTweenVal",
            blockType: Scratch.BlockType.REPORTER,
            hideFromPalette: true,
            text: Scratch.translate("tween value"),
          },
        ],
        menus: {
          modes: {
            acceptReporters: true,
            items: [
              {
                text: Scratch.translate("linear"),
                value: "linear",
              },
              {
                text: Scratch.translate("sine"),
                value: "sine",
              },
              {
                text: Scratch.translate("quad"),
                value: "quad",
              },
              {
                text: Scratch.translate("cubic"),
                value: "cubic",
              },
              {
                text: Scratch.translate("quart"),
                value: "quart",
              },
              {
                text: Scratch.translate("quint"),
                value: "quint",
              },
              {
                text: Scratch.translate("expo"),
                value: "expo",
              },
              {
                text: Scratch.translate("circ"),
                value: "circ",
              },
              {
                text: Scratch.translate("back"),
                value: "back",
              },
              {
                text: Scratch.translate("elastic"),
                value: "elastic",
              },
              {
                text: Scratch.translate("bounce"),
                value: "bounce",
              },
            ],
          },
          direction: {
            acceptReporters: true,
            items: [
              {
                text: Scratch.translate("in"),
                value: "in",
              },
              {
                text: Scratch.translate("out"),
                value: "out",
              },
              {
                text: Scratch.translate("in out"),
                value: "in out",
              },
            ],
          },
          vars: {
            acceptReporters: false, // for Scratch parity
            items: "getVariables",
          },
          properties: {
            acceptReporters: true,
            items: [
              {
                text: Scratch.translate("x position"),
                value: "x position",
              },
              {
                text: Scratch.translate("y position"),
                value: "y position",
              },
              {
                text: Scratch.translate("direction"),
                value: "direction",
              },
              {
                text: Scratch.translate("size"),
                value: "size",
              },
            ],
          },
        },
      };
    }

    getVariables() {
      const variables =
        typeof Blockly === "undefined"
          ? []
          : Blockly.getMainWorkspace()
              .getVariableMap()
              // @ts-expect-error
              .getVariablesOfType("")
              .map((model) => ({
                text: model.name,
                value: model.getId(),
              }));
      if (variables.length > 0) {
        return variables;
      } else {
        return [{ text: "", value: "" }];
      }
    }

    tweenValue(args) {
      const easeMethod = Cast.toString(args.MODE);
      const easeDirection = Cast.toString(args.DIRECTION);
      const start = Cast.toNumber(args.START);
      const end = Cast.toNumber(args.END);
      const progress = Cast.toNumber(args.AMOUNT) / 100;

      if (!Object.prototype.hasOwnProperty.call(EasingMethods, easeMethod)) {
        // Unknown method
        return start;
      }
      const easingFunction = EasingMethods[easeMethod];

      const tweened = easingFunction(progress, easeDirection);
      return interpolate(tweened, start, end);
    }

    _tweenValue(args, util, id, valueArgName, currentValue) {
      // Only use args on first run. For later executions grab everything from stackframe.
      // This ensures that if the arguments change, the tweening won't change. This matches
      // the vanilla Scratch glide blocks.
      const state = util.stackFrame[id];

      if (!state) {
        // First run, need to start timer
        util.yield();

        // If multiple values being tweened in same block, only start timer stack timer once.
        if (util.stackTimerNeedsInit()) {
          const durationMS = Math.max(0, 1000 * Cast.toNumber(args.SEC));
          util.startStackTimer(durationMS);
        }

        const easeMethod = Cast.toString(args.MODE);
        const easeDirection = Cast.toString(args.DIRECTION);
        const start = currentValue;
        const end = Cast.toNumber(args[valueArgName]);

        let easingFunction;
        if (Object.prototype.hasOwnProperty.call(EasingMethods, easeMethod)) {
          easingFunction = EasingMethods[easeMethod];
        } else {
          easingFunction = EasingMethods.linear;
        }

        util.stackFrame[id] = {
          easingFunction,
          easeDirection,
          start,
          end,
        };

        return start;
      } else if (util.stackTimerFinished()) {
        // Done
        return util.stackFrame[id].end;
      } else {
        // Still running
        util.yield();

        const progress =
          util.stackFrame.timer.timeElapsed() / util.stackFrame.duration;
        const tweened = state.easingFunction(progress, state.easeDirection);
        return interpolate(tweened, state.start, state.end);
      }
    }

    tweenVariable(args, util) {
      const variable = util.target.lookupVariableById(args.VAR);
      if (!variable || variable.type !== "") return;
      const value = this._tweenValue(args, util, "", "VALUE", variable.value);
      variable.value = value;
    }

    tweenXY(args, util) {
      const x = this._tweenValue(args, util, "x", "X", util.target.x);
      const y = this._tweenValue(args, util, "y", "Y", util.target.y);
      util.target.setXY(x, y);
    }

    tweenProperty(args, util) {
      let currentValue = 0;
      if (args.PROPERTY === "x position") {
        currentValue = util.target.x;
      } else if (args.PROPERTY === "y position") {
        currentValue = util.target.y;
      } else if (args.PROPERTY === "direction") {
        currentValue = util.target.direction;
      } else if (args.PROPERTY === "size") {
        currentValue = util.target.size;
      }

      const value = this._tweenValue(args, util, "", "VALUE", currentValue);

      if (args.PROPERTY === "x position") {
        util.target.setXY(value, util.target.y);
      } else if (args.PROPERTY === "y position") {
        util.target.setXY(util.target.x, value);
      } else if (args.PROPERTY === "direction") {
        util.target.setDirection(value);
      } else if (args.PROPERTY === "size") {
        util.target.setSize(value);
      }
    }

    inlineTween(args, util) {
      const stackFrame = util.stackFrame;
      const threadStackFrame = util.thread.stackFrames[0];
      if (threadStackFrame.inlineTweenQueue === undefined) {
        threadStackFrame.inlineTweenQueue = [];
      }

      const queue = threadStackFrame.inlineTweenQueue;
      if (stackFrame.tweenStatus === undefined) {
        // init the loop
        const start = Cast.toNumber(args.START);
        const end = Cast.toNumber(args.END);
        const easeDirection = Cast.toString(args.DIRECTION);
        let easeMethod = Cast.toString(args.MODE);
        if (!Object.prototype.hasOwnProperty.call(EasingMethods, easeMethod)) {
          easeMethod = "linear";
        }

        if (util.stackTimerNeedsInit()) {
          const durationMS = Math.max(0, 1000 * Cast.toNumber(args.SEC));
          if (durationMS <= 0) return;
          util.startStackTimer(durationMS);
        }

        stackFrame.tweenStatus = "running";
        queue.push({
          easeDirection,
          easingFunction: EasingMethods[easeMethod],
          start,
          end,
          value: start,
        });
        util.startBranch(1, true);
      } else if (stackFrame.tweenStatus === "done") {
        // Done
        queue.pop();
        return;
      } else {
        // Still running
        const frame = queue[queue.length - 1];
        const progress = Math.min(
          1,
          util.stackFrame.timer.timeElapsed() / util.stackFrame.duration
        );
        const tweened = frame.easingFunction(progress, frame.easeDirection);
        frame.value = interpolate(tweened, frame.start, frame.end);

        // Instead of checking if the timer ended, we clamp the progress to 1 so that
        // the loop iterates one extra time at the ending value, not the value before.
        if (progress === 1) {
          stackFrame.tweenStatus = "done";
        }

        util.startBranch(1, true);
      }
    }

    inlineTweenVal(_, util) {
      const queue = util.thread.stackFrames[0]?.inlineTweenQueue;
      if (queue) {
        const lastFrame = queue[this._getQueueIndex(util)];
        return lastFrame ? lastFrame.value : 0;
      }

      return 0;
    }

    _getQueueIndex(util) {
      // We cannot reliably use the last item of the queue since early exits from inline
      // tween loops in custom blocks ('stop this script' or 'return') will abandoned it.
      // Fix by looking at the block stack and determining how deep we are in loop.
      const container = util.thread.blockContainer;
      const thread = util.thread;
      const id = thread.isCompiled
        ? thread.peekStack()
        : thread.peekStackFrame().op.id;

      let index = -1;
      let block = container.getBlock(id);
      let prevBlockId;
      while (true) {
        prevBlockId = block.id;
        block = container.getBlock(block.parent);
        if (!block) break;

        if (block.opcode === "jeremygamerTweening_inlineTween") {
          const innerBlock = container.getBranch(block.id, 1);
          if (innerBlock === prevBlockId) {
            // We were in this substack.
            index++;
          }
        }
      }

      return index;
    }
  }

  Scratch.extensions.register(new Tween());
})(Scratch);
