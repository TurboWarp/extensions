// Name: Battery
// ID: battery
// Description: Access information about the battery of phones or laptops. May not work on all devices and browsers.
// By: GarboMuffin
// License: MIT AND MPL-2.0

(function (Scratch: typeof globalThis.Scratch) {
  "use strict";

  let getBatteryPromise: Promise<BatteryManager | null> | null = null;
  let cachedBattery: BatteryManager | null = null;
  let batteryError = false;
  const withBattery = <T>(
    callback: (battery: BatteryManager | null) => T
  ): T | Promise<T> => {
    // Getting the BatteryManager is async the first time. Usually it's very fast, but we shouldn't assume that it is.
    // All the logic here lets us return values immediately when we have already got the battery instead of forcing
    // a delay by returning a promise.
    if (!navigator.getBattery || batteryError) {
      return callback(null);
    }
    if (cachedBattery) {
      return callback(cachedBattery);
    }
    if (!getBatteryPromise) {
      getBatteryPromise = navigator
        .getBattery()
        .then((battery) => {
          getBatteryPromise = null;
          cachedBattery = battery;

          battery.addEventListener("chargingchange", () => {
            Scratch.vm.runtime.startHats("battery_chargingChanged");
          });
          battery.addEventListener("levelchange", () => {
            Scratch.vm.runtime.startHats("battery_levelChanged");
          });
          battery.addEventListener("chargingtimechange", () => {
            Scratch.vm.runtime.startHats("battery_chargeTimeChanged");
          });
          battery.addEventListener("dischargingtimechange", () => {
            Scratch.vm.runtime.startHats("battery_dischargeTimeChanged");
          });

          return battery;
        })
        .catch((error) => {
          getBatteryPromise = null;
          console.error("Could not get battery", error);
          batteryError = true;
          return null;
        });
    }
    return getBatteryPromise.then((battery) => {
      return callback(battery);
    });
  };

  // Try to get the battery immediately so that event blocks work.
  withBattery(() => {});

  class BatteryExtension implements Scratch.Extension {
    getInfo(): Scratch.Info {
      return {
        name: Scratch.translate("Battery"),
        id: "battery",
        color1: "#cf8436",
        externalCommunication: false,
        blocks: [
          {
            opcode: "charging",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("charging?"),
          },
          {
            opcode: "level",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("battery level"),
          },
          {
            opcode: "chargeTime",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("seconds until charged"),
          },
          {
            opcode: "dischargeTime",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("seconds until empty"),
          },
          {
            opcode: "chargingChanged",
            blockType: Scratch.BlockType.EVENT,
            text: Scratch.translate("when charging changed"),
            isEdgeActivated: false,
          },
          {
            opcode: "levelChanged",
            blockType: Scratch.BlockType.EVENT,
            text: Scratch.translate("when battery level changed"),
            isEdgeActivated: false,
          },
          {
            opcode: "chargeTimeChanged",
            blockType: Scratch.BlockType.EVENT,
            text: Scratch.translate("when time until charged changed"),
            isEdgeActivated: false,
          },
          {
            opcode: "dischargeTimeChanged",
            blockType: Scratch.BlockType.EVENT,
            text: Scratch.translate("when time until empty changed"),
            isEdgeActivated: false,
          },
        ],
      };
    }
    charging() {
      return withBattery((battery) => {
        if (!battery) return true;
        return battery.charging;
      });
    }
    level() {
      return withBattery((battery) => {
        if (!battery) return 100;
        // Avoid results like 0.29 * 100 = 28.999999999999996
        return Math.round(battery.level * 10000) / 100;
      });
    }
    chargeTime() {
      return withBattery((battery) => {
        if (!battery) return 0;
        return battery.chargingTime;
      });
    }
    dischargeTime() {
      return withBattery((battery) => {
        if (!battery) return Infinity;
        return battery.dischargingTime;
      });
    }
  }

  Scratch.extensions.register(new BatteryExtension());
})(Scratch);
