// Name: Spotify API
// ID: SPspotify
// Description: Play songs and get metadata from Spotify.
// By: SharkPool
// License: MIT

// Version 1.4.0

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("Spotify API must run unsandboxed");
  }

  const menuIconURI =
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OTYgNTEyIj4KICA8cGF0aCBkPSJNMjQ4IDhDMTExLjEgOCAwIDExOS4xIDAgMjU2czExMS4xIDI0OCAyNDggMjQ4IDI0OC0xMTEuMSAyNDgtMjQ4UzM4NC45IDggMjQ4IDhaIiBmaWxsPSIjMWVkNzYwIi8+CiAgPHBhdGggZD0iTTQwNi42IDIzMS4xYy01LjIgMC04LjQtMS4zLTEyLjktMy45LTcxLjItNDIuNS0xOTguNS01Mi43LTI4MC45LTI5LjctMy42IDEtOC4xIDIuNi0xMi45IDIuNi0xMy4yIDAtMjMuMy0xMC4zLTIzLjMtMjMuNiAwLTEzLjYgOC40LTIxLjMgMTcuNC0yMy45IDM1LjItMTAuMyA3NC42LTE1LjIgMTE3LjUtMTUuMiA3MyAwIDE0OS41IDE1LjIgMjA1LjQgNDcuOCA3LjggNC41IDEyLjkgMTAuNyAxMi45IDIyLjYgMCAxMy42LTExIDIzLjMtMjMuMiAyMy4zem0tMzEgNzYuMmMtNS4yIDAtOC43LTIuMy0xMi4zLTQuMi02Mi41LTM3LTE1NS43LTUxLjktMjM4LjYtMjkuNC00LjggMS4zLTcuNCAyLjYtMTEuOSAyLjYtMTAuNyAwLTE5LjQtOC43LTE5LjQtMTkuNHM1LjItMTcuOCAxNS41LTIwLjdjMjcuOC03LjggNTYuMi0xMy42IDk3LjgtMTMuNiA2NC45IDAgMTI3LjYgMTYuMSAxNzcgNDUuNSA4LjEgNC44IDExLjMgMTEgMTEuMyAxOS43LS4xIDEwLjgtOC41IDE5LjUtMTkuNCAxOS41em0tMjYuOSA2NS42Yy00LjIgMC02LjgtMS4zLTEwLjctMy42LTYyLjQtMzcuNi0xMzUtMzkuMi0yMDYuNy0yNC41LTMuOSAxLTkgMi42LTExLjkgMi42LTkuNyAwLTE1LjgtNy43LTE1LjgtMTUuOCAwLTEwLjMgNi4xLTE1LjIgMTMuNi0xNi44IDgxLjktMTguMSAxNjUuNi0xNi41IDIzNyAyNi4yIDYuMSAzLjkgOS43IDcuNCA5LjcgMTYuNXMtNy4xIDE1LjQtMTUuMiAxNS40eiIvPgo8L3N2Zz4=";

  const blockIconURI =
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTExLjk5MSIgY2xpcC1ydWxlPSJldmVub2RkIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiB0ZXh0LXJlbmRlcmluZz0iZ2VvbWV0cmljUHJlY2lzaW9uIiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiI+PHBhdGggZD0iTTI1NS45OTguMDAzQzExNC42MTYuMDAzIDAgMTE0LjYxNiAwIDI1NS45OTdjMCAxNDEuMzg1IDExNC42MTYgMjU1Ljk5NCAyNTUuOTk4IDI1NS45OTRDMzk3LjM5NSA1MTEuOTkxIDUxMiAzOTcuMzg2IDUxMiAyNTUuOTk3IDUxMiAxMTQuNjI0IDM5Ny4zOTUuMDE1IDI1NS45OTQuMDE1bC4wMDQtLjAxNXYuMDAzem0xMTcuNCAzNjkuMjJjLTQuNTg1IDcuNTE5LTE0LjQyNyA5LjkwOC0yMS45NDkgNS4yODgtNjAuMTA0LTM2LjcxNC0xMzUuNzcxLTQ1LjAyNy0yMjQuODgyLTI0LjY2OC04LjU4NyAxLjk1NC0xNy4xNDYtMy40MjUtMTkuMTA0LTEyLjAxNS0xLjk2Ny04LjU5MSAzLjM5NC0xNy4xNSAxMi4wMDMtMTkuMTA0IDk3LjUxOC0yMi4yOCAxODEuMTY0LTEyLjY4OCAyNDguNjQ1IDI4LjU1IDcuNTIyIDQuNjE2IDkuOTA3IDE0LjQyNyA1LjI4OCAyMS45NWwtLjAwMS0uMDAxem0zMS4zMzUtNjkuNzAzYy01Ljc3OSA5LjM4OS0xOC4wNjcgMTIuMzUzLTI3LjQ1MiA2LjU3OC02OC44MTMtNDIuMjk4LTE3My43MDMtNTQuNTQ4LTI1NS4wOTYtMjkuODM3LTEwLjU1NiAzLjE4Ny0yMS43MDQtMi43NjEtMjQuOTA2LTEzLjI5OC0zLjE4LTEwLjU1NiAyLjc3Mi0yMS42OCAxMy4zMDktMjQuODkxIDkyLjk3MS0yOC4yMDggMjA4LjU1MS0xNC41NDYgMjg3LjU3NCAzNC4wMTUgOS4zODUgNS43NzkgMTIuMzUgMTguMDY3IDYuNTc1IDI3LjQ0MXYtLjAwNGwtLjAwNC0uMDA0em0yLjY5Mi03Mi41ODRjLTgyLjUxMS00OS4wMDYtMjE4LjYzNS01My41MS0yOTcuNDA5LTI5LjYwMy0xMi42NDkgMy44MzctMjYuMDI3LTMuMzAyLTI5Ljg2LTE1Ljk1NS0zLjgzMi0xMi42NTYgMy4zMDMtMjYuMDIzIDE1Ljk2LTI5Ljg2NyA5MC40MjgtMjcuNDUyIDI0MC43NTMtMjIuMTQ5IDMzNS43NDcgMzQuMjQ1IDExLjQwMSA2Ljc1NCAxNS4xMzMgMjEuNDQ2IDguMzc1IDMyLjgwOS02LjcyOCAxMS4zNzgtMjEuNDYyIDE1LjEzLTMyLjgwMiA4LjM3MWgtLjAxMXoiIGZpbGwtcnVsZT0ibm9uemVybyIgZmlsbD0iI2ZmZiIvPjwvc3ZnPg==";

  const Cast = Scratch.Cast;
  const runtime = Scratch.vm.runtime;

  const SPOTIFY_EMBED = "https://open.spotify.com/embed/";
  const EMBED_REGEX = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/;
  const SPOTIFY_DB = "https://api-partner.spotify.com/pathfinder/v2/query";
  const ARTIST_HASH =
    "ae0e2958a4ab645b35ca19ac04d0495ae12d9c5d7b7286217674801a9aab281a";

  const DEFAULT_URL = "https://open.spotify.com/track/1mCsF9Tw4AkIZOjvZbZZdT";
  const DEFAULT_TRACK = "1mCsF9Tw4AkIZOjvZbZZdT";
  const DEFAULT_ARTIST = "3bmFPbLMiLxtR9tFrTcKcP";
  const DEFAULT_PLAYLIST = "49PAThhKRCCTXeydvq9uAp";
  const DEFAULT_ALBUM = "7caQVORQsbBXFR20EFcm8n";

  const ATTRIBUTES = {
    track: [
      { text: Scratch.translate("name"), value: "name" },
      { text: Scratch.translate("artist"), value: "artist" },
      { text: Scratch.translate("artist ID"), value: "artist ID" },
      { text: Scratch.translate("cover"), value: "cover" },
      { text: Scratch.translate("release date"), value: "release date" },
      { text: Scratch.translate("length"), value: "length" },
      { text: Scratch.translate("is explicit"), value: "is explicit" },
    ],
    artist: [
      { text: Scratch.translate("name"), value: "name" },
      { text: Scratch.translate("avatar"), value: "avatar" },
      { text: Scratch.translate("followers"), value: "followers" },
      {
        text: Scratch.translate("monthly listeners"),
        value: "monthly listeners",
      },
      { text: Scratch.translate("biography"), value: "biography" },
      { text: Scratch.translate("top songs"), value: "top songs" },
    ],
    playlist: [
      { text: Scratch.translate("name"), value: "name" },
      { text: Scratch.translate("creator"), value: "creator" },
      { text: Scratch.translate("cover"), value: "cover" },
      { text: Scratch.translate("song count"), value: "song count" },
      { text: Scratch.translate("top songs"), value: "top songs" },
    ],
    album: [
      { text: Scratch.translate("name"), value: "name" },
      { text: Scratch.translate("artist"), value: "artist" },
      { text: Scratch.translate("cover"), value: "cover" },
      { text: Scratch.translate("release date"), value: "release date" },
      { text: Scratch.translate("song count"), value: "song count" },
      { text: Scratch.translate("top songs"), value: "top songs" },
    ],
  };

  const proxies = [
    "https://reef-proxy.onrender.com/get?url=", // This is my proxy, managed by me.
    "https://cors.mubilop.com/?url=", // @cicerorph's hosted proxy
  ];

  /**
   * To prevent server stress, we will cache fetch results.
   * @type {Map<String, Promise<*>>}
   */
  const SpotifyCache = new Map();

  // Certain artist stats aren't found in the embed, only Spotify's Database.
  let token = null;
  let tokenExpires = 0;

  const scrapeEmbed = async (path, callback) => {
    for (const proxy of proxies) {
      try {
        const response = await Scratch.fetch(proxy + SPOTIFY_EMBED + path);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const embedText = await response.text();
        const match = embedText.match(EMBED_REGEX);
        if (!match) continue;

        const state = JSON.parse(match[1]).props?.pageProps?.state;
        if (!state) continue;

        const result = callback(state);
        if (result) return result;
      } catch (error) {
        console.warn("Spotify embed request failed:", error);
      }
    }

    return null;
  };

  const getToken = async (forceNewToken) => {
    if (!forceNewToken && token && Date.now() < tokenExpires - 60000) {
      return token;
    }

    // Use a path we know will work.
    const path = `track/${DEFAULT_TRACK}?_=${Date.now()}`;
    const session = await scrapeEmbed(path, (state) => state.settings?.session);

    token = session?.accessToken ?? null;
    tokenExpires =
      session?.accessTokenExpirationTimestampMs ?? Date.now() + 600000;
    return token;
  };

  const queryArtistDB = async (id, retry = true) => {
    const bearer = await getToken(!retry);
    if (!bearer) return null;

    const response = await Scratch.fetch(SPOTIFY_DB, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${bearer}`,
        "Content-Type": "application/json",
        "accept-language": "en",
      },
      body: JSON.stringify({
        variables: {
          uri: `spotify:artist:${id}`,
          locale: "",
          preReleaseV2: true,
        },
        operationName: "queryArtistOverview",
        extensions: { persistedQuery: { version: 1, sha256Hash: ARTIST_HASH } },
      }),
    });
    if (response.status === 401 && retry) return queryArtistDB(id, false);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const json = await response.json();
    if (!json.data?.artistUnion) {
      console.warn("Spotify artist query:", json.errors);
    }

    return json.data?.artistUnion ?? null;
  };

  const getEntityData = (type, id) => {
    id = Cast.toString(id).trim();
    if (!/^[A-Za-z0-9]+$/.test(id)) return Promise.resolve(null);

    const path = `${type}/${id}`;
    if (!SpotifyCache.has(path)) {
      const entityPromise = scrapeEmbed(
        path,
        (state) => state.data?.entity
      ).then((entity) => {
        if (!entity) SpotifyCache.delete(path); // don't cache failures
        return entity;
      });

      SpotifyCache.set(path, entityPromise);
    }

    return SpotifyCache.get(path);
  };

  const getArtistData = (id) => {
    id = Cast.toString(id).trim();
    if (!/^[A-Za-z0-9]+$/.test(id)) return Promise.resolve(null);

    const key = `stats/${id}`;
    if (!SpotifyCache.has(key)) {
      const entityPromise = queryArtistDB(id)
        .catch((error) => {
          console.warn("Spotify artist query failed:", error);
          return null;
        })
        .then((artist) => {
          if (!artist) SpotifyCache.delete(key); // don't cache failures
          return artist;
        });

      SpotifyCache.set(key, entityPromise);
    }

    return SpotifyCache.get(key);
  };

  // Specifically, artist biographies can embed html. Remove it.
  const htmlToPlainText = (html) => {
    if (!html) return "";

    const withBreaks = html.replace(/<br\s*\/?>/gi, "\n");
    return new DOMParser()
      .parseFromString(withBreaks, "text/html")
      .body.textContent.replace(/\uFEFF/g, "")
      .replace(/\n\s*\n/g, "\n\n")
      .trim();
  };

  const getIDFromUri = (uri) => {
    uri = Cast.toString(uri);

    if (!uri) return "";
    else return uri.split(":")[2] ?? "";
  };

  class SPspotify {
    constructor() {
      this.context = runtime.audioEngine.inputNode.context;
      this.gainNode = this.context.createGain();
      this.gainNode.connect(runtime.audioEngine.inputNode);

      this.previewPlayers = new Set();
      this.previewPlayerId = 0;

      runtime.on("PROJECT_STOP_ALL", () => this.stopAll());
      runtime.on("RUNTIME_DISPOSED", () => {
        this.stopAll();
        SpotifyCache.clear();
      });
    }
    getInfo() {
      return {
        id: "SPspotify",
        name: Scratch.translate("Spotify API"),
        menuIconURI,
        blockIconURI,
        color1: "#1db954",
        color2: "#158c3f",
        color3: "#106e31",
        blocks: [
          {
            func: "disclaimer",
            blockType: Scratch.BlockType.BUTTON,
            text: Scratch.translate("Song Disclaimer"),
          },
          {
            opcode: "getID",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("get ID from [URL]"),
            arguments: {
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: DEFAULT_URL,
              },
            },
          },
          {
            opcode: "isThingID",
            blockType: Scratch.BlockType.BOOLEAN,
            text: Scratch.translate("is [URL] a [THING] ?"),
            arguments: {
              THING: { type: Scratch.ArgumentType.STRING, menu: "TYPES" },
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: DEFAULT_URL,
              },
            },
          },
          {
            blockType: Scratch.BlockType.LABEL,
            text: Scratch.translate("Songs"),
          },
          {
            opcode: "getSongAtt",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("get [THING] from song ID [URL]"),
            arguments: {
              THING: { type: Scratch.ArgumentType.STRING, menu: "SONG_ATTS" },
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: DEFAULT_TRACK,
              },
            },
          },
          "---",
          {
            opcode: "getSongURL",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("get song preview from ID [URL]"),
            arguments: {
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: DEFAULT_TRACK,
              },
            },
          },
          {
            opcode: "playSongURL",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("play song preview from ID [URL]"),
            arguments: {
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: DEFAULT_TRACK,
              },
            },
          },
          {
            opcode: "stopAll",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("stop all songs"),
          },
          {
            blockType: Scratch.BlockType.LABEL,
            text: Scratch.translate("Artists"),
          },
          {
            opcode: "getArtistAtt",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("get [THING] from artist ID [URL]"),
            arguments: {
              THING: { type: Scratch.ArgumentType.STRING, menu: "ARTIST_ATTS" },
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: DEFAULT_ARTIST,
              },
            },
          },
          {
            blockType: Scratch.BlockType.LABEL,
            text: Scratch.translate("Playlists & Albums"),
          },
          {
            opcode: "getPlaylistAtt",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("get [THING] from playlist ID [URL]"),
            arguments: {
              THING: {
                type: Scratch.ArgumentType.STRING,
                menu: "PLAYLIST_ATTS",
              },
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: DEFAULT_PLAYLIST,
              },
            },
          },
          {
            opcode: "getAlbumAtt",
            blockType: Scratch.BlockType.REPORTER,
            text: Scratch.translate("get [THING] from album ID [URL]"),
            arguments: {
              THING: { type: Scratch.ArgumentType.STRING, menu: "ALBUM_ATTS" },
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: DEFAULT_ALBUM,
              },
            },
          },
        ],
        menus: {
          TYPES: {
            acceptReporters: true,
            items: [
              { text: Scratch.translate("song"), value: "song" },
              { text: Scratch.translate("artist"), value: "artist" },
              { text: Scratch.translate("playlist"), value: "playlist" },
              { text: Scratch.translate("album"), value: "album" },
            ],
          },
          SONG_ATTS: {
            acceptReporters: true,
            items: ATTRIBUTES.track,
          },
          ARTIST_ATTS: {
            acceptReporters: true,
            items: ATTRIBUTES.artist,
          },
          PLAYLIST_ATTS: {
            acceptReporters: true,
            items: ATTRIBUTES.playlist,
          },
          ALBUM_ATTS: {
            acceptReporters: true,
            items: ATTRIBUTES.album,
          },
        },
      };
    }

    // Helper Funcs
    disclaimer() {
      alert(
        [
          Scratch.translate(
            "Spotify's Guidelines only allows 30-second previews of songs."
          ),
          Scratch.translate(
            "It is against their Terms of Service to download and play full songs for commercial use outside Spotify."
          ),
        ].join("\n\n")
      );
    }

    _parseURL(value) {
      try {
        const url = new URL(Cast.toString(value));
        if (url.hostname === "open.spotify.com") {
          // skip locale segments such as /intl-de/
          return url.pathname
            .split("/")
            .filter((p) => p && !p.startsWith("intl-"));
        }
      } catch {}

      return [];
    }

    _getAttribute(type, value) {
      const validAtts = ATTRIBUTES[type];
      const name = Cast.toString(value).replace(
        /^top (5|30) songs$/,
        "top songs"
      );

      const found = validAtts.find((a) => a.value === name || a.text === name);
      if (!found) return null;
      else return found.value;
    }

    _findEntityImg(entity) {
      // prioritize largest image
      const images =
        entity.visualIdentity?.image ?? entity.coverArt?.sources ?? [];
      const width = (image) => image.maxWidth ?? image.width ?? 0;

      return [...images].sort((a, b) => width(b) - width(a))[0]?.url ?? "";
    }

    _formatTopSongs(entity) {
      // Top song 'tracks' are missing properties that would make them cacheable as a track.
      // This would safe some fetch requests, but we cant do it. Instead, just return what
      // we know about the top song track as its own.
      const tracks = entity.trackList ?? [];

      return tracks.map((track) => {
        return {
          id: getIDFromUri(track.uri),
          name: track.title,
          artist: track.subtitle,
          duration: track.duration,
          isExplicit: track.isExplicit,
          previewURL: track?.audioPreview?.url ?? "",
        };
      });
    }

    // Block Funcs
    getID(args) {
      return this._parseURL(args.URL)[1] ?? "";
    }

    /*
      Excuse poor opcode name here, this was done years ago.
      Checks if a given ID is a track/playlist/etc.
    */
    isThingID(args) {
      let type = Cast.toString(args.THING).toLowerCase();
      if (type === "song") {
        type = "track";
      }

      return this._parseURL(args.URL)[0] === type;
    }

    async getSongAtt(args) {
      const attribute = this._getAttribute("track", args.THING);
      if (!attribute) return "";

      const track = await getEntityData("track", args.URL);
      if (!track) return "";

      switch (attribute) {
        case "name":
          return track.name ?? track.title ?? "";
        case "artist":
          return track.artists?.[0]?.name ?? track.subtitle ?? "";
        case "artist ID":
          return getIDFromUri(
            track.artists?.[0]?.uri ?? track.relatedEntityUri
          );
        case "cover":
          return this._findEntityImg(track);
        case "release date":
          return track.releaseDate?.isoString?.slice(0, 10) ?? "";
        case "length":
          return track.duration ?? "";
        case "is explicit":
          return track.isExplicit ?? "";
        default:
          return "";
      }
    }

    async getArtistAtt(args) {
      const attribute = this._getAttribute("artist", args.THING);
      if (!attribute) return "";

      // These stats aren't in the embed, so they come from the database
      if (["followers", "monthly listeners", "biography"].includes(attribute)) {
        const stats = await getArtistData(args.URL);
        if (!stats) return "";

        switch (attribute) {
          case "followers":
            return stats.stats?.followers ?? "";
          case "monthly listeners":
            return stats.stats?.monthlyListeners ?? "";
          case "biography":
            return htmlToPlainText(stats.profile?.biography?.text);
        }
      }

      const artist = await getEntityData("artist", args.URL);
      if (!artist) return "";

      switch (attribute) {
        case "name":
          return artist.name ?? artist.title ?? "";
        case "avatar":
          return this._findEntityImg(artist);
        case "top songs":
          return JSON.stringify(this._formatTopSongs(artist));
        default:
          return "";
      }
    }

    async getPlaylistAtt(args) {
      const attribute = this._getAttribute("playlist", args.THING);
      if (!attribute) return "";

      const playlist = await getEntityData("playlist", args.URL);
      if (!playlist) return "";

      switch (attribute) {
        case "name":
          return playlist.name ?? playlist.title ?? "";
        case "creator":
          return playlist.subtitle ?? "";
        case "cover":
          return this._findEntityImg(playlist);
        case "song count":
          return playlist.trackList?.length ?? "";
        case "top songs":
          return JSON.stringify(this._formatTopSongs(playlist));
        default:
          return "";
      }
    }

    async getAlbumAtt(args) {
      const attribute = this._getAttribute("album", args.THING);
      if (!attribute) return "";

      const album = await getEntityData("album", args.URL);
      if (!album) return "";

      switch (attribute) {
        case "name":
          return album.name ?? album.title ?? "";
        case "artist":
          return album.artists?.[0]?.name ?? album.subtitle ?? "";
        case "cover":
          return this._findEntityImg(album);
        case "release date":
          return album.releaseDate?.isoString?.slice(0, 10) ?? "";
        case "song count":
          return album.trackList?.length ?? "";
        case "top songs":
          return JSON.stringify(this._formatTopSongs(album));
        default:
          return "";
      }
    }

    async getSongURL(args) {
      const track = await getEntityData("track", args.URL);

      return track?.audioPreview?.url ?? "";
    }

    async playSongURL(args) {
      try {
        const previewPlayerId = this.previewPlayerId;
        const url = await this.getSongURL(args);
        if (!url) return;

        const response = await Scratch.fetch(url);
        if (!response.ok) return;

        const arrayBuffer = await response.arrayBuffer();
        const buffer = await this.context.decodeAudioData(arrayBuffer);
        if (previewPlayerId !== this.previewPlayerId) {
          // Stopped while loading.
          return;
        }

        const node = this.context.createBufferSource();
        node.buffer = buffer;
        node.connect(this.gainNode);
        node.onended = () => {
          node.disconnect();
          this.previewPlayers.delete(node);
        };

        this.previewPlayers.add(node);
        node.start();
      } catch (error) {
        console.warn("Couldn't play preview:", error);
      }
    }

    stopAll() {
      this.previewPlayerId++;
      for (const node of this.previewPlayers) {
        node.stop();
        node.disconnect();
      }

      this.previewPlayers.clear();
    }
  }

  Scratch.extensions.register(new SPspotify());
})(Scratch);
