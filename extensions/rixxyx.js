// Name: RixxyX
// ID: RixxyX
// Description: Various utility blocks.
// By: RixTheTyrunt <https://scratch.mit.edu/users/RixTheTyrunt/>
// License: MIT

/*!
 * Originally created by https://scratch.mit.edu/users/RixTheTyrunt/
 * This file is available under an informal "use with credit" license.
 */

(function (Scratch) {
  "use strict";

  var count = 0;
  var isMeasure = false;
  var time = 0;

  Scratch.vm.runtime.on("AFTER_EXECUTE", () => {
    if (isMeasure) {
      time += 1;
    }
  });

  class RixxyX {
    getInfo() {
      return {
        color1: "#773c00",
        color2: "#5f3000",
        id: "RixxyX",
        // eslint-disable-next-line extension/should-translate
        name: "RixxyX",
        externalCommunication: false,
        blocks: [
          {
            opcode: "notEquals",
            blockType: Scratch.BlockType.BOOLEAN,
            // eslint-disable-next-line extension/should-translate
            text: "[TEXT_1] != [TEXT_2]",
            arguments: {
              TEXT_1: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "RixxyX",
              },
              TEXT_2: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "TyruntX",
              },
            },
          },
          {
            opcode: "color",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("color [COLOR] in hex"),
            arguments: {
              COLOR: {
                type: Scratch.ArgumentType.COLOR,
                defaultValue: "#ff0000",
              },
            },
          },
          {
            opcode: "returnTrue",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("true"),
            arguments: {},
            disableMonitor: true,
          },
          {
            opcode: "returnFalse",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("false"),
            arguments: {},
            disableMonitor: true,
          },
          {
            opcode: "ifElseString",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("if [BOOL] then [TEXT_1] else [TEXT_2]"),
            arguments: {
              BOOL: {
                type: Scratch.ArgumentType.BOOLEAN,
                defaultValue: "",
              },
              TEXT_1: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "RixxyX",
              },
              TEXT_2: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "TyruntX",
              },
            },
          },
          {
            opcode: "ifString",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("if [BOOL] then [TEXT]"),
            arguments: {
              BOOL: {
                type: Scratch.ArgumentType.BOOLEAN,
                defaultValue: "",
              },
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "RixxyX",
              },
            },
          },
          {
            opcode: "extractTextBetweenToCharacters",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate(
              "extract text [TEXT] between [NUM_1] to [NUM_2] characters"
            ),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: Scratch.translate("RixxyX is cool, right?"),
              },
              NUM_1: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1,
              },
              NUM_2: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 6,
              },
            },
          },
          {
            opcode: "returnString",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("[TEXT] as text"),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: Scratch.translate("RixxyX is cool, right?"),
              },
            },
          },
          {
            opcode: "isTheSameTypeAs",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("[TEXT_1] is the same type as [TEXT_2]?"),
            arguments: {
              TEXT_1: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: Scratch.translate("RixxyX is cool, right?"),
              },
              TEXT_2: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: Scratch.translate("RixxyX is cool, right?"),
              },
            },
          },
          {
            opcode: "reverseTxt",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("reverse text [TEXT]"),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "XyxxiR",
              },
            },
          },
          {
            opcode: "returnCount",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("counter"),
            arguments: {},
          },
          {
            opcode: "incrementCountByNum",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("increment counter by [NUM]"),
            arguments: {
              NUM: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1,
              },
            },
          },
          {
            opcode: "decrementCountByNum",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("decrement counter by [NUM]"),
            arguments: {
              NUM: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1,
              },
            },
          },
          {
            opcode: "setCount",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("set counter to [NUM]"),
            arguments: {
              NUM: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 0,
              },
            },
          },
          {
            opcode: "toUppercase",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("[TEXT] to uppercase"),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "rixxyx",
              },
            },
          },
          {
            opcode: "toLowercase",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("[TEXT] to lowercase"),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "RIXXYX",
              },
            },
          },
          {
            opcode: "toCapitalize",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("capitalize [TEXT]"),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: Scratch.translate("rixxyX is cool, right?"),
              },
            },
          },
          {
            opcode: "isJsNan",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("is javascript NaN [OBJ]"),
            arguments: {
              OBJ: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: NaN,
              },
            },
          },
          {
            hideFromPalette: true,
            opcode: "returnNum",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("[NUM] as number"),
            arguments: {
              NUM: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1,
              },
            },
          },
          {
            opcode: "returnBool",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("[BOOL] as boolean"),
            arguments: {
              BOOL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "true",
              },
            },
          },
          {
            opcode: "binToTxt",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("binary [BIN] to text"),
            arguments: {
              BIN: {
                type: Scratch.ArgumentType.STRING,
                defaultValue:
                  "01010010 01101001 01111000 01111000 01111001 01011000",
              },
            },
          },
          {
            opcode: "txtToBin",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("text [TEXT] to binary"),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "RixxyX",
              },
            },
          },
          {
            opcode: "repeatTxtTimes",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("repeat text [TEXT] [NUM] times"),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "x",
              },
              NUM: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 2,
              },
            },
          },
          {
            opcode: "jsonParse",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("parse JSON [TEXT]"),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '"RixxyX"',
              },
            },
          },
          {
            opcode: "returnENum",
            blockType: Scratch.BlockType.REPORTER,
            // eslint-disable-next-line extension/should-translate
            text: "e",
            arguments: {},
          },
          {
            opcode: "startTime",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("start measuring time"),
            arguments: {},
          },
          {
            opcode: "endTime",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("end measuring time"),
            arguments: {},
          },
          {
            opcode: "returnTime",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("time"),
            arguments: {},
          },
        ],
      };
    }
    notEquals(args) {
      var isEquals = args.TEXT_1 != args.TEXT_2;
      return isEquals;
    }
    color(args) {
      return args.COLOR;
    }
    returnTrue(args) {
      return true;
    }
    returnFalse(args) {
      return false;
    }
    ifElseString(args) {
      if (args.BOOL) {
        return args.TEXT_1;
      } else {
        return args.TEXT_2;
      }
    }
    ifString(args) {
      if (args.BOOL) {
        return args.TEXT;
      } else {
        return "";
      }
    }
    extractTextBetweenToCharacters(args) {
      var txt = Scratch.Cast.toString(args.TEXT);
      var char1 = args.NUM_1 - 1;
      var char2 = args.NUM_2;
      return txt.slice(char1, char2);
    }
    returnString(args) {
      return Scratch.Cast.toString(args.TEXT);
    }
    isTheSameTypeAs(args) {
      return typeof args.TEXT_1 == typeof args.TEXT_2;
    }
    reverseTxt(args) {
      var emptyStr = "";
      var txt = Scratch.Cast.toString(args.TEXT);
      var localCount = txt.length - 1;
      while (localCount != -1) {
        emptyStr = emptyStr + txt.charAt(localCount);
        localCount -= 1;
      }
      return emptyStr;
    }
    returnCount(args) {
      return count;
    }
    incrementCountByNum(args) {
      if (
        count.toString().indexOf("-") == -1 ||
        Scratch.Cast.toString(args.NUM).indexOf("-") == -1
      ) {
        count += Math.floor(args.NUM);
      } else {
        count = 0;
      }
    }
    decrementCountByNum(args) {
      if ((count - Math.floor(args.NUM)).toString().indexOf("-") == -1) {
        count -= Math.floor(args.NUM);
      } else {
        count = 0;
      }
    }
    setCount(args) {
      if (
        // Logically, checking for count being negative makes no sense, but it was there for
        // a while and we don't want remove it for compatibility. No one should be using this
        // in new projects.
        count.toString().indexOf("-") == -1 &&
        Scratch.Cast.toString(args.NUM).indexOf("-") == -1
      ) {
        count = Math.floor(args.NUM);
      } else {
        count = 0;
      }
    }
    toUppercase(args) {
      return Scratch.Cast.toString(args.TEXT).toUpperCase();
    }
    toLowercase(args) {
      return Scratch.Cast.toString(args.TEXT).toLowerCase();
    }
    toCapitalize(args) {
      const text = Scratch.Cast.toString(args.TEXT);
      return text.charAt(0).toUpperCase() + text.slice(1);
    }
    isJsNan(args) {
      return isNaN(args.OBJ);
    }
    returnNum(args) {
      return Math.floor(args.NUM);
    }
    returnBool(args) {
      // The original version of this block was quite broken. It would return empty string for
      // values other than true/false/1/0, which I think does not make sense at all.
      return Scratch.Cast.toBoolean(args.BOOL);
    }
    binToTxt(args) {
      var binary = Scratch.Cast.toString(args.BIN);
      return binary
        .split(" ")
        .map((x) => (x = String.fromCharCode(parseInt(x, 2))))
        .join("");
    }
    txtToBin(args) {
      var text = Scratch.Cast.toString(args.TEXT);
      return Array.from(text)
        .map((each) => each.charCodeAt(0).toString(2))
        .join(" ");
    }
    repeatTxtTimes(args) {
      const times = Math.floor(Scratch.Cast.toNumber(args.NUM));
      if (times < 0 || !Number.isFinite(times)) {
        return "";
      }
      return Scratch.Cast.toString(args.TEXT).repeat(times);
    }
    jsonParse(args) {
      try {
        const parsed = JSON.parse(args.TEXT);
        if (
          typeof parsed === "string" ||
          typeof parsed === "number" ||
          typeof parsed === "boolean"
        ) {
          return parsed;
        }
        return Scratch.Cast.toString(parsed);
      } catch (e) {
        console.error(e);
        return Scratch.Cast.toString((e && e.message) || e);
      }
    }
    returnENum(args) {
      return Math.E;
    }
    startTime(args) {
      time = 0;
      isMeasure = true;
    }
    endTime(args) {
      isMeasure = false;
    }
    returnTime(args) {
      return time;
    }
  }
  Scratch.extensions.register(new RixxyX());
})(Scratch);
