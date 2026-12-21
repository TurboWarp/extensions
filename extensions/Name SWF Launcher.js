// Name: SWF Launcher
// ID: swflauncher
// Description: Open Flash (.swf) links in a new browser tab or Ruffle web player.
// By: ВашеИмяНаGitHub <https://mit.edu>
// License: MPL-2.0

(function (Scratch) {
  'use strict';

  if (!Scratch.extensions.unsandboxed) {
    throw new Error('SWF Launcher must run unsandboxed');
  }

  class SwfLauncherExtension {
    getInfo() {
      return {
        id: 'swflauncher',
        name: Scratch.translate('SWF Launcher'),
        color1: '#ff6600',
        color2: '#cc5200',
        blocks: [
          {
            opcode: 'openInRuffleWeb',
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate('open SWF [URL] in Ruffle web player'),
            arguments: {
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'https://ruffle.rs'
              }
            }
          }
        ]
      };
    }

    openInRuffleWeb(args) {
      const targetUrl = Scratch.Cast.toString(args.URL);
      if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        return;
      }
      const ruffleDemoUrl = 'https://ruffle.rs' + encodeURIComponent(targetUrl);
      Scratch.openWindow(ruffleDemoUrl);
    }
  }

  Scratch.extensions.register(new SwfLauncherExtension());
})(Scratch);
