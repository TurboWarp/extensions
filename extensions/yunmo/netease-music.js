// Name: NetEase Cloud Music
// ID: InkNeteaseCloudMusic
// Description: Fetch NetEase Cloud Music album covers, lyrics, audio URLs and MVs as blocks.
// By: Redred-15 <https://scratch.mit.edu/users/Redred-15/>
// License: MIT
// Context: Cover image URLs are derived locally from the image ID using the well-known NetEase key algorithm; lyrics, audio and MV lookups additionally need network access to one of several community API mirrors.

(function (Scratch) {
  "use strict";

  if (!Scratch || typeof Scratch.extensions === "undefined") {
    console.error(
      "[netease-yunmo] 云墨的网易云音乐只能在第三方的编辑器里作为扩展加载"
    );
    return;
  }

  // 兼容没有 Scratch.translate 的环境（老版本 TurboWarp / Ink）：退化为取英文原文。
  // 注意不能把 Scratch.translate 存进变量，eslint 的 extension/no-translate-alias 会报错。
  if (typeof Scratch.translate !== "function") {
    Object.defineProperty(Scratch, "translate", {
      configurable: true,
      writable: true,
      value: (msg, params) => {
        let text =
          typeof msg === "string"
            ? msg
            : msg && typeof msg.default === "string"
              ? msg.default
              : "";
        if (params) {
          Object.keys(params).forEach((k) => {
            text = text.split("{" + k + "}").join(String(params[k]));
          });
        }
        return text;
      },
    });
  }

  const VERSION = "1.0.1";
  const DOC_URL = "https://ink-netease-music.pages.dev/";

  const META = {
    id: "InkNeteaseCloudMusic",
    name: Scratch.translate({
      default: "Yunmo's NetEase Music",
      description: "云墨的网易云音乐",
    }),
    color1: "#c8114b",
    color2: "#e23a6c",
    blocks: [
      {
        blockType: Scratch.BlockType.LABEL,
        text:
          "v" +
          VERSION +
          " " +
          Scratch.translate({
            default: "· 4 API sources · click the button below for docs",
            description: "· 4 个接口源可选 · 点下方按钮看文档",
          }),
      },
      {
        blockType: Scratch.BlockType.BUTTON,
        text: Scratch.translate({
          default: "Documentation",
          description: "使用文档",
        }),
        onClick: function () {
          if (typeof Scratch.openWindow === "function") {
            Scratch.openWindow(DOC_URL);
          }
        },
      },
      {
        blockType: Scratch.BlockType.LABEL,
        text: Scratch.translate({
          default: "· Hover over a block to see its usage",
          description: "· 鼠标悬停在积木上可看用法",
        }),
      },
      "---",

      {
        opcode: "picTokenAsync",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "encryption key of image ID [ID]",
          description: "图片 ID [ID] 的加密 key",
        }),
        arguments: {
          ID: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "109951165106718371",
          },
        },
      },
      {
        opcode: "buildUrlAsync",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "URL of image ID [ID] · host [HOST] · size [SIZE]",
          description: "图片 ID [ID] 的直链 · 主机 [HOST] · 尺寸 [SIZE]",
        }),
        arguments: {
          ID: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "109951165106718371",
          },
          HOST: {
            type: Scratch.ArgumentType.STRING,
            menu: "host",
            defaultValue: "p1",
          },
          SIZE: { type: Scratch.ArgumentType.STRING, defaultValue: "800" },
        },
      },
      {
        opcode: "buildUrlRandomHost",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "URL of image ID [ID] (random host p1~p4) · size [SIZE]",
          description: "图片 ID [ID] 的直链（随机主机 p1~p4）· 尺寸 [SIZE]",
        }),
        arguments: {
          ID: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "109951165106718371",
          },
          SIZE: { type: Scratch.ArgumentType.STRING, defaultValue: "800" },
        },
      },
      "---",
      {
        opcode: "parseUrl",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "[WHAT] from URL [URL]",
          description: "从直链 [URL] 里取 [WHAT]",
        }),
        arguments: {
          URL: {
            type: Scratch.ArgumentType.STRING,
            defaultValue:
              "https://p1.music.126.net/lQap11ZIWq_NHEpWEdAQlA==/109951165106718371.jpg",
          },
          WHAT: {
            type: Scratch.ArgumentType.STRING,
            menu: "urlPart",
            defaultValue: "id",
          },
        },
      },
      {
        opcode: "checkUrl",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "does key of URL [URL] match its image ID?",
          description: "直链 [URL] 的 key 和图片 ID 对得上吗",
        }),
        arguments: {
          URL: {
            type: Scratch.ArgumentType.STRING,
            defaultValue:
              "https://p1.music.126.net/lQap11ZIWq_NHEpWEdAQlA==/109951165106718371.jpg",
          },
        },
      },
      "---",
      {
        opcode: "setImage",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default: "set image ID [ID] as this sprite's costume · size [SIZE]",
          description: "把图片 ID [ID] 设成当前角色的造型 · 尺寸 [SIZE]",
        }),
        arguments: {
          ID: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "109951165106718371",
          },
          SIZE: { type: Scratch.ArgumentType.STRING, defaultValue: "800" },
        },
      },
      {
        opcode: "setImageUrl",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default: "set URL [URL] as this sprite's costume",
          description: "把直链 [URL] 设成当前角色的造型",
        }),
        arguments: {
          URL: { type: Scratch.ArgumentType.STRING, defaultValue: "" },
        },
      },
      {
        opcode: "setImageFromText",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default:
            "find the first image in [TEXT] and set as costume (full URL or plain image ID)",
          description:
            "认出 [TEXT] 里的第一张图，设成造型（整条直链或纯图片 ID 都行）",
        }),
        arguments: {
          TEXT: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "109951165106718371",
          },
        },
      },
      "---",
      {
        opcode: "setSongCover",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default:
            "set cover of song [SONG] as this sprite's costume · size [SIZE]",
          description: "把歌曲 [SONG] 的封面设成当前角色的造型 · 尺寸 [SIZE]",
        }),
        arguments: {
          SONG: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "1834757038",
          },
          SIZE: { type: Scratch.ArgumentType.STRING, defaultValue: "800" },
        },
      },
      {
        opcode: "songField",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "[WHAT] of song [SONG]",
          description: "歌曲 ID [SONG] 的 [WHAT]",
        }),
        arguments: {
          SONG: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "1834757038",
          },
          WHAT: {
            type: Scratch.ArgumentType.STRING,
            menu: "songField2",
            defaultValue: "name",
          },
        },
      },
      "---",
      {
        opcode: "artistAvatarUrl",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "avatar URL of artist [ARTIST] · size [SIZE]",
          description: "歌手 ID [ARTIST] 的头像直链 · 尺寸 [SIZE]",
        }),
        arguments: {
          ARTIST: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "29706809",
          },
          SIZE: { type: Scratch.ArgumentType.STRING, defaultValue: "800" },
        },
      },
      {
        opcode: "songArtistAvatarUrl",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "avatar URL of first artist of song [SONG] · size [SIZE]",
          description: "歌曲 ID [SONG] 的第一位歌手头像直链 · 尺寸 [SIZE]",
        }),
        arguments: {
          SONG: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "1834757038",
          },
          SIZE: { type: Scratch.ArgumentType.STRING, defaultValue: "800" },
        },
      },
      {
        opcode: "songFull",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default:
            "everything about song [SONG] (JSON: name/artist/album/cover/audio/LRC)",
          description:
            "歌曲 ID [SONG] 一键拿齐（JSON：歌名/歌手/专辑/封面/音源/LRC）",
        }),
        arguments: {
          SONG: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "1834757038",
          },
        },
      },
      "---",
      {
        opcode: "setSongCover800",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default: "set 800×800 cover of song [SONG] as this sprite's costume",
          description: "把歌曲 [SONG] 的 800×800 封面设成当前角色的造型",
        }),
        arguments: {
          SONG: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "1834757038",
          },
        },
      },
      "---",
      {
        opcode: "mvField",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "[WHAT] of MV [MV]",
          description: "MV [MV] 的 [WHAT]",
        }),
        arguments: {
          MV: { type: Scratch.ArgumentType.STRING, defaultValue: "14300698" },
          WHAT: {
            type: Scratch.ArgumentType.STRING,
            menu: "mvField",
            defaultValue: "video720",
          },
        },
      },
      {
        opcode: "songMvField",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "MV [WHAT] of song [SONG]",
          description: "歌曲 ID [SONG] 的 MV [WHAT]",
        }),
        arguments: {
          SONG: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "1834757038",
          },
          WHAT: {
            type: Scratch.ArgumentType.STRING,
            menu: "songMvField",
            defaultValue: "video720",
          },
        },
      },
      {
        opcode: "setMvCover",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default: "set cover of MV [MV] as this sprite's costume",
          description: "把 MV [MV] 的封面设成当前角色的造型",
        }),
        arguments: {
          MV: { type: Scratch.ArgumentType.STRING, defaultValue: "14300698" },
        },
      },
      "---",
      {
        opcode: "searchSongList",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default:
            "search songs [QUERY] · count [LIMIT] · offset [OFFSET] (returns JSON list)",
          description:
            "搜索歌曲 [QUERY] · 数量 [LIMIT] · 偏移 [OFFSET]（返回 JSON 列表）",
        }),
        arguments: {
          QUERY: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "Living on",
          },
          LIMIT: { type: Scratch.ArgumentType.STRING, defaultValue: "20" },
          OFFSET: { type: Scratch.ArgumentType.STRING, defaultValue: "0" },
        },
      },
      {
        opcode: "searchResultField",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "[WHAT] of search result [INDEX]",
          description: "搜索结果第 [INDEX] 首的 [WHAT]",
        }),
        arguments: {
          INDEX: { type: Scratch.ArgumentType.STRING, defaultValue: "1" },
          WHAT: {
            type: Scratch.ArgumentType.STRING,
            menu: "searchField",
            defaultValue: "name",
          },
        },
      },
      {
        opcode: "searchCount",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default:
            "total results of searching [QUERY] (count [LIMIT] offset [OFFSET])",
          description: "搜索歌曲 [QUERY] 的总数（数量 [LIMIT] 偏移 [OFFSET]）",
        }),
        arguments: {
          QUERY: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "Living on",
          },
          LIMIT: { type: Scratch.ArgumentType.STRING, defaultValue: "20" },
          OFFSET: { type: Scratch.ArgumentType.STRING, defaultValue: "0" },
        },
      },
      {
        opcode: "searchSongCount",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "how many songs are cached from last search",
          description: "上次搜索缓存了多少首",
        }),
      },
      {
        opcode: "setSearchCover",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default:
            "set cover of search result [INDEX] as this sprite's costume",
          description: "把搜索结果第 [INDEX] 首的封面设成当前角色的造型",
        }),
        arguments: {
          INDEX: { type: Scratch.ArgumentType.STRING, defaultValue: "1" },
        },
      },
      {
        opcode: "searchStatus",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "status of last search",
          description: "上次搜索的状态",
        }),
      },
      "---",
      {
        opcode: "findCover",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default:
            "cover URL of playlist [QUERY] (online lookup, empty on failure)",
          description: "查歌单 [QUERY] 的封面直链（在线查询，失败为空）",
        }),
        arguments: {
          QUERY: { type: Scratch.ArgumentType.STRING, defaultValue: "林俊杰" },
        },
      },
      {
        opcode: "querySetting",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "[WHAT]",
          description: "查询 [WHAT]",
        }),
        arguments: {
          WHAT: {
            type: Scratch.ArgumentType.STRING,
            menu: "setting",
            defaultValue: "status",
          },
        },
      },
      "---",
      {
        opcode: "getLast",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "latest [WHAT]",
          description: "最近的 [WHAT]",
        }),
        arguments: {
          WHAT: {
            type: Scratch.ArgumentType.STRING,
            menu: "last",
            defaultValue: "url",
          },
        },
      },
      "---",
      {
        opcode: "clearCache",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default: "clear [WHICH] cache",
          description: "清除 [WHICH] 缓存",
        }),
        arguments: {
          WHICH: {
            type: Scratch.ArgumentType.STRING,
            menu: "cacheWhich",
            defaultValue: "all",
          },
        },
      },
      {
        opcode: "cacheSummary",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "cache overview (entry counts)",
          description: "缓存概况（各缓存条数）",
        }),
      },
      {
        opcode: "cacheCount",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "cache entry count · [WHICH]",
          description: "缓存条数 · [WHICH]",
        }),
        arguments: {
          WHICH: {
            type: Scratch.ArgumentType.STRING,
            menu: "cacheWhich",
            defaultValue: "all",
          },
        },
      },
      "---",
      {
        opcode: "setSource",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default: "set API source to [SRC]",
          description: "设置接口源为 [SRC]",
        }),
        arguments: {
          SRC: {
            type: Scratch.ArgumentType.STRING,
            menu: "source",
            defaultValue: "ncm",
          },
        },
      },
      {
        opcode: "setCustomSource",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default:
            "set API source to custom URL [URL] (self-hosted api-enhanced)",
          description: "设置接口源为自定义地址 [URL]（自建的 api-enhanced）",
        }),
        arguments: {
          URL: {
            type: Scratch.ArgumentType.STRING,
            defaultValue: "http://139.9.223.233:3000",
          },
        },
      },
      {
        opcode: "currentSource",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "current API source",
          description: "当前接口源",
        }),
      },
      {
        opcode: "setMatch",
        blockType: Scratch.BlockType.COMMAND,
        text: Scratch.translate({
          default:
            "set audio matching [ON] (Enhanced sources use /song/url/match to get FLAC)",
          description:
            "设置 [ON] 音源匹配（Enhanced 源用 /song/url/match 拿 FLAC）",
        }),
        arguments: {
          ON: {
            type: Scratch.ArgumentType.STRING,
            menu: "matchOnOff",
            defaultValue: "on",
          },
        },
      },
      {
        opcode: "mediaFormat",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "format of last audio (mp3 / flac)",
          description: "上次拿到的音源格式（mp3 / flac）",
        }),
      },
      "---",
      {
        opcode: "version",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "extension version",
          description: "扩展版本号",
        }),
      },
      {
        opcode: "docUrl",
        blockType: Scratch.BlockType.REPORTER,
        text: Scratch.translate({
          default: "documentation URL",
          description: "使用文档地址",
        }),
      },
    ],

    menus: {
      host: { acceptReporters: true, items: "getHostItems" },
      urlPart: { acceptReporters: true, items: "getUrlPartItems" },
      mvField: { acceptReporters: true, items: "getMvFieldItems" },
      songField2: { acceptReporters: true, items: "getSongField2Items" },
      songMvField: { acceptReporters: true, items: "getSongMvFieldItems" },
      searchField: { acceptReporters: true, items: "getSearchFieldItems" },
      setting: { acceptReporters: true, items: "getSettingItems" },
      last: { acceptReporters: true, items: "getLastItems" },
      cacheWhich: { acceptReporters: true, items: "getCacheWhichItems" },
      source: { acceptReporters: true, items: "getSourceItems" },
      matchOnOff: { acceptReporters: true, items: "getMatchItems" },
    },
  };

  const MAGIC = "3go8&$8*3*3h0k(2)2";
  const HOSTS = ["p1", "p2", "p3", "p4"];
  const DEFAULT_SIZE = 800;

  const SOURCES = {
    3000: {
      label: "3000 · Enhanced 4.29.9（http，不推荐）",
      style: "luo",
      base: "http://139.9.223.233:3000",

      httpOnly: true,
      search: "/search",
      searchParam: "keywords",
      songDetail: "/song/detail",
      songDetailParam: "ids",
      lyric: "/lyric",
      mediaMatch: "/song/url/match",
      useMatchForMedia: true,
      matchOnly: true,
      mvDetail: "/mv/detail",
      mvParam: "mvid",
      mvUrl: "/mv/url",
      artistDetail: "/artist/detail",
    },
    ncm: {
      label: "ncm · Enhanced 4.41.1（https，推荐）",
      style: "luo",
      base: "https://ncm-api.prod.gbclstudio.cn",
      search: "/search",
      searchParam: "keywords",
      songDetail: "/song/detail",
      songDetailParam: "ids",
      lyric: "/lyric",
      mediaMatch: "/song/url/match",
      useMatchForMedia: true,
      matchOnly: true,
      mvDetail: "/mv/detail",
      mvParam: "mvid",
      mvUrl: "/mv/url",
      artistDetail: "/artist/detail",
    },
    vkeys: {
      label: "落月 · api.vkeys.cn（只能搜索）",
      style: "vkeys",
      base: "https://api.vkeys.cn",
      music: "/v2/music/netease",
      lyric: "/v2/music/netease/lyric",

      searchOnly: true,
      unstable: true,
    },
    official: {
      label: "网易云官方（需免 CORS 环境）",
      style: "ink",
      base: "https://music.163.com",
      search: "/api/cloudsearch/pc",
      searchParam: "s",
      songDetail: "/api/song/detail/",
      songDetailParam: "id",
      lyric: "/api/song/lyric",
      media: "/song/media/outer/url",
      mvDetail: "/api/mv/detail",
      mvParam: "id",
      artistDetail: "/api/artist/",
      artistParam: "path",
    },
  };

  const DEFAULT_SOURCE = "ncm";

  function currentSource() {
    return SOURCES[state.source] || SOURCES[DEFAULT_SOURCE];
  }

  function srcUrl(part) {
    const s = currentSource();
    if (!s[part]) throw new Error("当前源没有 " + part);
    return s.base + s[part];
  }

  function songDetailUrl(id) {
    const s = currentSource();
    if (!s.songDetail)
      throw new Error("当前源（" + s.label + "）没有歌曲详情接口");
    if (s.songDetailParam === "ids") {
      return s.base + s.songDetail + "?ids=" + encodeURIComponent(id);
    }
    return (
      s.base +
      s.songDetail +
      "?id=" +
      encodeURIComponent(id) +
      "&ids=" +
      encodeURIComponent("[" + id + "]")
    );
  }

  function lyricUrl(id) {
    const s = currentSource();
    if (!s.lyric) throw new Error("当前源（" + s.label + "）没有歌词接口");

    if (s.style === "luo" || s.style === "vkeys") {
      return s.base + s.lyric + "?id=" + encodeURIComponent(id);
    }
    return s.base + s.lyric + "?os=pc&id=" + encodeURIComponent(id) + "&lv=-1";
  }

  function mvDetailUrl(id) {
    const s = currentSource();
    if (!s.mvDetail) throw new Error("当前源（" + s.label + "）没有 MV 接口");
    const key = s.mvParam || "id";
    return (
      s.base +
      s.mvDetail +
      "?" +
      key +
      "=" +
      encodeURIComponent(id) +
      "&type=mp4"
    );
  }

  function mvUrlUrl(id, quality) {
    const s = currentSource();
    if (!s.mvUrl) return "";
    return (
      s.base +
      s.mvUrl +
      "?id=" +
      encodeURIComponent(id) +
      "&r=" +
      encodeURIComponent(quality || 1080)
    );
  }

  function fetchJsonField(url, picker) {
    const f = getFetch();
    if (!f) return Promise.resolve("");
    return Promise.resolve(f(url, {}))
      .then(function (res) {
        if (!res || res.ok === false) return "";
        return res.text();
      })
      .then(function (text) {
        try {
          return picker(JSON.parse(text || "{}")) || "";
        } catch (e) {
          return "";
        }
      })
      .catch(function () {
        return "";
      });
  }

  function artistDetailUrl(id) {
    const s = currentSource();
    if (!s.artistDetail)
      throw new Error("当前源（" + s.label + "）没有歌手详情接口");
    if (s.artistParam === "path")
      return s.base + s.artistDetail + encodeURIComponent(id);
    return s.base + s.artistDetail + "?id=" + encodeURIComponent(id);
  }

  const PIC_RE =
    /(?:(https?:)?\/\/(p[1-4])\.music\.126\.net\/([A-Za-z0-9_+\-=/]+)\/(\d+)\.(?:jpe?g|png))/i;
  const ID_ONLY_RE = /^\d{5,}$/;

  const state = {
    status: "",
    result: "",
    lastUrl: "",
    lastId: "",

    source: DEFAULT_SOURCE,

    matchEnabled: true,

    lastMediaFormat: "",

    tokens: Object.create(null),

    songs: Object.create(null),

    lyrics: Object.create(null),

    media: Object.create(null),

    mediaExt: Object.create(null),

    artists: Object.create(null),

    lastSearch: null,

    mvs: Object.create(null),

    mvUrls: Object.create(null),

    subtleMd5: null,
  };

  const CACHE_MAP = {
    tokens: "\u56fe\u7247 token",
    songs: "\u6b4c\u66f2\u8be6\u60c5",
    lyrics: "\u6b4c\u8bcd",
    media: "\u97f3\u6e90",
    artists: "\u6b4c\u624b\u5934\u50cf",
    mvs: "MV",
  };

  function cacheCount(key) {
    if (key === "lastSearch")
      return state.lastSearch ? state.lastSearch.songs.length : 0;
    const box = state[key];
    return box ? Object.keys(box).length : 0;
  }

  function clearCacheKey(key) {
    if (key === "all") {
      Object.keys(CACHE_MAP).forEach(function (k) {
        const box = state[k];
        if (box)
          Object.keys(box).forEach(function (id) {
            delete box[id];
          });
      });
      state.lastSearch = null;
      return;
    }
    if (key === "lastSearch") {
      state.lastSearch = null;
      return;
    }
    if (key === "search") {
      state.lastSearch = null;
      return;
    }
    const box = state[key];
    if (box)
      Object.keys(box).forEach(function (id) {
        delete box[id];
      });
  }

  function cacheTotal() {
    let n = 0;
    Object.keys(CACHE_MAP).forEach(function (k) {
      n += cacheCount(k);
    });
    n += cacheCount("lastSearch");
    return n;
  }

  function cacheSummary() {
    const parts = Object.keys(CACHE_MAP).map(function (k) {
      return CACHE_MAP[k] + " " + cacheCount(k);
    });
    parts.push("\u641c\u7d22 " + cacheCount("lastSearch"));
    const total = cacheTotal();
    return total === 0
      ? "\u7f13\u5b58\u4e3a\u7a7a"
      : "\u5171 " + total + " \u6761\uff1a" + parts.join("\uff0c");
  }

  function toBytes(str) {
    const s = String(str);
    if (typeof TextEncoder !== "undefined")
      return Array.from(new TextEncoder().encode(s));
    const out = [];
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function bytesToBase64(bytes) {
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.slice(i, i + chunk));
    }
    return btoa(bin);
  }

  function hasSubtleCrypto() {
    return (
      typeof crypto !== "undefined" &&
      crypto.subtle &&
      typeof crypto.subtle.digest === "function"
    );
  }

  const MD5_S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5,
    9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11,
    16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10,
    15, 21,
  ];
  const MD5_K = (function () {
    const k = new Array(64);
    for (let i = 0; i < 64; i++)
      k[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
    return k;
  })();

  function md5Js(bytes, encoding) {
    const input = bytes;
    const bitLen = input.length * 8;

    const tailLen =
      input.length % 64 < 56
        ? 56 - (input.length % 64)
        : 120 - (input.length % 64);
    const total = input.length + tailLen + 8;
    const buf = new Uint8Array(total);
    buf.set(input);
    buf[input.length] = 0x80;

    buf[total - 8] = bitLen & 0xff;
    buf[total - 7] = (bitLen >>> 8) & 0xff;
    buf[total - 6] = (bitLen >>> 16) & 0xff;
    buf[total - 5] = (bitLen >>> 24) & 0xff;

    let a0 = 0x67452301,
      b0 = 0xefcdab89,
      c0 = 0x98badcfe,
      d0 = 0x10325476;
    const m = new Array(16);
    for (let off = 0; off < total; off += 64) {
      for (let i = 0; i < 16; i++) {
        const p = off + i * 4;
        m[i] =
          buf[p] | (buf[p + 1] << 8) | (buf[p + 2] << 16) | (buf[p + 3] << 24);
      }
      let A = a0,
        B = b0,
        C = c0,
        D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) {
          F = (B & C) | (~B & D);
          g = i;
        } else if (i < 32) {
          F = (D & B) | (~D & C);
          g = (5 * i + 1) % 16;
        } else if (i < 48) {
          F = B ^ C ^ D;
          g = (3 * i + 5) % 16;
        } else {
          F = C ^ (B | ~D);
          g = (7 * i) % 16;
        }
        F = (F + A + MD5_K[i] + m[g]) >>> 0;
        A = D;
        D = C;
        C = B;
        B = (B + ((F << MD5_S[i]) | (F >>> (32 - MD5_S[i])))) >>> 0;
      }
      a0 = (a0 + A) >>> 0;
      b0 = (b0 + B) >>> 0;
      c0 = (c0 + C) >>> 0;
      d0 = (d0 + D) >>> 0;
    }
    const words = [a0, b0, c0, d0];
    if (encoding === "hex") {
      return words
        .map(function (w) {
          return [
            w & 0xff,
            (w >>> 8) & 0xff,
            (w >>> 16) & 0xff,
            (w >>> 24) & 0xff,
          ]
            .map(function (v) {
              return (v < 16 ? "0" : "") + v.toString(16);
            })
            .join("");
        })
        .join("");
    }
    const out = new Uint8Array(16);
    for (let i = 0; i < 4; i++) {
      out[i * 4] = words[i] & 0xff;
      out[i * 4 + 1] = (words[i] >>> 8) & 0xff;
      out[i * 4 + 2] = (words[i] >>> 16) & 0xff;
      out[i * 4 + 3] = (words[i] >>> 24) & 0xff;
    }
    return out;
  }

  function md5Bytes(bytes) {
    if (state.subtleMd5 === false) return Promise.resolve(md5Js(bytes));
    if (hasSubtleCrypto() && state.subtleMd5 !== true) {
      return Promise.resolve(
        crypto.subtle.digest("MD5", new Uint8Array(bytes))
      ).then(
        function (buf) {
          state.subtleMd5 = true;
          return Array.from(new Uint8Array(buf));
        },
        function () {
          state.subtleMd5 = false;
          return md5Js(bytes);
        }
      );
    }
    return Promise.resolve(md5Js(bytes));
  }

  function picTokenAsync(picId) {
    const id = String(picId);
    const idBytes = toBytes(id);
    const magicBytes = toBytes(MAGIC);
    const mixed = new Array(idBytes.length);
    for (let i = 0; i < idBytes.length; i++) {
      mixed[i] = idBytes[i] ^ magicBytes[i % magicBytes.length];
    }
    return md5Bytes(mixed).then(function (digest) {
      return bytesToBase64(digest).replace(/\//g, "_").replace(/\+/g, "-");
    });
  }

  function ensureToken(picId) {
    const key = String(picId);
    if (state.tokens[key]) return Promise.resolve(state.tokens[key]);
    return picTokenAsync(key).then(function (token) {
      state.tokens[key] = token;
      return token;
    });
  }

  function normalizePicId(input) {
    const raw = String(input == null ? "" : input).trim();
    if (!raw) return "";
    const m = PIC_RE.exec(raw);
    if (m) return m[4];
    if (ID_ONLY_RE.test(raw)) return raw;
    const m2 = /^(\d{5,})\.(?:jpe?g|png)$/i.exec(raw);
    if (m2) return m2[1];
    return "";
  }

  function buildUrlSync(picId, host, size) {
    const h = HOSTS.indexOf(String(host)) >= 0 ? String(host) : "p1";
    const s = parseInt(size, 10);
    const token = state.tokens[String(picId)];
    if (!token) return "";
    let url = "https://" + h + ".music.126.net/" + token + "/" + picId + ".jpg";
    if (s > 0) url += "?param=" + s + "y" + s;
    return url;
  }

  function parsePicUrl(text) {
    const raw0 = String(text == null ? "" : text).trim();

    const raw = raw0.replace(/\\\//g, "/");
    const m = PIC_RE.exec(raw);
    if (!m) return null;
    const hasScheme = !!(m[1] || /^https?:/i.test(raw));
    let param = "";
    const q = /\?(.*)$/.exec(raw);
    if (q) {
      const pm = /(?:^|&)param=([^&]*)/.exec(q[1]);
      if (pm) param = decodeURIComponent(pm[1]);
    }
    return {
      scheme: hasScheme ? (m[1] ? m[1].toLowerCase() + ":" : "") : "",
      host: m[2].toLowerCase(),
      token: m[3].replace(/\\u002[bB]/g, "+"),
      id: m[4],
      param: param,
      raw: raw,
    };
  }

  function costumeSetter() {
    if (typeof Scratch.setCostume === "function") return Scratch.setCostume;
    if (typeof Scratch.addCostume === "function") return Scratch.addCostume;
    return null;
  }

  function applyImage(url) {
    const setter = costumeSetter();
    if (!setter) {
      return Promise.reject(
        new Error(
          "这个环境没有 setCostume/addCostume，换个造型请用「换成 (直链) 造型」积木"
        )
      );
    }
    return Promise.resolve(setter(url));
  }

  function decodeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }

  const FETCH_TIMEOUT_MS = 20000;

  function withTimeout(fn) {
    return function (url, opts) {
      const o = Object.assign({}, opts || {});
      if (typeof AbortController === "function") {
        const ctl = new AbortController();
        const tid = setTimeout(function () {
          ctl.abort();
        }, FETCH_TIMEOUT_MS);
        o.signal = ctl.signal;
        return Promise.resolve(fn(url, o)).then(
          function (r) {
            clearTimeout(tid);
            return r;
          },
          function (e) {
            clearTimeout(tid);
            throw e;
          }
        );
      }
      return Promise.resolve(fn(url, o));
    };
  }

  function getFetch() {
    if (typeof Scratch.fetch === "function") return withTimeout(Scratch.fetch);
    if (typeof fetch === "function") return withTimeout(fetch);
    return null;
  }

  function postForm(url, body) {
    const f = getFetch();
    if (!f) return Promise.reject(new Error("这个环境没有 fetch"));
    return Promise.resolve(
      f(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body,
      })
    )
      .then(function (res) {
        if (!res || res.ok === false)
          throw new Error("HTTP " + (res && res.status));
        return res.text();
      })
      .then(function (text) {
        if (!text) throw new Error("搜索接口返回空内容");
        try {
          return JSON.parse(text);
        } catch (e) {
          throw new Error("搜索返回的不是 JSON：" + text.slice(0, 80));
        }
      });
  }

  const SEARCH_TYPE_SONG = 1;
  const SEARCH_DEFAULT_LIMIT = 20;

  function normalizeCoverUrl(rawUrl, size) {
    const p = parsePicUrl(String(rawUrl || ""));
    if (!p) return "";
    return buildUrlSync(p.id, "p1", size);
  }

  function searchSongs(query, limit, offset) {
    const q = String(query || "").trim();
    if (!q) return Promise.reject(new Error("搜索词为空"));
    const n = Math.max(
      1,
      Math.min(100, parseInt(limit, 10) || SEARCH_DEFAULT_LIMIT)
    );
    const off = Math.max(0, parseInt(offset, 10) || 0);
    const src = currentSource();

    if (src.style === "vkeys") {
      const page = Math.floor(off / n) + 1;
      const url =
        src.base +
        src.music +
        "?word=" +
        encodeURIComponent(q) +
        "&num=" +
        n +
        "&page=" +
        page;
      const fv = getFetch();
      if (!fv) return Promise.reject(new Error("这个环境没有 fetch"));
      return Promise.resolve(fv(url, {}))
        .then(function (res) {
          if (!res || res.ok === false)
            throw new Error("HTTP " + (res && res.status));
          return res.text();
        })
        .then(function (text) {
          let json;
          try {
            json = JSON.parse(text || "{}");
          } catch (e) {
            throw new Error(
              "搜索返回的不是 JSON：" + String(text).slice(0, 80)
            );
          }
          if (json.code !== 200)
            throw new Error(json.message || "接口返回 code=" + json.code);
          const arr = Array.isArray(json.data)
            ? json.data
            : json.data
              ? [json.data]
              : [];

          const songs = arr.map(function (x) {
            const cp = parsePicUrl(String(x.cover || ""));
            return {
              id: String(x.id != null ? x.id : ""),
              name: decodeHtml(x.song || ""),
              artist: decodeHtml(x.singer || ""),
              artistId: "",
              album: decodeHtml(x.album || ""),
              albumId: "",
              picId: cp ? cp.id : "",
              cover: "",
              duration: "",
            };
          });
          const picIds = songs
            .map(function (s) {
              return s.picId;
            })
            .filter(Boolean);
          return Promise.all(
            picIds.map(function (pid) {
              return ensureToken(pid).catch(function () {
                return "";
              });
            })
          ).then(function () {
            songs.forEach(function (s) {
              if (s.picId && state.tokens[s.picId])
                s.cover = buildUrlSync(s.picId, "p1", 800);
            });
            state.lastSearch = {
              query: q,
              songs: songs,
              count: songs.length,
              offset: off,
            };
            state.status = "搜索「" + q + "」：返回 " + songs.length + " 首";
            return state.lastSearch;
          });
        });
    }

    if (src.searchParam === "keywords") {
      const url =
        src.base +
        src.search +
        "?keywords=" +
        encodeURIComponent(q) +
        "&type=" +
        SEARCH_TYPE_SONG +
        "&limit=" +
        n +
        "&offset=" +
        off;
      const f = getFetch();
      if (!f) return Promise.reject(new Error("这个环境没有 fetch"));
      return Promise.resolve(f(url, {}))
        .then(function (res) {
          if (!res || res.ok === false)
            throw new Error("HTTP " + (res && res.status));
          return res.text();
        })
        .then(function (text) {
          try {
            return JSON.parse(text || "{}");
          } catch (e) {
            throw new Error(
              "搜索返回的不是 JSON：" + String(text).slice(0, 80)
            );
          }
        })
        .then(handleSearchJson)
        .catch(rethrow);
    }
    const body =
      "s=" +
      encodeURIComponent(q) +
      "&type=" +
      SEARCH_TYPE_SONG +
      "&limit=" +
      n +
      "&offset=" +
      off +
      "&total=true";
    return postForm(srcUrl("search"), body).then(handleSearchJson);

    function rethrow(e) {
      throw e;
    }

    function handleSearchJson(json) {
      if (!json || (json.code != null && json.code !== 200)) {
        throw new Error("接口返回 code=" + (json && json.code));
      }
      const res = json.result || {};
      const raw = res.songs || [];
      const songs = raw.map(function (s) {
        const al = s.al || s.album || {};
        const ar = s.ar || s.artists || [];

        const picId =
          String(al.pic_str || al.picId_str || "") ||
          (String(al.picUrl || "").match(/\/(\d+)\.(?:jpe?g|png)/i) || [])[1] ||
          "";
        const dur = s.dt != null ? s.dt : s.duration;
        return {
          id: String(s.id != null ? s.id : ""),
          name: decodeHtml(s.name || ""),
          artist: ar
            .map(function (a) {
              return decodeHtml(a.name || "");
            })
            .join(" / "),
          artistId: ar[0] && ar[0].id != null ? String(ar[0].id) : "",
          album: decodeHtml(al.name || ""),
          albumId: al.id != null ? String(al.id) : "",
          picId: picId,
          cover: "",
          duration: dur != null ? String(dur) : "",
        };
      });

      const picIds = songs
        .map(function (s) {
          return s.picId;
        })
        .filter(Boolean);
      return Promise.all(
        picIds.map(function (pid) {
          return ensureToken(pid).catch(function () {
            return "";
          });
        })
      ).then(function () {
        songs.forEach(function (s) {
          if (s.picId && state.tokens[s.picId]) {
            s.cover = buildUrlSync(s.picId, "p1", 800);
          }
        });
        const cnt =
          res.songCount != null ? res.songCount : (res.songs || []).length;
        state.lastSearch = { query: q, songs: songs, count: cnt, offset: off };
        state.status =
          "搜索「" +
          q +
          "」：共 " +
          state.lastSearch.count +
          " 首，本次返回 " +
          songs.length +
          " 首";
        return state.lastSearch;
      });
    }
  }

  function searchResultAt(index, field) {
    const list = (state.lastSearch && state.lastSearch.songs) || [];
    const i = parseInt(index, 10);
    if (!(i >= 1 && i <= list.length)) return Promise.resolve("");
    const s = list[i - 1];
    const f = String(field || "cover");

    if (f === "id") return Promise.resolve(s.id);
    if (f === "name") return Promise.resolve(s.name);
    if (f === "artist") return Promise.resolve(s.artist);
    if (f === "album") return Promise.resolve(s.album);
    if (f === "albumId") return Promise.resolve(s.albumId);
    if (f === "artistId") return Promise.resolve(s.artistId);
    if (f === "duration") return Promise.resolve(s.duration || "");

    const needPic = f === "picId" || f === "cover";
    if (!needPic) return Promise.resolve("");

    const have = f === "picId" ? s.picId : s.cover;
    if (have) return Promise.resolve(have);

    if (!s.id) return Promise.resolve("");
    return requestSongDetail(s.id)
      .then(function (info) {
        s.picId = info.pic;
        return ensureToken(info.pic).then(function () {
          s.cover = buildUrlSync(info.pic, "p1", 800);
          return f === "picId" ? s.picId : s.cover;
        });
      })
      .catch(function () {
        return "";
      });
  }

  function searchCover(query) {
    const q = String(query || "").trim();
    if (!q) return Promise.reject(new Error("查询词为空"));
    const body =
      "s=" + encodeURIComponent(q) + "&type=1000&limit=1&total=true&offset=0";
    return postForm(srcUrl("search"), body).then(function (json) {
      const list = (json && json.result && json.result.playlists) || [];
      if (!list.length) throw new Error("没搜到歌单：" + q);
      const first = list[0];
      const url = normalizeCoverUrl(
        String(first.coverImgUrl || "").split("?")[0],
        DEFAULT_SIZE
      );
      if (!url) throw new Error("搜索结果里没有可识别的封面直链");
      state.result = url;
      const picId =
        (String(first.coverImgUrl || "").match(/\/(\d+)\.(?:jpe?g|png)/i) ||
          [])[1] || "";
      state.status =
        "命中：" + decodeHtml(first.name) + "（图片 ID " + picId + "）";
      return url;
    });
  }

  function requestSongDetail(songId) {
    const id = String(songId).trim();
    if (!/^\d{3,}$/.test(id)) {
      return Promise.reject(new Error("歌曲 ID 不合法：" + songId));
    }
    if (state.songs[id]) return Promise.resolve(state.songs[id]);

    const srcc = currentSource();

    if (srcc.style === "vkeys") {
      const vu =
        srcc.base + srcc.music + "?word=" + encodeURIComponent(id) + "&num=20";
      const fv = getFetch();
      if (!fv) return Promise.reject(new Error("这个环境没有 fetch"));
      return Promise.resolve(fv(vu, {}))
        .then(function (res) {
          if (!res || res.ok === false)
            throw new Error("接口返回 HTTP " + (res && res.status));
          return res.text();
        })
        .then(function (text) {
          let json;
          try {
            json = JSON.parse(text || "{}");
          } catch (e) {
            throw new Error("返回的不是 JSON：" + String(text).slice(0, 80));
          }
          if (json.code !== 200)
            throw new Error(json.message || "接口返回 code=" + json.code);
          const arr = Array.isArray(json.data)
            ? json.data
            : json.data
              ? [json.data]
              : [];

          const x = arr.find(function (it) {
            return it && String(it.id) === id;
          });
          if (!x)
            throw new Error(
              "落月按 id 查不到这首歌的详情（这个源只能用关键词搜索）"
            );
          const cp = parsePicUrl(String(x.cover || ""));
          const info = {
            id: id,
            name: decodeHtml(x.song || ""),
            artist: decodeHtml(x.singer || ""),
            artistId: "",
            album: decodeHtml(x.album || ""),
            albumId: "",
            pic: cp ? cp.id : "",
            mvId: "",
          };
          state.songs[id] = info;
          return info;
        });
    }

    const url = songDetailUrl(id);
    const f = getFetch();
    if (!f) return Promise.reject(new Error("这个环境没有 fetch"));

    return Promise.resolve(
      f(url, {
        headers: { Referer: "https://music.163.com/" },
        credentials: "omit",
      })
    )
      .then(function (res) {
        if (!res || res.ok === false) {
          throw new Error("HTTP " + (res && res.status));
        }
        return res.text();
      })
      .then(function (text) {
        if (!text)
          throw new Error(
            "接口返回空内容（weapi 版 GET 会这样，本扩展用的是 /api/ 版）"
          );
        let json;
        try {
          json = JSON.parse(text);
        } catch (e) {
          throw new Error("返回的不是 JSON：" + text.slice(0, 80));
        }
        const song = json && json.songs && json.songs[0];
        if (!song) throw new Error("查不到这首歌（id=" + id + "）");

        const album = song.album || song.al || {};
        const artists = song.artists || song.ar || [];
        const art = artists[0] || {};

        const pic = String(album.picId_str || album.pic_str || album.pic || "");
        if (!pic) throw new Error("这首歌没有封面");
        const mvRaw = song.mvid != null ? song.mvid : song.mv;
        const info = {
          id: id,
          name: song.name || "",
          artist: artists
            .map(function (a) {
              return a.name;
            })
            .join(" / "),
          artistId: art.id != null ? String(art.id) : "",
          album: album.name || "",
          albumId: album.id != null ? String(album.id) : "",
          pic: pic,
          mvId: mvRaw != null && String(mvRaw) !== "0" ? String(mvRaw) : "",
        };
        state.songs[id] = info;
        return info;
      });
  }

  const MV_QUALITIES = ["240", "480", "720", "1080"];

  function pickMvUrl(brs, quality) {
    const want =
      MV_QUALITIES.indexOf(String(quality)) >= 0 ? String(quality) : "720";
    const order = MV_QUALITIES.slice().sort(function (a, b) {
      const d =
        Math.abs(MV_QUALITIES.indexOf(a) - MV_QUALITIES.indexOf(want)) -
        Math.abs(MV_QUALITIES.indexOf(b) - MV_QUALITIES.indexOf(want));
      return d;
    });
    for (const q of order) {
      if (brs && brs[q])
        return {
          quality: q,
          url: String(brs[q]).replace(/^http:\/\//i, "https://"),
        };
    }
    return null;
  }

  function mvCoverOnly(mvId) {
    return getMvDetail(mvId)
      .then(function (mv) {
        if (!mv.cover) throw new Error("这个 MV 没有封面");
        state.lastUrl = mv.cover;
        if (mv.coverPicId) state.lastId = mv.coverPicId;
        state.status = "命中 MV《" + mv.name + "》封面";
        return mv.cover;
      })
      .catch(function (e) {
        state.status = "MV 封面不可用：" + e.message;
        return "";
      });
  }

  function getMvDetail(mvId) {
    const id = String(mvId == null ? "" : mvId).trim();
    if (!/^\d{3,}$/.test(id))
      return Promise.reject(new Error("MV ID 不合法：" + mvId));
    if (state.mvs[id]) return Promise.resolve(state.mvs[id]);

    const url = mvDetailUrl(id);
    const f = getFetch();
    if (!f) return Promise.reject(new Error("这个环境没有 fetch"));

    return Promise.resolve(
      f(url, { headers: { Referer: "https://music.163.com/" } })
    )
      .then(function (res) {
        if (!res || res.ok === false)
          throw new Error("HTTP " + (res && res.status));
        return res.text();
      })
      .then(function (text) {
        if (!text) throw new Error("MV 接口返回空内容");
        let json;
        try {
          json = JSON.parse(text);
        } catch (e) {
          throw new Error("MV 返回的不是 JSON：" + text.slice(0, 80));
        }
        if (json.code != null && json.code !== 200) {
          throw new Error(
            "接口返回 code=" +
              json.code +
              (json.message ? "：" + json.message : "")
          );
        }
        const d = json.data || {};
        const coverRaw = String(d.cover || "");
        const cp = parsePicUrl(coverRaw);

        const cover = cp
          ? "https://" +
            cp.host +
            ".music.126.net/" +
            cp.token +
            "/" +
            cp.id +
            ".jpg"
          : coverRaw.replace(/^http:/, "https:");

        let brs = d.brs || {};
        const qualities = [];
        if (Array.isArray(brs)) {
          brs = {};
          (d.brs || []).forEach(function (item) {
            const q = String((item && (item.br || item.quality)) || "");
            if (!q) return;
            qualities.push(q);
            brs[q] = "";
          });
        }

        const info = {
          id: id,
          name: decodeHtml(d.name || ""),
          artist: decodeHtml(d.artistName || ""),
          cover: cover,
          coverPicId: cp ? cp.id : "",
          duration: d.duration != null ? String(d.duration) : "",
          playCount: d.playCount != null ? String(d.playCount) : "",
          desc: decodeHtml(d.desc || ""),
          brs: brs,
          hasDirectUrl: !Array.isArray(d.brs),
        };
        state.mvs[id] = info;
        return info;
      });
  }

  const PLACEHOLDER_PICS = {
    5639395138885805: "默认歌手剪影",
  };

  function isPlaceholderPic(picId) {
    const p = String(picId || "");
    return (
      p === "0" ||
      p === "" ||
      Object.prototype.hasOwnProperty.call(PLACEHOLDER_PICS, p)
    );
  }

  function getArtistAvatar(artistId) {
    const id = String(artistId == null ? "" : artistId).trim();
    if (!/^\d+$/.test(id) || id === "0") {
      return Promise.reject(new Error("歌手 ID 不合法：" + artistId));
    }
    if (state.artists[id]) return Promise.resolve(state.artists[id]);
    const url = artistDetailUrl(id);
    const f = getFetch();
    if (!f) return Promise.reject(new Error("这个环境没有 fetch"));
    return Promise.resolve(
      f(url, { headers: { Referer: "https://music.163.com/" } })
    )
      .then(function (res) {
        if (!res || res.ok === false)
          throw new Error("HTTP " + (res && res.status));
        return res.text();
      })
      .then(function (text) {
        if (!text) throw new Error("歌手接口返回空内容");
        let json;
        try {
          json = JSON.parse(text);
        } catch (e) {
          throw new Error("歌手返回的不是 JSON：" + text.slice(0, 80));
        }

        const ar =
          (json && json.data && json.data.artist) ||
          (json && json.artist) ||
          null;
        if (!ar) throw new Error("查不到歌手（id=" + id + "）");

        let pic = String(ar.picId_str || ar.picId || "");
        if (!pic && ar.cover) {
          const parsed = parsePicUrl(String(ar.cover));
          if (parsed) pic = parsed.id;
        }
        if (isPlaceholderPic(pic))
          throw new Error("该歌手没有头像（picId=" + (pic || "空") + "）");
        const info = { id: id, name: ar.name || "", pic: pic };
        state.artists[id] = info;
        return info;
      });
  }

  function normSongId(songId) {
    const id = String(songId == null ? "" : songId).trim();
    return /^\d{3,}$/.test(id) ? id : "";
  }

  function friendlyError(e) {
    const msg = String((e && e.message) || e || "");
    if (
      /fetch failed|Failed to fetch|NetworkError|ECONNREFUSED|ENOTFOUND/i.test(
        msg
      )
    ) {
      return "连不上接口源（检查网络，或换个源）";
    }
    if (/timeout|timed out|aborted/i.test(msg))
      return "接口源响应超时（可以换个源，或稍后再试）";
    if (/Cannot read propert/i.test(msg))
      return "接口返回的数据不完整（这首歌可能没有资源）";
    if (/HTTP 5\d\d/.test(msg)) return "接口源暂时出错（稍后再试，或换个源）";
    return msg || "未知错误";
  }

  function storeMedia(id, url) {
    const clean = String(url || "").replace(/[\s]+/g, "");
    if (!clean) throw new Error("音源链接为空");
    const fmt = (
      (clean.match(/\.(mp3|flac|m4a|wav|aac|ogg)(?:\?|$)/i) || [])[1] || ""
    ).toLowerCase();
    state.media[id] = clean;
    state.mediaExt[id] = fmt;
    state.lastMediaFormat = fmt;
    return clean;
  }

  function getLyric(songId) {
    const id = normSongId(songId);
    if (!id) return Promise.reject(new Error("歌曲 ID 不合法：" + songId));
    if (state.lyrics[id]) return Promise.resolve(state.lyrics[id]);

    const url = lyricUrl(id);
    const f = getFetch();
    if (!f) return Promise.reject(new Error("这个环境没有 fetch"));

    return Promise.resolve(
      f(url, { headers: { Referer: "https://music.163.com/" } })
    )
      .then(function (res) {
        if (!res || res.ok === false)
          throw new Error("HTTP " + (res && res.status));
        return res.text();
      })
      .then(function (text) {
        if (!text) throw new Error("歌词接口返回空内容");
        let json;
        try {
          json = JSON.parse(text);
        } catch (e) {
          throw new Error("歌词返回的不是 JSON：" + text.slice(0, 80));
        }

        const lrc =
          (json && json.lrc && json.lrc.lyric) ||
          (json && json.data && typeof json.data.lrc === "string"
            ? json.data.lrc
            : "") ||
          "";
        const tlyric =
          (json && json.tlyric && json.tlyric.lyric) ||
          (json && json.data && typeof json.data.tlyric === "string"
            ? json.data.tlyric
            : "") ||
          "";
        const info = {
          lrc: lrc,
          tlyric: tlyric,
          plain: lrc
            .split(/\r\n|\r|\n/)
            .map(function (line) {
              return line.replace(/^\s*(\[[^\]]*\])+\s*/, "");
            })
            .filter(function (line) {
              return line.trim() !== "";
            })
            .join("\n"),
          noLyric: !lrc,
        };
        if (!lrc) throw new Error("这首歌没有歌词");
        state.lyrics[id] = info;
        return info;
      });
  }

  function getMediaUrl(songId) {
    const id = normSongId(songId);
    if (!id) return Promise.reject(new Error("歌曲 ID 不合法：" + songId));
    if (state.media[id]) return Promise.resolve(state.media[id]);

    const src = currentSource();
    const f = getFetch();
    if (!f) return Promise.reject(new Error("这个环境没有 fetch"));

    if (src.style === "vkeys") {
      return Promise.reject(
        new Error(
          "落月源只做搜索，不提供音源。先在这里搜到歌，再切到「ncm」或「网易云官方」取音源"
        )
      );
    }

    if (src.style === "luo") {
      const tryOne = function (path) {
        const u = src.base + path + "?id=" + encodeURIComponent(id);
        return Promise.resolve(f(u, {}))
          .then(function (res) {
            if (!res) throw new Error("请求没有响应");
            if (!res.ok) {
              throw new Error(
                res.status >= 500
                  ? "这首歌匹配不到音源"
                  : "接口返回 HTTP " + res.status
              );
            }
            return res.text();
          })
          .then(function (text) {
            let json;
            try {
              json = JSON.parse(text || "{}");
            } catch (e) {
              throw new Error("音源接口返回的不是 JSON：" + text.slice(0, 80));
            }

            if (json.code != null && json.code !== 200) {
              const msg = String(
                json.msg || json.message || "接口返回 code=" + json.code
              );
              throw new Error(
                /Cannot read properties/i.test(msg) ? "这首歌匹配不到音源" : msg
              );
            }
            const d = json.data;
            let url = "";

            if (typeof d === "string") url = d;
            else if (Array.isArray(d)) {
              const first = d[0] || {};
              url = first.url ? String(first.url) : "";
              if (!url && first.code === 404)
                throw new Error("这首歌没有可播放的音源（版权/试听限制）");
            } else if (d && d.url) url = String(d.url);
            if (!url)
              throw new Error(
                "这首歌没有可播放的音源（版权/试听限制或需要登录）"
              );
            return url;
          });
      };

      const matchPath =
        state.matchEnabled !== false && src.mediaMatch ? src.mediaMatch : null;

      if (src.matchOnly && matchPath) {
        return tryOne(matchPath).then(storeMedia.bind(null, id));
      }

      if (matchPath) {
        return tryOne(matchPath)
          .then(storeMedia.bind(null, id))
          .catch(function (matchErr) {
            return tryOne(src.media)
              .then(storeMedia.bind(null, id))
              .catch(function (plainErr) {
                throw new Error(
                  "匹配失败（" +
                    matchErr.message +
                    "），普通音源也失败（" +
                    plainErr.message +
                    "）"
                );
              });
          });
      }
      return tryOne(src.media).then(storeMedia.bind(null, id));
    }

    const outer =
      src.base + src.media + "?id=" + encodeURIComponent(id) + ".mp3";
    return Promise.resolve(
      f(outer, { headers: { Referer: "https://music.163.com/" } })
    ).then(function (res) {
      if (!res) throw new Error("请求失败");
      const finalUrl = String(res.url || "");
      const type = String(
        (res.headers && res.headers.get && res.headers.get("content-type")) ||
          ""
      );
      if (!finalUrl) throw new Error("拿不到最终地址");
      if (/\/404(?:\?|$)/.test(finalUrl) || finalUrl === outer) {
        throw new Error("这首歌没有可播放的音源（版权/试听限制或需要登录）");
      }
      if (
        !/\.mp3(?:\?|$)/i.test(finalUrl) &&
        type.indexOf("audio") < 0 &&
        type.indexOf("octet-stream") < 0
      ) {
        throw new Error("返回的不是音频：" + (type || finalUrl.slice(0, 60)));
      }

      const clean = finalUrl.replace(/[\s]+/g, "");
      state.media[id] = clean;
      return clean;
    });
  }

  const EXT = {
    getHostItems() {
      return [
        { text: "p1", value: "p1" },
        { text: "p2", value: "p2" },
        { text: "p3", value: "p3" },
        { text: "p4", value: "p4" },
      ];
    },

    getUrlPartItems() {
      return [
        {
          text: Scratch.translate({
            default: "image ID",
            description: "图片 ID",
          }),
          value: "id",
        },
        {
          text: Scratch.translate({
            default: "encryption key",
            description: "加密 key",
          }),
          value: "token",
        },
        {
          text: Scratch.translate({ default: "host", description: "主机" }),
          value: "host",
        },
        {
          text: Scratch.translate({
            default: "size param",
            description: "尺寸参数",
          }),
          value: "param",
        },
      ];
    },

    getMvFieldItems() {
      return [
        { text: Scratch.translate("MV ID"), value: "id" },
        {
          text: Scratch.translate({
            default: "720p video URL",
            description: "720p 视频直链",
          }),
          value: "video720",
        },
        {
          text: Scratch.translate({
            default: "1080p video URL",
            description: "1080p 视频直链",
          }),
          value: "video1080",
        },
        {
          text: Scratch.translate({
            default: "480p video URL",
            description: "480p 视频直链",
          }),
          value: "video480",
        },
        {
          text: Scratch.translate({
            default: "240p video URL",
            description: "240p 视频直链",
          }),
          value: "video240",
        },
        {
          text: Scratch.translate({
            default: "available qualities (JSON)",
            description: "可用清晰度 JSON",
          }),
          value: "qualitiesJson",
        },
        {
          text: Scratch.translate({
            default: "duration (ms)",
            description: "时长（毫秒）",
          }),
          value: "duration",
        },
        {
          text: Scratch.translate({
            default: "cover URL",
            description: "封面直链",
          }),
          value: "cover",
        },
        {
          text: Scratch.translate({ default: "name", description: "名称" }),
          value: "name",
        },
        {
          text: Scratch.translate({ default: "artist", description: "歌手" }),
          value: "artist",
        },
      ];
    },

    getSongField2Items() {
      return [
        {
          text: Scratch.translate({
            default: "song name",
            description: "歌名",
          }),
          value: "name",
        },
        {
          text: Scratch.translate({ default: "artist", description: "歌手" }),
          value: "artist",
        },
        {
          text: Scratch.translate({
            default: "artist ID",
            description: "歌手 ID",
          }),
          value: "artistId",
        },
        {
          text: Scratch.translate({
            default: "album name",
            description: "专辑名",
          }),
          value: "album",
        },
        {
          text: Scratch.translate({
            default: "album ID",
            description: "专辑 ID",
          }),
          value: "albumId",
        },
        {
          text: Scratch.translate({
            default: "cover image ID",
            description: "封面图片 ID",
          }),
          value: "pic",
        },
        {
          text: Scratch.translate({
            default: "cover URL",
            description: "封面直链",
          }),
          value: "cover",
        },
        {
          text: Scratch.translate({
            default: "artist avatar URL",
            description: "歌手头像直链",
          }),
          value: "avatar",
        },
        {
          text: Scratch.translate({
            default: "LRC lyrics",
            description: "LRC 歌词",
          }),
          value: "lrc",
        },
        {
          text: Scratch.translate({
            default: "plain lyrics",
            description: "纯歌词",
          }),
          value: "plainLyric",
        },
        {
          text: Scratch.translate({
            default: "translated lyrics",
            description: "翻译歌词",
          }),
          value: "transLyric",
        },
        {
          text: Scratch.translate({
            default: "lyric status",
            description: "歌词状态",
          }),
          value: "lyricStatus",
        },
        {
          text: Scratch.translate({
            default: "audio URL",
            description: "音源直链",
          }),
          value: "media",
        },
        { text: Scratch.translate("MV ID"), value: "mvId" },
        {
          text: Scratch.translate({
            default: "everything (JSON)",
            description: "全部（JSON）",
          }),
          value: "json",
        },
      ];
    },

    getSongMvFieldItems() {
      return [
        { text: Scratch.translate("ID"), value: "id" },
        {
          text: Scratch.translate({
            default: "720p video URL",
            description: "720p 视频直链",
          }),
          value: "video720",
        },
        {
          text: Scratch.translate({
            default: "1080p video URL",
            description: "1080p 视频直链",
          }),
          value: "video1080",
        },
        {
          text: Scratch.translate({
            default: "480p video URL",
            description: "480p 视频直链",
          }),
          value: "video480",
        },
        {
          text: Scratch.translate({
            default: "240p video URL",
            description: "240p 视频直链",
          }),
          value: "video240",
        },
        {
          text: Scratch.translate({
            default: "available qualities (JSON)",
            description: "可用清晰度 JSON",
          }),
          value: "qualitiesJson",
        },
        {
          text: Scratch.translate({
            default: "duration (ms)",
            description: "时长（毫秒）",
          }),
          value: "duration",
        },
        {
          text: Scratch.translate({
            default: "cover URL",
            description: "封面直链",
          }),
          value: "cover",
        },
        {
          text: Scratch.translate({ default: "name", description: "名称" }),
          value: "name",
        },
        {
          text: Scratch.translate({ default: "artist", description: "歌手" }),
          value: "artist",
        },
      ];
    },

    getSearchFieldItems() {
      return [
        {
          text: Scratch.translate({
            default: "song name",
            description: "歌名",
          }),
          value: "name",
        },
        {
          text: Scratch.translate({ default: "artist", description: "歌手" }),
          value: "artist",
        },
        {
          text: Scratch.translate({
            default: "artist ID",
            description: "歌手 ID",
          }),
          value: "artistId",
        },
        {
          text: Scratch.translate({
            default: "cover URL",
            description: "封面直链",
          }),
          value: "cover",
        },
        {
          text: Scratch.translate({
            default: "song ID",
            description: "歌曲 ID",
          }),
          value: "id",
        },
        {
          text: Scratch.translate({
            default: "album name",
            description: "专辑名",
          }),
          value: "album",
        },
        {
          text: Scratch.translate({
            default: "album ID",
            description: "专辑 ID",
          }),
          value: "albumId",
        },
        {
          text: Scratch.translate({
            default: "cover image ID",
            description: "封面图片 ID",
          }),
          value: "picId",
        },
        {
          text: Scratch.translate({
            default: "duration (ms)",
            description: "时长（毫秒）",
          }),
          value: "duration",
        },
      ];
    },

    getCacheWhichItems() {
      return [
        {
          text: Scratch.translate({ default: "all", description: "全部" }),
          value: "all",
        },
        {
          text: Scratch.translate({
            default: "image token",
            description: "图片 token",
          }),
          value: "tokens",
        },
        {
          text: Scratch.translate({
            default: "song details",
            description: "歌曲详情",
          }),
          value: "songs",
        },
        {
          text: Scratch.translate({ default: "lyrics", description: "歌词" }),
          value: "lyrics",
        },
        {
          text: Scratch.translate({ default: "audio", description: "音源" }),
          value: "media",
        },
        {
          text: Scratch.translate({
            default: "artist avatar",
            description: "歌手头像",
          }),
          value: "artists",
        },
        { text: Scratch.translate("MV"), value: "mvs" },
        {
          text: Scratch.translate({
            default: "search results",
            description: "搜索结果",
          }),
          value: "lastSearch",
        },
      ];
    },

    getMatchItems() {
      return [
        {
          text: Scratch.translate({ default: "on", description: "开启" }),
          value: "on",
        },
        {
          text: Scratch.translate({ default: "off", description: "关闭" }),
          value: "off",
        },
      ];
    },

    getSourceItems() {
      return [
        {
          text: Scratch.translate({
            default: "3000 · Enhanced 4.29.9 (http, not recommended)",
            description: "3000 · Enhanced 4.29.9（http，不推荐）",
          }),
          value: "3000",
        },
        {
          text: Scratch.translate({
            default: "ncm · Enhanced 4.41.1 (https, recommended)",
            description: "ncm · Enhanced 4.41.1（https，推荐）",
          }),
          value: "ncm",
        },
        {
          text: Scratch.translate({
            default: "LuoYue · api.vkeys.cn (search only)",
            description: "落月 · api.vkeys.cn（只能搜索）",
          }),
          value: "vkeys",
        },
        {
          text: Scratch.translate({
            default: "NetEase official (needs no-CORS env)",
            description: "网易云官方（需免 CORS 环境）",
          }),
          value: "official",
        },
      ];
    },

    getSettingItems() {
      return [
        {
          text: Scratch.translate({
            default: "status / error",
            description: "状态 / 错误",
          }),
          value: "status",
        },
        {
          text: Scratch.translate({
            default: "previous result",
            description: "上一次结果",
          }),
          value: "result",
        },
      ];
    },

    getLastItems() {
      return [
        {
          text: Scratch.translate({
            default: "image URL",
            description: "图片直链",
          }),
          value: "url",
        },
        {
          text: Scratch.translate({
            default: "image ID",
            description: "图片 ID",
          }),
          value: "id",
        },
        {
          text: Scratch.translate({
            default: "status / error",
            description: "状态 / 错误",
          }),
          value: "status",
        },
      ];
    },

    picToken(args) {
      const id = normalizePicId(args.ID);
      if (!id) return "";
      if (state.tokens[id]) return state.tokens[id];

      ensureToken(id).catch(function (e) {
        state.status = "算 key 失败：" + e.message;
      });
      return "";
    },

    async picTokenAsync(args) {
      const id = normalizePicId(args.ID);
      if (!id) {
        state.status = "图片 ID 不合法：" + args.ID;
        return "";
      }
      try {
        return await ensureToken(id);
      } catch (e) {
        state.status = "算 key 失败：" + e.message;
        return "";
      }
    },

    buildUrl(args) {
      const id = normalizePicId(args.ID);
      if (!id) {
        state.status = "图片 ID 不合法：" + args.ID;
        return "";
      }
      if (!state.tokens[id]) {
        ensureToken(id).catch(function (e) {
          state.status = "算 key 失败：" + e.message;
        });
        return "";
      }
      const url = buildUrlSync(id, args.HOST, args.SIZE);
      state.lastUrl = url;
      state.lastId = id;
      return url;
    },

    async buildUrlAsync(args) {
      const id = normalizePicId(args.ID);
      if (!id) {
        state.status = "图片 ID 不合法：" + args.ID;
        return "";
      }
      try {
        await ensureToken(id);
        const url = buildUrlSync(id, args.HOST, args.SIZE);
        state.lastUrl = url;
        state.lastId = id;
        return url;
      } catch (e) {
        state.status = "拼直链失败：" + e.message;
        return "";
      }
    },

    buildUrlRandomHost(args) {
      const host = HOSTS[Math.floor(Math.random() * HOSTS.length)];
      return EXT.buildUrlAsync({ ID: args.ID, HOST: host, SIZE: args.SIZE });
    },

    parseUrl(args) {
      const p = parsePicUrl(args.URL);
      if (!p) return "";
      const what = String(args.WHAT || "id");
      if (what === "token") return p.token;
      if (what === "host") return p.host;
      if (what === "param") return p.param;
      return p.id;
    },

    async checkUrl(args) {
      const p = parsePicUrl(args.URL);
      if (!p) return "不是网易云图片直链";
      try {
        const expected = await picTokenAsync(p.id);
        return expected === p.token
          ? "对得上"
          : "对不上（应为 " + expected + "）";
      } catch (e) {
        return "算不出：" + e.message;
      }
    },

    async setImage(args) {
      state.status = "";
      const id = normalizePicId(args.ID);
      if (!id) {
        state.status = "图片 ID 不合法：" + args.ID;
        return;
      }
      try {
        await ensureToken(id);
        const url = buildUrlSync(id, "p1", args.SIZE);
        await applyImage(url);
        state.lastUrl = url;
        state.lastId = id;
        state.status = "已换成图片 " + id;
      } catch (e) {
        state.status = "换造型失败：" + e.message;
      }
    },

    async setImageUrl(args) {
      state.status = "";
      const p = parsePicUrl(args.URL);
      if (!p) {
        state.status = "不是网易云图片直链：" + args.URL;
        return;
      }
      let url = p.raw;
      if (/^http:\/\//i.test(url)) url = url.replace(/^http:\/\//i, "https://");
      else if (/^\/\//.test(url)) url = "https:" + url;
      try {
        await applyImage(url);
        state.lastUrl = url;
        state.lastId = p.id;
        state.status = "已换成图片 " + p.id;
      } catch (e) {
        state.status = "换造型失败：" + e.message;
      }
    },

    setImageFromText(args) {
      const text = String(args.TEXT || "").trim();
      const p = parsePicUrl(text);
      if (p) return EXT.setImageUrl({ URL: text });
      const id = normalizePicId(text);
      if (id) return EXT.setImage({ ID: id, SIZE: String(DEFAULT_SIZE) });
      state.status = "没从这段文字里认出图片：" + text.slice(0, 80);
      return;
    },

    async artistAvatarUrl(args) {
      try {
        const info = await getArtistAvatar(args.ARTIST);
        await ensureToken(info.pic);
        const url = buildUrlSync(info.pic, "p1", args.SIZE);
        state.lastUrl = url;
        state.lastId = info.pic;
        state.status =
          "命中歌手《" + info.name + "》头像（图片 ID " + info.pic + "）";
        return url;
      } catch (e) {
        state.status = "歌手头像不可用：" + e.message;
        return "";
      }
    },

    async songArtistAvatarUrl(args) {
      try {
        const info = await requestSongDetail(args.SONG);
        if (!info.artistId || info.artistId === "0") {
          state.status = "歌曲没有可识别的歌手 ID";
          return "";
        }
        return EXT.artistAvatarUrl({ ARTIST: info.artistId, SIZE: args.SIZE });
      } catch (e) {
        state.status = "歌手头像不可用：" + e.message;
        return "";
      }
    },

    async songCoverUrl(args) {
      state.status = "";
      try {
        const info = await requestSongDetail(args.SONG);
        await ensureToken(info.pic);
        const url = buildUrlSync(info.pic, "p1", args.SIZE);
        state.lastUrl = url;
        state.lastId = info.pic;
        state.status =
          "命中《" +
          info.name +
          "》" +
          (info.artist ? " · " + info.artist : "") +
          "（图片 ID " +
          info.pic +
          "）";
        return url;
      } catch (e) {
        state.status = "查歌失败：" + e.message;
        return "";
      }
    },

    async setSongCover(args) {
      const url = await EXT.songCoverUrl({ SONG: args.SONG, SIZE: args.SIZE });
      if (!url) return;
      try {
        await applyImage(url);
        state.status = "已换成歌曲封面：" + url;
      } catch (e) {
        state.status = "换造型失败：" + e.message;
      }
    },

    setSongCover800(args) {
      return EXT.setSongCover({ SONG: args.SONG, SIZE: "800" });
    },

    async songField(args) {
      const what = String(args.WHAT || "name");
      const id = String(args.SONG == null ? "" : args.SONG).trim();
      try {
        if (
          what === "lrc" ||
          what === "plainLyric" ||
          what === "transLyric" ||
          what === "lyricStatus"
        ) {
          const ly = await getLyric(id);
          if (what === "plainLyric") return ly.plain;
          if (what === "transLyric") return ly.tlyric;
          if (what === "lyricStatus") {
            return (
              "\u5df2\u62ff\u5230\u6b4c\u8bcd\uff08LRC " +
              ly.lrc.length +
              " \u5b57\u7b26\uff0c\u7eaf\u6b4c\u8bcd " +
              ly.plain.length +
              " \u5b57\u7b26\uff09"
            );
          }
          return ly.lrc;
        }
        if (what === "media") return await getMediaUrl(id);
        if (what === "json") return await EXT.songFull({ SONG: args.SONG });

        const info = await requestSongDetail(id);
        if (what === "name") return info.name;
        if (what === "artist") return info.artist;
        if (what === "artistId") return info.artistId;
        if (what === "album") return info.album;
        if (what === "albumId") return info.albumId;
        if (what === "pic") return info.pic;
        if (what === "mvId") return info.mvId;
        if (what === "cover") {
          await ensureToken(info.pic);
          const url = buildUrlSync(info.pic, "p1", 800);
          state.lastUrl = url;
          state.lastId = info.pic;
          state.status =
            "\u547d\u4e2d\u300a" +
            info.name +
            "\u300b" +
            (info.artist ? " \u00b7 " + info.artist : "") +
            "\uff08\u56fe\u7247 ID " +
            info.pic +
            "\uff09";
          return url;
        }
        if (what === "avatar") {
          if (!info.artistId || info.artistId === "0") {
            state.status =
              "\u6b4c\u66f2\u6ca1\u6709\u53ef\u8bc6\u522b\u7684\u6b4c\u624b ID";
            return "";
          }
          return await EXT.artistAvatarUrl({
            ARTIST: info.artistId,
            SIZE: "800",
          });
        }
        throw new Error("\u672a\u77e5\u5b57\u6bb5\uff1a" + what);
      } catch (e) {
        const isMedia = what === "media";
        const isLyric =
          what === "lrc" || what === "plainLyric" || what === "transLyric";
        state.status =
          (isMedia ? "音源不可用：" : isLyric ? "查歌词失败：" : "查歌失败：") +
          friendlyError(e);
        return "";
      }
    },

    async mvField(args) {
      const what = String(args.WHAT || "video720");
      try {
        const mv = await getMvDetail(args.MV);
        if (what === "id") return mv.id;
        if (what === "name") return mv.name;
        if (what === "artist") return mv.artist;
        if (what === "cover") {
          state.lastUrl = mv.cover;
          if (mv.coverPicId) state.lastId = mv.coverPicId;
          return mv.cover;
        }
        if (what === "duration") return mv.duration;

        const src = currentSource();

        if (src.mvUrl) {
          if (what === "qualitiesJson") {
            const out = {};
            const known = Object.keys(mv.brs || {}).length
              ? Object.keys(mv.brs).sort(function (a, b) {
                  return a - b;
                })
              : MV_QUALITIES.slice();
            const jobs = known.map(function (q) {
              const cacheKey = mv.id + ":" + q;
              if (state.mvUrls[cacheKey])
                return Promise.resolve([q, state.mvUrls[cacheKey]]);
              return fetchJsonField(mvUrlUrl(mv.id, q), function (j) {
                return j && j.data && j.data.url;
              })
                .then(function (url) {
                  const clean = url
                    ? String(url).replace(/^http:\/\//i, "https://")
                    : "";
                  if (clean) state.mvUrls[cacheKey] = clean;
                  return [q, clean];
                })
                .catch(function () {
                  return [q, ""];
                });
            });
            const pairs = await Promise.all(jobs);
            pairs.forEach(function (p) {
              out[p[0]] = p[1];
            });
            return JSON.stringify(out);
          }
          const m = /^video(\d+)$/.exec(what);
          if (m) {
            const cacheKey = mv.id + ":" + m[1];
            if (state.mvUrls[cacheKey]) {
              state.lastUrl = state.mvUrls[cacheKey];
              return state.mvUrls[cacheKey];
            }
            const u = mvUrlUrl(mv.id, m[1]);
            const url = await fetchJsonField(u, function (j) {
              return j && j.data && j.data.url;
            });
            if (!url) throw new Error("这个清晰度没有直链");
            const clean = String(url).replace(/^http:\/\//i, "https://");
            state.mvUrls[cacheKey] = clean;
            state.lastUrl = clean;
            state.status = "命中 MV《" + mv.name + "》" + m[1] + "p";
            return clean;
          }
          throw new Error("未知字段：" + what);
        }

        if (what === "qualitiesJson") {
          const out = {};
          MV_QUALITIES.forEach(function (q) {
            out[q] =
              mv.brs && mv.brs[q]
                ? String(mv.brs[q]).replace(/^http:\/\//i, "https://")
                : "";
          });
          return JSON.stringify(out);
        }
        const m = /^video(\d+)$/.exec(what);
        if (m) {
          const picked = pickMvUrl(mv.brs, m[1]);
          if (!picked) throw new Error("这个 MV 没有可下载的清晰度");
          state.lastUrl = picked.url;
          state.status = "命中 MV《" + mv.name + "》" + picked.quality + "p";
          return picked.url;
        }
        throw new Error("未知字段：" + what);
      } catch (e) {
        state.status = "MV 不可用：" + e.message;
        return "";
      }
    },

    async setMvCover(args) {
      const url = await mvCoverOnly(args.MV);
      if (!url) return;
      try {
        await applyImage(url);
        state.status = "已换成 MV 封面：" + url;
      } catch (e) {
        state.status = "换造型失败：" + e.message;
      }
    },

    async songFull(args) {
      const out = {
        id: String(args.SONG || ""),
        name: "",
        artist: "",
        album: "",
        albumId: "",
        cover: "",
        media: "",
        lrc: "",
        mvId: "",
      };
      try {
        const info = await requestSongDetail(args.SONG);
        out.name = info.name;
        out.artist = info.artist;
        out.album = info.album;
        out.albumId = info.albumId;
        out.mvId = info.mvId;
        await ensureToken(info.pic);
        out.cover = buildUrlSync(info.pic, "p1", "800");
      } catch (e) {
        state.status = "查歌失败：" + e.message;
        return JSON.stringify(out);
      }
      try {
        out.media = await getMediaUrl(args.SONG);
      } catch (e) {
        out.media = "";
      }
      try {
        out.lrc = (await getLyric(args.SONG)).lrc;
      } catch (e) {
        out.lrc = "";
      }
      return JSON.stringify(out);
    },

    async songMvField(args) {
      const src = currentSource();
      if (!src.mvDetail) {
        state.status = "MV 不可用：当前源（" + src.label + "）不支持 MV";
        return "";
      }
      try {
        const info = await requestSongDetail(args.SONG);
        if (!info.mvId) {
          state.status = "这首歌没有 MV";
          return "";
        }
        return await EXT.mvField({ MV: info.mvId, WHAT: args.WHAT });
      } catch (e) {
        state.status = "MV 不可用：" + friendlyError(e);
        return "";
      }
    },

    async songMvVideo720(args) {
      try {
        const info = await requestSongDetail(args.SONG);
        if (!info.mvId) {
          state.status = "这首歌没有 MV";
          return "";
        }
        return EXT.mvField({ MV: info.mvId, WHAT: "video720" });
      } catch (e) {
        state.status = "MV 不可用：" + e.message;
        return "";
      }
    },

    async searchSongList(args) {
      try {
        const r = await searchSongs(args.QUERY, args.LIMIT, args.OFFSET);
        return JSON.stringify(r.songs);
      } catch (e) {
        state.status = "搜索失败：" + e.message;
        return "";
      }
    },

    async searchCount(args) {
      try {
        const r = await searchSongs(args.QUERY, args.LIMIT, args.OFFSET);
        return r.count;
      } catch (e) {
        state.status = "搜索失败：" + e.message;
        return 0;
      }
    },

    async searchResultField(args) {
      const out = await searchResultAt(args.INDEX, String(args.WHAT || "name"));
      if (out === "" && !state.lastSearch) state.status = "还没有搜索过";
      return out;
    },

    searchSongCount(args) {
      return (state.lastSearch && state.lastSearch.songs.length) || 0;
    },

    async setSearchCover(args) {
      const url = await searchResultAt(args.INDEX, "cover");
      if (!url) {
        state.status = "第 " + args.INDEX + " 首没有封面（或搜索结果为空）";
        return;
      }
      try {
        await applyImage(url);
        state.lastUrl = url;
        state.status =
          "已换成第 " +
          args.INDEX +
          " 首的封面：" +
          (await searchResultAt(args.INDEX, "name"));
      } catch (e) {
        state.status = "换造型失败：" + e.message;
      }
    },

    searchStatus(args) {
      const s = state.lastSearch;
      if (!s) return "还没搜索过";
      return (
        "「" +
        s.query +
        "」共 " +
        s.count +
        " 首，已缓存 " +
        s.songs.length +
        " 首"
      );
    },

    async findCover(args) {
      state.status = "";
      try {
        const url = await searchCover(args.QUERY);
        if (url) state.lastUrl = url;
        return url;
      } catch (e) {
        state.status = "查询失败：" + e.message;
        return "";
      }
    },

    querySetting(args) {
      const what = String(args.WHAT || "status");
      if (what === "result") return state.result;
      return state.status;
    },

    getLast(args) {
      const what = String(args.WHAT || "url");
      if (what === "id") return state.lastId;
      if (what === "status") return state.status;
      return state.lastUrl;
    },

    clearCache(args) {
      const which = String(args.WHICH || "all");
      clearCacheKey(which);
      state.status =
        which === "all"
          ? "已清除全部缓存"
          : "已清除「" + (CACHE_MAP[which] || which) + "」缓存";
      state.result = "";
    },

    cacheSummary() {
      return cacheSummary();
    },

    cacheCount(args) {
      const which = String(args.WHICH || "all");
      return which === "all" ? cacheTotal() : cacheCount(which);
    },

    setSource(args) {
      const key = String(args.SRC || DEFAULT_SOURCE);
      if (!SOURCES[key]) {
        state.status = "没有这个接口源：" + key;
        return;
      }
      state.source = key;

      clearCacheKey("all");
      const src = SOURCES[key];
      let warn = "";

      if (
        src.httpOnly &&
        typeof location !== "undefined" &&
        location.protocol === "https:"
      ) {
        warn =
          "（注意：这是 http 源，当前页面是 https，浏览器会拦截，多半拿不到数据）";
      }
      state.status = "已切换到「" + src.label + "」，缓存已清空" + warn;
    },

    setCustomSource(args) {
      let u = String(args.URL == null ? "" : args.URL).trim();
      if (!u) {
        state.status = "自定义地址为空";
        return;
      }
      if (!/^https?:\/\//i.test(u)) u = "https://" + u;
      u = u.replace(/\/+$/, "");

      SOURCES.custom = Object.assign({}, SOURCES[DEFAULT_SOURCE], {
        label: "自定义：" + u,
        base: u,
      });
      state.source = "custom";
      clearCacheKey("all");
      state.status = "已切换到自定义源：" + u + "，缓存已清空";
    },

    currentSource() {
      return currentSource().label;
    },

    setMatch(args) {
      state.matchEnabled = String(args.ON || "on") !== "off";

      Object.keys(state.media).forEach(function (k) {
        delete state.media[k];
      });
      Object.keys(state.mediaExt).forEach(function (k) {
        delete state.mediaExt[k];
      });
      const src = currentSource();
      if (src.matchOnly && !state.matchEnabled) {
        state.status =
          "当前源（" + src.label + "）只有 match 音源，关掉就没音源了";
      } else {
        state.status = state.matchEnabled
          ? "音源匹配已开启（优先 FLAC）"
          : "音源匹配已关闭（只用普通音源）";
      }
    },

    mediaFormat() {
      return state.lastMediaFormat || "";
    },

    version() {
      return VERSION;
    },

    docUrl() {
      return DOC_URL;
    },
  };

  EXT.getInfo = function () {
    return META;
  };

  EXT._test = { md5Js: md5Js, state: state };

  try {
    Scratch.extensions.register(EXT);
  } catch (e) {
    console.error("[Inknetease] 注册失败：", e);
  }
})(window.Scratch);
