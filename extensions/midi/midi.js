// Name: MIDI
// ID: lseldenMidi
// Description: An extension to use the WebMIDI API for MIDI input/output.
// By: lselden
// By: CHCAT1320
// By: SamuelLouf
// License: MPL-2.0

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("MIDI must be run unsandboxed");
  }

  const EXT_ID = "lseldenMidi";
  //#region utils

  /**
   * This section includes logic to map raw data coming from the 'midimessage'
   * event into a friendly object representation of the event
   *
   *
   * // definition for the parsed midi event
   * @typedef {'note' | 'noteOff' | 'cc' | 'polyTouch' | 'programChange' | 'pitchBend' | 'channelPressure' | 'songPosition' | 'songSelect' | 'clock' | 'start' | 'continue' | 'stop' | 'activeSensing' | 'reset' | 'meta'} EventType
   *
   * @typedef {'timeSignature' | 'tempo' | 'keySignature' | 'text' | 'trackName' | 'instrument'} MetaKey
   *
   *
   * @typedef {object} MidiEvent
   * @property {EventType | 'rest'} type type of midi command (note on, program change, tc). Default is 'note'
   * @property {number} [value1] (0-127) raw data1 byte value
   * @property {number} [value2] (0-127) raw data2 byte value
   * @property {number} [channel] (1-16) channel of event. default is 1
   * @property {number} [device] (1-N) index of midi input/output device
   * @property {number} [time] time of event in seconds
   * @property {number} [pitch] note pitch (0-127). C4=60
   * @property {number} [velocity] note velocity (0-127). If this is 0 then treated as a note off event
   * @property {number} [cc] continuous controller number (0-127)
   * @property {number} [value] cc / pitchBend/programChange value (0-127 except for songPosition / pitchbend)
   * @property {number} [pos] time in beats - gets converted to time using current tempo
   * @property {number} [dur] (note type only) duration in seconds- send corresponding note off event automatically
   * @property {number} [beats] gets converted to dur using current tempo
   *
   * // midi file meta fields
   * @property {string} [keySignature] midi file only
   * @property {string} [text] midi file lyric event
   * @property {string} [trackName] midi file name of track
   * @property {string} [timeSignature] midi file 3/8 4/4
   * @property {number} [tempo] midi file tempo bpm
   * @property {string} [instrument] midi file friendly instrument name
   *
   * @property {string} [_str] cached string representation of this event
   *
   *
   * @typedef {object} FormatOptions
   * @property {number} [tempo] override tempo used in converting beats/pos. default is stage tempo
   * @property {'sharps' |'flats' | 'num'} [pitchFormat] show notes as flats instead of sharps, or number value
   * @property {boolean} [noMinify] include all data even if defaults
   * @property {'omit' | 'timestamp' | 'absolute'} [timestampFormat] for future use
   * @property {number} [startTimestamp] for future use
   * @property {boolean} [fixedWidth] include padding to make values line up
   * @property {boolean} [useHex] use hex for number values instead of base 10
   * @property {boolean} [useFractions] output as fractions if possible
   * @property {number} [defaultOctave] default octave if not otherwise specfied. default 4
   *
   */

  /**
   * MIDI commands with code, name, and parameters
   * From: https://ccrma.stanford.edu/~craig/articles/linuxmidi/misc/essenmidi.html
   * https://www.midi.org/specifications/item/table-1-summary-of-midi-message
   *
   * adapted from https://github.com/fheyen/musicvis-lib/blob/905edbdc8280e8ca76a329ffc83a160f3cda674a/src/fileFormats/Midi.js#L41
   *
   * each key (the "EventType" relates to a raw midi "command". The "shorthand" could
   * be used to format midi events to string (future). param1 and param2 determine what property of the object the value1 + value2 bytes mean (i.e. note gets pitch + velocity, cc gets cc# and value)
   */
  const SHARPS = "C C# D D# E F F# G G# A A# B".split(" ");
  const FLATS = "C Db D Eb E F Gb G Ab A Bb B".split(" ");
  function midiPitchToNoteName(
    midi,
    { pitchFormat = "sharps", fixedWidth = false } = {}
  ) {
    if (!isFinite(midi) || pitchFormat === "num")
      return Scratch.Cast.toString(midi) || "";
    let chroma = (pitchFormat === "flats" ? FLATS : SHARPS)[midi % 12];
    if (fixedWidth) chroma = chroma.padEnd(2, "_");
    const octave = Math.floor(midi / 12) - 1;
    return `${chroma}${octave}`;
  }
  /**
   * convert a note string name (or raw midi number) to midi number value
   * Examples of valid inputs: C4 C_4 C#7 Db6 F# F♯♯ B♭0 60 32
   * Returns null if not a valid pitch string or midi note number
   * @param {string} note
   * @param {number} [defaultOctave]
   * @returns {number | null}
   */
  function noteNameToMidiPitch(note, defaultOctave = 4) {
    const parts =
      /(?<pitch>[A-G])(?<flat>[b♭]+)?(?<sharp>[#♯]+)?_?(?<octave>-?\d+)?/i.exec(
        note || ""
      );
    if (!parts?.groups) {
      const numVal =
        typeof note === "string" ? parseInt(note.trim(), 10) : +note;
      return numVal >= 0 && numVal <= 127 ? numVal : null;
    }
    const { pitch, octave, flat, sharp } = parts.groups;
    let chroma =
      SHARPS.indexOf(pitch.toUpperCase()) -
      (flat?.length || 0) +
      (sharp?.length || 0);
    const height = octave ? parseInt(octave, 10) : defaultOctave;
    return chroma + (height + 1) * 12;
  }
  function parseNumValue(text, opts) {
    if (typeof text === "number") return text;
    if (!text) return undefined;
    text = text.trim();
    // parse float value
    if (text.includes(".")) return parseFloat(text);
    const useHex = opts?.useHex ?? /[a-f]/i.test(text);
    const radix = useHex ? 16 : 10;
    const val = parseInt(text, radix);
    return isNaN(val) ? undefined : val;
  }
  function formatHex(value, pad = 2) {
    return Math.round(value).toString(16).padStart(pad, "0");
  }

  /**
   * IMPORTANT! This mapping is key in translating raw midi messages to/from their object/string representation.
   * @typedef {object} EventSpec Definition of midi event type and how to convert to/from raw midi
   * @property {string} shorthand Short name used in string representation
   * @property {number} command   Actual midi command bytes (1st byte along with channel)
   * @property {string} description English description of type TODO - translate if ever exposed in UI
   * @property {'pitch' | 'cc' | 'value'} [param1] - corresponding key for 2nd byte of raw message
   * @property {'velocity' | 'value'} [param2] - corresponding key for 3rd byte of raw message
   * @property {'value'} [highResParam] - corresponding key for "high res" param that goes from 0-16384 instead of 127
   * @property {[data1: number, data2: number]} [defaults] - default values if not otherwise specified
   */

  /**
   * @type {Record<EventType, EventSpec>}
   */
  const eventMapping = {
    note: {
      shorthand: "note",
      command: 144,
      description: "Note-on",
      param1: "pitch",
      param2: "velocity",
      defaults: [60, 96],
    },
    noteOff: {
      shorthand: "off",
      command: 128,
      description: "Note-off",
      param1: "pitch",
      param2: "velocity",
      defaults: [60, 0],
    },
    cc: {
      shorthand: "cc",
      command: 176,
      description: "Continuous controller",
      param1: "cc",
      param2: "value",
      defaults: [0, 0],
    },
    polyTouch: {
      shorthand: "touch",
      command: 160,
      description: "Aftertouch",
      param1: "pitch",
      param2: "value",
      defaults: [60, 64],
    },
    programChange: {
      shorthand: "program",
      command: 192,
      description: "Patch change",
      param1: "value",
    },
    pitchBend: {
      shorthand: "bend",
      command: 224,
      description: "Pitch bend",
      highResParam: "value",
    },
    channelPressure: {
      shorthand: "pressure",
      command: 208,
      description: "Channel Pressure",
      param1: "value",
    },
    songPosition: {
      shorthand: "songpos",
      command: 242,
      description: "Song Position Pointer (Sys Common)",
      highResParam: "value",
    },
    songSelect: {
      shorthand: "songsel",
      command: 243,
      description: "Song Select (Sys Common)",
      param1: "value",
    },
    clock: {
      shorthand: "clock",
      command: 248,
      description: "Timing Clock (Sys Realtime)",
    },
    start: {
      shorthand: "start",
      command: 250,
      description: "Start (Sys Realtime)",
    },
    continue: {
      shorthand: "continue",
      command: 251,
      description: "Continue (Sys Realtime)",
    },
    stop: {
      shorthand: "stop",
      command: 252,
      description: "Stop (Sys Realtime)",
    },
    activeSensing: {
      shorthand: "ping",
      command: 254,
      description: "Active Sensing (Sys Realtime)",
    },
    reset: {
      shorthand: "reset",
      command: 255,
      description: "System Reset (Sys Realtime)",
    },
    meta: {
      shorthand: "meta",
      command: 0,
      description: "MIDI File Meta Message",
    },
  };
  /** @type {Map<number, EventType>} */
  // @ts-ignore
  const commandLookup = new Map(
    Object.entries(eventMapping)
      // ignore midi file only entries (i.e. "meta")
      .filter(([key, { command }]) => !!command)
      .map(([key, { command }]) => [command, key])
  );
  /** @type {Map<string, EventType>} */
  const shorthandLookup = Object.fromEntries([
    ...Object.entries(eventMapping).map(([key, { shorthand }]) => [
      shorthand,
      key,
    ]),
    ...Object.keys(eventMapping).map((key) => [key.toLowerCase(), key]),
  ]);
  const shorthands = Object.fromEntries(
    Object.entries(eventMapping).map(([key, { shorthand }]) => [key, shorthand])
  );

  /** aliases for MidiEvent keys
   * the allows for more permissive translation of input strings, i.e. ch10 === channel=10
   * @type {Record<string, keyof MidiEvent>} */
  const paramLookup = {
    type: "type",
    note: "pitch",
    pitch: "pitch",
    ch: "channel",
    channel: "channel",
    dev: "device",
    device: "device",
    t: "time",
    time: "time",
    "@": "time",
    dur: "dur",
    duration: "dur",
    pos: "pos",
    beats: "beats",
    value: "value",
  };
  /** @type {ReadonlyArray<MetaKey>} */
  const metaKeys = [
    "tempo",
    "timeSignature",
    "keySignature",
    "trackName",
    "text",
    "instrument",
  ];

  // These are how different midi event keys are split. ch and dev are special cases that don't include =, since they're common. Other params use = to allow arbitrary additional properties if needed
  const PREFIX_CHANNEL = "ch";
  const PREFIX_DEVICE = "dev";
  const PREFIX_WHEN = "t=";
  const PREFIX_POS = "pos=";
  const PREFIX_DURATION = "dur=";
  const PREFIX_BEATS = "beats=";
  /** Used when creating lists - treat ~ as empty no value */
  const REST_LITERAL = "~";

  /**
   * @param {string} value
   * @returns {EventType | undefined}
   */
  function normalizeType(value) {
    if (typeof value === "number") {
      return commandLookup.get(value);
    }
    if (typeof value !== "string") return undefined;
    return eventMapping[value] !== undefined
      ? value
      : shorthandLookup[value.toLowerCase()];
  }

  function formatNumValue(value, opts) {
    const str = opts?.useHex
      ? formatHex(value)
      : value.toFixed().padStart(opts?.fixedWidth ? 2 : 3, "0");
    return str;
  }
  function formatDefault(type, value, value2, opts) {
    return `${type} ${formatNumValue(value, opts)}${value2 != undefined ? " " + formatNumValue(value2, opts) : ""}`;
  }
  function formatNoteType(type, note, value, opts = {}) {
    return `${type ? type + " " : ""}${midiPitchToNoteName(note, opts)} ${formatNumValue(value, opts)}`;
  }
  /**
   * This is a mapping of midi events and their string representation
   * @type {Record<EventType, (event: MidiEvent, opts: FormatOptions) => string>}
   */
  const formatters = {
    note(
      { value1: note, value2: velocity = eventMapping.note.defaults[1] },
      opts = {}
    ) {
      return formatNoteType(
        // opts?.noMinify ? shorthands.note : undefined,
        shorthands.note,
        note,
        velocity,
        opts
      );
    },
    noteOff({ value1: note }, opts = {}) {
      return formatNoteType(
        // opts?.noMinify ? shorthands.noteOff : undefined,
        shorthands.noteOff,
        note,
        0,
        opts
      );
    },
    polyTouch(
      { value1: note, value2: value = eventMapping.polyTouch.defaults[1] },
      opts = {}
    ) {
      return formatNoteType(shorthands.polyTouch, note, value, opts);
    },
    cc({ value1: cc, value2: value }, opts) {
      return formatDefault(shorthands.cc, cc, value, opts);
    },
    programChange({ value1: program }, opts) {
      return formatDefault(shorthands.programChange, program, undefined, opts);
    },
    channelPressure: ({ value1: value }, opts) =>
      formatDefault(shorthands.channelPressure, value, undefined, opts),
    pitchBend({ value1, value2 }, opts) {
      if (value1 == undefined) {
        [value1, value2] = [0, 64];
      }
      return `${shorthands.pitchBend} ${formatHighResValue(value1, value2, opts)}`;
    },
    songPosition({ value1 = 0, value2 }, opts) {
      return `${shorthands.songPosition} ${formatHighResValue(value1, value2, opts)}`;
    },
    songSelect: ({ value1 }, opts) =>
      formatDefault(shorthands.songSelect, value1, undefined, opts),
    // tuneRequest: () => shorthands.tuneRequest,
    continue: () => shorthands.continue,
    activeSensing: () => shorthands.activeSensing,
    clock: () => shorthands.clock,
    start: () => shorthands.start,
    stop: () => shorthands.stop,
    reset: () => shorthands.reset,
    meta(event, opts) {
      const keyValues = metaKeys
        .map((key) => key in event && kvHelper.formatKeyValue(key, event[key]))
        .filter(Boolean)
        .join(" ");
      return `${shorthands.meta} ${keyValues}`;
    },
  };

  /**
   * convert midi event to string.
   * The opts includes more formatting options than available through the current scratch blocks available.
   * @param {MidiEvent} event
   * @param {FormatOptions} opts
   * @returns
   */
  function midiToString(event, opts = {}) {
    if (!event) return "";
    if (typeof event === "string") event = stringToMidi(event, opts);
    const { noMinify } = opts;
    const spec = eventMapping[event.type] ?? {};
    // ensure these are set properly
    const {
      value1 = event[spec.param1] ?? event[spec.highResParam],
      value2 = event[spec.param2],
    } = event;
    const formatter = formatters[event.type];
    if (!formatter) {
      console.debug(`unknown event type ${event.type}`);
      return "";
    }
    let msg = formatter({ ...event, value1, value2 }, opts);
    if (event.channel != undefined || noMinify) {
      msg += formatChannel(event.channel, opts);
    }
    if (event.device != undefined || noMinify) {
      msg += formatDevice(event.device, opts);
    }
    // HACK just for midi file support, ideally this would be generic
    if (event.instrument) {
      msg += ` ${kvHelper.formatKeyValue("instrument", event.instrument)}`;
    }
    if (event.time != undefined) {
      msg += formatTime(event, opts);
    }
    if (event.pos) {
      msg += formatPosition(event.pos, opts);
    }
    if (event.dur) {
      msg += formatDuration(event.dur, opts);
    }
    if (event.beats) {
      msg += formatBeats(event.beats, opts);
    }
    return msg;
  }

  /**
   * convert a string representation of a note to a midievent
   * FUTURE - support unicode note durations? https://en.wikipedia.org/wiki/Musical_Symbols_(Unicode_block)
   * @param {string} text
   * @param {FormatOptions} opts
   * @returns {MidiEvent}
   */
  function stringToMidi(text, opts = {}) {
    if (typeof text !== "string") text = Scratch.Cast.toString(text);
    if (text === "" || text === "0") return null;

    /** @type {null | {[K in keyof MidiEvent | 'beats' | 'keyvals']?: string}} */
    let data = null;

    // handle JSON input
    if (text.startsWith("{")) {
      try {
        data = JSON.parse(text);
      } catch (_err) {}
    } else {
      const fullRe =
        /^\s*(?<type>[a-zA-Z]{2,}(?!\d)|~)?\s*((?<pitch>[A-G][#b♯♭_]*-?\d?)|(?<value1>\b-?[0-9a-f]{1,5}\b))?\s*(?<value2>\b[0-9a-f]{1,3}\b)?\s*(?<keyvals>.*)\s*$/;
      data = fullRe.exec(text)?.groups ?? null;
    }
    if (!data) return null;

    // add extra meta / keyvalue pairs
    if (typeof data.keyvals === "string") {
      // turn key=val other=32.43 @14.23 into {key: 'val', other: 32.43, time=14.23}
      for (let { key, value } of kvHelper.tokenize(data.keyvals)) {
        // match values that have shorthand notation
        if (!key && value) {
          [key, value] = /^(ch|dev|@)?(.*)$/.exec(value).slice(1);
        }
        if (!key) continue;
        key = paramLookup[key] || key;
        data[key] = data[key] ?? value;
      }
    }

    // midi value1 can be specified as pitch or as number
    const value1 = data.pitch
      ? noteNameToMidiPitch(data.pitch, opts.defaultOctave)
      : parseNumValue(data.value1, opts);

    let value2 = parseNumValue(data.value2, opts);

    /** @type {MidiEvent} */
    const event = {
      type: [REST_LITERAL, "rest"].includes(data.type)
        ? "rest"
        : normalizeType(data.type),
      ...(value1 != undefined && { value1 }),
      ...(value2 != undefined && { value2 }),
      channel: parseNumValue(data.channel, opts),
      device: parseNumValue(data.device, opts),
      ...(data.time && { time: parseNumValue(data.time, opts) }),
      ...(data.dur && { dur: parseFraction(data.dur) }),
      ...(data.pos && { pos: parseFraction(data.pos) }),
      ...(data.beats && { beats: parseFraction(data.beats) }),
    };

    if (event.beats && event.dur == undefined) {
      // NOTE - looks up tempo in vm stage
      event.dur = beatsToSeconds(event.beats, opts.tempo);
    }
    if (event.pos && event.time == undefined) {
      // NOTE - looks up tempo in vm stage
      event.time = beatsToSeconds(event.pos, opts.tempo);
    }

    // default to note event if has pitch (off if velocity = 0)
    if (!event.type && value1 >= 0) {
      event.type = "note";
    } else if (!event.type) {
      // no type set, invalid input
      return null;
    }
    const spec = eventMapping[event.type];
    let parsedHighRes = undefined;
    switch (event.type) {
      case "note":
      case "noteOff":
        if (value1 == undefined) return null;
        if (value2 === 0) event.type = "noteOff";
        if (value2 == undefined) {
          event.value2 =
            event.velocity ?? event.value ?? (event.type === "note" ? 96 : 0);
        }
        break;
      case "polyTouch":
        // these types have note pitch
        if (event.value1 == undefined) return null;
        if (value2 == undefined) {
          event.value2 = event.value ?? event.velocity ?? 64;
        }
        break;
      case "cc":
        if (value2 == undefined) {
          event.value2 = event.value;
          value2 = event.value2;
        }
        if (value1 == undefined || value2 == undefined) return null;
        break;
      case "programChange":
        if (data.instrument) event.instrument = data.instrument;
        event.value1 ||= event.value ?? 0;
        break;
      case "channelPressure":
      case "songSelect":
        // default to 0 for these types
        event.value1 ||= event.value ?? 0;
        break;
      case "songPosition":
      case "pitchBend":
        if (value1 == undefined) return null;
        // these two types have a higher precision value
        parsedHighRes = parseHighResValue(value1, value2);
        Object.assign(event, {
          [spec.highResParam ?? "value"]: parsedHighRes.value,
          value1: parsedHighRes.value1,
          value2: parsedHighRes.value2,
        });
        break;
      case "meta":
        Object.assign(
          event,
          Object.fromEntries(
            metaKeys
              .filter((key) => key in data)
              .map((key) => [
                key,
                key === "tempo" ? parseFloat(data[key]) : data[key],
              ])
          )
        );
        break;
      case "clock":
      case "start":
      case "continue":
      case "stop":
      case "activeSensing":
      case "reset":
        break;
      case "rest":
        break;
      // do nothing
    }
    // look at eventMap to give 'friendly' names to value1/value2 (ex. "pitch", "velocity")
    if (spec?.param1 && event.value1 != undefined) {
      event[spec.param1] = event.value1;
    }
    if (spec?.param2 && event.value2 != undefined) {
      event[spec.param2] = event.value2;
    }

    return event;
  }

  /**
   * Key Values helper
   * generic helper to convert key=value pairs to/from javascript object
   * any values that aren't in key=value format go into unkeyed array
   */
  const kvHelper = {
    _tokenizeRe: /(?<ws>\s*)((?<key>\w+)=)?(?<value>("[^"]*"|\S+)?)?/g,
    *tokenize(str = "") {
      const { unquote } = kvHelper;
      let unkeyed = "";
      for (let match of String(str).matchAll(kvHelper._tokenizeRe)) {
        const { key, value = "", ws } = match.groups;
        if (!key && !unkeyed && value) {
          const [short, val] = /([a-z@]+)([\d.]+)/i.exec(value)?.slice(1) || [];
          if (short && val) {
            yield { key: short, value: val };
            continue;
          }
        }
        if (!key) {
          unkeyed += `${unkeyed ? ws : ""}${value}`;
          continue;
        }
        if (unkeyed) {
          yield { value: unquote(unkeyed) };
          unkeyed = "";
        }
        yield { key, value: unquote(value) };
      }
      if (unkeyed) yield { value: unquote(unkeyed) };
    },
    /**
     *
     * @param {*} str
     * @returns {{ args: Record<string, string>, _: string[]}}
     */
    parseKeyValues(str = "") {
      const out = { args: {}, _: [] };
      for (let { key, value } of kvHelper.tokenize(str)) {
        if (key) {
          out.args[key] = value;
        } else {
          out._.push(value);
        }
      }
      return out;
    },
    isQuoted(str) {
      return str.length > 1 && str.startsWith('"') && str.endsWith('"');
    },
    quote(str, force = false) {
      if (!/[\s="]/.test(str) && !force) return str;
      if (kvHelper.isQuoted(str)) str = str.slice(1, -1);
      return `"${str.replace(/"/g, "''")}"`;
    },
    unquote(str) {
      if (kvHelper.isQuoted(str)) {
        return str.slice(1, -1).replace(/''/g, '"');
      }
      return str;
    },
    /**
     * Convert an object into key/value pairs (values with special characters get quoted/escaped)
     * @param {Record<string, any>} args
     * @param {any[]} [unkeyed]
     * @param {boolean} [compact] remove falsy values
     * @returns {string}
     */
    formatKeyValues(args, unkeyed, compact = true) {
      let entries = Object.entries(args);
      if (Array.isArray(unkeyed)) entries.push(...unkeyed.map((v) => ["", v]));
      if (compact)
        entries = entries.filter(([_, value]) => value || value === 0);
      return entries
        .map(([key, val]) => kvHelper.formatKeyValue(key, val))
        .filter(Boolean)
        .join(" ");
    },
    /**
     *
     * @param {*} [key]
     * @param {*} [value]
     * @returns {string}
     */
    formatKeyValue(key = "", value = "") {
      const { quote } = kvHelper;
      // make sure output is compatible with parse by avoiding " or spaces etc
      key = String(key).trim().replace(/[^\w]/, "");
      value = String(value).trim();
      if (key === "" && value === "") return "";
      // surround with quotes if necessary
      return `${key ? `${quote(key)}=` : ""}${kvHelper.quote(value)}`;
    },
  };

  function formatChannel(channel = 0, opts) {
    const str = opts?.useHex
      ? formatHex(channel, 1)
      : channel.toFixed().padStart(2, "0");
    return ` ${PREFIX_CHANNEL}${str}`;
  }
  function formatDevice(device = 0, opts) {
    const str = opts?.useHex ? formatHex(device, 1) : device.toFixed();
    return ` ${PREFIX_DEVICE}${str}`;
  }
  function formatTime(
    { time = undefined },
    { timestampFormat = "absolute", startTimestamp = 0 }
  ) {
    if (timestampFormat === "omit" || time == undefined) {
      return "";
    }
    if (timestampFormat === "absolute") {
      return ` ${PREFIX_WHEN}${time.toFixed(3)}`;
    }
    const ONE_DAY = 1e3 * 60 * 60 * 24;
    let val = (time - startTimestamp) % ONE_DAY;
    return ` ${PREFIX_WHEN}${formatTimespan(val)}`;
  }

  function formatPosition(value, opts) {
    return ` ${PREFIX_POS}${formatSeconds(value, opts)}`;
  }

  function formatDuration(value, opts) {
    return ` ${PREFIX_DURATION}${formatSeconds(value, opts)}`;
  }

  function formatBeats(value, opts) {
    if (opts?.useFractions) {
      value = formatFraction(value);
    }
    return ` ${PREFIX_BEATS}${value}`;
  }

  function formatSeconds(value, opts) {
    // truncate to 1 millisecond accuracy
    value = Math.round(value * 1000) / 1000;
    return opts?.useFractions ? formatFraction(value) : `${value}`;
  }

  function formatTimespan(seconds, hoursOptional = true) {
    const ms = 1e3 * (seconds % 1);
    let t = Math.floor(seconds);
    const s = t % 60;
    const m = Math.floor(t / 60);
    const h = Math.floor(t / 3600);
    const parts = hoursOptional && h === 0 ? [m, s] : [h, m, s];
    return `${parts.map((p) => p.toFixed(0).padStart(2, "0")).join(":")}.${ms.toFixed().padEnd(3, "0")}`;
  }
  // /**
  //  *
  //  * @param {string} text
  //  * @returns
  //  */
  // function parseTimespan(text) {
  //   if (!text || typeof text !== 'string') return +text || 0;
  //   // split into [hh]:mm:ss.000 parts
  //   const parts = text.split(":");
  //   // somewhat unnecessarily clever method to sum [hh][mm][ss]
  //   // by incrementing the scale from [1, 60, 3600].
  //   // goes right to left because hours and minutes are optional
  //   const [value] = parts.reduceRight(
  //     ([acc, scale], part) => {
  //       const val = (parseFloat(part) || 0) * scale;
  //       return [acc + val, scale * 60];
  //     },
  //     [0, 1]
  //   );
  //   return value;
  // }
  function parseFraction(text) {
    if (typeof text !== "string") {
      return +text || 0;
    }
    const [top, bottom] = text.split("/");
    return parseFloat(top) / (parseFloat(bottom) || 1) || 0;
  }
  function formatFraction(value, threshold = 2e-3) {
    for (let d of [4, 3, 10, 8, 1]) {
      const numerator = value * d;
      if (Math.abs(numerator % 1) <= threshold) {
        return `${numerator}/${d}`;
      }
    }
    // truncate to milliseconds (0.001)
    return `${value}`.replace(/(\.\d{3})\d+$/, "$1");
  }

  function valueToMsbLsb(value) {
    return {
      value1: value & 127,
      value2: value >> 7,
    };
  }
  function msbLsbToValue(lsb, msb = 0) {
    return (msb << 7) + lsb;
  }
  function parseHighResValue(value1, value2) {
    const value = value2 == undefined ? value1 : msbLsbToValue(value1, value2);
    return {
      value,
      ...valueToMsbLsb(value),
    };
  }
  function formatHighResValue(value1, value2, opts = {}) {
    if (opts?.useHex) {
      return `${shorthands.pitchBend} ${formatHex(value1)} ${formatHex(value2)}`;
    }
    const value = msbLsbToValue(value1, value2);
    let txt = value.toFixed();
    if (opts?.fixedWidth) {
      txt = txt.padStart(5, " ");
    }
    return txt;
  }

  /**
   * parse raw input midi bytes
   * @param {Uint8Array} data
   * @returns {MidiEvent | null}
   */
  function rawMessageToMidi(data) {
    const [commandAndChannel, value1, value2] = data;
    const channel = commandAndChannel % 16;
    const command = commandAndChannel - channel;
    const type = commandLookup.get(command);
    if (!type) {
      console.debug("unknown command type", command);
      return null;
    }
    /** @type {MidiEvent} */
    const event = {
      type,
      channel: channel + 1,
      ...(value1 != undefined && { value1 }),
      ...(value2 != undefined && { value2 }),
    };
    const spec = eventMapping[type];
    if (spec?.param1 && event.value1 != undefined) {
      event[spec.param1] = event.value1;
    }
    if (spec?.param2 && event.value2 != undefined) {
      event[spec.param2] = event.value2;
    }
    if (spec.highResParam) {
      const { value } = parseHighResValue(value1, value2);
      event[spec.highResParam] = value;
    }
    return event;
  }
  /**
   * convert midi event into bytes expected by MidiOut.send
   * @param {MidiEvent} event
   * @returns {Uint8Array}
   */
  function midiToRawMessage(event) {
    let { type, value1, value2, channel = 1 } = event;
    const spec = eventMapping[type];
    // return empty if not valid event
    if (!spec || !spec.command) return new Uint8Array();
    const commandAndChannel = spec.command + Math.max(channel - 1, 0);
    if (spec.param1 && value1 == undefined) {
      value1 = (event[spec.param1] ?? spec.defaults?.[0]) || 0;
    }
    if (spec.param2 && value2 == undefined) {
      value2 = event[spec.param2] ?? spec.defaults?.[1] ?? undefined;
    }
    if (spec.highResParam && event.value != undefined) {
      const highRes = parseHighResValue(event.value);
      [value1, value2] = [highRes.value1, highRes.value2];
    }
    return new Uint8Array([
      commandAndChannel,
      value1,
      ...(value2 !== undefined ? [value2] : []),
    ]);
  }
  /**
   * read the "pos" / "dur" values of an event as relative time vs. a fixed wall-clock time
   * @param {Pick<MidiEvent, 'time' | 'pos' | 'dur'>} event
   * @param {number} [offsetMs] time to return relative to. Default is now
   */
  function getMidiOffsetTime(event, offsetMs = window.performance.now()) {
    const { time = 0, dur } = event;
    return {
      start: offsetMs + time * 1000,
      ...(dur > 0 && {
        end: offsetMs + (time + dur) * 1000,
      }),
    };
  }
  // function isPitchedEvent(type) {
  //   return (
  //     !!type &&
  //     (type === "note" || type === "noteOff" || type === "polyTouch")
  //   );
  // }

  // Make a full array of notes in full midi range from 0 (C-1) to 127 (G-9)
  const MIDI_NOTES = "_"
    .repeat(11)
    .split("")
    .flatMap((_, i) => SHARPS.map((c) => `${c}${i - 1}`))
    .slice(0, 128);

  /**
   * Scratch menu items of @see {MidiEvent} properties
   * @type {Record<string, { key: keyof MidiEvent, text: string, type?: EventType }>}
   */
  const EVENT_PROPS = {
    type: { key: "type", text: Scratch.translate("(type) Event Type") },
    pitch: { key: "pitch", text: Scratch.translate("(pitch) Note Pitch") },
    velocity: {
      key: "velocity",
      type: "note",
      text: Scratch.translate("Velocity"),
    },
    ccNumber: {
      key: "cc",
      text: Scratch.translate("(cc) Continuous Controller #"),
    },
    ccValue: {
      key: "value",
      type: "cc",
      text: Scratch.translate("(value) CC Value"),
    },
    channel: { key: "channel", text: Scratch.translate("Channel") },
    device: { key: "device", text: Scratch.translate("Device") },
    pitchbend: {
      key: "value",
      type: "pitchBend",
      text: Scratch.translate("(value) Pitch Bend"),
    },
    aftertouch: {
      key: "value",
      type: "polyTouch",
      text: Scratch.translate("(polyTouch) Aftertouch"),
    },
    time: { key: "time", text: Scratch.translate("(time) Timestamp") },
    duration: { key: "dur", text: Scratch.translate("(dur) Duration") },
  };

  //#endregion utils

  //#region wrapper
  /**
   * This is a singleton wrapper class around the WebMIDI API. It:
   * 1) Handles requesting API permission and reporting Input/Output devices
   * 2) Translate raw midi input events into friendlier @see {MidiEvent} objects
   * 3) Sends out midi events, translating MidiEvents into the raw midi payload
   * 4) Keeps track of "note on"/"note off" messages to support "panic" stopping midi output
   *
   * It extends the native EventTarget class to dispatch events
   */
  class MidiBackend extends EventTarget {
    constructor() {
      super();
      this.status = "pending" /* Initial */;
      /** @type {MIDIInput[]} */
      this.inputs = [];
      /** @type {MIDIOutput[]} */
      this.outputs = [];
      this._init = undefined;
      /** @type {MidiEvent} */
      this._defaultOutputEvent = {
        type: "note",
        channel: 1,
        device: 0,
        pitch: 60,
        dur: 0.5,
        velocity: 96,
      };
      // TIP! If you use arrow functions on class methods then 'this' is automatically bound correctly, even if using as event listener
      this.refreshDevices = () => {
        for (const input of this.access.inputs.values()) {
          if (!this.inputs.some((d) => d.id === input.id)) {
            input.addEventListener("midimessage", this._onInputEvent);
            input.addEventListener("statechange", this._onDeviceStateChange);
            this.inputs.push(input);
          }
        }
        for (const output of this.access.outputs.values()) {
          if (!this.outputs.some((d) => d.id === output.id)) {
            this.outputs.push(output);
          }
        }
      };
      /**
       *
       * @param {MIDIPortEventMap['statechange']} event
       */
      this._onDeviceStateChange = (event) => {
        const { port } = event;
        if (!port) return;
        const { type, id, name } = port;
        const deviceList = type === "input" ? this.inputs : this.outputs;
        const rawIndex = deviceList.findIndex((dev) => dev.id === id);
        if (rawIndex === -1) {
          this.refreshDevices();
          return;
        }
        this._emit("device:status", {
          index: rawIndex + 1,
          id,
          name,
          type,
          state: port.state,
        });
      };
      this._onInputEvent = (event) => {
        const { target: device, data, timeStamp } = event;
        if (!data) return;
        const rawIndex = this.inputs.indexOf(device);
        const midiEvent = rawMessageToMidi(data);
        if (!midiEvent) {
          console.warn("Unable to parse message", data);
          this._emit("midi:unhandled", event);
          return;
        } else {
          midiEvent.time = timeStamp / 1000;
          if (rawIndex !== -1) {
            midiEvent.device = rawIndex + 1;
          }
          midiEvent._str = midiToString(midiEvent, { noMinify: true });
          this._emit("midi", midiEvent);
        }
      };
    }
    get defaultInput() {
      return this.inputs.find((d) => d.state === "connected");
    }
    get defaultOutput() {
      return this.outputs.find((d) => d.state === "connected");
    }
    initialize({ sysex = false, force = false, timeoutMS = 1e3 * 30 } = {}) {
      if (this._init && !force) {
        return this._init;
      }
      if (!navigator.requestMIDIAccess) {
        return false;
      }
      return (this._init = (async () => {
        this.status = "initializing" /* Initializing */;
        this._emit("status", { status: this.status });
        try {
          let timer;
          const whenTimeout = new Promise((resolve, reject) => {
            timer = setTimeout(
              () => reject(new DOMException("Timeout waiting for midi access")),
              timeoutMS
            );
          });
          const midiAccess = await Promise.race([
            navigator.requestMIDIAccess({ sysex }),
            whenTimeout,
          ]);
          clearTimeout(timer);
          this.access = midiAccess;
          midiAccess.addEventListener("statechange", this.refreshDevices);
          this.refreshDevices();
          this.status = "connected" /* Connected */;
          return true;
        } catch (error) {
          console.warn("Request failure", error);
          if (sysex) {
            return this.initialize({ sysex: false, force: true, timeoutMS });
          }
          this.status = "error" /* Error */;
          return false;
        } finally {
          this._emit("status", { status: this.status });
        }
      })());
    }
    /**
     *
     * @param {MidiEvent | string | number} event
     * @param {MidiEvent} [defaults]
     * @param {FormatOptions} [formatOpts]
     */
    sendOutputEvent(
      event,
      defaults = this._defaultOutputEvent,
      formatOpts = {}
    ) {
      /** @type {MidiEvent} */
      let data;
      // midi pitch = note now for 1/2 beat
      if (typeof event === "number") {
        data = {
          ...defaults,
          pitch: event,
        };
      } else if (typeof event === "string") {
        data = {
          ...defaults,
          ...stringToMidi(event, formatOpts),
        };
      } else if (typeof event === "object") {
        data = event;
      } else {
        throw new TypeError(
          "Invalid data to send to output - must be midievent object, string or number"
        );
      }

      // ignore, just placebo rest event
      if (data.type === "rest") {
        return false;
      }

      let device;
      // passed in index starts at 1
      if (data.device != undefined && data.device > 0) {
        device = this.outputs[data.device - 1];
      }
      device ||= this.defaultOutput;
      if (!device) {
        // no output device so do nothing
        return false;
      }
      // ensure 0 velocity is interpreted as noteOff
      if (data.type === "note" && data.velocity === 0) {
        data.type = "noteOff";
      }

      // TODO be able to specify offset time to calculate from?
      const { start, end } = getMidiOffsetTime(data);
      let raw = midiToRawMessage(data);
      device.send(raw, start);
      // also send off event
      if (data.type === "note" && end) {
        /** @type {MidiEvent} */
        const offEvent = {
          ...data,
          type: "noteOff",
          value2: 0,
          velocity: 0,
        };
        raw = midiToRawMessage(offEvent);
        device.send(raw, end);
      }

      // Keep track of notes so stop events can be sent if necessary
      this._trackActiveNotes(data, device);
    }

    /**
     * Stop all notes on all devices and clear pending
     */
    panic() {
      for (let [device, active] of this._activeNotes.entries()) {
        if (device.state !== "connected") continue;
        for (let key of active) {
          const [channel, pitch] = key.split("_");
          const raw = midiToRawMessage({
            type: "noteOff",
            channel: parseInt(channel, 10),
            pitch: parseInt(pitch),
          });
          // console.debug(`Stopping note ${pitch} on ${channel}`);
          device.send(raw);
        }
      }
      this._activeNotes.clear();
    }
    /**
     * Keep track of events sent to midi devices to allow panic stopping them if necessary
     * @private
     * @param {MidiEvent} event
     * @param {MIDIOutput} device
     */
    _trackActiveNotes(event, device) {
      // NOTE - same default channel as midiToRawEvent, maybe default should be a magic value?
      const { type, pitch, channel = 1 } = event;
      if (!(type === "note" || type === "noteOff")) {
        return;
      }
      const key = `${channel}_${pitch}`;
      if (!this._activeNotes.has(device)) {
        this._activeNotes.set(device, new Set());
      }
      const list = this._activeNotes.get(device);
      if (type === "note") {
        list.add(key);
      } else {
        list.delete(key);
      }
    }
    /** @type {Map<MIDIOutput, Set<string>>} */
    _activeNotes = new Map();
    _emit(name, data) {
      const event = new CustomEvent(name, { detail: data });
      this.dispatchEvent(event);
    }
    // @ts-ignore
    _whenEvent(event, { target = this, signal, timeoutMS = 1e3 * 60 } = {}) {
      const events = Array.isArray(event) ? event : [event];
      let timer;
      return new Promise((resolve, reject) => {
        events.forEach((name) =>
          target.addEventListener(name, resolve, { once: true, signal })
        );
        timer = setTimeout(() => {
          events.forEach((name) => target.removeEventListener(name, resolve));
          reject(new DOMException("Timeout", "TimeoutError"));
        }, timeoutMS);
      }).finally(() => clearTimeout(timer));
    }
    on(type, callback, options) {
      return super.addEventListener(type, callback, options);
    }
    off(type, callback) {
      return super.removeEventListener(type, callback);
    }
  }

  /**
   * this singleton keeps track of events in order to:
   * 1) Report the "last" value for a given CC/note
   * 2) Track "active" notes
   * 3) Keep short term memory of events to avoid missing events because of scratch's slower event sample rate
   * 4) Allow recording events for playback/storage
   *
   * It keeps track of midi events, automatically pruning them after a certain time period or # of max entries have been reached (lazy, it doesn't actively poll)
   */
  class MidiRecorder extends EventTarget {
    constructor() {
      super();
      this.active = /* @__PURE__ */ new Map();
      this.activeByChannel = /* @__PURE__ */ new Map();
      this.ccs = {};
      this.lastNotes = {};
      /** @type {MidiEvent[]} */
      this.buffer = [];
      this.paused = false;
      this.recordStart = 0;
      // 5 minute record time should be safe...midi doesn't take up much memory
      this.bufferSeconds = 60 * 5;
      this.maxEntries = 256 * 256;
    }
    _now() {
      return (
        (globalThis.performance ? globalThis.performance.now() : Date.now()) /
        1000
      );
    }
    /**
     * REVIEW should record start be a protection against purging?
     */
    startRecording(waitForEvent = true) {
      if (!waitForEvent) {
        this.recordStart = this._now();
      }
      this.paused = false;
    }
    /**
     * REVIEW should stop recording pause collecting events? probably bad
     */
    stopRecording() {
      this.paused = true;
      const { recordStart } = this;
      this.recordStart = 0;
      return recordStart
        ? this.buffer.filter((evt) => evt.when >= recordStart)
        : this.buffer;
    }
    /**
     * add note to buffer
     * @param evt
     * @param when -- note, only used for setting "when" of active notes...evt should already have time value
     * @returns
     */
    add(evt, when = this._now()) {
      const doc = { ...evt, when };
      if (!this.paused) {
        this.buffer.push(doc);
        this._prune(when);
      }
      switch (evt.type) {
        case "note":
          this._onNoteOn(evt);
          break;
        case "noteOff":
          this._onNoteOff(doc);
          break;
        case "polyTouch":
          this._onNoteTouch(doc);
          break;
        case "cc":
          Object.assign(this.ccs, {
            [`${evt.cc}_${evt.channel}`]: evt,
            [`${evt.cc}`]: evt,
          });
          break;
      }
    }
    _onNoteOn(evt) {
      if (evt.pitch == undefined) return;
      this.active.set(evt.pitch, evt);
      this.lastNotes[`${evt.pitch}`] = evt;
      if (evt.channel) {
        this.lastNotes[`${evt.pitch}_${evt.channel}`] = evt;
      }
      this.activeByChannel.set(channelKeyForEvent(evt.pitch, evt.channel), evt);
    }
    _onNoteOff(evt) {
      const { pitch, channel } = evt;
      if (pitch == undefined) return;
      const key = channelKeyForEvent(pitch, channel);
      const existing = this.activeByChannel.get(key) || this.active.get(pitch);
      if (!existing) return;
      existing.duration = evt.when - existing.when;
      this.active.delete(pitch);
      this.activeByChannel.delete(key);
    }
    _onNoteTouch(evt) {
      const { pitch, channel } = evt;
      if (pitch == undefined) return;
      const key = channelKeyForEvent(pitch, channel);
      const existing = this.activeByChannel.get(key) || this.active.get(pitch);
      if (!existing) return;
      existing.aftertouch = evt.value;
    }
    isNoteActive(pitch, channel) {
      if (channel == undefined) {
        return this.active.has(pitch);
      }
      const key = channelKeyForEvent(pitch, channel);
      return this.activeByChannel.has(key);
    }
    getActiveNote(pitch, channel) {
      if (pitch == undefined) {
        const list = this.getActiveNotes(channel);
        return list.length == 0
          ? undefined
          : list.reduce((a, b) => (a.when > b.when ? a : b));
      }
      if (channel == undefined) {
        return this.active.get(pitch);
      }
      const key = channelKeyForEvent(pitch, channel);
      return this.activeByChannel.get(key);
    }
    getActiveNotes(channel) {
      if (channel == undefined) {
        return [...this.active.values()];
      }
      return [...this.activeByChannel.values()].filter(
        (c) => c.channel == channel
      );
    }
    clear() {
      this.lastNotes = {};
      this.active.clear();
      this.activeByChannel.clear();
      this.ccs = {};
      this.recordStart = 0;
      // remove old events
      this.buffer = [];
    }
    getRange(start = this.recordStart ?? 0, end) {
      const first = this.buffer.findIndex((e) => (e.time ?? e.when) >= start);
      if (first === -1) {
        return [];
      }
      if (!end) {
        return this.buffer.slice(first);
      }
      const last = findLastIndex(this.buffer, (e) => (e.time ?? e.when) <= end);
      return this.buffer.slice(first, last);
    }
    getLastEvent(channel) {
      return this.getLast(undefined, undefined, channel);
    }
    getLastNote(pitch, channel) {
      return this.getLast("note", pitch, channel);
    }
    getLastCC(cc, channel) {
      return this.getLast("cc", cc, channel);
    }
    getLastAftertouch(pitch, channel) {
      return this.getLast("polyTouch", pitch, channel);
    }
    getLast(type, value1, channel) {
      // shortcut - just get last event if no filter
      if (type == undefined && value1 == undefined && channel == undefined) {
        return this.buffer[this.buffer.length - 1];
      }
      if (type === "cc" && value1) {
        const key = channel != undefined ? `${value1}_${channel}` : `${value1}`;
        const foundCC = this.ccs[key];
        if (foundCC) return foundCC;
      }
      for (let i = this.buffer.length - 1; i >= 0; i--) {
        const evt = this.buffer[i];
        if (value1 != undefined && evt.value1 != value1) continue;
        if (channel != undefined && evt.channel != channel) continue;
        if (type) {
          const eType = evt.type;
          const isType = Array.isArray(type)
            ? type.includes(eType)
            : type === eType;
          if (!isType) continue;
        }
        return evt;
      }
    }
    *streamLast(type) {
      for (let i = this.buffer.length; i >= 0; i--) {
        const evt = this.buffer[i];
        if (type && evt.type != type) continue;
        yield evt;
      }
    }
    _prune(when = this._now()) {
      this.recordStart || (this.recordStart = when);
      const threshold = when - this.bufferSeconds;
      if (this.buffer.length > this.maxEntries) {
        this.buffer = this.buffer.slice(-1 * this.maxEntries);
      }
      const firstNonStaleEvent = this.buffer.findIndex(
        (e) => e.when >= threshold
      );
      if (firstNonStaleEvent === -1) {
        this.buffer = [];
      } else {
        this.buffer = this.buffer.slice(firstNonStaleEvent);
      }
    }
  }
  // polyfill for findLastIndex for 5% of browsers without it
  const findLastIndex = (arr, cb) => {
    if (typeof arr.findLastIndex === "function") {
      return arr.findLastIndex(cb);
    }
    let i = arr.length - 1;
    while (i > -1 && !cb(arr[i], i, arr)) {
      i -= 1;
    }
    return i;
  };

  function channelKeyForEvent(value = 0, channel = 0) {
    return msbLsbToValue(value, channel);
  }

  // src/midi/midi-thread.ts
  const TARGET_MIDI_KEY = "_midi";
  /**
   *
   * @param {import("scratch-vm").Thread} thread
   * @returns {MidiEvent | undefined}
   */
  function getThreadMidiValue(thread) {
    return thread[TARGET_MIDI_KEY];
  }
  function setThreadMidiValue(thread, evt) {
    thread[TARGET_MIDI_KEY] = evt;
  }
  function setThreadActiveNotes(thread, value) {
    thread._activeNotes = value;
  }
  function getThreadActiveNotes(thread) {
    return thread._activeNotes;
  }
  /**
   * Get the current tempo.
   * @return {number} - the current tempo, in beats per minute.
   */
  function getTempo() {
    const stage = Scratch.vm.runtime.getTargetForStage();
    if (stage) {
      return stage.tempo;
    }
    return 60;
  }
  function beatsToSeconds(beats = 1, tempo = getTempo()) {
    return (beats * 60) / tempo;
  }
  // function secondsToBeats(seconds = 1, tempo = getTempo()) {
  //   return (seconds * tempo) / 60;
  // }

  /**
   *
   * @param {number} ms
   * @returns
   */
  const delay = (ms) => new Promise((resolve) => {setTimeout(resolve, ms);});

  /**
   * 
   * @param {number} beats 
   * @returns 
   */
  const waitBeats = async (beats) => {
    beats = Scratch.Cast.toNumber(beats ?? 0);
    if (!Number.isFinite(beats) || beats <= 0) return;

    let accumulatedBeats = 0;
    let lastCheck = performance.now();
    while (accumulatedBeats < beats) {
      const now = performance.now();
      const bpm = getTempo();
      const deltaMs = now - lastCheck;
      lastCheck = now;
      accumulatedBeats += (deltaMs * bpm) / 60000;
      if (accumulatedBeats >= beats) break;
      const remainingBeats = beats - accumulatedBeats;
      const remainingMs = (remainingBeats * 60000) / (bpm || 120);
      const sleepMs = Math.max(1, Math.min(Math.round(remainingMs), 10));
      await delay(sleepMs);
    }
  }

  //#endregion wrapper

  //#region Scratch Extension

  // hardcoded mapping of hats events, b/c I'll never remember the convention otherwise
  const HATS = {
    DEVICE: `${EXT_ID}_whenDeviceEvent`,
    NOTE: `${EXT_ID}_whenNoteOnOff`,
    NOTEANY: `${EXT_ID}_whenAnyNoteOnOff`,
    MIDI: `${EXT_ID}_whenMidiEvent`,
  };
  /**
   * Block separator constant
   * @type {'---'}
   */
  const SEPARATOR = "---";

  class MidiExtension {
    getInfo() {
      const EVENT_TYPES_ITEMS = [
        {
          value: "note",
          text: Scratch.translate("Note On"),
        },
        {
          value: "noteOff",
          text: Scratch.translate("Note Off"),
        },
        {
          value: "cc",
          text: Scratch.translate("CC"),
        },
        {
          value: "polyTouch",
          text: Scratch.translate("AfterTouch"),
        },
        {
          value: "pitchBend",
          text: Scratch.translate("Pitch Bend"),
        },
        {
          value: "programChange",
          text: Scratch.translate("Program Change"),
        },
        {
          value: "channelPressure",
          text: Scratch.translate("Channel Pressure"),
        },
      ];

      return {
        id: EXT_ID,
        name: Scratch.translate("Midi"),
        menuIconURI:
          "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9Ii00IC00IDMyIDMyIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxjaXJjbGUgcj0iMTYiIGN4PSIxMiIgY3k9IjEyIiBmaWxsPSIjZmZmIj48L2NpcmNsZT48cGF0aCBkPSJNMjEuNzc1IDcuNTE3SDI0djguOTY2aC0yLjIyNXptLTguNTYyIDBoNi41MDZjLjY2IDAgMS4wNDUuNTcgMS4wNDUgMS4yNDd2Ni42MDdjMCAuODQtLjM1IDEuMTEyLTEuMTEyIDEuMTEyaC02LjQzOXYtNS42OTZoMi4yMjV2My41MDVoMy4xMzVWOS41NGgtNS4zNnptLTMuMjM1IDBoMi4xOXY4Ljk2NmgtMi4xOXpNMCA3LjUxN2g3Ljg1NGMuNjYgMCAxLjA0NS41NyAxLjA0NSAxLjI0N3Y3LjcySDYuNzA4VjkuNzc0SDUuNDI3djYuNzA4SDMuNDM4VjkuNzc1SDIuMTkxdjYuNzA4SDBaIiBmaWxsPSIjMDAwIj48L3BhdGg+PC9zdmc+",
        blockIconURI:
          "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjEuNzc1IDcuNTE3SDI0djguOTY2aC0yLjIyNXptLTguNTYyIDBoNi41MDZjLjY2IDAgMS4wNDUuNTcgMS4wNDUgMS4yNDd2Ni42MDdjMCAuODQtLjM1IDEuMTEyLTEuMTEyIDEuMTEyaC02LjQzOXYtNS42OTZoMi4yMjV2My41MDVoMy4xMzVWOS41NGgtNS4zNnptLTMuMjM1IDBoMi4xOXY4Ljk2NmgtMi4xOXpNMCA3LjUxN2g3Ljg1NGMuNjYgMCAxLjA0NS41NyAxLjA0NSAxLjI0N3Y3LjcySDYuNzA4VjkuNzc0SDUuNDI3djYuNzA4SDMuNDM4VjkuNzc1SDIuMTkxdjYuNzA4SDBaIiBmaWxsPSIjRkZGIj48L3BhdGg+PC9zdmc+",
        color1: "#4C97FF",
        color2: "#337BCC",
        color3: "#2C6CA3",
        blocks: [
          {
            opcode: "whenDeviceEvent",
            text: Scratch.translate("when [DEVICE_TYPE] device [STATE]"),
            blockType: Scratch.BlockType.EVENT,
            isEdgeActivated: false,
            shouldRestartExistingThreads: true,
            arguments: {
              DEVICE_TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "DEVICE_TYPES",
                defaultValue: "input",
              },
              STATE: {
                type: Scratch.ArgumentType.STRING,
                menu: "DEVICE_STATES",
                defaultValue: "connected",
              },
            },
          },
          {
            opcode: "numDevices",
            text: Scratch.translate("number of [DEVICE_TYPE] devices"),
            blockType: Scratch.BlockType.REPORTER,
            arguments: {
              DEVICE_TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "DEVICE_TYPES",
                defaultValue: "input",
              },
            },
          },
          {
            opcode: "getDeviceInfo",
            text: Scratch.translate(
              "[DEVICE_PROP] of [DEVICE_TYPE] device at [INDEX]"
            ),
            blockType: Scratch.BlockType.REPORTER,
            arguments: {
              DEVICE_PROP: {
                type: Scratch.ArgumentType.STRING,
                menu: "DEVICE_PROPS",
                defaultValue: "name",
              },
              DEVICE_TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "DEVICE_TYPES",
                defaultValue: "input",
              },
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1,
              },
            },
          },
          {
            opcode: "getDevicesAsJSON",
            text: Scratch.translate("[DEVICE_TYPE] devices as JSON"),
            blockType: Scratch.BlockType.REPORTER,
            arguments: {
              DEVICE_TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "DEVICE_TYPES",
                defaultValue: "input",
              },
            },
          },
          SEPARATOR,
          {
            opcode: "whenNoteOnOff",
            blockType: Scratch.BlockType.HAT,
            text: Scratch.translate("when note [NOTE] [PRESS] [DEVICE]"),
            isEdgeActivated: false,
            shouldRestartExistingThreads: true,
            arguments: {
              NOTE: {
                type: Scratch.ArgumentType.NOTE,
                defaultValue: 60,
              },
              PRESS: {
                type: Scratch.ArgumentType.STRING,
                menu: "NOTE_EVENT_TYPE",
                defaultValue: "ANY",
              },
              DEVICE: {
                type: Scratch.ArgumentType.STRING,
                menu: "INPUT_DEVICES",
              },
            },
          },
          {
            opcode: "whenAnyNoteOnOff",
            blockType: Scratch.BlockType.HAT,
            text: Scratch.translate("when any note [PRESS] [DEVICE]"),
            isEdgeActivated: false,
            shouldRestartExistingThreads: true,
            arguments: {
              PRESS: {
                type: Scratch.ArgumentType.STRING,
                menu: "NOTE_EVENT_TYPE",
                defaultValue: "ANY",
              },
              DEVICE: {
                type: Scratch.ArgumentType.STRING,
                menu: "INPUT_DEVICES",
              },
            },
          },
          {
            opcode: "whenMidiEvent",
            blockType: Scratch.BlockType.HAT,
            text: Scratch.translate("when input event [TYPE] [DEVICE]"),
            isEdgeActivated: false,
            shouldRestartExistingThreads: true,
            arguments: {
              TYPE: {
                menu: "EVENT_TYPES_OPTIONAL",
                type: Scratch.ArgumentType.STRING,
                defaultValue: "ANY",
              },
              DEVICE: {
                type: Scratch.ArgumentType.STRING,
                menu: "INPUT_DEVICES",
              },
            },
          },
          {
            opcode: "lastEvent",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("Input Event"),
            disableMonitor: true,
            allowDropAnywhere: true,
          },
          {
            opcode: "getEventProp",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("[PROP] of [EVENT]"),
            arguments: {
              EVENT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "note C4 82 ch1 dev0 @1000",
              },
              PROP: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "type",
                menu: "PROPS",
              },
            },
          },
          {
            opcode: "isNoteActive",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("Is Note [NOTE] Pressed?"),
            arguments: {
              NOTE: {
                type: Scratch.ArgumentType.NOTE,
                defaultValue: 60,
              },
            },
          },
          {
            opcode: "isEventOfType",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("Is input event [TYPE]?"),
            arguments: {
              TYPE: {
                menu: "EVENT_TYPES",
                type: Scratch.ArgumentType.STRING,
                defaultValue: "note",
              },
            },
          },
          SEPARATOR,
          {
            opcode: "getActiveNotes",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("Active Notes as [FORMAT]"),
            arguments: {
              FORMAT: {
                menu: "OUT_FORMAT",
                type: Scratch.ArgumentType.STRING,
                defaultValue: "JSON",
              },
            },
          },
          {
            opcode: "numActiveNotes",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("length of active notes"),
          },
          {
            opcode: "getActiveNoteByIndex",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("Note [INDEX] of active notes"),
            arguments: {
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 0,
              },
            },
          },
          {
            opcode: "setActiveNoteList",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("Set list [LIST] to Active Notes"),
            arguments: {
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: "lists",
              },
            },
          },
          SEPARATOR,
          {
            opcode: "playNoteForBeats",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("play note [NOTE] for [BEATS] beats"),
            arguments: {
              NOTE: {
                type: Scratch.ArgumentType.NOTE,
                defaultValue: 60,
              },
              BEATS: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 0.25,
              },
            },
          },
          {
            opcode: "waitForBeats",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("wait for [BEATS] beats"),
            arguments: {
              BEATS: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 0.25,
              },
            },
          },
          {
            opcode: "sendOutputEvent",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("Send [EVENT] to [DEVICE]"),
            arguments: {
              EVENT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "note Eb4 beats=1/4",
              },
              DEVICE: {
                type: Scratch.ArgumentType.STRING,
                menu: "OUTPUT_DEVICES",
              },
            },
          },
          {
            opcode: "makeOutputNote",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate(
              "Note [NOTE] Beats [BEATS] Volume [VELOCITY]% [CHANNEL] [DEVICE]"
            ),
            arguments: {
              NOTE: {
                type: Scratch.ArgumentType.NOTE,
                defaultValue: 60,
              },
              BEATS: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 0.25,
              },
              VELOCITY: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 96,
              },
              CHANNEL: {
                type: Scratch.ArgumentType.STRING,
                menu: "CHANNELS",
                defaultValue: "1",
              },
              DEVICE: {
                type: Scratch.ArgumentType.STRING,
                menu: "OUTPUT_DEVICES",
              },
            },
          },
          {
            opcode: "makeOutputEvent",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate(
              "Event [TYPE] [VALUE1] [VALUE2] [CHANNEL] [DEVICE]"
            ),
            arguments: {
              TYPE: {
                menu: "EVENT_TYPES",
                type: Scratch.ArgumentType.STRING,
                defaultValue: "cc",
              },
              VALUE1: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 0,
              },
              VALUE2: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 0,
              },
              CHANNEL: {
                type: Scratch.ArgumentType.STRING,
                menu: "CHANNELS",
                defaultValue: "1",
              },
              DEVICE: {
                type: Scratch.ArgumentType.STRING,
                menu: "OUTPUT_DEVICES",
              },
            },
          },
          {
            opcode: "stopAllNotes",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("stop all notes on output devices"),
          },
          SEPARATOR,
          {
            opcode: "noteForName",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("MIDI Note # [NOTE]"),
            arguments: {
              NOTE: {
                type: Scratch.ArgumentType.STRING,
                menu: "NOTE_NAMES",
                defaultValue: "C4",
              },
            },
          },
          {
            opcode: "nameForNote",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("Pitch Name of [NOTE] (use [ACCIDENTAL])"),
            arguments: {
              NOTE: {
                type: Scratch.ArgumentType.NOTE,
                defaultValue: 60,
              },
              ACCIDENTAL: {
                type: Scratch.ArgumentType.STRING,
                menu: "ACCIDENTALS",
                defaultValue: "sharps",
              },
            },
          },
          {
            opcode: "normalizeMidiVal",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate(
              "Scale MIDI Value [VALUE] to min=[MIN] max=[MAX]"
            ),
            arguments: {
              VALUE: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              MIN: { type: Scratch.ArgumentType.NUMBER, defaultValue: -1 },
              MAX: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1 },
            },
          },
          {
            opcode: "eventToJSON",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("Convert MIDI Event [EVENT] to JSON"),
            arguments: {
              EVENT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "note Eb4 96 t=0.5 dur=0.25",
              },
            },
          },
          {
            opcode: "jsonToEvent",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("Convert JSON [TEXT] to MIDI Event"),
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue:
                  '{"type":"note","channel":1,"device":0,"pos":0.25,"dur":0.25,"pitch":52,"velocity":96}',
              },
            },
          },
          SEPARATOR,
          {
            opcode: "getMidiStartTime",
            text: Scratch.translate("MIDI Start Time"),
            blockType: Scratch.BlockType.REPORTER,
          },
          {
            opcode: "getMidiCurrentTime",
            text: Scratch.translate("MIDI Current Time"),
            blockType: Scratch.BlockType.REPORTER,
          },
          {
            opcode: "clearEvents",
            text: Scratch.translate("Clear event buffer"),
            blockType: Scratch.BlockType.COMMAND,
            arguments: {
              TIME: {
                type: Scratch.ArgumentType.NUMBER,
              },
            },
          },
          {
            opcode: "setMidiEventList",
            text: Scratch.translate(
              "Set list [LIST] to events in last [TIME] seconds"
            ),
            blockType: Scratch.BlockType.COMMAND,
            arguments: {
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: "lists",
              },
              TIME: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 5,
              },
            },
          },
        ],
        menus: {
          EVENT_TYPES: {
            acceptReporters: true,
            items: EVENT_TYPES_ITEMS,
          },
          EVENT_TYPES_OPTIONAL: {
            acceptReporters: true,
            items: [
              ...EVENT_TYPES_ITEMS,
              {
                value: "ANY",
                text: Scratch.translate("Any"),
              },
            ],
          },
          INPUT_DEVICES: {
            acceptReporters: true,
            items: "inputDevicesMenu",
          },
          OUTPUT_DEVICES: {
            acceptReporters: true,
            items: "outputDevicesMenu",
          },
          DEVICE_TYPES: {
            acceptReporters: false,
            items: [
              {
                value: "input",
                text: Scratch.translate("input"),
              },
              {
                value: "output",
                text: Scratch.translate("output"),
              },
            ],
          },
          DEVICE_PROP: {
            acceptReporters: true,
            items: [
              {
                value: "id",
                text: Scratch.translate("Device ID"),
              },
              {
                value: "manufacturer",
                text: Scratch.translate("Manufacturer"),
              },
              {
                value: "name",
                text: Scratch.translate("Device Name"),
              },
              {
                value: "state",
                text: Scratch.translate("State"),
              },
            ],
          },
          DEVICE_STATES: {
            acceptReporters: false,
            items: [
              {
                value: "connected",
                text: Scratch.translate("connected"),
              },
              {
                value: "disconnected",
                text: Scratch.translate("disconnected"),
              },
            ],
          },
          NOTE_EVENT_TYPE: {
            acceptReporters: true,
            items: [
              {
                value: "ANY",
                text: Scratch.translate("Note On/Off"),
              },
              {
                value: "note",
                text: Scratch.translate("Note On"),
              },
              {
                value: "noteOff",
                text: Scratch.translate("Note Off"),
              },
            ],
          },
          ACCIDENTALS: {
            acceptReporters: true,
            items: [
              {
                value: "sharps",
                text: `♯ ${Scratch.translate("Sharps")}`,
              },
              {
                value: "flats",
                text: `♭ ${Scratch.translate("Flats")}`,
              },
              {
                value: "num",
                text: `${Scratch.translate("MIDI Number")}`,
              },
            ],
          },
          NOTE_NAMES: {
            acceptReporters: true,
            // the result of these don't need translation - they're just "C4" or "G#6"
            items: [...MIDI_NOTES.entries()].map(([index, text]) => ({
              value: `${index}`,
              text,
            })),
          },
          CHANNELS: {
            acceptReporters: true,
            items: [
              {
                value: "0",
                text: Scratch.translate("any channel"),
              },
              ..."0"
                .repeat(15)
                .split("")
                .map((_, i) => ({
                  value: `${i + 1}`,
                  text: `channel ${i + 1}`,
                })),
            ],
          },
          PROPS: {
            acceptReporters: true,
            items: Object.entries(EVENT_PROPS).map(([value, { text }]) => ({
              value,
              text,
            })),
          },
          DEVICE_PROPS: {
            acceptReporters: true,
            items: [
              {
                value: "id",
                text: Scratch.translate("Id"),
              },
              {
                value: "name",
                text: Scratch.translate("Name"),
              },
              {
                value: "state",
                text: Scratch.translate("State"),
              },
              {
                value: "manufacturer",
                text: Scratch.translate("Manufacturer"),
              },
            ],
          },
          OUT_FORMAT: {
            acceptReporters: true,
            items: [
              {
                value: "JSON",
                text: Scratch.translate("JSON"),
              },
              {
                value: "list",
                text: Scratch.translate("List"),
              },
            ],
          },
          // taken from /Lily/ListTools.js
          lists: {
            acceptReporters: true,
            items: "_getLists",
          },
        },
      };
    }
    constructor() {
      this.midi = new MidiBackend();
      this.recorder = new MidiRecorder();
      // @ts-ignore
      this.synth = null;
      /**
       * Lazy initialize midi - only upon first executing, and used in other calls to make sure it gets triggered
       */
      this._ensureInitialize = (evt) => {
        if (this.midi.status === "pending") {
          this.initialize().catch(() => {});
        }
      };
      this._addListeners();
      // globalThis.midiExt = this;
      const vm = Scratch.vm;
      // REVIEW this will end up always requesting midi permissions on execute. does this matter?
      vm.runtime.once("BEFORE_EXECUTE", this._ensureInitialize);
    }
    /**
     * This helper actually glues together the extension with the MidiBackend / recorder. In particular it triggers HATS when incoming midi events occur
     */
    _addListeners() {
      const vm = globalThis.Scratch.vm;
      this.midi.on("device:status", (domEvent) => {
        const changeEvent = domEvent.detail;
        vm.runtime.startHats(HATS.DEVICE, {
          DEVICE_TYPE: changeEvent.type,
          STATE: changeEvent.state,
        });
      });
      this.midi.on("midi", (domEvent) => {
        const midiEvent = domEvent.detail;
        this.recorder.add(midiEvent);
        const threads = vm.runtime.startHats(HATS.MIDI);
        // set the thread local variable to the passed in midi event for use with the "input event" reporter
        for (let thread of threads) {
          setThreadMidiValue(thread, midiEvent);
        }
        switch (midiEvent.type) {
          case "note":
          case "noteOff":
            vm.runtime.startHats(HATS.NOTE);
            vm.runtime.startHats(HATS.NOTEANY);
            break;
        }
      });
    }
    // taken from /Lily/ListTools.js
    _getLists() {
      if (typeof Blockly === "undefined") {
        return [""];
      }
      const lists = Blockly.getMainWorkspace()
        .getVariableMap()
        // @ts-expect-error - Blockly not typed yet
        .getVariablesOfType("list")
        .map((model) => model.name);

      if (lists.length > 0) {
        return lists;
      } else {
        return [""];
      }
    }
    async initialize({ sysex = false, FORCE = false } = {}, util) {
      const force = Scratch.Cast.toBoolean(FORCE);
      await this.midi.initialize({ sysex, force });
    }
    /**
     * Checks if input value is whitespace or '*' or 'any'.
     * @param {unknown} val
     * @returns {val is "ANY"}
     */
    _isAnyArg(val) {
      return (
        val === "ANY" || /^(\*|any|\s*)$/i.test(Scratch.Cast.toString(val))
      );
    }
    _getDeviceIndex(DEVICE, deviceType) {
      const deviceId = Scratch.Cast.toString(DEVICE);
      const deviceList =
        deviceType === "output" ? this.midi.outputs : this.midi.inputs;

      const rawIndex = deviceList.findIndex((d) => d.id === deviceId);
      if (rawIndex !== -1) {
        // arrays start at 1
        return rawIndex + 1;
      }
      // check if index passed in and use directly
      const index = Scratch.Cast.toNumber(deviceId);
      if (index >= 1 && index <= deviceList.length) {
        return index;
      }
      return undefined;
    }
    numDevices({ DEVICE_TYPE }) {
      this._ensureInitialize();
      const deviceType = Scratch.Cast.toString(DEVICE_TYPE).toLowerCase();
      const deviceList =
        deviceType === "output" ? this.midi.outputs : this.midi.inputs;

      return deviceList.length;
    }
    numOutputDevices() {
      this._ensureInitialize();
      return this.midi.outputs.length;
    }
    getDeviceInfo({ DEVICE_TYPE, INDEX, DEVICE_PROP }, util) {
      this._ensureInitialize();
      const deviceType = Scratch.Cast.toString(DEVICE_TYPE).toLowerCase();
      const deviceList =
        deviceType === "input" ? this.midi.inputs : this.midi.outputs;
      const index = Scratch.Cast.toListIndex(INDEX, deviceList.length, false);
      const device =
        typeof index === "number" ? deviceList[index - 1] : undefined;
      if (!device) return "";
      const prop = Scratch.Cast.toString(DEVICE_PROP);
      return device[prop] ?? "";
    }
    getDevicesAsJSON({ DEVICE_TYPE }, util) {
      const deviceType = Scratch.Cast.toString(DEVICE_TYPE).toLowerCase();
      const deviceList =
        deviceType === "input" ? this.midi.inputs : this.midi.outputs;

      const output = deviceList.map((device) => ({
        id: device.id,
        name: device.name || device.id,
        state: device.state,
        manufacturer: device.manufacturer,
      }));
      return JSON.stringify(output);
    }
    inputDevicesMenu() {
      const inputList = this.midi.inputs.map((d) => ({
        text: d.name || d.id,
        value: d.id,
      }));
      return [{ text: Scratch.translate("any"), value: "ANY" }].concat(
        inputList
      );
    }
    outputDevicesMenu() {
      const outputList = this.midi.outputs.map((d) => ({
        text: d.name || d.id,
        value: d.id,
      }));
      return [{ text: Scratch.translate("any"), value: "ANY" }].concat(
        this.synth ? {text: Scratch.translate("MIDI Synth Extension"), value: "SYNTHEXT"} : []
      ).concat(
        outputList
      );
    }
    // handled automatically b/c blockType = EVENT instead of HAT
    // whenDeviceEvent({ DEVICE_TYPE, STATE }, util) {
    // }
    whenNoteOnOff({ NOTE, PRESS, DEVICE }, util) {
      const isAny = this._isAnyArg(PRESS);
      let type = isAny
        ? ["note", "noteOff"]
        : [normalizeType(Scratch.Cast.toString(PRESS))];

      const pitch = this._isAnyArg(NOTE)
        ? undefined
        : Scratch.Cast.toNumber(NOTE);

      const device = DEVICE ? this._getDeviceIndex(DEVICE, "input") : undefined;

      /** @type {MidiEvent | undefined} */
      const last = this.recorder.getLast();

      // filter if only note on or note off
      if (
        last &&
        type.includes(last.type) &&
        (pitch === undefined || last.pitch === pitch) &&
        (device === undefined || last.device === device)
      ) {
        setThreadMidiValue(util.thread, last);
        return true;
      }

      return false;
    }
    whenAnyNoteOnOff({ PRESS, DEVICE }, util) {
      const isAny = this._isAnyArg(PRESS);
      let type = isAny
        ? ["note", "noteOff"]
        : [normalizeType(Scratch.Cast.toString(PRESS))];

      const device = DEVICE ? this._getDeviceIndex(DEVICE, "input") : undefined;

      const last = this.recorder.getLast();
      // filter if only note on or note off
      if (
        last &&
        type.includes(last.type) &&
        (device === undefined || last.device === device)
      ) {
        setThreadMidiValue(util.thread, last);
        return true;
      }

      return false;
    }
    whenMidiEvent({ TYPE, DEVICE }, util) {
      const isAny = this._isAnyArg(TYPE);
      const type = isAny
        ? undefined
        : normalizeType(Scratch.Cast.toString(TYPE));

      const device = DEVICE ? this._getDeviceIndex(DEVICE, "input") : undefined;

      const last = this.recorder.getLast();
      if (
        last &&
        (isAny || last.type === type) &&
        (device === undefined || last.device === device)
      ) {
        setThreadMidiValue(util.thread, last);
        return !!last;
      }
      return false;
    }
    async playNoteForBeats({ NOTE, BEATS }, util) {
      let text = Scratch.Cast.toString(NOTE);
      const beats = Scratch.Cast.toString(BEATS);

      // just append to text and let stringToMidi handle
      if (beats) {
        text += ` beats=${beats}`;
      }

      // default event type is note, so any valid input will be treated as note by default
      const event = stringToMidi(`${text}`);
      if (event) {
        if (event.beats > 0) {
          if (event.type === "note") {
            this.midi.sendOutputEvent({ ...event, dur: undefined });
            await waitBeats(event.beats);
            this.midi.sendOutputEvent({
              ...event,
              type: "noteOff",
              value2: 0,
              velocity: 0,
              dur: undefined,
            });
            return;
          }

          this.midi.sendOutputEvent(event);
          return waitBeats(event.beats);
        }

        this.midi.sendOutputEvent(event);
        if (event.dur > 0) {
          return delay(event.dur * 1000);
        }
      }
    }
    waitForBeats({ BEATS }, util) {
      return waitBeats(BEATS);
    }
    sendOutputEvent({ EVENT, DEVICE }, util) {
      const text = Scratch.Cast.toString(EVENT);
      const event = stringToMidi(text);

      if (!event) {
        if (EVENT) {
          console.debug("Unable to parse output text", EVENT);
        }
        return;
      }
      if (DEVICE === "SYNTHEXT" || DEVICE === "ANY") {
        if (this.synth) {
          this.synth.input(event);
        }
        if (DEVICE === "SYNTHEXT") return;
      }
      if (DEVICE) {
        event.device = this._getDeviceIndex(DEVICE, "output");
      }

      this.midi.sendOutputEvent(event);
    }
    stopAllNotes() {
      this.midi.panic();
    }
    getEventProp({ EVENT, PROP }, util) {
      const propName = Scratch.Cast.toString(PROP);
      const { key = "value" } = EVENT_PROPS[propName] ?? {};
      if (!EVENT) return "";
      const last = getThreadMidiValue(util.thread);
      // use cached thread value if available instead of re-parsing
      const evt = last?._str === EVENT ? last : stringToMidi(EVENT);

      return evt?.[key] ?? "";
    }
    lastEvent(_args, util) {
      let last = getThreadMidiValue(util.thread);
      last || (last = this.recorder.getLast());
      return last ? midiToString(last) : "";
    }
    isNoteActive({ NOTE }, util) {
      if (typeof NOTE === "number" || /^\d+$/.test(NOTE)) {
        const pitch = Scratch.Cast.toNumber(NOTE);
        return !!this.recorder.isNoteActive(pitch);
      }

      const raw = Scratch.Cast.toString(NOTE);

      if (this._isAnyArg(raw)) {
        const notes = this.recorder.getActiveNotes();
        return notes.length > 0;
      }

      const event = stringToMidi(raw);

      // note a valid note event
      if (event?.pitch == null) {
        return false;
      }

      const note = this.recorder.getActiveNote(event.pitch, event.channel);
      if (!note) {
        return false;
      }

      // if full event type passed then see if timestamp close enough to be same note
      return event.time != null ? note.time - event.time < 0.1 : true;
    }
    isEventOfType({ TYPE }, util) {
      const type = this._isAnyArg(TYPE)
        ? undefined
        : Scratch.Cast.toString(TYPE);
      let last = getThreadMidiValue(util.thread);
      last || (last = this.recorder.getLast());
      return last?.type === type;
    }
    noteForName({ NOTE }) {
      if (typeof NOTE === "number" || /^\d+$/.test(NOTE)) {
        return Scratch.Cast.toNumber(NOTE);
      }
      const name = Scratch.Cast.toString(NOTE);
      return noteNameToMidiPitch(name) || 0;
    }
    nameForNote({ NOTE, ACCIDENTAL }, util) {
      const pitchFormat = Scratch.Cast.toString(ACCIDENTAL).toLowerCase();
      let val = Scratch.Cast.toNumber(NOTE);
      if (!val && /^[a-g]/i.test(`${NOTE}`)) {
        val = noteNameToMidiPitch(Scratch.Cast.toString(NOTE)) || 0;
      }
      return midiPitchToNoteName(val, { pitchFormat });
    }
    makeOutputNote({ NOTE, BEATS, VELOCITY, CHANNEL, DEVICE }) {
      let beats =
        typeof BEATS === "string" && BEATS.includes("/")
          ? parseFraction(BEATS)
          : Scratch.Cast.toNumber(BEATS);
      /** sanity check - clamp beats as per scratch music extension limits
       * @see {@link https://github.com/TurboWarp/scratch-vm/blob/develop/src/extensions/scratch3_music/index.js#L706}
       */
      beats = Math.max(0, Math.min(beats, 100));
      // convert from percent to midi value
      let velocity = (Scratch.Cast.toNumber(VELOCITY) / 100) * 127;
      // clamp value
      // NOTE - if 0 velocity then nothing will happen because treated as note off
      velocity = Math.max(0, Math.min(velocity, 127));
      const device = this._getDeviceIndex(DEVICE, "output");
      /** @type {MidiEvent} */
      const event = {
        type: "note",
        pitch: this.noteForName({ NOTE }),
        velocity,
        channel: Scratch.Cast.toNumber(CHANNEL) || undefined,
        device,
        beats,
      };
      return midiToString(event);
    }
    makeOutputEvent({ TYPE, VALUE1, VALUE2, CHANNEL, DEVICE }) {
      /** @type {EventType} */
      // @ts-ignore
      let type = Scratch.Cast.toString(TYPE);
      // default is CC - is that right?
      // @ts-ignore
      if (this._isAnyArg(type)) type = "cc";
      let spec = eventMapping[type];
      // UNDOCUMENTED - allow raw number for command.
      // note that the command lookup restricts command types, so will exclude sysex messages (which are possible security risk but already blocked by browsers anyways)
      if (!spec && /(0x)?[a-f0-9]+/i.test(type)) {
        const rawType = /[a-f]/.test(type)
          ? parseInt(type, 16)
          : parseInt(type);
        type = commandLookup[rawType];
      }

      // clamp values
      let value1 = Scratch.Cast.toNumber(VALUE1);
      // pitchbend can be a bigger number
      const maxValue1 = spec?.highResParam ? 16384 : 127;
      value1 = Math.max(0, Math.min(value1, maxValue1));

      let value2 = Scratch.Cast.toNumber(VALUE2);
      value2 = Math.max(0, Math.min(value2, 127));

      const device = this._getDeviceIndex(DEVICE, "output");
      // FUTURE this may make sense to get moved out to helper alongside rawMessageToMidi
      /** @type {MidiEvent} */
      const event = {
        type,
        value1,
        value2,
        channel: Scratch.Cast.toNumber(CHANNEL) || undefined,
        device,
        ...(spec?.param1 && { [spec.param1]: value1 }),
        ...(spec?.param2 && { [spec.param2]: value2 }),
        ...(spec?.highResParam && parseHighResValue(value1, value2)),
      };
      return midiToString(event);
    }
    normalizeMidiVal({ VALUE, MIN, MAX }) {
      const min = Scratch.Cast.toNumber(MIN);
      const max = Scratch.Cast.toNumber(MAX);
      const val = Scratch.Cast.toNumber(VALUE) / 127;
      return val * (max - min) + min;
    }
    getMidiStartTime() {
      return this.recorder.recordStart;
    }
    getMidiCurrentTime() {
      return this.recorder._now();
    }
    clearEvents(args, util) {
      this.recorder.clear();
    }
    setMidiEventList({ LIST, TIME }, util) {
      const duration = Scratch.Cast.toNumber(TIME) || 5;
      const start = this.recorder._now() - duration;
      const events = this.recorder.getRange(start);
      if (LIST) {
        this._upsertList(
          Scratch.Cast.toString(LIST),
          events.map((evt) => evt._str),
          util.target
        );
      }
    }
    getActiveNotes({ FORMAT }, util) {
      const notes = Array.from(this.recorder.getActiveNotes());
      setThreadActiveNotes(util.thread, { notes });
      const isJSON = Scratch.Cast.toString(FORMAT).toUpperCase() === "JSON";
      return isJSON
        ? JSON.stringify(notes.map((evt) => this._cleanEventForJSON(evt)))
        : notes.map((note) => note._str ?? midiToString(note)).join("\n");
    }
    getActiveNoteByIndex({ INDEX }, util) {
      let active = getThreadActiveNotes(util.thread);
      if (!active) {
        active = { notes: this.recorder.getActiveNotes() };
        setThreadActiveNotes(util.thread, active);
      }
      let index = Scratch.Cast.toListIndex(INDEX, active.length, true);
      if (!active.notes || index === "INVALID") {
        return "";
      }
      if (index === "ALL") {
        index = 1;
      }
      const note = active.notes[index - 1];
      if (note) {
        setThreadMidiValue(util.thread, note);
        return note._str;
      }
      return "";
    }
    setActiveNoteList({ LIST }, util) {
      const notes = Array.from(this.recorder.getActiveNotes());
      setThreadActiveNotes(util.thread, { notes });
      if (LIST) {
        this._upsertList(
          Scratch.Cast.toString(LIST),
          notes.map((note) => note._str),
          util.target
        );
      }
    }
    _upsertList(name, value, target) {
      const vm = globalThis.Scratch.vm;
      const stageTarget = vm.runtime.getTargetForStage();
      let listObj = stageTarget?.lookupVariableByNameAndType(name, "list");
      listObj || (listObj = target?.lookupVariableByNameAndType(name, "list"));
      if (listObj) {
        listObj.value = value;
      }
    }
    numActiveNotes(args, util) {
      let active = getThreadActiveNotes(util.thread);
      if (!active) {
        active = { notes: this.recorder.getActiveNotes() };
        setThreadActiveNotes(util.thread, active);
      }
      return active.notes.length;
    }
    eventToJSON({ EVENT }, util) {
      const raw = Scratch.Cast.toString(EVENT);
      // NOTE will be null if could not parse
      const event = stringToMidi(raw);

      return JSON.stringify(this._cleanEventForJSON(event));
    }
    _cleanEventForJSON(inEvent) {
      const { _str, ...event } = inEvent;
      // remove value1/value2 if already specified by event spec b/c will be redundant
      if (event && ("pitch" in event || "value" in event)) {
        delete event.value1;
        delete event.value2;
      }
      return event;
    }
    jsonToEvent({ TEXT }, util) {
      const raw = Scratch.Cast.toString(TEXT);
      // ignore empty inputs
      if (raw === "" || raw === "0") return "";

      let event = null;
      try {
        event = JSON.parse(raw);
      } catch (error) {
        event = stringToMidi(raw);
      }

      if (Array.isArray(event)) {
        return event.map((e) => midiToString(e)).join("\n");
      }
      if (event == null) {
        return "";
      }
      if (typeof event !== "object") {
        return midiToString(stringToMidi(event));
      }
      // rename aliases just in case
      [
        ["duration", "dur"],
        ["t", "time"],
        ["@", "time"],
      ]
        .filter(([alias, key]) => alias in event && event[key] == undefined)
        .forEach(([alias, key]) => (event[key] = event[alias]));

      // normalize type and default to note if not otherwise specified
      event.type = ["REST_LITERAL", "rest"].includes(event.type)
        ? "rest"
        : normalizeType(event.type);
      if (!event.type && event.pitch) event.type = "note";
      return event ? midiToString(event) : "";
    }
  }

  //#endregion
  Scratch.extensions.register(new MidiExtension());
})(Scratch);
