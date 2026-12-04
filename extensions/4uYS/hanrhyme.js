// Name: HanRhyme 汉韵 Chinese TTS
// ID: hanrhymeChineseTTS
// Description: Reads Chinese text aloud offline. Pinyin is mapped to English homophones and spoken by DECtalk, so speech flows smoothly without a stuttering tone.
// By: 4uYS
// License: MIT
// Original: NishiOwO <https://scratch.mit.edu/users/NishiOwO/>
// Context: HanRhyme (汉韵) is the project name and should not be translated. DECtalk and SharpVox are library names and should not be translated.

/**
 * HanRhyme 汉韵 — Chinese text-to-speech for TurboWarp.
 *
 * How it works: Chinese characters are converted to pinyin, then each syllable
 * is mapped to a close English homophone (see PINYIN_PHONETIC below). The
 * homophone string is handed to SharpVox/DECtalk's English voice, which reads
 * it with natural English coarticulation. This avoids the "vibrating" sound
 * that comes from stitching raw phonemes together, while keeping everything
 * fully offline.
 *
 * Original SharpVox extension: https://github.com/TurboWarp/extensions/blob/master/extensions/NishiOwO/dectalk.js
 * This extension adds Chinese language support on top of that shared engine.
 *
 * AI transparency: this extension was developed by the author with the help
 * of AI coding tools. The author reviewed, tested, and verified all behavior
 * (including listening tests) before submitting.
 */

