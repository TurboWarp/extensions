// Name: Sol Gryn Utils!
// ID: SGUtils
// Description: Advanced Utils that can Save, Load, And control the project!
// By: Sol_Gryn <https://scratch.mit.edu/users/Sol_Gryn>
// License: MIT

(function (Scratch) {
  'use strict';

  const translate = (text) => {
    if (Scratch && typeof Scratch.translate === 'function') {
      return Scratch.translate(text);
    }
    return typeof text === 'object' && text !== null ? text.default : text;
  };

  if (!Scratch.extensions || !Scratch.extensions.unsandboxed) {
    console.warn('AdvancedUtils! requires an unsandboxed extension environment (such as TurboWarp).');
  }

  const DEFAULT_OPCODE_SPECS = {
    // Motion
    motion_movesteps: {
      inputs: {
        STEPS: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 10 }
      }
    },
    motion_turnright: {
      inputs: {
        DEGREES: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 15 }
      }
    },
    motion_turnleft: {
      inputs: {
        DEGREES: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 15 }
      }
    },
    motion_goto: {
      inputs: {
        TO: { shadowOpcode: 'motion_goto_menu', fieldName: 'TO', value: '_random_' }
      }
    },
    motion_gotoxy: {
      inputs: {
        X: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 0 },
        Y: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 0 }
      }
    },
    motion_glideto: {
      inputs: {
        SECS: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 1 },
        TO: { shadowOpcode: 'motion_glideto_menu', fieldName: 'TO', value: '_random_' }
      }
    },
    motion_glidesecstoxy: {
      inputs: {
        SECS: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 1 },
        X: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 0 },
        Y: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 0 }
      }
    },
    motion_pointindirection: {
      inputs: {
        DIRECTION: { shadowOpcode: 'math_angle', fieldName: 'NUM', value: 90 }
      }
    },
    motion_pointtowards: {
      inputs: {
        TOWARDS: { shadowOpcode: 'motion_pointtowards_menu', fieldName: 'TOWARDS', value: '_mouse_' }
      }
    },
    motion_changexby: {
      inputs: {
        DX: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 10 }
      }
    },
    motion_setx: {
      inputs: {
        X: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 0 }
      }
    },
    motion_changeyby: {
      inputs: {
        DY: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 10 }
      }
    },
    motion_sety: {
      inputs: {
        Y: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 0 }
      }
    },
    motion_ifonedgebounce: { inputs: {} },
    motion_setrotationstyle: {
      fields: {
        STYLE: { name: 'STYLE', value: 'left-right' }
      }
    },
    motion_xposition: { inputs: {} },
    motion_yposition: { inputs: {} },
    motion_direction: { inputs: {} },

    // Looks
    looks_sayforsecs: {
      inputs: {
        MESSAGE: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'Hello!' },
        SECS: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 2 }
      }
    },
    looks_say: {
      inputs: {
        MESSAGE: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'Hello!' }
      }
    },
    looks_thinkforsecs: {
      inputs: {
        MESSAGE: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'Hmm...' },
        SECS: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 2 }
      }
    },
    looks_think: {
      inputs: {
        MESSAGE: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'Hmm...' }
      }
    },
    looks_switchcostumeto: {
      inputs: {
        COSTUME: { shadowOpcode: 'looks_costume', fieldName: 'COSTUME', value: '' }
      }
    },
    looks_nextcostume: { inputs: {} },
    looks_switchbackdropto: {
      inputs: {
        BACKDROP: { shadowOpcode: 'looks_backdrops', fieldName: 'BACKDROP', value: '' }
      }
    },
    looks_nextbackdrop: { inputs: {} },
    looks_changesizeby: {
      inputs: {
        CHANGE: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 10 }
      }
    },
    looks_setsizeto: {
      inputs: {
        SIZE: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 100 }
      }
    },
    looks_changeeffectby: {
      inputs: {
        CHANGE: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 25 }
      },
      fields: {
        EFFECT: { name: 'EFFECT', value: 'COLOR' }
      }
    },
    looks_seteffectto: {
      inputs: {
        VALUE: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 0 }
      },
      fields: {
        EFFECT: { name: 'EFFECT', value: 'COLOR' }
      }
    },
    looks_cleargraphiceffects: { inputs: {} },
    looks_show: { inputs: {} },
    looks_hide: { inputs: {} },
    looks_gotofrontback: {
      fields: {
        FRONT_BACK: { name: 'FRONT_BACK', value: 'front' }
      }
    },
    looks_goforwardbackwardlayers: {
      inputs: {
        NUM: { shadowOpcode: 'math_integer', fieldName: 'NUM', value: 1 }
      },
      fields: {
        FORWARD_BACKWARD: { name: 'FORWARD_BACKWARD', value: 'forward' }
      }
    },
    looks_costumenumbername: {
      fields: {
        NUMBER_NAME: { name: 'NUMBER_NAME', value: 'number' }
      }
    },
    looks_backdropnumbername: {
      fields: {
        NUMBER_NAME: { name: 'NUMBER_NAME', value: 'number' }
      }
    },
    looks_size: { inputs: {} },

    // Sound
    sound_playuntildone: {
      inputs: {
        SOUND_MENU: { shadowOpcode: 'sound_sounds_menu', fieldName: 'SOUND_MENU', value: '' }
      }
    },
    sound_play: {
      inputs: {
        SOUND_MENU: { shadowOpcode: 'sound_sounds_menu', fieldName: 'SOUND_MENU', value: '' }
      }
    },
    sound_stopallsounds: { inputs: {} },
    sound_changeeffectby: {
      inputs: {
        VALUE: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 10 }
      },
      fields: {
        EFFECT: { name: 'EFFECT', value: 'PITCH' }
      }
    },
    sound_seteffectto: {
      inputs: {
        VALUE: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 100 }
      },
      fields: {
        EFFECT: { name: 'EFFECT', value: 'PITCH' }
      }
    },
    sound_cleareffects: { inputs: {} },
    sound_changevolumeby: {
      inputs: {
        VOLUME: { shadowOpcode: 'math_number', fieldName: 'NUM', value: -10 }
      }
    },
    sound_setvolumeto: {
      inputs: {
        VOLUME: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 100 }
      }
    },
    sound_volume: { inputs: {} },

    // Events
    event_whenflagclicked: { inputs: {} },
    event_whenkeypressed: {
      fields: {
        KEY_OPTION: { name: 'KEY_OPTION', value: 'space' }
      }
    },
    event_whenthisspriteclicked: { inputs: {} },
    event_whenstageclicked: { inputs: {} },
    event_whenbackdropswitchesto: {
      fields: {
        BACKDROP: { name: 'BACKDROP', value: '' }
      }
    },
    event_whengreaterthan: {
      inputs: {
        VALUE: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 10 }
      },
      fields: {
        WHENGREATERTHANMENU: { name: 'WHENGREATERTHANMENU', value: 'LOUDNESS' }
      }
    },
    event_whenbroadcastreceived: {
      fields: {
        BROADCAST_OPTION: { name: 'BROADCAST_OPTION', value: 'message1' }
      }
    },
    event_broadcast: {
      inputs: {
        BROADCAST_INPUT: { shadowOpcode: 'event_broadcast_menu', fieldName: 'BROADCAST_OPTION', value: 'message1' }
      }
    },
    event_broadcastandwait: {
      inputs: {
        BROADCAST_INPUT: { shadowOpcode: 'event_broadcast_menu', fieldName: 'BROADCAST_OPTION', value: 'message1' }
      }
    },

    // Control
    control_wait: {
      inputs: {
        DURATION: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 1 }
      }
    },
    control_repeat: {
      inputs: {
        TIMES: { shadowOpcode: 'math_whole_number', fieldName: 'NUM', value: 10 },
        SUBSTACK: {}
      }
    },
    control_forever: {
      inputs: {
        SUBSTACK: {}
      }
    },
    control_if: {
      inputs: {
        SUBSTACK: {}
      }
    },
    control_if_else: {
      inputs: {
        SUBSTACK: {},
        SUBSTACK2: {}
      }
    },
    control_wait_until: { inputs: {} },
    control_repeat_until: {
      inputs: {
        SUBSTACK: {}
      }
    },
    control_stop: {
      fields: {
        STOP_OPTION: { name: 'STOP_OPTION', value: 'all' }
      }
    },
    control_start_as_clone: { inputs: {} },
    control_create_clone_of: {
      inputs: {
        CLONE_OPTION: { shadowOpcode: 'control_create_clone_of_menu', fieldName: 'CLONE_OPTION', value: '_myself_' }
      }
    },
    control_delete_this_clone: { inputs: {} },

    // Sensing
    sensing_touchingobject: {
      inputs: {
        TOUCHINGOBJECTMENU: { shadowOpcode: 'sensing_touchingobjectmenu', fieldName: 'TOUCHINGOBJECTMENU', value: '_mouse_' }
      }
    },
    sensing_touchingcolor: {
      inputs: {
        COLOR: { shadowOpcode: 'colour_picker', fieldName: 'COLOUR', value: '#ff0000' }
      }
    },
    sensing_coloristouchingcolor: {
      inputs: {
        COLOR: { shadowOpcode: 'colour_picker', fieldName: 'COLOUR', value: '#ff0000' },
        COLOR2: { shadowOpcode: 'colour_picker', fieldName: 'COLOUR', value: '#0000ff' }
      }
    },
    sensing_distanceto: {
      inputs: {
        DISTANCETOMENU: { shadowOpcode: 'sensing_distancetomenu', fieldName: 'DISTANCETOMENU', value: '_mouse_' }
      }
    },
    sensing_askandwait: {
      inputs: {
        QUESTION: { shadowOpcode: 'text', fieldName: 'TEXT', value: "What's your name?" }
      }
    },
    sensing_answer: { inputs: {} },
    sensing_keypressed: {
      inputs: {
        KEY_OPTION: { shadowOpcode: 'sensing_keyoptions', fieldName: 'KEY_OPTION', value: 'space' }
      }
    },
    sensing_mousedown: { inputs: {} },
    sensing_mousex: { inputs: {} },
    sensing_mousey: { inputs: {} },
    sensing_setdragmode: {
      fields: {
        DRAG_MODE: { name: 'DRAG_MODE', value: 'draggable' }
      }
    },
    sensing_loudness: { inputs: {} },
    sensing_timer: { inputs: {} },
    sensing_resettimer: { inputs: {} },
    sensing_of: {
      inputs: {
        OBJECT: { shadowOpcode: 'sensing_of_object_menu', fieldName: 'OBJECT', value: '_stage_' }
      },
      fields: {
        PROPERTY: { name: 'PROPERTY', value: 'backdrop #' }
      }
    },
    sensing_current: {
      fields: {
        CURRENTMENU: { name: 'CURRENTMENU', value: 'YEAR' }
      }
    },
    sensing_dayssince2000: { inputs: {} },
    sensing_username: { inputs: {} },

    // Operators
    operator_add: {
      inputs: {
        NUM1: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' },
        NUM2: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' }
      }
    },
    operator_subtract: {
      inputs: {
        NUM1: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' },
        NUM2: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' }
      }
    },
    operator_multiply: {
      inputs: {
        NUM1: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' },
        NUM2: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' }
      }
    },
    operator_divide: {
      inputs: {
        NUM1: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' },
        NUM2: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' }
      }
    },
    operator_random: {
      inputs: {
        FROM: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 1 },
        TO: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 10 }
      }
    },
    operator_gt: {
      inputs: {
        OPERAND1: { shadowOpcode: 'text', fieldName: 'TEXT', value: '' },
        OPERAND2: { shadowOpcode: 'text', fieldName: 'TEXT', value: '50' }
      }
    },
    operator_lt: {
      inputs: {
        OPERAND1: { shadowOpcode: 'text', fieldName: 'TEXT', value: '' },
        OPERAND2: { shadowOpcode: 'text', fieldName: 'TEXT', value: '50' }
      }
    },
    operator_equals: {
      inputs: {
        OPERAND1: { shadowOpcode: 'text', fieldName: 'TEXT', value: '' },
        OPERAND2: { shadowOpcode: 'text', fieldName: 'TEXT', value: '50' }
      }
    },
    operator_and: { inputs: {} },
    operator_or: { inputs: {} },
    operator_not: { inputs: {} },
    operator_join: {
      inputs: {
        STRING1: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'apple ' },
        STRING2: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'banana' }
      }
    },
    operator_letter_of: {
      inputs: {
        STRING: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'apple' },
        LETTER: { shadowOpcode: 'math_whole_number', fieldName: 'NUM', value: 1 }
      }
    },
    operator_length: {
      inputs: {
        STRING: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'apple' }
      }
    },
    operator_contains: {
      inputs: {
        STRING1: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'apple' },
        STRING2: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'a' }
      }
    },
    operator_mod: {
      inputs: {
        NUM1: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' },
        NUM2: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' }
      }
    },
    operator_round: {
      inputs: {
        NUM: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' }
      }
    },
    operator_mathop: {
      inputs: {
        NUM: { shadowOpcode: 'math_number', fieldName: 'NUM', value: '' }
      },
      fields: {
        OPERATOR: { name: 'OPERATOR', value: 'abs' }
      }
    },

    // Variables & Lists
    data_variable: {
      fields: {
        VARIABLE: { name: 'VARIABLE', autoVarType: '' }
      }
    },
    data_setvariableto: {
      inputs: {
        VALUE: { shadowOpcode: 'text', fieldName: 'TEXT', value: '0' }
      },
      fields: {
        VARIABLE: { name: 'VARIABLE', autoVarType: '' }
      }
    },
    data_changevariableby: {
      inputs: {
        VALUE: { shadowOpcode: 'math_number', fieldName: 'NUM', value: 1 }
      },
      fields: {
        VARIABLE: { name: 'VARIABLE', autoVarType: '' }
      }
    },
    data_showvariable: {
      fields: {
        VARIABLE: { name: 'VARIABLE', autoVarType: '' }
      }
    },
    data_hidevariable: {
      fields: {
        VARIABLE: { name: 'VARIABLE', autoVarType: '' }
      }
    },
    data_listcontents: {
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_addtolist: {
      inputs: {
        ITEM: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'thing' }
      },
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_deleteoflist: {
      inputs: {
        INDEX: { shadowOpcode: 'math_integer', fieldName: 'NUM', value: 1 }
      },
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_deletealloflist: {
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_insertatlist: {
      inputs: {
        ITEM: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'thing' },
        INDEX: { shadowOpcode: 'math_integer', fieldName: 'NUM', value: 1 }
      },
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_replaceitemoflist: {
      inputs: {
        INDEX: { shadowOpcode: 'math_integer', fieldName: 'NUM', value: 1 },
        ITEM: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'thing' }
      },
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_itemoflist: {
      inputs: {
        INDEX: { shadowOpcode: 'math_integer', fieldName: 'NUM', value: 1 }
      },
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_itemnumoflist: {
      inputs: {
        ITEM: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'thing' }
      },
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_lengthoflist: {
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_listcontainsitem: {
      inputs: {
        ITEM: { shadowOpcode: 'text', fieldName: 'TEXT', value: 'thing' }
      },
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_showlist: {
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    },
    data_hidelist: {
      fields: {
        LIST: { name: 'LIST', autoVarType: 'list' }
      }
    }
  };

  class SolGrynSakEnd {
    constructor() {
      this.loadedUrls = new Set();
      this.loadedIds = new Set();
      this._lastKnownValues = new Map();
      this._opcodePlacementOrder = new Map();
      this._refreshScheduled = false;
      this._syncExistingExtensions();
      this._startVariableWatcher();
    }

    _getBlocklyWorkspace() {
      const blockly = window.Blockly;
      if (!blockly || typeof blockly.getMainWorkspace !== 'function') return null;
      try {
        return blockly.getMainWorkspace() || null;
      } catch (_) {
        return null;
      }
    }

    _withBlocklyEventsDisabled(fn) {
      const blockly = window.Blockly;
      const events = blockly && blockly.Events;
      const hadEvents = Boolean(events && typeof events.disable === 'function' && typeof events.enable === 'function');
      if (hadEvents) {
        events.disable();
      }
      try {
        return fn();
      } finally {
        if (hadEvents) {
          events.enable();
        }
      }
    }

    _syncExistingExtensions() {
      const vmExtManager = Scratch.vm && Scratch.vm.extensionManager;
      if (vmExtManager && vmExtManager._loadedExtensions) {
        for (const id of vmExtManager._loadedExtensions.keys()) {
          this.loadedIds.add(String(id));
        }
      }
    }

    _getAllVariables(varType = '') {
      const vm = Scratch.vm;
      if (!vm || !vm.runtime) return [];

      const vars = [];
      const seenIds = new Set();

      const addFromTarget = (target) => {
        if (!target || !target.variables) return;
        for (const variable of Object.values(target.variables)) {
          if (!variable || variable.type !== varType || seenIds.has(variable.id)) continue;
          seenIds.add(variable.id);
          vars.push(variable);
        }
      };

      addFromTarget(vm.runtime.getTargetForStage());
      if (Array.isArray(vm.runtime.targets)) {
        for (const target of vm.runtime.targets) {
          if (!target.isStage) {
            addFromTarget(target);
          }
        }
      }

      return vars;
    }

    _ensureVariableOrList(varType = '', fallbackName = null) {
      const existing = this._getAllVariables(varType);
      if (existing.length > 0) {
        return existing[0];
      }

      const target =
        (Scratch.vm && Scratch.vm.editingTarget) ||
        (Scratch.vm && Scratch.vm.runtime && Scratch.vm.runtime.getTargetForStage());
      if (!target || typeof target.createVariable !== 'function') return null;

      const defaultName =
        fallbackName ||
        (varType === 'list' ? 'my list' : 'my variable');
      const id = `au_${varType === 'list' ? 'list' : 'var'}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      target.createVariable(id, defaultName, varType);
      return target.variables[id] || { id, name: defaultName, type: varType };
    }

    _findVariableByName(name) {
      const targetName = String(name ?? '');
      if (!targetName) return null;

      const editingTarget = Scratch.vm && Scratch.vm.editingTarget;
      const stageTarget = Scratch.vm && Scratch.vm.runtime && Scratch.vm.runtime.getTargetForStage();

      for (const target of [editingTarget, stageTarget]) {
        if (!target || !target.variables) continue;
        for (const variable of Object.values(target.variables)) {
          if (variable && variable.type === '' && variable.name === targetName) {
            return variable;
          }
        }
      }

      for (const variable of this._getAllVariables('')) {
        if (variable.name === targetName) {
          return variable;
        }
      }

      return null;
    }

    _startVariableWatcher() {
      const vm = Scratch.vm;
      if (!vm || !vm.runtime) return;

      for (const variable of this._getAllVariables('')) {
        this._lastKnownValues.set(variable.id, variable.value);
      }

      vm.runtime.on('BEFORE_EXECUTE', () => {
        const currentVars = this._getAllVariables('');
        const activeIds = new Set();

        for (const variable of currentVars) {
          activeIds.add(variable.id);
          const prevValue = this._lastKnownValues.get(variable.id);
          const nextValue = variable.value;

          if (!this._lastKnownValues.has(variable.id)) {
            this._lastKnownValues.set(variable.id, nextValue);
            continue;
          }

          if (!Object.is(prevValue, nextValue)) {
            this._lastKnownValues.set(variable.id, nextValue);
            vm.runtime.startHats('advancedUtils_whenVariableChanged', {
              VARIABLE: variable.name
            });
          }
        }

        for (const id of this._lastKnownValues.keys()) {
          if (!activeIds.has(id)) {
            this._lastKnownValues.delete(id);
          }
        }
      });
    }

    _bytesToBase64(bytes) {
      let binary = '';
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, i + chunkSize);
        binary += String.fromCharCode.apply(null, chunk);
      }
      return btoa(binary);
    }

    async _archiveToDataUri(archiveData, mimeType) {
      let bytes;

      if (archiveData && typeof archiveData.arrayBuffer === 'function') {
        const buffer = await archiveData.arrayBuffer();
        bytes = new Uint8Array(buffer);
      } else if (archiveData instanceof ArrayBuffer) {
        bytes = new Uint8Array(archiveData);
      } else if (ArrayBuffer.isView(archiveData)) {
        bytes = new Uint8Array(archiveData.buffer, archiveData.byteOffset, archiveData.byteLength);
      } else {
        throw new Error('Unsupported archive return type from Scratch VM.');
      }

      const base64 = this._bytesToBase64(bytes);
      return `data:${mimeType};base64,${base64}`;
    }

    _dataUriToUint8Array(dataUri) {
      const trimmed = String(dataUri || '').trim();
      if (!trimmed) {
        throw new Error('Data URI is empty.');
      }

      const commaIndex = trimmed.indexOf(',');
      if (commaIndex === -1) {
        throw new Error('Invalid data URI: missing comma separator.');
      }

      const header = trimmed.slice(0, commaIndex);
      const payload = trimmed.slice(commaIndex + 1);
      const isBase64 = /;base64/i.test(header);

      if (isBase64) {
        const cleaned = payload.replace(/\s+/g, '');
        if (!cleaned) {
          throw new Error('Base64 data URI payload is empty.');
        }
        const binaryString = atob(cleaned);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes;
      }

      const decoded = decodeURIComponent(payload);
      const bytes = new Uint8Array(decoded.length);
      for (let i = 0; i < decoded.length; i++) {
        bytes[i] = decoded.charCodeAt(i);
      }
      return bytes;
    }

    _getEditingBlocks() {
      const target = Scratch.vm && Scratch.vm.editingTarget;
      if (!target || !target.blocks) {
        return null;
      }
      return target.blocks;
    }

    _generateBlockId(opcode) {
      const safeOpcode = String(opcode || 'block').replace(/[^a-zA-Z0-9_-]/g, '_');
      return `au_${safeOpcode}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    }

    _findTemplateBlock(blocks, opcode) {
      if (blocks && blocks._blocks) {
        const localMatch = Object.values(blocks._blocks).find(
          (b) => b && !b.shadow && b.opcode === opcode
        );
        if (localMatch) {
          return { sourceBlocks: blocks, block: localMatch };
        }
      }

      const targets = (Scratch.vm && Scratch.vm.runtime && Scratch.vm.runtime.targets) || [];
      for (const target of targets) {
        if (!target || !target.blocks || !target.blocks._blocks) continue;
        const match = Object.values(target.blocks._blocks).find(
          (b) => b && !b.shadow && b.opcode === opcode
        );
        if (match) {
          return { sourceBlocks: target.blocks, block: match };
        }
      }

      return null;
    }

    _buildDefaultInputsAndFields(blocks, parentId, opcode) {
      const inputs = {};
      const fields = {};

      const template = this._findTemplateBlock(blocks, opcode);
      if (template && template.block) {
        const { sourceBlocks, block: existingBlock } = template;

        if (existingBlock.fields) {
          for (const [fieldName, fieldObj] of Object.entries(existingBlock.fields)) {
            if (fieldObj) {
              fields[fieldName] = {
                name: fieldObj.name || fieldName,
                value: fieldObj.value
              };
            }
          }
        }

        if (existingBlock.inputs) {
          for (const [inputName, inputObj] of Object.entries(existingBlock.inputs)) {
            if (!inputObj || !inputObj.shadow) continue;
            const shadowBlock = sourceBlocks.getBlock(inputObj.shadow);
            if (!shadowBlock) continue;

            const shadowId = `${parentId}_sh_${inputName}`;
            const shadowFields = {};
            if (shadowBlock.fields) {
              for (const [sfName, sfObj] of Object.entries(shadowBlock.fields)) {
                if (sfObj) {
                  shadowFields[sfName] = {
                    name: sfObj.name || sfName,
                    value: sfObj.value
                  };
                }
              }
            }

            blocks.createBlock({
              id: shadowId,
              opcode: shadowBlock.opcode,
              fields: shadowFields,
              inputs: {},
              parent: parentId,
              shadow: true
            });

            inputs[inputName] = {
              name: inputObj.name || inputName,
              block: shadowId,
              shadow: shadowId
            };
          }
        }

        return { inputs, fields };
      }

      const spec = DEFAULT_OPCODE_SPECS[opcode];
      if (spec) {
        if (spec.fields) {
          for (const [fieldName, fieldDef] of Object.entries(spec.fields)) {
            let resolvedValue = fieldDef.value;
            if (Object.prototype.hasOwnProperty.call(fieldDef, 'autoVarType')) {
              const varObj = this._ensureVariableOrList(fieldDef.autoVarType);
              resolvedValue = varObj ? varObj.name : '';
            }
            fields[fieldName] = {
              name: fieldDef.name || fieldName,
              value: resolvedValue
            };
          }
        }
        if (spec.inputs) {
          for (const [inputName, def] of Object.entries(spec.inputs)) {
            if (!def || !def.shadowOpcode) continue;
            const shadowId = `${parentId}_sh_${inputName}`;
            blocks.createBlock({
              id: shadowId,
              opcode: def.shadowOpcode,
              fields: {
                [def.fieldName]: {
                  name: def.fieldName,
                  value: def.value
                }
              },
              inputs: {},
              parent: parentId,
              shadow: true
            });

            inputs[inputName] = {
              name: inputName,
              block: shadowId,
              shadow: shadowId
            };
          }
        }
      }

      return { inputs, fields };
    }

    _recordOpcodePlacement(opcode, blockId) {
      const key = String(opcode || '').trim();
      if (!key || !blockId) return;

      if (!this._opcodePlacementOrder.has(key)) {
        this._opcodePlacementOrder.set(key, []);
      }
      const list = this._opcodePlacementOrder.get(key);
      if (!list.includes(blockId)) {
        list.push(blockId);
      }
    }

    _getOrderedIdsForOpcode(blocks, opcode) {
      if (!blocks || !blocks._blocks) return [];
      const targetOpcode = String(opcode || '').trim();
      if (!targetOpcode) return [];

      const recorded = (this._opcodePlacementOrder.get(targetOpcode) || []).filter((id) => {
        const b = blocks.getBlock(id);
        return b && !b.shadow && b.opcode === targetOpcode;
      });
      this._opcodePlacementOrder.set(targetOpcode, recorded);

      const seen = new Set(recorded);
      const existingIds = Object.values(blocks._blocks)
        .filter((b) => b && !b.shadow && b.opcode === targetOpcode && !seen.has(b.id))
        .map((b) => b.id);

      return [...recorded, ...existingIds];
    }

    _findMatchingBlockId(blocks, index, opcode) {
      if (!blocks) return null;
      const targetIndex = Math.max(1, Math.floor(Number(index) || 1));
      const orderedIds = this._getOrderedIdsForOpcode(blocks, opcode);

      if (orderedIds.length >= targetIndex) {
        return orderedIds[targetIndex - 1];
      }

      return null;
    }

    _wouldCreateCycle(blocks, parentId, childId) {
      if (!parentId || !childId || parentId === childId) return true;
      let currentId = parentId;
      const visited = new Set();
      while (currentId && !visited.has(currentId)) {
        if (currentId === childId) return true;
        visited.add(currentId);
        const currentBlock = blocks.getBlock(currentId);
        currentId = currentBlock ? currentBlock.parent : null;
      }
      return false;
    }

    _isBlocklyHat(bBlock) {
      if (!bBlock) return false;
      if (bBlock.isHat_) return true;
      return !bBlock.previousConnection && !bBlock.outputConnection && Boolean(bBlock.nextConnection);
    }

    _findAncestorHatBlockly(bBlock) {
      let curr = bBlock;
      const seen = new Set();
      while (curr && !seen.has(curr.id)) {
        seen.add(curr.id);
        if (this._isBlocklyHat(curr)) {
          return curr;
        }
        if (typeof curr.getParent === 'function') {
          curr = curr.getParent();
        } else {
          curr = curr.parentBlock_ || null;
        }
      }
      return null;
    }

    _findAncestorHatVm(blocks, block) {
      let curr = block;
      const seen = new Set();
      while (curr && curr.id && !seen.has(curr.id)) {
        seen.add(curr.id);
        const topLevelFlag = typeof curr.isHat === 'boolean' ? curr.isHat : false;
        if (topLevelFlag || (!curr.parent && curr.opcode && curr.opcode.includes('when'))) {
          return curr;
        }
        curr = curr.parent ? blocks.getBlock(curr.parent) : null;
      }
      return null;
    }

    _detachSingleBlock(blocks, block) {
      if (!block) return;

      const oldParentId = block.parent;
      const oldNextId = block.next;

      if (oldParentId) {
        const oldParent = blocks.getBlock(oldParentId);
        if (oldParent && oldParent.next === block.id) {
          oldParent.next = oldNextId || null;
        }
        if (oldParent && oldParent.inputs) {
          for (const inputObj of Object.values(oldParent.inputs)) {
            if (inputObj && inputObj.block === block.id) {
              inputObj.block = oldNextId || null;
              inputObj.shadow = null;
            }
          }
        }
      }

      if (oldNextId) {
        const oldNext = blocks.getBlock(oldNextId);
        if (oldNext && oldNext.parent === block.id) {
          oldNext.parent = oldParentId || null;
          if (!oldParentId) {
            oldNext.topLevel = true;
            if (typeof block.x === 'number') oldNext.x = block.x;
            if (typeof block.y === 'number') oldNext.y = block.y;
          }
        }
      }

      block.parent = null;
      block.next = null;
      block.topLevel = true;
    }

    _getBranchInputNames(branchBlock) {
      const workspace = this._getBlocklyWorkspace();
      if (workspace && typeof workspace.getBlockById === 'function' && branchBlock) {
        const bBranch = workspace.getBlockById(branchBlock.id);
        if (bBranch && Array.isArray(bBranch.inputList)) {
          const names = bBranch.inputList
            .filter((inp) => inp && /^SUBSTACK\d*$/i.test(inp.name))
            .map((inp) => inp.name);
          if (names.length > 0) {
            return names;
          }
        }
      }

      const inputs = (branchBlock && branchBlock.inputs) || {};
      const names = Object.keys(inputs).filter((key) => /^SUBSTACK\d*$/i.test(key));
      if (names.length > 0) {
        return names;
      }

      const spec = branchBlock && DEFAULT_OPCODE_SPECS[branchBlock.opcode];
      if (spec && spec.inputs) {
        return Object.keys(spec.inputs).filter((key) => /^SUBSTACK\d*$/i.test(key));
      }

      return [];
    }

    _getTailBlocklyBlock(bBlock) {
      let curr = bBlock;
      const seen = new Set();
      while (curr && curr.nextConnection && curr.nextConnection.targetBlock()) {
        const nextB = curr.nextConnection.targetBlock();
        if (!nextB || seen.has(nextB.id)) break;
        seen.add(nextB.id);
        curr = nextB;
      }
      return curr;
    }

    _moveBlocklyBehind(bBlockA, bBlockB) {
      if (!bBlockA || !bBlockB || !bBlockA.previousConnection || !bBlockB.nextConnection) {
        return false;
      }

      const oldNextConn = bBlockB.nextConnection.targetConnection;
      const oldAParentConn = bBlockA.previousConnection.targetConnection;
      const oldANextConn = bBlockA.nextConnection && bBlockA.nextConnection.targetConnection;

      if (oldAParentConn && typeof oldAParentConn.disconnect === 'function') {
        oldAParentConn.disconnect();
      }
      if (oldANextConn && typeof oldANextConn.disconnect === 'function') {
        oldANextConn.disconnect();
      }
      if (oldNextConn && typeof oldNextConn.disconnect === 'function') {
        oldNextConn.disconnect();
      }

      bBlockB.nextConnection.connect(bBlockA.previousConnection);

      if (oldNextConn) {
        const tail = this._getTailBlocklyBlock(bBlockA);
        if (tail && tail.nextConnection) {
          tail.nextConnection.connect(oldNextConn);
        }
      }
      return true;
    }

    _moveBlocklyFront(bBlockA, bBlockB) {
      if (!bBlockA || !bBlockB || !bBlockA.previousConnection) {
        return false;
      }

      const ancestorHat = this._findAncestorHatBlockly(bBlockB);
      const oldAParentConn = bBlockA.previousConnection.targetConnection;
      const oldANextConn = bBlockA.nextConnection && bBlockA.nextConnection.targetConnection;
      const tailA = this._getTailBlocklyBlock(bBlockA);

      if (oldAParentConn && typeof oldAParentConn.disconnect === 'function') {
        oldAParentConn.disconnect();
      }
      if (oldANextConn && typeof oldANextConn.disconnect === 'function') {
        oldANextConn.disconnect();
      }

      if (ancestorHat && ancestorHat.nextConnection) {
        const hatFirstBlock = ancestorHat.nextConnection.targetBlock();
        const hatNextConn = ancestorHat.nextConnection.targetConnection;
        if (hatNextConn && typeof hatNextConn.disconnect === 'function') {
          hatNextConn.disconnect();
        }

        ancestorHat.nextConnection.connect(bBlockA.previousConnection);

        const targetBelowA = (hatFirstBlock && hatFirstBlock.id !== bBlockA.id)
          ? hatFirstBlock
          : (bBlockB.id !== bBlockA.id ? bBlockB : null);

        if (targetBelowA && targetBelowA.previousConnection && tailA && tailA.nextConnection) {
          const belowParentConn = targetBelowA.previousConnection.targetConnection;
          if (belowParentConn && typeof belowParentConn.disconnect === 'function') {
            belowParentConn.disconnect();
          }
          tailA.nextConnection.connect(targetBelowA.previousConnection);
        }
        return true;
      }

      if (!bBlockB.previousConnection) {
        return false;
      }

      const prevParentConn = bBlockB.previousConnection.targetConnection;
      if (prevParentConn && typeof prevParentConn.disconnect === 'function') {
        prevParentConn.disconnect();
      }

      if (prevParentConn && bBlockA.previousConnection) {
        prevParentConn.connect(bBlockA.previousConnection);
      }

      if (tailA && tailA.nextConnection && bBlockB.previousConnection) {
        tailA.nextConnection.connect(bBlockB.previousConnection);
      }
      return true;
    }

    _moveBlocklyIntoBranch(bBlockA, bBranch, branchName) {
      if (!bBlockA || !bBranch || !bBlockA.previousConnection) return false;
      const branchInput = typeof bBranch.getInput === 'function' ? bBranch.getInput(branchName) : null;
      const branchConn = branchInput && branchInput.connection;
      if (!branchConn) return false;

      const prevChildConn = branchConn.targetConnection;
      const oldAParentConn = bBlockA.previousConnection.targetConnection;
      const oldANextConn = bBlockA.nextConnection && bBlockA.nextConnection.targetConnection;

      if (oldAParentConn && typeof oldAParentConn.disconnect === 'function') {
        oldAParentConn.disconnect();
      }
      if (oldANextConn && typeof oldANextConn.disconnect === 'function') {
        oldANextConn.disconnect();
      }
      if (prevChildConn && typeof prevChildConn.disconnect === 'function') {
        prevChildConn.disconnect();
      }

      branchConn.connect(bBlockA.previousConnection);

      if (prevChildConn) {
        const tail = this._getTailBlocklyBlock(bBlockA);
        if (tail && tail.nextConnection) {
          tail.nextConnection.connect(prevChildConn);
        }
      }
      return true;
    }

    _refreshWorkspace() {
      if (this._refreshScheduled) return;
      this._refreshScheduled = true;

      queueMicrotask(() => {
        this._refreshScheduled = false;
        try {
          const vm = Scratch.vm;
          if (!vm) return;
          if (typeof vm.emitWorkspaceUpdate === 'function') {
            vm.emitWorkspaceUpdate();
          }
        } catch (err) {
          console.warn('AdvancedUtils! workspace refresh skipped:', err);
        }
      });
    }

    getVariableMenu() {
      const vars = this._getAllVariables('');
      if (vars.length === 0) {
        return [''];
      }
      return vars.map((v) => v.name);
    }

    getInfo() {
      return {
        id: 'SGUtils',
        name: translate({
          default: 'Sol Gyrn',
          description: 'Sol Gryn is from Sakupen End from GD.'
        }),
        menuIconURI: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAJA0lEQVRYCbVYXWxU1xGee++5u3e9u17/A8bGcUzXASctTYocSAGV0D4UGrVRlYdQKREPrZQqUUuQ2qc+VGqrpiJVKyUv/ZFopCYPkSpU3EKLIlUg0CoIgSAuNgEcGwLYi3fX+3vv3p9+c3fvdr2+a+PWGWn2njNnzpw5M3Nmzlnpwulj5MHw5l10cypB1u00lUIZsoKtNNi3hT5JvE+dw1+m5Kl/UufVi2T1t9PcXJ42PVgg45EesoVCFAqQTRI5QZVkowyREtmOTTKadlSlyaFBGvzCs3Tr7HHa/PRzdPPccdr74k9ocuoSZfLzFNQitK67n24kxqhvZDf1BFRXLeEp9z98OzDn28DHgQPALFAHmkCWHgW2AS8DjwAjwG7gLeBDw2oU3FqV+ha+j/a0h43MExsjRmcLKxJutqL6oLhPzRuvDyY/JfHOWwm45FCVd7zZHKbPul4gEuzWFeArGJ9Tf/qz33f3Rkel7lbKjPSylSp+JAosN7/cGSJGF0xn9PPjUx9Z195OUHyjr6JDo/sXiZOyUzcXERpicH/k7N9/iZgasaMa6T1NDbVIxkodpVAmkTPIkuWEve87hxCD414MNs6VGwl1/QOdx997UyZnpDjUuWbKsXyrRa3IU6VRMfanP4LkhU/d8pVmMwUPtB9776gVDcWL/bElk9aKYMY0MruCo7ELp5oq6afgAe3EsaNKOBDPD3WtlS5N5dhBQZJKo9q5v7wDpu2NjI0xeOD0268dHRRSvLSxtZH3M+2LjE7lSGhnqrX/POdBD8TEx2e8Nl2fukLbp9Lx9JO9NZpfQy6WSV0okqIj2LMlkk0kZIMPNtKz7SAzO+QIOEeWqNQVpWJfOzmKn7P+K92MBUmbzf6OWt2cedIbqc+De7ZMTr6RfaybTGT+ZqCmCrT5D2coPDNPDhRRWKE6kOra3DShZHZ4Pc0/NUCh2ym689w2Yrf6ga0qI73j47+hkd2vY/wE84i7f3vX450ZEGJTYV2UV2xcx+OhyCdJikwlSQJXCeWoJBBDHruEaYwA2XFIskxygKF7Oeo/OUFqMoXTG6XZPcM1efWNcrsG+ffjlz/8K+1+5nl3SGy9Mu3xfH9h52N5dFo8gt9XzRSxOFExEqH7vb1ULiNfQxlPsfo5UlXZQDRKG2Zm3G2Ep+frWZa0830xGkrOHcUAx8xJYcVqybdP7wlZS2Y0EAJwMQNbKNDWRrJlwdV2RcHq18znydJ1YlcwlNJpysHS7Wi7MepS/X+MLo1Ephy/d+mUyyCkSK1ScU2tdXynWzZpc1l34WCxSL1XrxK14rRjcdeCVYuV8E3JMumKQjZQhEI4TBl3nh6rlj3fBSpEB5cj48FMhnuiFGO9QOiOfg4f7jSNPzVdoNbrsxUGdmsB1mRsAA39DUyDktTfj6tYiEyEggHl5p/c1MC9tGuHVBKpwg8xct47Tlq5PdAHwrIW5HQiFY2KxIEByrS0UDaXIwE3B+HSoGFQsFQixUT48AYYpxHjQIF2uTtKpY3s6OWBLajoJl/VSMi2a7ARtHnjy0J9/Fhw7RzcLOOaWuCTjEur0qKRJEOBoAbjwXpQFGtRZzJJoVSKFORMJaeT+RBulvJ6kZURnAoA6/hnNVCCyxxDR7pxSODA8TZNCfEGeWap6KYhuxqTAptxFTQtUkrlh1LQCYcqCso4gIBV1zUFwU8Kq1Y50SgfldyHvmqbZEmwoGu/yjUbnVWBIxQ3uIVdSQZeLD6UEE4fhpda0GZlOFlz6jHkpaLYzasEB6Wxcopt3ijCeTUC2Oi6Y5G2pYOie/pIdGqoGKgcqkzWfAmut8i4nSWT23mT2icfrEY889qO5L5vcLgC7o6bF18f0WyRDlxilZ/vqDyPfHhqW+ZaffIWnk03/Lia0iTHCvKgqFqwVk6azqgOsBsZlDbM97ZVxhFRQOeT4iaF6pdZFRAeX/W9EpOcAcwmWRQMAhbVFL8YVwbvZFIG+bCiK58SIOZ6ynlivPFypYLy7ac+VXlsjV/JgjRL4pNG8kc9bQQ8FkzmGvmW9B1cnWpQdNNTpVuJ49pQreHRkeAZ3PqddbNHjcWvIRd1MrpafgUkeX1ggIDDcqlaIfxmVGnl1hAScVVJHISaBZeZ4w5hIWpDEodFtTvplbjBJ1GwrScGJLH+a/t4wnr69fnJ4GwurvfwHwD+wDWyBgUoyLEX9PxYG1nawG2Z+lC50vdoJU/xk9QW8sSmLz3vll0vaX1weWvf4Xg2h1tscwV55ZqbF3B1vICwGIEcHcriGUB87ef8iFuPa94U3InKQRduk30Dl1wW4HmA236AqXJ77DUM/YOHxUIp5bIN7vkmOWPvTmp3MngwNX9q2lxjCQrduEH2q7fI7giQlDaId76sy6FdbqCT5rf1u+v5/UjYqGRJV/t3HsT/TpW49SzI/GPm8BCp126ekJB0HU4PPuBomAKr2LjBUAm19U4Z/xBIZKoKOapg95CN3Gq2wLJo64jb3CN4+OMmsxBfT4vCpEE+zviH6sDgd0G+5A2J4a17vTbe93tpPP2jSZErxsscNz6Q3D5IPWc/prkdj7rWYGWMzjD+LfDn9xHhT0JYKOHwyxgcr2eQsvjXqR5y09f233v/t28GsoU4v/AaQdJNCs7nSe8I47/Aegc0cq6ij/yILJLoffbQIcxapKCXqeqljVnPfP1w68XpyeB9fkMtBlaqtCG2psopuVIisnXHEuV4ZT8FmT42feSVw1ZAmxRcMT4rqFou+8U9vsrxss0U5LGxjftePmy1aBMiWyb+N2FNgS8Rkpzo27vUrfXrLKcg840Nf+vHP6Cujq+qn6auqKgCKue2/wdYMZsSLV2DI0+88IumlvOWkCfGPyAPPWLDl/8nOR39xguvXl/X/bS4n76gTqegKK77+spVhHMb50iJT2nBSATaerZs2nXwJcjkw7DoQPC6D/59htRAuIaiVau8sryEzUxN4F9Mj734yvdSE+fy5eTdtGKYb9i29BR8peBtIitFw0IOta2QaiP9IFHavIWzmHakicymZMktCEilTTmaD1ysG3ppw66D2+6e+XMtsdaNrUnzP+bcW8nc7TfLAAAAAElFTkSuQmCC',
        color1: '#DC1E1D',
        color2: '#FFD773',
        color3: '#FF0000',
        blocks: [
          {
            opcode: 'loadExtensionFromUrl',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('load extension from URL [URL]'),
            arguments: {
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'https://extensions.turbowarp.org/fetch.js'
              }
            }
          },
          {
            opcode: 'getLoadedExtensionIds',
            blockType: Scratch.BlockType.REPORTER,
            text: translate('loaded extension IDs')
          },
          {
            opcode: 'doesExtensionUrlExist',
            blockType: Scratch.BlockType.BOOLEAN,
            text: translate('does extension URL [URL] exist?'),
            arguments: {
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'https://extensions.turbowarp.org/fetch.js'
              }
            }
          },
          {
            opcode: 'doesExtensionIdExist',
            blockType: Scratch.BlockType.BOOLEAN,
            text: translate('does extension ID [ID] exist?'),
            arguments: {
              ID: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'rgdadvutils'
              }
            }
          },
          '---',
          {
            blockType: Scratch.BlockType.LABEL,
            text: translate('Variables')
          },
          {
            opcode: 'whenVariableChanged',
            blockType: Scratch.BlockType.HAT,
            text: translate('when [VARIABLE] changed'),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: 'variableMenu'
              }
            }
          },
          {
            opcode: 'setVariableTo',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('set [VARIABLE] to [VALUE]'),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: 'variableMenu'
              },
              VALUE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '0'
              }
            }
          },
          {
            opcode: 'changeVariableBy',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('change [VARIABLE] by [DELTA]'),
            arguments: {
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                menu: 'variableMenu'
              },
              DELTA: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              }
            }
          },
          '---',
          {
            blockType: Scratch.BlockType.LABEL,
            text: translate('Saving')
          },
          {
            opcode: 'saveProjectAsSb3DataUri',
            blockType: Scratch.BlockType.REPORTER,
            text: translate('save project as sb3 datauri')
          },
          {
            opcode: 'loadSb3ProjectFromDataUri',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('load sb3 project from datauri [DATAURI]'),
            arguments: {
              DATAURI: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'data:application/x.scratch.sb3;base64,'
              }
            }
          },
          {
            opcode: 'exportCurrentSpriteToSprite3',
            blockType: Scratch.BlockType.REPORTER,
            text: translate('export current sprite to sprite3')
          },
          '---',
          {
            blockType: Scratch.BlockType.LABEL,
            text: translate('Blocks')
          },
          {
            opcode: 'insertBlockIntoProject',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('insert [OPCODE] into project with x [X] y [Y]'),
            arguments: {
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              },
              X: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 100
              },
              Y: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 100
              }
            }
          },
          {
            opcode: 'connectBlockIntoBlock',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('connect [INDEX_A] [OPCODE_A] into [INDEX_B] [OPCODE_B] in [POSITION]'),
            arguments: {
              INDEX_A: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE_A: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              },
              INDEX_B: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE_B: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'looks_say'
              },
              POSITION: {
                type: Scratch.ArgumentType.STRING,
                menu: 'connectionPositionMenu',
                defaultValue: 'behind'
              }
            }
          },
          {
            opcode: 'connectBlockIntoBranch',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('connect block [INDEX_A] [OPCODE_A] into [BRANCH_OPCODE] [INDEX_B]'),
            arguments: {
              INDEX_A: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE_A: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              },
              BRANCH_OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'control_repeat'
              },
              INDEX_B: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              }
            }
          },
          {
            opcode: 'setBlockArgument',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('set argument [ARG_NAME] of [INDEX] [OPCODE] to [VALUE]'),
            arguments: {
              ARG_NAME: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'STEPS'
              },
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              },
              VALUE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '10'
              }
            }
          },
          {
            opcode: 'getBlockArgument',
            blockType: Scratch.BlockType.REPORTER,
            text: translate('get [ARG_NAME] of [INDEX] [OPCODE]'),
            arguments: {
              ARG_NAME: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'STEPS'
              },
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              }
            }
          },
          {
            opcode: 'setBlockPosition',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('set x [X] y [Y] of [INDEX] [OPCODE]'),
            arguments: {
              X: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 0
              },
              Y: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 0
              },
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              }
            }
          },
          {
            opcode: 'detachMatchingBlock',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('detach [INDEX] [OPCODE] block'),
            arguments: {
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              }
            }
          },
          {
            opcode: 'duplicateMatchingBlock',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('duplicate [INDEX] [OPCODE] block'),
            arguments: {
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              }
            }
          },
          {
            opcode: 'deleteMatchingBlock',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('delete [INDEX] [OPCODE] block'),
            arguments: {
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              }
            }
          },
          {
            opcode: 'doesMatchingBlockExist',
            blockType: Scratch.BlockType.BOOLEAN,
            text: translate('does [INDEX] [OPCODE] block exist?'),
            arguments: {
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              }
            }
          },
          {
            opcode: 'countBlocksByOpcode',
            blockType: Scratch.BlockType.REPORTER,
            text: translate('count of [OPCODE] blocks'),
            arguments: {
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              }
            }
          },
          {
            opcode: 'clearAllBlocks',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('clear all blocks')
          },
          '---',
          {
            blockType: Scratch.BlockType.LABEL,
            text: translate('Hat Utils')
          },
          {
            opcode: 'callHat',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('call hat [OPCODE]'),
            arguments: {
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'event_whenflagclicked'
              }
            }
          },
          {
            opcode: 'beginHatByConnecting',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('begin hat by connecting [INDEX] [OPCODE] in [HAT]'),
            arguments: {
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              },
              HAT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'event_whenflagclicked'
              }
            }
          },
          {
            opcode: 'connectBlockInHatWithBlock',
            blockType: Scratch.BlockType.COMMAND,
            text: translate('connect block in hat [INDEX_A] [OPCODE_A] with [INDEX_B] [OPCODE_B]'),
            arguments: {
              INDEX_A: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE_A: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'motion_movesteps'
              },
              INDEX_B: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              OPCODE_B: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'looks_say'
              }
            }
          }
        ],
        menus: {
          variableMenu: {
            acceptReporters: true,
            items: 'getVariableMenu'
          },
          connectionPositionMenu: {
            acceptReporters: false,
            items: ['front', 'behind']
          }
        }
      };
    }

    async loadExtensionFromUrl(args) {
      const rawUrl = String(args.URL || '').trim();
      if (!rawUrl) return;

      let normalizedUrl = rawUrl;
      try {
        normalizedUrl = new URL(rawUrl, window.location.href).href;
      } catch (_) {
        // Keep raw string if URL parsing fails
      }

      const extManager = Scratch.vm && Scratch.vm.extensionManager;

      if (extManager && typeof extManager.loadExtensionURL === 'function') {
        await extManager.loadExtensionURL(normalizedUrl);
      } else if (typeof document !== 'undefined') {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = normalizedUrl;
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error(`Failed to load script from ${normalizedUrl}`));
          document.head.appendChild(script);
        });
      } else {
        throw new Error('No supported extension loader found in this environment.');
      }

      this.loadedUrls.add(normalizedUrl);
      this.loadedUrls.add(rawUrl);
      this._syncExistingExtensions();
    }

    getLoadedExtensionIds() {
      this._syncExistingExtensions();
      return JSON.stringify(Array.from(this.loadedIds));
    }

    doesExtensionUrlExist(args) {
      const rawUrl = String(args.URL || '').trim();
      if (!rawUrl) return false;

      if (this.loadedUrls.has(rawUrl)) {
        return true;
      }

      try {
        const normalizedUrl = new URL(rawUrl, window.location.href).href;
        if (this.loadedUrls.has(normalizedUrl)) {
          return true;
        }
      } catch (_) {
        // Ignore invalid URL format
      }

      const vmExtManager = Scratch.vm && Scratch.vm.extensionManager;
      if (vmExtManager && vmExtManager._loadedExtensions) {
        for (const ext of vmExtManager._loadedExtensions.values()) {
          if (ext && (ext._url === rawUrl || ext.url === rawUrl)) {
            return true;
          }
        }
      }

      return false;
    }

    doesExtensionIdExist(args) {
      const targetId = String(args.ID || '').trim();
      if (!targetId) return false;

      this._syncExistingExtensions();
      if (this.loadedIds.has(targetId)) {
        return true;
      }

      const vmExtManager = Scratch.vm && Scratch.vm.extensionManager;
      if (vmExtManager && vmExtManager._loadedExtensions) {
        return vmExtManager._loadedExtensions.has(targetId);
      }

      return false;
    }

    whenVariableChanged(args) {
      return Boolean(args.VARIABLE);
    }

    setVariableTo(args) {
      const variable = this._findVariableByName(args.VARIABLE);
      if (!variable) return;

      const rawValue = args.VALUE;
      const numValue = Number(rawValue);
      const isNumericString =
        typeof rawValue === 'string' &&
        rawValue.trim() !== '' &&
        !Number.isNaN(numValue);

      variable.value = typeof rawValue === 'number' ? rawValue : (isNumericString ? numValue : String(rawValue ?? ''));
    }

    changeVariableBy(args) {
      const variable = this._findVariableByName(args.VARIABLE);
      if (!variable) return;

      const currentNum = Number(variable.value);
      const deltaNum = Number(args.DELTA);
      const safeCurrent = Number.isNaN(currentNum) ? 0 : currentNum;
      const safeDelta = Number.isNaN(deltaNum) ? 0 : deltaNum;

      variable.value = safeCurrent + safeDelta;
    }

    async saveProjectAsSb3DataUri() {
      const vm = Scratch.vm;
      if (!vm || typeof vm.saveProjectSb3 !== 'function') {
        throw new Error('Scratch.vm.saveProjectSb3 is not available in this environment.');
      }

      const sb3Data = await vm.saveProjectSb3();
      return this._archiveToDataUri(sb3Data, 'application/x.scratch.sb3');
    }

    async loadSb3ProjectFromDataUri(args) {
      const vm = Scratch.vm;
      if (!vm || typeof vm.loadProject !== 'function') {
        throw new Error('Scratch.vm.loadProject is not available in this environment.');
      }

      const bytes = this._dataUriToUint8Array(args.DATAURI);
      await vm.loadProject(bytes);
      this._opcodePlacementOrder.clear();
      this._syncExistingExtensions();
    }

    async exportCurrentSpriteToSprite3() {
      const vm = Scratch.vm;
      const target = vm && vm.editingTarget;
      if (!target || target.isStage) {
        throw new Error('Select a sprite (not the Stage) before exporting to .sprite3.');
      }
      if (!vm || typeof vm.exportSprite !== 'function') {
        throw new Error('Scratch.vm.exportSprite is not available in this environment.');
      }

      const sprite3Data = await vm.exportSprite(target.id);
      return this._archiveToDataUri(sprite3Data, 'application/x.scratch.sprite3');
    }

    insertBlockIntoProject(args) {
      const opcode = String(args.OPCODE || '').trim();
      if (!opcode) return;

      const blocks = this._getEditingBlocks();
      if (!blocks) return;

      this._withBlocklyEventsDisabled(() => {
        const x = Number(args.X) || 0;
        const y = Number(args.Y) || 0;
        const id = this._generateBlockId(opcode);
        const { inputs, fields } = this._buildDefaultInputsAndFields(blocks, id, opcode);

        blocks.createBlock({
          id,
          opcode,
          fields,
          inputs,
          topLevel: true,
          x,
          y
        });

        this._recordOpcodePlacement(opcode, id);
      });

      this._refreshWorkspace();
    }

    connectBlockIntoBlock(args) {
      try {
        const blocks = this._getEditingBlocks();
        if (!blocks) return;

        const blockAId = this._findMatchingBlockId(blocks, args.INDEX_A, args.OPCODE_A);
        const blockBId = this._findMatchingBlockId(blocks, args.INDEX_B, args.OPCODE_B);

        if (!blockAId || !blockBId || blockAId === blockBId) return;

        const blockA = blocks.getBlock(blockAId);
        const blockB = blocks.getBlock(blockBId);
        if (!blockA || !blockB || blockA.shadow || blockB.shadow) return;

        const position = String(args.POSITION || 'behind').toLowerCase();
        if (position === 'front' && this._wouldCreateCycle(blocks, blockB.parent, blockAId)) return;
        if (position !== 'front' && this._wouldCreateCycle(blocks, blockBId, blockAId)) return;

        const workspace = this._getBlocklyWorkspace();
        const bBlockA = workspace && typeof workspace.getBlockById === 'function' ? workspace.getBlockById(blockAId) : null;
        const bBlockB = workspace && typeof workspace.getBlockById === 'function' ? workspace.getBlockById(blockBId) : null;

        if (bBlockA && bBlockB) {
          const ok = position === 'front'
            ? this._moveBlocklyFront(bBlockA, bBlockB)
            : this._moveBlocklyBehind(bBlockA, bBlockB);
          if (ok) return;
        }

        this._withBlocklyEventsDisabled(() => {
          const prevNextId = blockB.next;
          const prevParentId = blockB.parent;
          const ancestorHat = this._findAncestorHatVm(blocks, blockB);
          this._detachSingleBlock(blocks, blockA);

          if (position === 'front') {
            if (ancestorHat && ancestorHat.id !== blockAId) {
              const hatFirstId = ancestorHat.next;
              ancestorHat.next = blockAId;
              blockA.parent = ancestorHat.id;
              blockA.topLevel = false;
              delete blockA.x;
              delete blockA.y;

              const attachAfterId = (hatFirstId && hatFirstId !== blockAId)
                ? hatFirstId
                : (blockBId !== blockAId ? blockBId : null);

              if (attachAfterId) {
                const belowBlock = blocks.getBlock(attachAfterId);
                if (belowBlock) {
                  let tailBlock = blockA;
                  while (tailBlock.next && tailBlock.next !== attachAfterId) {
                    const nextB = blocks.getBlock(tailBlock.next);
                    if (!nextB) break;
                    tailBlock = nextB;
                  }
                  tailBlock.next = attachAfterId;
                  belowBlock.parent = tailBlock.id;
                  belowBlock.topLevel = false;
                  delete belowBlock.x;
                  delete belowBlock.y;
                }
              }
            } else if (prevParentId) {
              const prevParent = blocks.getBlock(prevParentId);
              if (prevParent && prevParent.next === blockBId) {
                prevParent.next = blockAId;
              }
              blockA.parent = prevParentId;
              blockA.topLevel = false;
              delete blockA.x;
              delete blockA.y;

              blockA.next = blockBId;
              blockB.parent = blockAId;
              blockB.topLevel = false;
              delete blockB.x;
              delete blockB.y;
            } else {
              blockA.parent = null;
              blockA.topLevel = true;
              if (typeof blockB.x === 'number') blockA.x = blockB.x;
              if (typeof blockB.y === 'number') blockA.y = blockB.y;

              blockA.next = blockBId;
              blockB.parent = blockAId;
              blockB.topLevel = false;
              delete blockB.x;
              delete blockB.y;
            }
          } else {
            blockB.next = blockAId;
            blockA.parent = blockBId;
            blockA.topLevel = false;
            delete blockA.x;
            delete blockA.y;

            if (prevNextId && prevNextId !== blockAId) {
              const nextBlock = blocks.getBlock(prevNextId);
              if (nextBlock) {
                let tailBlock = blockA;
                while (tailBlock.next && tailBlock.next !== prevNextId) {
                  const nextB = blocks.getBlock(tailBlock.next);
                  if (!nextB) break;
                  tailBlock = nextB;
                }
                tailBlock.next = prevNextId;
                nextBlock.parent = tailBlock.id;
                nextBlock.topLevel = false;
                delete nextBlock.x;
                delete nextBlock.y;
              }
            }
          }
        });

        this._refreshWorkspace();
      } catch (err) {
        console.warn('AdvancedUtils! connectBlockIntoBlock error:', err);
      }
    }

    connectBlockIntoBranch(args) {
      const blocks = this._getEditingBlocks();
      if (!blocks) return;

      const blockAId = this._findMatchingBlockId(blocks, args.INDEX_A, args.OPCODE_A);
      const branchBlockId = this._findMatchingBlockId(blocks, args.INDEX_B, args.BRANCH_OPCODE);
      if (!blockAId || !branchBlockId || blockAId === branchBlockId) return;

      const blockA = blocks.getBlock(blockAId);
      const branchBlock = blocks.getBlock(branchBlockId);
      if (!blockA || !branchBlock || blockA.shadow || branchBlock.shadow) return;

      const branchInputs = this._getBranchInputNames(branchBlock);
      if (branchInputs.length !== 1) {
        throw new Error('error :D');
      }

      if (this._wouldCreateCycle(blocks, branchBlockId, blockAId)) return;

      const branchName = branchInputs[0];
      const workspace = this._getBlocklyWorkspace();
      const bBlockA = workspace && typeof workspace.getBlockById === 'function' ? workspace.getBlockById(blockAId) : null;
      const bBranch = workspace && typeof workspace.getBlockById === 'function' ? workspace.getBlockById(branchBlockId) : null;

      if (bBlockA && bBranch && this._moveBlocklyIntoBranch(bBlockA, bBranch, branchName)) {
        return;
      }

      this._withBlocklyEventsDisabled(() => {
        const existingSubstack = branchBlock.inputs && branchBlock.inputs[branchName];
        const prevFirstChildId = existingSubstack ? (existingSubstack.block || existingSubstack.shadow) : null;

        this._detachSingleBlock(blocks, blockA);

        if (!branchBlock.inputs) {
          branchBlock.inputs = {};
        }
        branchBlock.inputs[branchName] = {
          name: branchName,
          block: blockAId,
          shadow: null
        };

        blockA.parent = branchBlockId;
        blockA.topLevel = false;
        delete blockA.x;
        delete blockA.y;

        if (prevFirstChildId && prevFirstChildId !== blockAId) {
          const prevFirstChild = blocks.getBlock(prevFirstChildId);
          if (prevFirstChild && !prevFirstChild.shadow) {
            let tailBlock = blockA;
            while (tailBlock.next && tailBlock.next !== prevFirstChildId) {
              const nextB = blocks.getBlock(tailBlock.next);
              if (!nextB) break;
              tailBlock = nextB;
            }
            tailBlock.next = prevFirstChildId;
            prevFirstChild.parent = tailBlock.id;
            prevFirstChild.topLevel = false;
            delete prevFirstChild.x;
            delete prevFirstChild.y;
          }
        }
      });

      this._refreshWorkspace();
    }

    setBlockArgument(args) {
      const blocks = this._getEditingBlocks();
      if (!blocks) return;

      const blockId = this._findMatchingBlockId(blocks, args.INDEX, args.OPCODE);
      if (!blockId) return;

      const block = blocks.getBlock(blockId);
      if (!block) return;

      const argName = String(args.ARG_NAME || '').trim();
      if (!argName) return;

      const value = args.VALUE;

      this._withBlocklyEventsDisabled(() => {
        if (block.inputs && block.inputs[argName]) {
          const inputObj = block.inputs[argName];
          const shadowId = inputObj.shadow || inputObj.block;
          const shadowBlock = shadowId ? blocks.getBlock(shadowId) : null;

          if (shadowBlock && shadowBlock.fields) {
            const firstFieldKey = Object.keys(shadowBlock.fields)[0];
            if (firstFieldKey) {
              shadowBlock.fields[firstFieldKey].value = value;
              return;
            }
          }
        }

        if (block.fields && block.fields[argName]) {
          block.fields[argName].value = value;
        }
      });

      this._refreshWorkspace();
    }

    getBlockArgument(args) {
      const blocks = this._getEditingBlocks();
      if (!blocks) return '';

      const blockId = this._findMatchingBlockId(blocks, args.INDEX, args.OPCODE);
      if (!blockId) return '';

      const block = blocks.getBlock(blockId);
      if (!block) return '';

      const argName = String(args.ARG_NAME || '').trim();
      if (!argName) return '';

      if (block.inputs && block.inputs[argName]) {
        const inputObj = block.inputs[argName];
        const attachedId = inputObj.block || inputObj.shadow;
        const attachedBlock = attachedId ? blocks.getBlock(attachedId) : null;

        if (attachedBlock && attachedBlock.fields) {
          const firstFieldKey = Object.keys(attachedBlock.fields)[0];
          if (firstFieldKey && attachedBlock.fields[firstFieldKey]) {
            return attachedBlock.fields[firstFieldKey].value ?? '';
          }
        }
      }

      if (block.fields && block.fields[argName]) {
        return block.fields[argName].value ?? '';
      }

      return '';
    }

    setBlockPosition(args) {
      const blocks = this._getEditingBlocks();
      if (!blocks) return;

      const blockId = this._findMatchingBlockId(blocks, args.INDEX, args.OPCODE);
      if (!blockId) return;

      const block = blocks.getBlock(blockId);
      if (!block) return;

      this._withBlocklyEventsDisabled(() => {
        this._detachSingleBlock(blocks, block);
        block.topLevel = true;
        block.parent = null;
        block.x = Number(args.X) || 0;
        block.y = Number(args.Y) || 0;
      });

      this._refreshWorkspace();
    }

    detachMatchingBlock(args) {
      const blocks = this._getEditingBlocks();
      if (!blocks) return;

      const blockId = this._findMatchingBlockId(blocks, args.INDEX, args.OPCODE);
      if (!blockId) return;

      const block = blocks.getBlock(blockId);
      if (!block) return;

      this._withBlocklyEventsDisabled(() => {
        this._detachSingleBlock(blocks, block);
      });

      this._refreshWorkspace();
    }

    duplicateMatchingBlock(args) {
      const blocks = this._getEditingBlocks();
      if (!blocks) return;

      const sourceId = this._findMatchingBlockId(blocks, args.INDEX, args.OPCODE);
      if (!sourceId) return;

      const sourceBlock = blocks.getBlock(sourceId);
      if (!sourceBlock) return;

      this._withBlocklyEventsDisabled(() => {
        const opcode = sourceBlock.opcode;
        const newId = this._generateBlockId(opcode);
        const inputs = {};
        const fields = {};

        if (sourceBlock.fields) {
          for (const [fieldName, fieldObj] of Object.entries(sourceBlock.fields)) {
            if (fieldObj) {
              fields[fieldName] = {
                name: fieldObj.name || fieldName,
                value: fieldObj.value
              };
            }
          }
        }

        if (sourceBlock.inputs) {
          for (const [inputName, inputObj] of Object.entries(sourceBlock.inputs)) {
            if (!inputObj || !inputObj.shadow) continue;
            const shadowBlock = blocks.getBlock(inputObj.shadow);
            if (!shadowBlock) continue;

            const shadowId = `${newId}_sh_${inputName}`;
            const shadowFields = {};
            if (shadowBlock.fields) {
              for (const [sfName, sfObj] of Object.entries(shadowBlock.fields)) {
                if (sfObj) {
                  shadowFields[sfName] = {
                    name: sfObj.name || sfName,
                    value: sfObj.value
                  };
                }
              }
            }

            blocks.createBlock({
              id: shadowId,
              opcode: shadowBlock.opcode,
              fields: shadowFields,
              inputs: {},
              parent: newId,
              shadow: true
            });

            inputs[inputName] = {
              name: inputObj.name || inputName,
              block: shadowId,
              shadow: shadowId
            };
          }
        }

        const baseX = typeof sourceBlock.x === 'number' ? sourceBlock.x + 25 : 100;
        const baseY = typeof sourceBlock.y === 'number' ? sourceBlock.y + 25 : 100;

        blocks.createBlock({
          id: newId,
          opcode,
          fields,
          inputs,
          topLevel: true,
          x: baseX,
          y: baseY
        });

        this._recordOpcodePlacement(opcode, newId);
      });

      this._refreshWorkspace();
    }

    deleteMatchingBlock(args) {
      const blocks = this._getEditingBlocks();
      if (!blocks) return;

      const blockId = this._findMatchingBlockId(blocks, args.INDEX, args.OPCODE);
      if (!blockId) return;

      const block = blocks.getBlock(blockId);
      if (!block) return;

      this._withBlocklyEventsDisabled(() => {
        this._detachSingleBlock(blocks, block);

        if (typeof blocks.deleteBlock === 'function') {
          blocks.deleteBlock(blockId);
        } else if (blocks._blocks) {
          delete blocks._blocks[blockId];
        }

        const key = String(args.OPCODE || '').trim();
        if (this._opcodePlacementOrder.has(key)) {
          this._opcodePlacementOrder.set(
            key,
            this._opcodePlacementOrder.get(key).filter((id) => id !== blockId)
          );
        }
      });

      this._refreshWorkspace();
    }

    doesMatchingBlockExist(args) {
      const blocks = this._getEditingBlocks();
      if (!blocks) return false;
      return Boolean(this._findMatchingBlockId(blocks, args.INDEX, args.OPCODE));
    }

    countBlocksByOpcode(args) {
      const blocks = this._getEditingBlocks();
      return this._getOrderedIdsForOpcode(blocks, args.OPCODE).length;
    }

    clearAllBlocks() {
      const blocks = this._getEditingBlocks();
      if (!blocks || !blocks._blocks) return;

      this._withBlocklyEventsDisabled(() => {
        const nonShadowIds = Object.values(blocks._blocks)
          .filter((b) => b && !b.shadow)
          .map((b) => b.id);

        for (const id of nonShadowIds) {
          if (typeof blocks.deleteBlock === 'function') {
            blocks.deleteBlock(id);
          } else if (blocks._blocks) {
            delete blocks._blocks[id];
          }
        }

        this._opcodePlacementOrder.clear();
      });

      this._refreshWorkspace();
    }

    callHat(args) {
      const opcode = String(args.OPCODE || '').trim();
      if (!opcode) return;

      const runtime = Scratch.vm && Scratch.vm.runtime;
      if (!runtime || typeof runtime.startHats !== 'function') {
        throw new Error('Scratch.vm.runtime.startHats is not available in this environment.');
      }

      runtime.startHats(opcode);
    }

    beginHatByConnecting(args) {
      const blocks = this._getEditingBlocks();
      if (!blocks || !blocks._blocks) return;

      const blockId = this._findMatchingBlockId(blocks, args.INDEX, args.OPCODE);
      if (!blockId) return;

      const block = blocks.getBlock(blockId);
      if (!block || block.shadow) return;

      const hatOpcode = String(args.HAT || '').trim();
      if (!hatOpcode) return;

      const matchingHats = Object.values(blocks._blocks).filter(
        (b) => b && !b.shadow && b.opcode === hatOpcode
      );
      if (matchingHats.length === 0) return;

      const hatBlock = matchingHats[0];
      if (hatBlock.id === blockId) return;

      let chainCount = 0;
      let currId = hatBlock.next;
      const visited = new Set([hatBlock.id]);
      while (currId && !visited.has(currId)) {
        const currBlock = blocks.getBlock(currId);
        if (!currBlock || currBlock.shadow) break;
        visited.add(currId);
        chainCount++;
        currId = currBlock.next;
      }

      if (chainCount > 1) {
        throw new Error('boi. theres literally multiple blocks why do u have to do that');
      }

      if (this._wouldCreateCycle(blocks, hatBlock.id, blockId)) return;

      const workspace = this._getBlocklyWorkspace();
      const bBlock = workspace && typeof workspace.getBlockById === 'function' ? workspace.getBlockById(blockId) : null;
      const bHat = workspace && typeof workspace.getBlockById === 'function' ? workspace.getBlockById(hatBlock.id) : null;

      if (bBlock && bHat && this._moveBlocklyBehind(bBlock, bHat)) {
        return;
      }

      this._withBlocklyEventsDisabled(() => {
        const existingNextId = hatBlock.next;
        this._detachSingleBlock(blocks, block);

        hatBlock.next = blockId;
        block.parent = hatBlock.id;
        block.topLevel = false;
        delete block.x;
        delete block.y;

        if (existingNextId && existingNextId !== blockId) {
          const existingNext = blocks.getBlock(existingNextId);
          if (existingNext) {
            let tailBlock = block;
            while (tailBlock.next && tailBlock.next !== existingNextId) {
              const nextB = blocks.getBlock(tailBlock.next);
              if (!nextB) break;
              tailBlock = nextB;
            }
            tailBlock.next = existingNextId;
            existingNext.parent = tailBlock.id;
            existingNext.topLevel = false;
            delete existingNext.x;
            delete existingNext.y;
          }
        }
      });

      this._refreshWorkspace();
    }

    connectBlockInHatWithBlock(args) {
      const blocks = this._getEditingBlocks();
      if (!blocks) return;

      const blockAId = this._findMatchingBlockId(blocks, args.INDEX_A, args.OPCODE_A);
      const blockBId = this._findMatchingBlockId(blocks, args.INDEX_B, args.OPCODE_B);
      if (!blockAId || !blockBId || blockAId === blockBId) return;

      const blockA = blocks.getBlock(blockAId);
      const blockB = blocks.getBlock(blockBId);
      if (!blockA || !blockB || blockA.shadow || blockB.shadow) return;

      const workspace = this._getBlocklyWorkspace();
      const bBlockA = workspace && typeof workspace.getBlockById === 'function' ? workspace.getBlockById(blockAId) : null;
      const bBlockB = workspace && typeof workspace.getBlockById === 'function' ? workspace.getBlockById(blockBId) : null;

      const isBlockAInHat = bBlockA
        ? Boolean(this._findAncestorHatBlockly(bBlockA))
        : Boolean(this._findAncestorHatVm(blocks, blockA));

      if (!isBlockAInHat) {
        throw new Error("it's not in the hat");
      }

      if (this._wouldCreateCycle(blocks, blockAId, blockBId)) return;

      if (bBlockA && bBlockB && this._moveBlocklyBehind(bBlockB, bBlockA)) {
        return;
      }

      this._withBlocklyEventsDisabled(() => {
        const prevNextId = blockA.next;
        this._detachSingleBlock(blocks, blockB);

        blockA.next = blockBId;
        blockB.parent = blockAId;
        blockB.topLevel = false;
        delete blockB.x;
        delete blockB.y;

        if (prevNextId && prevNextId !== blockBId) {
          const nextBlock = blocks.getBlock(prevNextId);
          if (nextBlock) {
            let tailBlock = blockB;
            while (tailBlock.next && tailBlock.next !== prevNextId) {
              const nextB = blocks.getBlock(tailBlock.next);
              if (!nextB) break;
              tailBlock = nextB;
            }
            tailBlock.next = prevNextId;
            nextBlock.parent = tailBlock.id;
            nextBlock.topLevel = false;
            delete nextBlock.x;
            delete nextBlock.y;
          }
        }
      });

      this._refreshWorkspace();
    }
  }

  Scratch.extensions.register(new SolGrynSakEnd());
})(Scratch);