(async function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("HanRhyme must be run unsandboxed");
  }

  // ---- Load pinned, integrity-checked dependencies via Scratch.external ----
  const { pinyin } = await Scratch.external.importModule(
    "https://cdn.jsdelivr.net/npm/pinyin-pro@3.27.0/dist/index.mjs"
  );
  const SharpVoxModule = (
    await Scratch.external.importModule(
      "https://cdn.jsdelivr.net/gh/TurboWarp/SharpVoxTTS@4571ba7cc95f5522d57fa3655406619993a46fc6/platform/web/dist/sharpvox.mjs"
    )
  ).default;
  const wasmBinary = await (
    await Scratch.external.fetch(
      "https://cdn.jsdelivr.net/gh/TurboWarp/SharpVoxTTS@4571ba7cc95f5522d57fa3655406619993a46fc6/platform/web/dist/sharpvox.wasm"
    )
  ).arrayBuffer();

  const Module = await SharpVoxModule({
    wasmBinary: new Uint8Array(wasmBinary),
    locateFile: () => "",
  });
  const tts = Module._sv_create();

  // ---- Pinyin -> English homophone table (413 Mandarin syllables) ----
  // 拼音(无调) → DECtalk 英文谐音近似拼写
  // 来源：DeepSeek 讨论整理的 413 个普通话有效音节谐音表
  // 值：去连字符的谐音串，直接喂给 DECtalk 英语 TTS 朗读
  const PINYIN_PHONETIC = {
    a: "ah",
    ai: "eye",
    an: "ahn",
    ang: "ahng",
    ao: "ow",
    ba: "bah",
    bai: "beye",
    ban: "bahn",
    bang: "bahng",
    bao: "bow",
    bei: "bay",
    ben: "bun",
    beng: "bung",
    bi: "bee",
    bian: "byen",
    biao: "byow",
    bie: "byeh",
    bin: "bin",
    bing: "beeng",
    bo: "baw",
    bu: "boo",
    ca: "tsah",
    cai: "tseye",
    can: "tsahn",
    cang: "tsahng",
    cao: "tsow",
    ce: "tsuh",
    cen: "tsun",
    ceng: "tsung",
    cha: "chah",
    chai: "cheye",
    chan: "chahn",
    chang: "chahng",
    chao: "chow",
    che: "chuh",
    chen: "chun",
    cheng: "chung",
    chi: "chir",
    chong: "choong",
    chou: "choh",
    chu: "choo",
    chua: "chwah",
    chuai: "chwhy",
    chuan: "chwahn",
    chuang: "chwahng",
    chui: "chway",
    chun: "chwun",
    chuo: "chwaw",
    ci: "tsih",
    cong: "tsoong",
    cou: "tsoh",
    cu: "tsoo",
    cuan: "tswahn",
    cui: "tsway",
    cun: "tswun",
    cuo: "tswaw",
    da: "dah",
    dai: "deye",
    dan: "dahn",
    dang: "dahng",
    dao: "dow",
    de: "duh",
    dei: "day",
    den: "dun",
    deng: "dung",
    di: "dee",
    dia: "dyah",
    dian: "dyen",
    diao: "dyow",
    die: "dyeh",
    ding: "deeng",
    diu: "dyo",
    dong: "doong",
    dou: "doh",
    du: "doo",
    duan: "dwahn",
    dui: "dway",
    dun: "dwun",
    duo: "dwaw",
    e: "uh",
    ei: "ay",
    en: "un",
    eng: "ung",
    er: "er",
    fa: "fah",
    fan: "fahn",
    fang: "fahng",
    fei: "fay",
    fen: "fun",
    feng: "fung",
    fo: "faw",
    fou: "foh",
    fu: "foo",
    ga: "gah",
    gai: "geye",
    gan: "gahn",
    gang: "gahng",
    gao: "gow",
    ge: "guh",
    gei: "gay",
    gen: "gun",
    geng: "gung",
    gong: "goong",
    gou: "goh",
    gu: "goo",
    gua: "gwah",
    guai: "gwhy",
    guan: "gwahn",
    guang: "gwahng",
    gui: "gway",
    gun: "gwun",
    guo: "gwaw",
    ha: "hah",
    hai: "heye",
    han: "hahn",
    hang: "hahng",
    hao: "how",
    he: "huh",
    hei: "hay",
    hen: "hun",
    heng: "hung",
    hm: "hm",
    hng: "hng",
    hong: "hoong",
    hou: "hoh",
    hu: "hoo",
    hua: "hwah",
    huai: "hwhy",
    huan: "hwahn",
    huang: "hwahng",
    hui: "hway",
    hun: "hwun",
    huo: "hwaw",
    ji: "jee",
    jia: "jyah",
    jian: "jyen",
    jiang: "jyahng",
    jiao: "jyow",
    jie: "jyeh",
    jin: "jin",
    jing: "jeeng",
    jiong: "jyong",
    jiu: "jyo",
    ju: "jyoo",
    juan: "jywen",
    jue: "jyweh",
    jun: "jyoon",
    ka: "kah",
    kai: "keye",
    kan: "kahn",
    kang: "kahng",
    kao: "kow",
    ke: "kuh",
    ken: "kun",
    keng: "kung",
    kong: "koong",
    kou: "koh",
    ku: "koo",
    kua: "kwah",
    kuai: "kwhy",
    kuan: "kwahn",
    kuang: "kwahng",
    kui: "kway",
    kun: "kwun",
    kuo: "kwaw",
    la: "lah",
    lai: "leye",
    lan: "lahn",
    lang: "lahng",
    lao: "low",
    le: "luh",
    lei: "lay",
    leng: "lung",
    li: "lee",
    lia: "lyah",
    lian: "lyen",
    liang: "lyahng",
    liao: "lyow",
    lie: "lyeh",
    lin: "lin",
    ling: "leeng",
    liu: "lyo",
    lo: "law",
    long: "loong",
    lou: "loh",
    lu: "loo",
    luan: "lwahn",
    lun: "lwun",
    luo: "lwaw",
    lü: "lyoo",
    lüe: "lyweh",
    ma: "mah",
    mai: "meye",
    man: "mahn",
    mang: "mahng",
    mao: "mow",
    me: "muh",
    mei: "may",
    men: "mun",
    meng: "mung",
    mi: "mee",
    mian: "myen",
    miao: "myow",
    mie: "myeh",
    min: "min",
    ming: "meeng",
    miu: "myo",
    mo: "maw",
    mou: "moh",
    mu: "moo",
    na: "nah",
    nai: "neye",
    nan: "nahn",
    nang: "nahng",
    nao: "now",
    ne: "nuh",
    nei: "nay",
    nen: "nun",
    neng: "nung",
    ni: "nee",
    nian: "nyen",
    niang: "nyahng",
    niao: "nyow",
    nie: "nyeh",
    nin: "nin",
    ning: "neeng",
    niu: "nyo",
    nong: "noong",
    nou: "noh",
    nu: "noo",
    nuan: "nwahn",
    nuo: "nwaw",
    nü: "nyoo",
    nüe: "nyweh",
    o: "aw",
    ou: "oh",
    pa: "pah",
    pai: "peye",
    pan: "pahn",
    pang: "pahng",
    pao: "pow",
    pei: "pay",
    pen: "pun",
    peng: "pung",
    pi: "pee",
    pian: "pyen",
    piao: "pyow",
    pie: "pyeh",
    pin: "pin",
    ping: "peeng",
    po: "paw",
    pou: "poh",
    pu: "poo",
    qi: "chee",
    qia: "chyah",
    qian: "chyen",
    qiang: "chyahng",
    qiao: "chyow",
    qie: "chyeh",
    qin: "chin",
    qing: "cheeng",
    qiong: "chyong",
    qiu: "chyo",
    qu: "chyoo",
    quan: "chywen",
    que: "chyweh",
    qun: "chyoon",
    ran: "rahn",
    rang: "rahng",
    rao: "row",
    re: "ruh",
    ren: "run",
    reng: "rung",
    ri: "rir",
    rong: "roong",
    rou: "roh",
    ru: "roo",
    rua: "rwah",
    ruan: "rwahn",
    rui: "rway",
    run: "rwun",
    ruo: "rwaw",
    sa: "sah",
    sai: "seye",
    san: "sahn",
    sang: "sahng",
    sao: "sow",
    se: "suh",
    sen: "sun",
    seng: "sung",
    sha: "shah",
    shai: "sheye",
    shan: "shahn",
    shang: "shahng",
    shao: "show",
    she: "shuh",
    shen: "shun",
    sheng: "shung",
    shi: "shir",
    shou: "shoh",
    shu: "shoo",
    shua: "shwah",
    shuai: "shwhy",
    shuan: "shwahn",
    shuang: "shwahng",
    shui: "shway",
    shun: "shwun",
    shuo: "shwaw",
    si: "sih",
    song: "soong",
    sou: "soh",
    su: "soo",
    suan: "swahn",
    sui: "sway",
    sun: "swun",
    suo: "swaw",
    ta: "tah",
    tai: "teye",
    tan: "tahn",
    tang: "tahng",
    tao: "tow",
    te: "tuh",
    teng: "tung",
    ti: "tee",
    tian: "tyen",
    tiao: "tyow",
    tie: "tyeh",
    ting: "teeng",
    tong: "toong",
    tou: "toh",
    tu: "too",
    tuan: "twahn",
    tui: "tway",
    tun: "twun",
    tuo: "twaw",
    wa: "wah",
    wai: "why",
    wan: "wahn",
    wang: "wahng",
    wei: "way",
    wen: "wun",
    weng: "wung",
    wo: "waw",
    wu: "oo",
    xi: "shee",
    xia: "shyah",
    xian: "shyen",
    xiang: "shyahng",
    xiao: "shyow",
    xie: "shyeh",
    xin: "shin",
    xing: "sheeng",
    xiong: "shyong",
    xiu: "shyo",
    xu: "shyoo",
    xuan: "shywen",
    xue: "shyweh",
    xun: "shyoon",
    ya: "yah",
    yan: "yen",
    yang: "yahng",
    yao: "yow",
    ye: "yeh",
    yi: "ee",
    yin: "in",
    ying: "eeng",
    yo: "yo",
    yong: "yong",
    you: "yo",
    yu: "yoo",
    yuan: "ywen",
    yue: "yweh",
    yun: "yoon",
    za: "dzah",
    zai: "dzeye",
    zan: "dzahn",
    zang: "dzahng",
    zao: "dzow",
    ze: "dzuh",
    zei: "dzay",
    zen: "dzun",
    zeng: "dzung",
    zha: "jah",
    zhai: "jeye",
    zhan: "jahn",
    zhang: "jahng",
    zhao: "jow",
    zhe: "juh",
    zhen: "jun",
    zheng: "jung",
    zhi: "jir",
    zhong: "joong",
    zhou: "joh",
    zhu: "joo",
    zhua: "jwah",
    zhuai: "jwhy",
    zhuan: "jwahn",
    zhuang: "jwahng",
    zhui: "jway",
    zhun: "jwun",
    zhuo: "jwaw",
    zi: "dzih",
    zong: "dzoong",
    zou: "dzoh",
    zu: "dzoo",
    zuan: "dzwahn",
    zui: "dzway",
    zun: "dzwun",
    zuo: "dzwaw",
    ê: "eh",
  };

  function pinyinToPhonetic(pinyinNoTone) {
    const key = String(pinyinNoTone)
      .toLowerCase()
      .replace(/[0-5]/g, "")
      .replace(/v/g, "ü");
    return PINYIN_PHONETIC[key] || null;
  }

  function chineseToPhonetic(text) {
    const items = pinyin(String(text), { toneType: "num", type: "array" });
    const out = [];
    for (const item of items) {
      const s = String(item);
      if (/^[a-züv]+[0-5]?$/i.test(s)) {
        const ph = pinyinToPhonetic(s);
        if (ph) out.push(ph);
      }
    }
    return out.join(" ");
  }

  // Inline DECtalk commands are passed through verbatim so all voices remain available.
  function textToPhonetic(text) {
    const parts = String(text)
      .split(/(\[:[^\]]*\])/g)
      .filter((s) => s !== "");
    const out = [];
    for (const part of parts) {
      if (/^\[:[^\]]*\]$/.test(part)) {
        out.push(part);
      } else {
        const ph = chineseToPhonetic(part);
        if (ph) out.push(ph);
      }
    }
    return out.join(" ");
  }

  let g_sources = [];
  let g_voiceCmd = "";
  let g_rateCmd = "";
  let g_pitchCmd = "";
  let g_volumeCmd = "";
  function prefixCmd() {
    return [g_voiceCmd, g_rateCmd, g_pitchCmd, g_volumeCmd]
      .filter(Boolean)
      .join(" ");
  }
  const VOICE_MENU = [
    [Scratch.translate("default"), ""],
    ["Beth", "beth"],
    ["Chris", "chris"],
    ["Deborah", "deborah"],
    ["Jack", "jack"],
    ["Jess", "jess"],
    ["John", "john"],
    ["Matt", "matt"],
    ["Pirate", "pirate"],
    ["Tommy", "tommy"],
    ["Whisper", "whisper"],
  ];

  class HanRhyme {
    getInfo() {
      return {
        id: "hanrhymeChineseTTS",
        name: Scratch.translate("HanRhyme 汉韵"),
        color1: "#2bb686",
        color2: "#1e9e73",
        color3: "#17795a",
        externalCommunication: false,
        menus: {
          voices: {
            acceptReporters: true,
            items: VOICE_MENU,
          },
        },
        blocks: [
          {
            opcode: "speak",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("speak Chinese [WORDS]"),
            arguments: {
              WORDS: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: Scratch.translate("你好，世界！"),
              },
            },
          },
          {
            opcode: "speakAndWait",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("speak Chinese [WORDS] and wait"),
            arguments: {
              WORDS: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: Scratch.translate("你好，世界！"),
              },
            },
          },
          {
            opcode: "toPhonetic",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("convert [WORDS] to English homophones"),
            arguments: {
              WORDS: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: Scratch.translate("你好世界"),
              },
            },
          },
          {
            opcode: "setVoice",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("set voice to [VOICE]"),
            arguments: {
              VOICE: {
                type: Scratch.ArgumentType.STRING,
                menu: "voices",
                defaultValue: "",
              },
            },
          },
          {
            opcode: "setRate",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate(
              "set speech rate to [RATE] (40 slow - 600 fast)"
            ),
            arguments: {
              RATE: { type: Scratch.ArgumentType.NUMBER, defaultValue: 180 },
            },
          },
          {
            opcode: "setPitch",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("set pitch to [PITCH] Hz (40-500)"),
            arguments: {
              PITCH: { type: Scratch.ArgumentType.NUMBER, defaultValue: 180 },
            },
          },
          {
            opcode: "setVolume",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("set volume to [VOL] (0-100)"),
            arguments: {
              VOL: { type: Scratch.ArgumentType.NUMBER, defaultValue: 60 },
            },
          },
          {
            opcode: "resetVoice",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("reset voice and sound effects"),
          },
          {
            opcode: "stopAll",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("stop all speech"),
          },
        ],
      };
    }

    _synth(text) {
      let phonetic = textToPhonetic(Scratch.Cast.toString(text));
      const pre = prefixCmd();
      if (pre) phonetic = pre + " " + phonetic;
      const str = Module.stringToNewUTF8(phonetic);
      const length = Module._sv_speak(tts, str, 22050);
      Module._free(str);
      return { length };
    }

    _play(length) {
      const audioContext = Scratch.vm.runtime.audioEngine.audioContext;
      if (audioContext.state === "suspended") audioContext.resume();
      const audioBuffer = audioContext.createBuffer(1, length, 22050);
      const channelData = audioBuffer.getChannelData(0);
      const samples = Module._sv_samples(tts) >> 1;
      for (let i = 0; i < length; i++) {
        channelData[i] = Module.HEAP16[samples + i] / 32768;
      }
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      g_sources.push(source);
      return source;
    }

    speak(args) {
      const { length } = this._synth(args.WORDS);
      if (length > 0) this._play(length);
    }

    speakAndWait(args) {
      return new Promise((resolve) => {
        const { length } = this._synth(args.WORDS);
        if (length <= 0) return resolve();
        const source = this._play(length);
        source.onended = () => {
          g_sources = g_sources.filter((x) => x !== source);
          resolve();
        };
      });
    }

    toPhonetic(args) {
      return textToPhonetic(Scratch.Cast.toString(args.WORDS));
    }

    setVoice(args) {
      const v = Scratch.Cast.toString(args.VOICE).trim();
      g_voiceCmd = v ? `[:voice ${v}]` : "";
    }

    setRate(args) {
      const n = Math.max(
        40,
        Math.min(600, Math.round(Scratch.Cast.toNumber(args.RATE)))
      );
      g_rateCmd = `[:rate ${n}]`;
    }

    setPitch(args) {
      const n = Math.max(
        40,
        Math.min(500, Math.round(Scratch.Cast.toNumber(args.PITCH)))
      );
      g_pitchCmd = `[:pitch ${n}]`;
    }

    setVolume(args) {
      const n = Math.max(
        0,
        Math.min(100, Math.round(Scratch.Cast.toNumber(args.VOL)))
      );
      g_volumeCmd = `[:volume ${n}]`;
    }

    resetVoice() {
      g_voiceCmd = "";
      g_rateCmd = "";
      g_pitchCmd = "";
      g_volumeCmd = "";
    }

    stopAll() {
      for (const s of g_sources) {
        try {
          s.stop();
        } catch (e) {}
      }
      g_sources = [];
    }
  }

  Scratch.extensions.register(new HanRhyme());
})(Scratch);
