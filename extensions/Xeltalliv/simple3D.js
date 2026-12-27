// Name: Simple 3D
// ID: xeltallivSimple3D
// Description: Make GPU accelerated 3D projects easily.
// By: Vadik1 <https://scratch.mit.edu/users/Vadik1/>
// License: MPL-2.0 AND BSD-3-Clause
// Version: 1.4.0

(function (Scratch) {
  "use strict";

  // If you make any changes to the TurboWarp/extensions version of this extension,
  // regardless of how small, please increment the version number.

  /*
   * A modified version of m4 library based on one of the earlier lessons on webglfundamentals.org
   * All lessons can be found on https://github.com/gfxfundamentals/webgl-fundamentals/tree/master
   * licensed under BSD 3-Clause license.
   * Only this section of the code is BSD 3-Clause. The rest of the extension is MPL-2.0.
   */

  /*
   * Copyright 2021 GFXFundamentals.
   * All rights reserved.
   *
   * Redistribution and use in source and binary forms, with or without
   * modification, are permitted provided that the following conditions are
   * met:
   *
   *     * Redistributions of source code must retain the above copyright
   * notice, this list of conditions and the following disclaimer.
   *     * Redistributions in binary form must reproduce the above
   * copyright notice, this list of conditions and the following disclaimer
   * in the documentation and/or other materials provided with the
   * distribution.
   *     * Neither the name of GFXFundamentals. nor the names of his
   * contributors may be used to endorse or promote products derived from
   * this software without specific prior written permission.
   *
   * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
   * "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
   * LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
   * A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
   * OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
   * SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
   * LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
   * DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
   * THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
   * (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
   * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
   */
  // prettier-ignore
  const m4 = {
    perspective(fieldOfViewInRadians, aspect, near, far) {
      const f = Math.tan(Math.PI * 0.5 - 0.5 * fieldOfViewInRadians);
      const rangeInv = 1.0 / (near - far);
      return [
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (near + far) * rangeInv, -1,
        0, 0, near * far * rangeInv * 2, 0
      ];
    },
    orthographic(aspect, near, far) {
      const a = 2 / (near - far);
      const b = -1 + near * a;
      return [
        1 / aspect, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, a, 0,
        0, 0, b, 1
      ];
    },
    translate(m, tx, ty, tz) {
      return [
        m[0],
        m[1],
        m[2],
        m[3],
        m[4],
        m[5],
        m[6],
        m[7],
        m[8],
        m[9],
        m[10],
        m[11],
        tx * m[0] + ty * m[4] + tz * m[8] + m[12],
        tx * m[1] + ty * m[5] + tz * m[9] + m[13],
        tx * m[2] + ty * m[6] + tz * m[10] + m[14],
        tx * m[3] + ty * m[7] + tz * m[11] + m[15],
      ];
    },
    xRotate(m, angleInRadians) {
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      return [
        m[0],
        m[1],
        m[2],
        m[3],
        c * m[4] + s * m[8],
        c * m[5] + s * m[9],
        c * m[6] + s * m[10],
        c * m[7] + s * m[11],
        c * m[8]  - s * m[4],
        c * m[9]  - s * m[5],
        c * m[10] - s * m[6],
        c * m[11] - s * m[7],
        m[12],
        m[13],
        m[14],
        m[15],
      ];
    },
    yRotate(m, angleInRadians) {
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      return [
        c * m[0] - s * m[8],
        c * m[1] - s * m[9],
        c * m[2] - s * m[10],
        c * m[3] - s * m[11],
        m[4],
        m[5],
        m[6],
        m[7],
        s * m[0] + c * m[8],
        s * m[1] + c * m[9],
        s * m[2] + c * m[10],
        s * m[3] + c * m[11],
        m[12],
        m[13],
        m[14],
        m[15],
      ];
    },
    zRotate(m, angleInRadians) {
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      return [
        c * m[0] + s * m[4],
        c * m[1] + s * m[5],
        c * m[2] + s * m[6],
        c * m[3] + s * m[7],
        c * m[4] - s * m[0],
        c * m[5] - s * m[1],
        c * m[6] - s * m[2],
        c * m[7] - s * m[3],
        m[8],
        m[9],
        m[10],
        m[11],
        m[12],
        m[13],
        m[14],
        m[15],
      ];
    },
    scale(m, sx, sy, sz) {
      return [
        sx * m[0],
        sx * m[1],
        sx * m[2],
        sx * m[3],
        sy * m[4],
        sy * m[5],
        sy * m[6],
        sy * m[7],
        sz * m[8],
        sz * m[9],
        sz * m[10],
        sz * m[11],
        m[12],
        m[13],
        m[14],
        m[15],
      ];
    },
    multiply(a, b) {
      const a00 = a[0 * 4 + 0];
      const a01 = a[0 * 4 + 1];
      const a02 = a[0 * 4 + 2];
      const a03 = a[0 * 4 + 3];
      const a10 = a[1 * 4 + 0];
      const a11 = a[1 * 4 + 1];
      const a12 = a[1 * 4 + 2];
      const a13 = a[1 * 4 + 3];
      const a20 = a[2 * 4 + 0];
      const a21 = a[2 * 4 + 1];
      const a22 = a[2 * 4 + 2];
      const a23 = a[2 * 4 + 3];
      const a30 = a[3 * 4 + 0];
      const a31 = a[3 * 4 + 1];
      const a32 = a[3 * 4 + 2];
      const a33 = a[3 * 4 + 3];
      const b00 = b[0 * 4 + 0];
      const b01 = b[0 * 4 + 1];
      const b02 = b[0 * 4 + 2];
      const b03 = b[0 * 4 + 3];
      const b10 = b[1 * 4 + 0];
      const b11 = b[1 * 4 + 1];
      const b12 = b[1 * 4 + 2];
      const b13 = b[1 * 4 + 3];
      const b20 = b[2 * 4 + 0];
      const b21 = b[2 * 4 + 1];
      const b22 = b[2 * 4 + 2];
      const b23 = b[2 * 4 + 3];
      const b30 = b[3 * 4 + 0];
      const b31 = b[3 * 4 + 1];
      const b32 = b[3 * 4 + 2];
      const b33 = b[3 * 4 + 3];
      return [
        b00 * a00 + b01 * a10 + b02 * a20 + b03 * a30,
        b00 * a01 + b01 * a11 + b02 * a21 + b03 * a31,
        b00 * a02 + b01 * a12 + b02 * a22 + b03 * a32,
        b00 * a03 + b01 * a13 + b02 * a23 + b03 * a33,
        b10 * a00 + b11 * a10 + b12 * a20 + b13 * a30,
        b10 * a01 + b11 * a11 + b12 * a21 + b13 * a31,
        b10 * a02 + b11 * a12 + b12 * a22 + b13 * a32,
        b10 * a03 + b11 * a13 + b12 * a23 + b13 * a33,
        b20 * a00 + b21 * a10 + b22 * a20 + b23 * a30,
        b20 * a01 + b21 * a11 + b22 * a21 + b23 * a31,
        b20 * a02 + b21 * a12 + b22 * a22 + b23 * a32,
        b20 * a03 + b21 * a13 + b22 * a23 + b23 * a33,
        b30 * a00 + b31 * a10 + b32 * a20 + b33 * a30,
        b30 * a01 + b31 * a11 + b32 * a21 + b33 * a31,
        b30 * a02 + b31 * a12 + b32 * a22 + b33 * a32,
        b30 * a03 + b31 * a13 + b32 * a23 + b33 * a33,
      ];
    },
    multiplyVec: function(a, b) {
      const a00 = a[0 * 4 + 0];
      const a01 = a[0 * 4 + 1];
      const a02 = a[0 * 4 + 2];
      const a03 = a[0 * 4 + 3];
      const a10 = a[1 * 4 + 0];
      const a11 = a[1 * 4 + 1];
      const a12 = a[1 * 4 + 2];
      const a13 = a[1 * 4 + 3];
      const a20 = a[2 * 4 + 0];
      const a21 = a[2 * 4 + 1];
      const a22 = a[2 * 4 + 2];
      const a23 = a[2 * 4 + 3];
      const a30 = a[3 * 4 + 0];
      const a31 = a[3 * 4 + 1];
      const a32 = a[3 * 4 + 2];
      const a33 = a[3 * 4 + 3];
      const b00 = b[0];
      const b01 = b[1];
      const b02 = b[2];
      const b03 = b[3];
      return [
        b00 * a00 + b01 * a10 + b02 * a20 + b03 * a30,
        b00 * a01 + b01 * a11 + b02 * a21 + b03 * a31,
        b00 * a02 + b01 * a12 + b02 * a22 + b03 * a32,
        b00 * a03 + b01 * a13 + b02 * a23 + b03 * a33,
      ];
    },
    identity() {
      return [
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1,
      ];
    },
    zero: function() {
      return [
        0, 0, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0
      ];
    },
    inverse: function(m) {
      const inv = [
         m[5] * m[10] * m[15] - m[5]  * m[11] * m[14] - m[9]  * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10],
        -m[1] * m[10] * m[15] + m[1]  * m[11] * m[14] + m[9]  * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10],
         m[1] * m[6]  * m[15] - m[1]  * m[7]  * m[14] - m[5]  * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7]  - m[13] * m[3] * m[6],
        -m[1] * m[6]  * m[11] + m[1]  * m[7]  * m[10] + m[5]  * m[2] * m[11] - m[5] * m[3] * m[10] - m[9]  * m[2] * m[7]  + m[9]  * m[3] * m[6],
        -m[4] * m[10] * m[15] + m[4]  * m[11] * m[14] + m[8]  * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10],
         m[0] * m[10] * m[15] - m[0]  * m[11] * m[14] - m[8]  * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10],
        -m[0] * m[6]  * m[15] + m[0]  * m[7]  * m[14] + m[4]  * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7]  + m[12] * m[3] * m[6],
         m[0] * m[6]  * m[11] - m[0]  * m[7]  * m[10] - m[4]  * m[2] * m[11] + m[4] * m[3] * m[10] + m[8]  * m[2] * m[7]  - m[8]  * m[3] * m[6],
         m[4] * m[9]  * m[15] - m[4]  * m[11] * m[13] - m[8]  * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9],
        -m[0] * m[9]  * m[15] + m[0]  * m[11] * m[13] + m[8]  * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9],
         m[0] * m[5]  * m[15] - m[0]  * m[7]  * m[13] - m[4]  * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7]  - m[12] * m[3] * m[5],
        -m[0] * m[5]  * m[11] + m[0]  * m[7]  * m[9]  + m[4]  * m[1] * m[11] - m[4] * m[3] * m[9]  - m[8]  * m[1] * m[7]  + m[8]  * m[3] * m[5],
        -m[4] * m[9]  * m[14] + m[4]  * m[10] * m[13] + m[8]  * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9],
         m[0] * m[9]  * m[14] - m[0]  * m[10] * m[13] - m[8]  * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9],
        -m[0] * m[5]  * m[14] + m[0]  * m[6]  * m[13] + m[4]  * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6]  + m[12] * m[2] * m[5],
         m[0] * m[5]  * m[10] - m[0]  * m[6]  * m[9]  - m[4]  * m[1] * m[10] + m[4] * m[2] * m[9]  + m[8]  * m[1] * m[6]  - m[8]  * m[2] * m[5]
      ];
      const det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12];
      if (det == 0) return m4.zero();
      const invDet = 1 / det;
      for(let i=0; i<16; i++) {
        inv[i] *= invDet;
      }
      return inv;
    },
  };
  /* End of m4 */

  /**
   * hasOwn but it works in older browsers
   * @param {object} obj
   * @param {string} name
   * @returns {boolean}
   */
  const hasOwn = (obj, name) => Object.prototype.hasOwnProperty.call(obj, name);
  const clamp = (value, min, max) =>
    value > max ? max : value < min ? min : value;

  class Buffer {
    constructor(type) {
      this.buffer = gl.createBuffer();
      this.bytesPerEl = 0;
      this.size = 0;
      this.length = 0;
      this.type = type;
    }
    destroy() {
      gl.deleteBuffer(this.buffer);
    }
  }
  class RenderTarget {
    constructor() {
      this.destroyed = false;
      this.viewport = null;
      this.scissors = null;
      this.readarea = null;
    }
    setAsRenderTarget() {
      currentRenderTarget = this;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.getFramebuffer());
      this.updateViewport();
      this.updateDepth();
      this.updateScissorsEnabled();
    }
    updateScissorsEnabled() {
      if (this.scissors) {
        gl.enable(gl.SCISSOR_TEST);
      } else {
        gl.disable(gl.SCISSOR_TEST);
      }
    }
    updateViewport() {
      const a = this.viewport;
      const b = this.scissors;
      if (a) {
        gl.viewport(a.x, a.y, a.w, a.h);
      } else {
        gl.viewport(0, 0, this.width, this.height);
      }
      if (b) {
        gl.scissor(b.x, b.y, b.w, b.h);
      }
    }
    getReadarea() {
      if (this.readarea) return this.readarea;
      return {
        x: 0,
        y: 0,
        w: this.width,
        h: this.height,
      };
    }
    updateDepth() {
      if (this.depthTest == "everything" && !this.depthWrite) {
        gl.disable(gl.DEPTH_TEST);
      } else {
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(DepthTests[this.depthTest]);
        gl.depthMask(this.depthWrite);
        depthWrite = this.depthWrite;
      }
    }
    getAspectRatio() {
      if (this.width == 0) return 1;
      return this.width / this.height;
    }
    destroy() {
      this.destroyed = true;
    }
  }
  class CanvasRenderTarget extends RenderTarget {
    constructor() {
      super();
      this.reset();
    }
    get width() {
      return canvas.width;
    }
    get height() {
      return canvas.height;
    }
    getFramebuffer() {
      return null;
    }
    getMesh() {
      return null;
    }
    setDepth(test, write) {
      this.depthTest = test;
      this.depthWrite = write;
    }
    get hasDepthBuffer() {
      return true;
    }
    isLoading() {
      return false;
    }
    checkIfValid() {
      return true;
    }
    reset() {
      this.depthTest = "closer";
      this.depthWrite = true;
      this.viewport = null;
      this.scissors = null;
      this.readarea = null;
      this.updateScissorsEnabled();
      this.updateViewport();
    }
  }
  class Texture {
    constructor(target, mesh) {
      this.mesh = mesh;
      this.target = target;
      this.texture = gl.createTexture();
      this.width = 0;
      this.height = 0;
      this.depthTest = "everything";
      this.depthWrite = false;
      this.wrap = gl.CLAMP_TO_EDGE;
      this.filter = gl.NEAREST;
      this.mipFilter = gl.NEAREST;
      this.mipEnabled = false;
      this.anisotropy = 1;
      this.hasDepthBuffer = false;
      this.destroyed = false;
      this.update();
    }
    bindTexture() {
      boundTexture = this;
      gl.bindTexture(this.target, this.texture);
    }
    update() {
      let minFilter = this.filter;
      if (this.mipEnabled) {
        const lookup = [
          [gl.NEAREST_MIPMAP_NEAREST, gl.NEAREST_MIPMAP_LINEAR],
          [gl.LINEAR_MIPMAP_NEAREST, gl.LINEAR_MIPMAP_LINEAR],
        ];
        minFilter =
          lookup[+(this.filter == gl.LINEAR)][+(this.mipFilter == gl.LINEAR)];
      }
      boundTexture = this;
      gl.bindTexture(this.target, this.texture);
      gl.texParameteri(this.target, gl.TEXTURE_WRAP_S, this.wrap);
      gl.texParameteri(this.target, gl.TEXTURE_WRAP_T, this.wrap);
      gl.texParameteri(this.target, gl.TEXTURE_MIN_FILTER, minFilter);
      gl.texParameteri(this.target, gl.TEXTURE_MAG_FILTER, this.filter);
    }
    setTextureProps(side, width, height, wrap, filter) {
      const resize = this.width !== width || this.height !== height;
      this.width = width;
      this.height = height;
      this.wrap = wrap;
      this.filter = filter;
      if (resize) {
        for (const otherSide of this.sides) {
          if (otherSide !== side) otherSide.resetTexture(width, height);
        }
      }
      this.update();
      this.maybeRegenMipmap();
      if (ext_af)
        gl.texParameterf(
          this.target,
          ext_af.TEXTURE_MAX_ANISOTROPY_EXT,
          this.anisotropy
        );
    }
    setMipmapState(enabled, filter) {
      this.mipEnabled = enabled;
      this.mipFilter = filter;
      this.update();
      this.maybeRegenMipmap();
    }
    setAnisotropy(value) {
      if (!ext_af) return;
      this.anisotropy = value;
      boundTexture = this;
      gl.bindTexture(this.target, this.texture);
      this.maybeRegenMipmap();
      gl.texParameterf(this.target, ext_af.TEXTURE_MAX_ANISOTROPY_EXT, value);
    }
    maybeRegenMipmap() {
      if (
        (this.mipEnabled || this.anisotropy > 1) &&
        !this.isLoading() &&
        !this.hasFailedToLoad()
      ) {
        gl.generateMipmap(this.target);
      }
    }
    setDepth(test, write) {
      this.depthTest = test;
      this.depthWrite = write;
      if (!this.hasDepthBuffer && write) {
        this.hasDepthBuffer = true;
        for (let side of this.sides) {
          side.createDepthBuffer();
        }
      }
    }
    isLoading() {
      // TODO: optimize: make sides report their state changes, rather than asking them every time
      for (const side of this.sides) {
        if (side.loading) return true;
      }
      return false;
    }
    hasFailedToLoad() {
      for (const side of this.sides) {
        if (side.failedToLoad) return true;
      }
      return false;
    }
    destroy() {
      gl.deleteTexture(this.texture);
      for (const side of this.sides) side.destroy();
      this.destroyed = true;
    }
  }
  class Texture2D extends Texture {
    constructor(mesh) {
      super(gl.TEXTURE_2D, mesh);
      this.main = new TextureSide(this, gl.TEXTURE_2D);
      this.sides = [this.main];
    }
  }
  class TextureCube extends Texture {
    constructor(mesh) {
      super(gl.TEXTURE_CUBE_MAP, mesh);
      this.xpos = new TextureSide(this, gl.TEXTURE_CUBE_MAP_POSITIVE_X);
      this.xneg = new TextureSide(this, gl.TEXTURE_CUBE_MAP_NEGATIVE_X);
      this.ypos = new TextureSide(this, gl.TEXTURE_CUBE_MAP_POSITIVE_Y);
      this.yneg = new TextureSide(this, gl.TEXTURE_CUBE_MAP_NEGATIVE_Y);
      this.zpos = new TextureSide(this, gl.TEXTURE_CUBE_MAP_POSITIVE_Z);
      this.zneg = new TextureSide(this, gl.TEXTURE_CUBE_MAP_NEGATIVE_Z);
      this.sides = [
        this.xpos,
        this.xneg,
        this.ypos,
        this.yneg,
        this.zpos,
        this.zneg,
      ];
    }
  }
  class TextureSide extends RenderTarget {
    constructor(shared, target) {
      super();
      this.shared = shared;
      this.target = target;
      this.depthTexture = null;
      this.framebuffer = null;
      this.loading = false;
      this.failedToLoad = false;
      this.uninitialized = true;
    }
    resetTexture(width, height) {
      this.uninitialized = false;
      gl.texImage2D(
        this.target,
        0,
        gl.RGBA,
        width,
        height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null
      );
      if (this.depthTexture) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, this.depthTexture);
        gl.renderbufferStorage(
          gl.RENDERBUFFER,
          gl.DEPTH_COMPONENT24,
          width,
          height
        );
      }
      if (currentRenderTarget == this) this.updateViewport();
    }
    setTexture(data, width, height, wrap, filter) {
      this.uninitialized = false;
      this.loading = false;
      this.failedToLoad = false;
      this.shared.bindTexture();
      if (
        data instanceof HTMLImageElement ||
        data instanceof HTMLCanvasElement
      ) {
        gl.texImage2D(this.target, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, data);
      } else {
        gl.texImage2D(
          this.target,
          0,
          gl.RGBA,
          width,
          height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          data
        );
      }
      this.shared.setTextureProps(this, width, height, wrap, filter);
      if (this.depthTexture) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, this.depthTexture);
        gl.renderbufferStorage(
          gl.RENDERBUFFER,
          gl.DEPTH_COMPONENT24,
          width,
          height
        );
      }
      if (currentRenderTarget == this) this.updateViewport();
    }
    getFramebuffer() {
      if (this.framebuffer) return this.framebuffer;
      this.framebuffer = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        this.target,
        this.shared.texture,
        0
      );
      return this.framebuffer;
    }
    createDepthBuffer() {
      const framebuffer = this.getFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      this.depthTexture = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.depthTexture);
      gl.renderbufferStorage(
        gl.RENDERBUFFER,
        gl.DEPTH_COMPONENT24,
        this.width,
        this.height
      );
      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        gl.DEPTH_ATTACHMENT,
        gl.RENDERBUFFER,
        this.depthTexture
      );
    }
    get depthTest() {
      return this.shared.depthTest;
    }
    get depthWrite() {
      return this.shared.depthWrite;
    }
    get width() {
      return this.shared.width;
    }
    get height() {
      return this.shared.height;
    }
    get hasDepthBuffer() {
      return this.shared.hasDepthBuffer;
    }
    setDepth(test, write) {
      this.shared.setDepth(test, write);
    }
    getMesh() {
      return this.shared.mesh;
    }
    checkIfValid() {
      return !(this.uninitialized || this.destroyed);
    }
    destroy() {
      if (this.depthTexture) gl.deleteRenderbuffer(this.depthTexture);
      if (this.framebuffer) gl.deleteFramebuffer(this.framebuffer);
      super.destroy();
    }
  }
  const Update_nothing = 0;
  const Update_bufferStructure = 1;
  const Update_bufferLength = 2;
  const Update_flags = 4;
  const Update_drawFn = 8;
  const Update_flagsAndDrawFn = Update_flags | Update_drawFn;
  const Update_all =
    Update_bufferStructure | Update_bufferLength | Update_flags | Update_drawFn;
  class Mesh {
    constructor(name) {
      this.name = name;
      this.buffers = {};
      this.myBuffers = {};
      this.data = {};
      this.myData = {};

      this.vaoDirty = true;
      this.vao = null;
      this.lengthsDirty = true;
      this.lengthsMismatch = true;
      this.flagsDirty = true;
      this.flagsArray = [];
      this.flagsString = "";
      this.drawFnDirty = true;
      this.drawFn = null;

      this.uploadOffset = -1;
      this.uploadUsage = gl.STATIC_DRAW;
      this.dependants = new Set();
      this.dependencies = new Set();
      this.destroyed = false;
    }
    update(options = 0) {
      const buffers = {};
      const data = {};
      for (const otherMesh of this.dependencies) {
        Object.assign(buffers, otherMesh.buffers);
        Object.assign(data, otherMesh.data);
      }
      this.buffers = Object.assign(buffers, this.myBuffers);
      this.data = Object.assign(data, this.myData);
      if (options & Update_bufferLength) {
        this.lengthsDirty = true;
        this.drawFnDirty = true;
      }
      if (options & Update_bufferStructure) {
        this.flagsDirty = true;
        this.vaoDirty = true;
        this.lengthsDirty = true;
        this.drawFnDirty = true;
      }
      if (options & Update_flags) {
        this.flagsDirty = true;
      }
      if (options & Update_drawFn) {
        this.drawFnDirty = true;
      }
      for (const otherMesh of this.dependants) {
        otherMesh.update(options);
      }
    }
    dependsOn(mesh) {
      if (mesh == this) return true;
      for (const otherMesh of this.dependencies) {
        if (otherMesh.dependsOn(mesh)) return true;
      }
      return false;
    }
    checkIfValid() {
      if (currentRenderTarget.getMesh() == this) return false;
      if (!this.buffers.position) return false;
      let length = -1;
      let lengthIns = -1;
      for (const name in this.buffers) {
        const buffer = this.buffers[name];
        if (buffer.type == 0) {
          if (length == -1) length = buffer.length;
          else if (length !== buffer.length) return false;
        } else if (buffer.type == 1) {
          if (lengthIns == -1) lengthIns = buffer.length;
          else if (lengthIns !== buffer.length) return false;
        }
      }
      if (length == -1) return false;
      return true;
    }
    estimateListVRAM() {
      let sum = 0;
      for (const name in this.myBuffers) {
        const buffer = this.myBuffers[name];
        sum += buffer.length * buffer.size * buffer.bytesPerEl;
      }
      return sum;
    }
    estimateTextureVRAM() {
      const texture = this.myData.texture;
      if (!texture) return 0;
      let pixelsVRAM = texture.width * texture.height * 4;
      if (texture.hasDepthBuffer) pixelsVRAM *= 2;
      if (texture instanceof TextureCube) pixelsVRAM *= 6;
      return pixelsVRAM;
    }
    estimateVRAM() {
      return this.estimateListVRAM() + this.estimateTextureVRAM();
    }
    uploadBuffer(name, value, size, type, target = gl.ARRAY_BUFFER) {
      if (!value) return;
      if (value.length % size !== 0) return;
      if (boundVao) {
        gl.bindVertexArray(null);
        boundVao = null;
      }
      if (this.uploadOffset < 0) {
        const buffer =
          this.myBuffers[name] ?? (this.myBuffers[name] = new Buffer(type));
        const bufferStructure =
          buffer.size !== size || buffer.bytesPerEl !== value.BYTES_PER_ELEMENT
            ? Update_bufferStructure
            : 0;
        const bufferLength =
          buffer.length !== value.length / size ? Update_bufferLength : 0;
        gl.bindBuffer(target, buffer.buffer);
        gl.bufferData(target, value, this.uploadUsage);
        buffer.size = size;
        buffer.length = value.length / size;
        buffer.bytesPerEl = value.BYTES_PER_ELEMENT;
        this.update(bufferStructure | bufferLength);
      } else {
        const buffer = this.myBuffers[name];
        if (
          !buffer ||
          buffer.size !== size ||
          this.uploadOffset * size + value.length > buffer.length * size
        )
          return;
        gl.bindBuffer(target, buffer.buffer);
        gl.bufferSubData(
          target,
          this.uploadOffset * size * value.BYTES_PER_ELEMENT,
          value
        );
      }
    }
    deleteBuffer(name) {
      if (!hasOwn(this.myBuffers, name)) return;
      this.myBuffers[name].destroy();
      delete this.myBuffers[name];
      this.update(Update_bufferStructure);
    }
    _attribute(loc, buffer, type = gl.FLOAT, norm = false) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer.buffer);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, buffer.size, type, norm, 0, 0);
    }
    _instanceAttribute(loc, buffer, type = gl.FLOAT, norm = false) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer.buffer);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, buffer.size, type, norm, 0, 0);
      gl.vertexAttribDivisor(loc, 1);
    }
    createVao() {
      if (this.vao) {
        gl.deleteVertexArray(this.vao);
      }

      const buffers = this.buffers;
      const aloc = Locations;

      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);
      boundVao = this.vao;

      if (buffers.indices) {
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.indices.buffer);
      }

      if (buffers.position) {
        this._attribute(aloc.a_position, buffers.position, gl.FLOAT);
      }
      if (buffers.colors) {
        this._attribute(aloc.a_color, buffers.colors, gl.UNSIGNED_BYTE, true);
      }
      if (buffers.texCoords) {
        this._attribute(aloc.a_uv, buffers.texCoords, gl.FLOAT);
      }
      if (buffers.boneIndices) {
        this._attribute(aloc.a_index, buffers.boneIndices, gl.BYTE);
      }
      if (buffers.boneWeights) {
        this._attribute(
          aloc.a_weight,
          buffers.boneWeights,
          gl.UNSIGNED_SHORT,
          true
        );
      }
      if (buffers.instanceTransforms) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers.instanceTransforms.buffer);
        if (buffers.instanceTransforms.size == 16) {
          gl.enableVertexAttribArray(aloc.a_instanceTransform + 0);
          gl.enableVertexAttribArray(aloc.a_instanceTransform + 1);
          gl.enableVertexAttribArray(aloc.a_instanceTransform + 2);
          gl.enableVertexAttribArray(aloc.a_instanceTransform + 3);
          gl.vertexAttribPointer(
            aloc.a_instanceTransform + 0,
            4,
            gl.FLOAT,
            false,
            64,
            0
          );
          gl.vertexAttribPointer(
            aloc.a_instanceTransform + 1,
            4,
            gl.FLOAT,
            false,
            64,
            16
          );
          gl.vertexAttribPointer(
            aloc.a_instanceTransform + 2,
            4,
            gl.FLOAT,
            false,
            64,
            32
          );
          gl.vertexAttribPointer(
            aloc.a_instanceTransform + 3,
            4,
            gl.FLOAT,
            false,
            64,
            48
          );
          gl.vertexAttribDivisor(aloc.a_instanceTransform + 0, 1);
          gl.vertexAttribDivisor(aloc.a_instanceTransform + 1, 1);
          gl.vertexAttribDivisor(aloc.a_instanceTransform + 2, 1);
          gl.vertexAttribDivisor(aloc.a_instanceTransform + 3, 1);
        } else {
          this._instanceAttribute(
            aloc.a_instanceTransform,
            buffers.instanceTransforms,
            gl.FLOAT
          );
        }
      }
      if (buffers.instanceColors) {
        this._instanceAttribute(
          aloc.a_instanceColor,
          buffers.instanceColors,
          gl.FLOAT
        );
      }
      if (buffers.instanceUVOffsets) {
        this._instanceAttribute(
          aloc.a_instanceUV,
          buffers.instanceUVOffsets,
          gl.FLOAT
        );
      }
      this.vaoDirty = false;
    }
    deleteVao() {
      if (this.vao) {
        gl.deleteVertexArray(this.vao);
        this.vao = null;
      }
    }
    // Reference:
    // createVao -> updateFlags
    // checkLengths -> updateGlCall

    // bufferLengthDirty -> lengthMismatch + drawFn
    // bufferStructureDirty -> flags + vao + lengthMismatch + drawFn
    // dataDirty -> flags | drawFn
    checkLengths() {
      let length = -1;
      let lengthIns = -1;
      let mismatch =
        !this.buffers.position || this.buffers.position.length == 0;
      for (const name in this.buffers) {
        const buffer = this.buffers[name];
        if (buffer.type == 0) {
          if (length == -1) length = buffer.length;
          else if (length !== buffer.length) mismatch = true;
        } else if (buffer.type == 1) {
          if (lengthIns == -1) lengthIns = buffer.length;
          else if (lengthIns !== buffer.length) mismatch = true;
        }
      }
      this.lengthsDirty = false;
      this.lengthsMismatch = mismatch;
    }
    updateFlags() {
      const buffers = this.buffers;
      const data = this.data;

      const flags = [];

      // Buffer related flags
      if (buffers.colors) flags.push("COLORS");
      if (buffers.texCoords) flags.push(`TEXTURES ${buffers.texCoords.size}`);
      if (buffers.boneIndices && data.bonesDiff) {
        flags.push(`SKINNING ${buffers.boneIndices.size}`);
        flags.push(`BONE_COUNT ${data.bonesDiff.length / 16}`);
      }
      if (buffers.instanceTransforms) {
        flags.push("INSTANCING");
        if (buffers.instanceTransforms.size <= 3) flags.push("INSTANCE_POS");
        if (buffers.instanceTransforms.size == 4)
          flags.push("INSTANCE_POS_SCALE");
        if (buffers.instanceTransforms.size == 16)
          flags.push("INSTANCE_MATRIX");
      }
      if (buffers.instanceColors) flags.push("INSTANCE_COLOR");
      if (buffers.instanceUVOffsets)
        flags.push(
          buffers.instanceUVOffsets.size == 4 ? "INSTANCE_UVS" : "INSTANCE_UV"
        );

      // Data related flags
      if (data.interpolation) flags.push(data.interpolation);
      if (data.alphaTest > 0) flags.push("ALPHATEST");
      if (data.makeOpaque) flags.push("MAKE_OPAQUE");
      if (data.billboarding) flags.push("BILLBOARD");
      if (data.uvOffset) flags.push("UV_OFFSET");
      if (data.primitives === gl.POINTS) flags.push("POINT_SIZE");

      this.flagsDirty = false;
      this.flagsArray = flags;
      this.flagsString = flags.join("|");
    }
    updateDrawFn() {
      const data = this.data;
      const buffers = this.buffers;
      const length = buffers.position ? buffers.position.length : 0;
      const primitives = data.primitives ?? gl.TRIANGLES;
      const indicesType = buffers.indices
        ? BytesPerElToGlType[buffers.indices.bytesPerEl]
        : 0;

      if (
        data.drawRanges &&
        data.drawRanges[0].length == data.drawRanges[1].length
      ) {
        const multiDrawCount = data.drawRanges[0].length;
        let starts = [];
        let amounts = [];
        for (let i = 0; i < multiDrawCount; i++) {
          const drStart = data.drawRanges[0][i];
          const drAmount = data.drawRanges[1][i];
          const amountMax = buffers.indices ? buffers.indices.length : length;
          const size = buffers.indices ? buffers.indices.bytesPerEl : 1;
          const start = drStart * size;
          const end = Math.min(drStart + drAmount, amountMax);
          const amount = end - drStart;
          starts.push(start);
          amounts.push(amount);
        }
        if (buffers.instanceTransforms) {
          let instanceCount = buffers.instanceTransforms.length;
          if (data.maxInstances && instanceCount > data.maxInstances) {
            instanceCount = data.maxInstances;
          }
          // No one will seriosly use instancing + multi-draw, so performance here doesn't matter
          const instanceCounts = new Float32Array(multiDrawCount).fill(
            instanceCount
          );
          if (buffers.indices) {
            this.drawFn = ext_md.multiDrawElementsInstancedWEBGL.bind(
              ext_md,
              primitives,
              amounts,
              0,
              indicesType,
              starts,
              0,
              instanceCounts,
              0,
              multiDrawCount
            );
          } else {
            this.drawFn = ext_md.multiDrawArraysInstancedWEBGL.bind(
              ext_md,
              primitives,
              starts,
              0,
              amounts,
              0,
              instanceCounts,
              0,
              multiDrawCount
            );
          }
        } else {
          if (buffers.indices) {
            this.drawFn = ext_md.multiDrawElementsWEBGL.bind(
              ext_md,
              primitives,
              amounts,
              0,
              indicesType,
              starts,
              0,
              multiDrawCount
            );
          } else {
            this.drawFn = ext_md.multiDrawArraysWEBGL.bind(
              ext_md,
              primitives,
              starts,
              0,
              amounts,
              0,
              multiDrawCount
            );
          }
        }
      } else {
        let start = 0;
        let amount = buffers.indices ? buffers.indices.length : length;
        if (data.drawRange) {
          const size = buffers.indices ? buffers.indices.bytesPerEl : 1;
          start = data.drawRange[0] * size;
          const end = Math.min(data.drawRange[0] + data.drawRange[1], amount);
          amount = end - data.drawRange[0];
        }
        if (buffers.instanceTransforms) {
          let instanceCount = buffers.instanceTransforms.length;
          if (data.maxInstances && instanceCount > data.maxInstances) {
            instanceCount = data.maxInstances;
          }
          if (buffers.indices) {
            this.drawFn = gl.drawElementsInstanced.bind(
              gl,
              primitives,
              amount,
              indicesType,
              start,
              instanceCount
            );
          } else {
            this.drawFn = gl.drawArraysInstanced.bind(
              gl,
              primitives,
              start,
              amount,
              instanceCount
            );
          }
        } else {
          if (buffers.indices) {
            this.drawFn = gl.drawElements.bind(
              gl,
              primitives,
              amount,
              indicesType,
              start
            );
          } else {
            this.drawFn = gl.drawArrays.bind(gl, primitives, start, amount);
          }
        }
      }
      this.drawFnDirty = false;
    }
    destroy() {
      for (let name in this.myBuffers) {
        this.myBuffers[name].destroy();
      }
      this.myData.texture?.destroy();
      for (const otherMesh of this.dependants) {
        otherMesh.dependencies.delete(this);
      }
      for (const otherMesh of this.dependencies) {
        otherMesh.dependants.delete(this);
      }
      for (const otherMesh of this.dependants) {
        otherMesh.update(Update_all);
      }
      this.deleteVao();
      this.destroyed = true;
      //TODO: continue
    }
  }
  const MeshPropFns = {
    "inherits from": (mesh) =>
      Array.from(mesh.dependencies)
        .map((m) => m.name)
        .join(","),
    "is inherited by": (mesh) =>
      Array.from(mesh.dependants)
        .map((m) => m.name)
        .join(","),
    "is valid for drawing": (mesh) => mesh.checkIfValid(),
    "has vertex indices": (mesh) => !!mesh.buffers.indices,
    "has positions": (mesh) => !!mesh.buffers.position,
    "has colors": (mesh) => !!mesh.buffers.colors,
    "has texture coordinates": (mesh) => !!mesh.buffers.texCoords,
    "has bone indices/weights": (mesh) => !!mesh.buffers.boneIndices,
    "has bones": (mesh) => !!mesh.data.bonesDiff,
    "has instanced positions": (mesh) => !!mesh.buffers.instanceTransforms,
    "has instanced colors": (mesh) => !!mesh.buffers.instanceColors,
    "has instanced uvs": (mesh) => !!mesh.buffers.instanceUVOffsets,

    "has texture": (mesh) => !!mesh.data.texture,
    "texture width": (mesh) => mesh.data.texture?.width,
    "texture height": (mesh) => mesh.data.texture?.height,
    "texture stores depth": (mesh) => mesh.data.texture?.hasDepthBuffer,
    "texture depth write": (mesh) => mesh.data.texture?.depthWrite,
    "texture depth test": (mesh) => mesh.data.texture?.depthTest,
    "texture is 2D": (mesh) => mesh.data.texture instanceof Texture2D,
    "texture is cube": (mesh) => mesh.data.texture instanceof TextureCube,
    "texture is loading": (mesh) => mesh.data.texture?.isLoading?.(),
    "texture has failed to load": (mesh) =>
      mesh.data.texture?.hasFailedToLoad?.(),

    "primitive type": (mesh) => mesh.data.primitivesName ?? "triangles",
    "primitive size": (mesh) => mesh.data.primitivesSize ?? 1,
    "blending type": (mesh) => (mesh.data.blending ?? Blendings.default).name,
    "culling type": (mesh) => (mesh.data.culling ?? Cullings.nothing).name,
    "alpha threshold": (mesh) => mesh.data.alphaTest ?? 0,
    "makes opaque": (mesh) => !!mesh.data.makeOpaque,
    "has billboarding": (mesh) => !!mesh.data.billboarding,
    "has vertex draw range": (mesh) => !!mesh.data.drawRange,
    "vertex draw range start": (mesh) =>
      mesh.data.drawRange && mesh.data.drawRange[0] + 1,
    "vertex draw range end": (mesh) =>
      mesh.data.drawRange && mesh.data.drawRange[0] + mesh.data.drawRange[1],
    "vertex draw range length": (mesh) =>
      mesh.data.drawRange && mesh.data.drawRange[1],
    "instance draw limit": (mesh) => mesh.data.maxInstances ?? Infinity,

    "partial list update enabled": (mesh) => mesh.uploadOffset >= 0,
    "estimate own VRAM usage": (mesh) => mesh.estimateVRAM(),
    "estimate own list VRAM usage": (mesh) => mesh.estimateListVRAM(),
    "estimate own texture VRAM usage": (mesh) => mesh.estimateTextureVRAM(),
  };
  let workerSrc = `
  class OffModelImporter {
    constructor(dataRaw) {
      const dataStr = dataRaw.map(str => str.split("#")[0].replaceAll("\t", " ").trim()).filter(str => str.length);
      const dataArr = dataStr.map(str => str.split(" ").filter(e => e));
      let i = 0;
      if (dataStr[i].endsWith("OFF")) i++;
      if (dataArr[i].length !== 3) return false;
      const [vertexCount, faceCount, edgeCount] = dataArr[i].map(n => +n); i++;
      const vertices = dataArr.slice(i, i+vertexCount); i += vertexCount;
      const faces = dataArr.slice(i, i+faceCount); i += faceCount;
      this.vertices = vertices;
      this.output = {
        xyz: [],
        rgba: []
      }
      for(const face of faces) {
        const nVerts = +face[0];
        this.addPoly(face.slice(1, 1+nVerts), face.slice(1+nVerts));
      }
      let hasColor = false;
      const rgba = this.output.rgba;
      for(let i=0; i<rgba.length; i++) {
        if (rgba[i] < 1) {
          hasColor = true;
          break;
        }
      }
      if (!hasColor) delete this.output.rgba;
    }
    addPoly(vs, fallback) {
      fallback = fallback.map(this.parseColor);
      if (fallback.length == 3) fallback.push(1);
      for(let i=2; i<vs.length; i++) {
        this.addVertex(vs[  0], fallback);
        this.addVertex(vs[i-1], fallback);
        this.addVertex(vs[  i], fallback);
      }
    }
    addVertex(idx, fallback) {
      const v = this.vertices[idx];
      this.output.xyz.push(+v[0], +v[1], +v[2]);
      this.output.rgba.push(this.parseColor(v[3]) ?? fallback[0] ?? 1, this.parseColor(v[4]) ?? fallback[1] ?? 1, this.parseColor(v[5]) ?? fallback[2] ?? 1, this.parseColor(v[6]) ?? fallback[3] ?? 1);
    }
    parseColor(string) {
      const number = +string;
      if (!Number.isFinite(number)) return undefined;
      if (string.indexOf(".") == -1) return number / 255;
      return number;
    }
  }
  class ObjModelImporter {
    constructor(str) {
      const materials = new Map();
      let materialCount = 0;
      const materialWriteNoop = {id:0, r:1, g:1, b:1, a:1};
      const materialDefault = {id:0, r:1, g:1, b:1, a:1};
      let materialLast = materialWriteNoop;
      let materialUsed = materialDefault;
      let materialUsedId = 0;
      let inRGBEnabled = false;
      let inUVEnabled = false;
      let inNorEnabled = false;
      let outRGBAEnabled = false;
      let outUVEnabled = false;
      let outNorEnabled = false;
      const inXYZ = [];
      const inRGB = [];
      const inUV = [];
      const inNor = [];
      const inToOutMetadata = []; // index into outMetadata from corresponding v
      const outMetadata = []; // [material index, vt index, vn index, output index if yes, next outMetadata of the same v if no] * outVertCount
      let outVertCount = 0;
      const outIndices = [];
      const outXYZ = [];
      const outRGBA = [];
      const outUV = [];
      const outNor = [];
      const faceIndices = [0,0,0, 0,0,0, 0,0,0]; // v1/vt1/vn1 v2/vt2/vn2 v3/vt3/vn3
      let faceI = 0;
      let error = false;
      let i = 0;
      const len = str.length;
      const skipOptionalWhitespace = () => {
        let c = str.charCodeAt(i);
        while (i < len && c <= 32 && c !== 10 && c !== 13) { // 10='\\n' 13='\\r' but also 35='#' is implied from <=32
          i++;
          c = str.charCodeAt(i);
        }
      };
      const skipMandatoryWhitespace = () => {
        const iOld = i;
        let c = str.charCodeAt(i);
        while (i < len && c <= 32 && c !== 10 && c !== 13) { // 10='\\n' 13='\\r' but also 35='#' is implied from <=32
          i++;
          c = str.charCodeAt(i);
        }
        if (i === iOld) error = true;
      };
      const skipUntilWhitespace = () => {
        let c = str.charCodeAt(i);
        while (i < len && c > 32 && c !== 35) { // 35='#' but also 10='\\n' 13='\\r' are implied from >32
          i++;
          c = str.charCodeAt(i);
        }
      };
      const skipToNextLine = () => {
        let c = str.charCodeAt(i);
        while (i < len && c !== 10 && c !== 13) { // 10='\\n' 13='\\r'
          i++;
          c = str.charCodeAt(i);
        }
        while (i < len && (c === 10 || c === 13)) { // 10='\\n' 13='\\r'
          i++;
          c = str.charCodeAt(i);
        }
      };
      const hasMore = () => {
        skipMandatoryWhitespace();
        let c = str.charCodeAt(i);
        return i < len && c !== 10 && c !== 13 && c !== 35 && !error; // 10='\\n' 13='\\r' 35='#'
      };
      const readFloat = () => {
        // sign
        let sign = 1;
        if (i < len) {
          const code = str.charCodeAt(i);
          if (code === 45) { // '-'
            sign = -1;
            i++;
          } else if (code === 43) { // '+'
            i++;
          }
        }

        // integer part
        let result = 0;
        let hasDigits = false;
        while (i < len) {
          const code = str.charCodeAt(i);
          if (code >= 48 && code <= 57) { // '0' - '9'
            result = result * 10 + (code - 48);
            hasDigits = true;
            i++;
          } else {
            break;
          }
        }

        // fractional part
        if (i < len && str.charCodeAt(i) === 46) { // '.'
          i++;
          let fraction = 0;
          let divisor = 1;
          while (i < len) {
            const code = str.charCodeAt(i);
            if (code >= 48 && code <= 57) {
              fraction = fraction * 10 + (code - 48);
              divisor *= 10;
              hasDigits = true;
              i++;
            } else {
              break;
            }
          }
          result += fraction / divisor;
        }

        // cases when no digits were found (e.g. '', '-', '.')
        if (!hasDigits) {
          error = true;
          return NaN;
        }

        // scientific notation (e.g. 1.5e-3, 2E4)
        if (i < len) {
          const eCode = str.charCodeAt(i);
          if (eCode === 101 || eCode === 69) { // 101='e' 69='E'
            const expStart = i; // save position in case 'e' isn't followed by digits
            i++;

            let expSign = 1;
            if (i < len) {
              const signCode = str.charCodeAt(i);
              if (signCode === 45) {
                expSign = -1;
                i++;
              } else if (signCode === 43) {
                i++;
              }
            }

            let exp = 0;
            let hasExpDigits = false;
            while (i < len) {
              const code = str.charCodeAt(i);
              if (code >= 48 && code <= 57) {
                exp = exp * 10 + (code - 48);
                hasExpDigits = true;
                i++;
              } else {
                break;
              }
            }

            if (hasExpDigits) {
              result *= Math.pow(10, expSign * exp);
            } else {
              i = expStart; // rewind if 'e' isn't followed by digits
            }
          }
        }

        return sign * result;
      };
      const readInt = (supressErrors) => {
        if (error === true) return 0;

        // sign
        let sign = 1;
        if (i < len) {
          const code = str.charCodeAt(i);
          if (code === 45) { // '-'
            sign = -1;
            i++;
          } else if (code === 43) { // '+'
            i++;
          }
        }

        // integer part
        let result = 0;
        let hasDigits = supressErrors;
        while (i < len) {
          const code = str.charCodeAt(i);
          if (code >= 48 && code <= 57) { // '0' - '9'
            result = result * 10 + (code - 48);
            hasDigits = true;
            i++;
          } else {
            break;
          }
        }

        if (hasDigits === false) error = true;
        return sign * result;
      };
      const readChar = (targetC) => {
        if (error === true) return false;
        let c = str.charCodeAt(i);
        if (c === targetC) {
          i++;
          return true;
        } else {
          return false;
        }
      };
      const readFaceVertex = () => {
        if (faceI === 9) {
          faceIndices[3] = faceIndices[6];
          faceIndices[4] = faceIndices[7];
          faceIndices[5] = faceIndices[8];
          faceI -= 3;
        }
        let v=0, vt=0, vn=0;
        v = readInt(false);
        if (readChar(47)) {
          vt = readInt(true);
          if (readChar(47)) {
            vn = readInt(true);
          }
        }
        if (error === true) return;
        faceIndices[faceI] = v;
        faceIndices[faceI+1] = vt;
        faceIndices[faceI+2] = vn;
        faceI += 3;
        if (faceI === 9) {
          outer: for(let faceJ=0; faceJ<9; faceJ+=3) {
            let v  = faceIndices[faceJ+0];
            let vt = faceIndices[faceJ+1];
            let vn = faceIndices[faceJ+2];
            v  = v  >= 0 ? v -1 : inXYZ.length/3+v;
            vt = vt >= 0 ? vt-1 : inUV .length/2+vt;
            vn = vn >= 0 ? vn-1 : inNor.length/3+vn;

            let metaI = inToOutMetadata[v];
            while (metaI > -1) {
              if (outMetadata[metaI+0] === materialUsedId && outMetadata[metaI+1] === vt && outMetadata[metaI+2] === vn) {
                outIndices.push(outMetadata[metaI+3]);
                continue outer;
              } else {
                metaI = outMetadata[metaI+4];
              }
            }
            outMetadata.push(materialUsedId, vt, vn, outVertCount, inToOutMetadata[v]);
            inToOutMetadata[v] = outMetadata.length-5;
            outVertCount++;

            const v3 = v * 3;
            outIndices.push(outVertCount - 1);
            outXYZ.push(inXYZ[v3+0], inXYZ[v3+1], inXYZ[v3+2]);
            if (outRGBAEnabled) if (inRGBEnabled && inRGB[v3+0] === inRGB[v3+0]) {
              outRGBA.push(inRGB[v3+0], inRGB[v3+1], inRGB[v3+2], materialUsed.a);
            } else {
              outRGBA.push(materialUsed.r, materialUsed.g, materialUsed.b, materialUsed.a);
            }
            if (vt > -1) {
              if (!outUVEnabled) {
                enableOutUV();
                outUV.length -= 2;
              }
              const vt2 = vt * 2;
              outUV.push(inUV[vt2+0], inUV[vt2+1]);
            } else if (outUVEnabled) {
              outUV.push(0, 0);
            }
            if (vn > -1) {
              if (!outNorEnabled) {
                enableOutNor();
                outNor.length -= 3;
              }
              const vn3 = vn * 3;
              outNor.push(inNor[vn3+0], inNor[vn3+1], inNor[vn3+2]);
            } else if (outNorEnabled) {
              outNor.push(0, 0, 0);
            }
          }
        }
      };
      const enableInRGB = () => {
        inRGBEnabled = true;
        inRGB.length = inXYZ.length;
        inRGB.fill(NaN);
        if (!outRGBAEnabled) enableOutRGBA();
      };
      const enableOutRGBA = () => {
        outRGBAEnabled = true;
        outRGBA.length = outVertCount * 4;
        outRGBA.fill(1);
      };
      const enableInUV = () => {
        inUVEnabled = true;
      };
      const enableOutUV = () => {
        outUVEnabled = true;
        outUV.length = outVertCount * 2;
        outUV.fill(0);
      };
      const enableInNor = () => {
        inNorEnabled = true;
      };
      const enableOutNor = () => {
        outNorEnabled = true;
        outNor.length = outVertCount * 3;
        outNor.fill(0);
      };

      while(i < len) {
        skipOptionalWhitespace();
        const opStart = i;
        skipUntilWhitespace();
        decode: {
          error = false;
          const opLen = i - opStart;
          if (opLen === 1) {
            const c0 = str.charCodeAt(opStart+0);

            if (c0 === 118) { // v
              // vertex positions
              skipMandatoryWhitespace();
              const x = readFloat();
              skipMandatoryWhitespace();
              const y = readFloat();
              skipMandatoryWhitespace();
              const z = readFloat();
              inXYZ.push(x, y, z);
              inToOutMetadata.push(-1);

              // optional vertex colors
              if (!hasMore()) {
                if (inRGBEnabled) inRGB.push(NaN, NaN, NaN);
                break decode;
              }
              const r = readFloat();
              skipMandatoryWhitespace();
              const g = readFloat();
              skipMandatoryWhitespace();
              const b = readFloat();
              if (error) {
                if (inRGBEnabled) inRGB.push(NaN, NaN, NaN);
                break decode;
              }
              if (!inRGBEnabled) {
                enableInRGB();
                inRGB.length -= 3;
              }
              inRGB.push(r, g, b);

            } else if (c0 === 102) { // f
              faceI = 0;
              while(hasMore()) {
                readFaceVertex();
              }

            } else if (c0 == 100) { // d
              // opacity
              skipMandatoryWhitespace();
              const opacity = readFloat();
              if (error) break decode;
              materialLast.a = opacity;
              if (!outRGBAEnabled && opacity < 1) {
                enableOutRGBA();
              }

            }
          } else if (opLen === 2) {
            const c01 = str.charCodeAt(opStart+0) | (str.charCodeAt(opStart+1) << 16);
            if (c01 === 7602294) { // vt
              // vertex texture coordinates
              skipMandatoryWhitespace();
              const u = readFloat();
              skipMandatoryWhitespace();
              const v = readFloat();
              if (!inUVEnabled) {
                enableInUV();
              }
              inUV.push(u, 1-v);

            } else if (c01 === 7209078) { // vn
              // vertex normals
              skipMandatoryWhitespace();
              const x = readFloat();
              skipMandatoryWhitespace();
              const y = readFloat();
              skipMandatoryWhitespace();
              const z = readFloat();
              if (!inNorEnabled) {
                enableInNor();
              }
              inNor.push(x, y, z);

            } else if (c01 === 6553675) { // Kd
              // diffuse color
              skipMandatoryWhitespace();
              const r = readFloat();
              skipMandatoryWhitespace();
              const g = readFloat();
              skipMandatoryWhitespace();
              const b = readFloat();
              if (error) break decode;
              materialLast.r = r;
              materialLast.g = g;
              materialLast.b = b;
              if (!outRGBAEnabled && (r < 1 || g < 1 || b < 1)) {
                enableOutRGBA();
              }

            } else if (c01 === 7471188) { // Tr
              // transparency
              skipMandatoryWhitespace();
              const tr = readFloat();
              if (error) break decode;
              materialLast.a = 1 - tr;
              if (!outRGBAEnabled && tr > 0) {
                enableOutRGBA();
              }

            }
          }  else if (opLen === 6) {
            const c01 = str.charCodeAt(opStart+0) | (str.charCodeAt(opStart+1) << 16);
            const c23 = str.charCodeAt(opStart+2) | (str.charCodeAt(opStart+3) << 16);
            const c45 = str.charCodeAt(opStart+4) | (str.charCodeAt(opStart+5) << 16);
            if (c01 === 6619246 && c23 === 7143543 && c45 === 7078004) { // newmtl
              if (!hasMore()) {
                materialLast = materialWriteNoop;
                break decode;
              }
              const nameStart = i;
              skipUntilWhitespace();
              const name = str.slice(nameStart, i);
              materialCount++;
              materialLast = {id:materialCount, r:1, g:1, b:1, a:1};
              materials.set(name, materialLast);

            } else if (c01 === 7536757 && c23 === 7143525 && c45 === 7078004) { // usemtl
              if (!hasMore()) {
                materialUsed = materialDefault;
                materialUsedId = materialUsed.id;
                break decode;
              }
              const nameStart = i;
              skipUntilWhitespace();
              const name = str.slice(nameStart, i);
              materialUsed = materials.get(name) ?? materialDefault;
              materialUsedId = materialUsed.id;

            }
          }
        }
        skipToNextLine();
      }

      this.output = {};
      this.output.indices = outIndices;
      this.output.xyz = outXYZ;
      if (outRGBAEnabled) this.output.rgba = outRGBA;
      if (outUVEnabled) this.output.uv = outUV;
      if (outNorEnabled) this.output.normal = outNor;
    }
  }
  onmessage = (evt) => {
    const {id, type, string, importMatrix} = evt.data;
    let output = null;
    const transfer = [];
    try {
      let model = null;
      if (type == "obj mtl") model = new ObjModelImporter(string);
      if (type == "off") model = new OffModelImporter(string.split("\\n"));
      if (!model) throw new Error("Unrecognized model type: "+type);
      output = model.output;
      if (output.xyz) {
        const xyz = output.xyz;
        let needsScaling = false;
        for(let i=0; i<16; i++) {
          if (importMatrix[i] !== +(i%5 == 0)) {
            needsScaling = true;
          }
        }
        const a = importMatrix;
        if (needsScaling) {
          for(let i=0; i<xyz.length; i+=3) {
            const x = xyz[i];
            const y = xyz[i+1];
            const z = xyz[i+2];
            xyz[i  ] = x * a[0] + y * a[4] + z * a[8] + a[12];
            xyz[i+1] = x * a[1] + y * a[5] + z * a[9] + a[13];
            xyz[i+2] = x * a[2] + y * a[6] + z * a[10] + a[14];
          }
        }
      }
      if (output.rgba) {
        const rgba = output.rgba;
        for(let i=0; i<rgba.length; i++) {
          rgba[i] *= 255;
        }
      }

      if (output.indices) output.indices = new Uint32Array(output.indices);
      if (output.xyz) output.xyz = new Float32Array(output.xyz);
      if (output.rgba) output.rgba = new Uint8Array(output.rgba);
      if (output.normal) output.normal = new Float32Array(output.normal);
      if (output.uv) output.uv = new Float32Array(output.uv);

      if (output.indices) transfer.push(output.indices.buffer);
      if (output.xyz) transfer.push(output.xyz.buffer);
      if (output.rgba) transfer.push(output.rgba.buffer);
      if (output.normal) transfer.push(output.normal.buffer);
      if (output.uv) transfer.push(output.uv.buffer);
    } catch(e) {
      output = null;
      console.error(e);
    }
    postMessage({ id, output: output }, transfer);
  }
  `;
  class ModelDecoder {
    constructor() {
      this.worker = null;
      this.timeout = -1;
      this.timeoutCreated = 0;
      this.queue = [];
      this.sent = new Map();
      this.timeLimit = 90000; // 90 seconds
      this.byteLimit = 33554432; // 32 MiB
      this.fileLimit = 10; // 10 files
      this.bytesInFlight = 0;
      this.filesInFlight = 0;
      this.fileId = 0;
      this.boundHandle = this.handle.bind(this);
      this.boundOnWorkerTimeout = this.onWorkerTimeout.bind(this);
    }
    decode(type, string, importMatrix) {
      const id = this.fileId++;
      return new Promise((resolve) => {
        this.queue.push({
          send: { id, type, string, importMatrix },
          keep: { id, resolve, size: string.length },
        });
        this.tryAdvanceQueue();
      });
    }
    tryAdvanceQueue() {
      while (true) {
        if (this.queue.length == 0) return;
        const item = this.queue[0];
        if (this.filesInFlight + 1 > this.fileLimit) return;
        if (
          this.bytesInFlight + item.keep.size > this.byteLimit &&
          this.filesInFlight > 0
        )
          return;
        this.queue.shift();
        this.sent.set(item.keep.id, item.keep);
        this.recomputeInFlight();
        this.send(item.send);
        if (this.timeout === -1) {
          this.timeout = setTimeout(this.boundOnWorkerTimeout, this.timeLimit);
          this.timeoutCreated = performance.now();
        }
      }
    }
    handle(event) {
      const item = this.sent.get(event.data.id);
      if (item) {
        this.sent.delete(event.data.id);
        this.recomputeInFlight();
        item.resolve(event.data.output);
        this.tryAdvanceQueue();
      }

      // restart timer
      // however, clearTimeout and setTimeout are surprizingly expensive
      // so avoid doing it too much
      const now = performance.now();
      const needsTimerRunning = this.sent.size > 0;
      const createdLongAgo = now - this.timeoutCreated > 1000;
      if (this.timeout > -1) {
        // timer is running
        if (needsTimerRunning) {
          // restart
          if (createdLongAgo) {
            // existing timer will trigger too early
            clearTimeout(this.timeout);
            this.timeout = setTimeout(
              this.boundOnWorkerTimeout,
              this.timeLimit
            );
            this.timeoutCreated = now;
          } else {
            // existing timer is good enough
            // nothing to do
          }
        } else {
          // stop
          clearTimeout(this.timeout);
          this.timeout = -1;
          this.timeoutCreated = 0;
        }
      } else {
        // timer isn't running
        if (needsTimerRunning) {
          // start
          this.timeout = setTimeout(this.boundOnWorkerTimeout, this.timeLimit);
          this.timeoutCreated = now;
        } else {
          // no timer running, no timer needed
          // nothing to do
        }
      }
    }
    recomputeInFlight() {
      let filesInFlight = 0;
      let bytesInFlight = 0;
      for (const [_id, item] of this.sent) {
        filesInFlight += 1;
        bytesInFlight += item.size;
      }
      this.filesInFlight = filesInFlight;
      this.bytesInFlight = bytesInFlight;
    }
    clear() {
      this.clearQueue();
      this.clearSent();
    }
    destroy() {
      this.clearQueue();
      this.clearSent();
      this.destroyWorker();
    }
    clearQueue() {
      for (const item of this.queue) {
        item.resolve(null);
      }
      this.queue = [];
    }
    clearSent() {
      for (const [_id, item] of this.sent) {
        item.resolve(null);
      }
      this.sent.clear();
      this.recomputeInFlight();
      if (this.timeout !== -1) {
        clearTimeout(this.timeout);
        this.timeout = -1;
        this.timeoutCreated = 0;
      }
    }
    destroyWorker() {
      if (this.worker) {
        this.worker.removeEventListener("message", this.boundHandle);
        this.worker.terminate();
        this.worker = null;
      }
    }
    send(data) {
      if (!this.worker) {
        this.worker = new Worker(
          `data:text/javascript;base64,${btoa(workerSrc)}`
        );
        this.worker.addEventListener("message", this.boundHandle);
      }
      this.worker.postMessage(data);
    }
    onWorkerTimeout() {
      console.warn(
        "Simple3D: Worker took too long to decode the model and was terminated"
      );
      this.clearSent(); // yes, those will be lost, but if they are restared, it'd probably get stuck again
      this.destroyWorker();
      this.tryAdvanceQueue();
    }
  }
  class SimpleSkin extends Scratch.vm.renderer.exports.Skin {
    constructor(id, renderer) {
      super(id, renderer);
      const gl = renderer.gl;
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      this._texture = texture;
      this.updateNativeSize();
      this.resizeCanvas();
    }
    dispose() {
      if (this._texture) {
        this._renderer.gl.deleteTexture(this._texture);
        this._texture = null;
      }
      super.dispose();
    }
    get size() {
      return this._nativeSize;
    }
    getTexture(scale) {
      return this._texture || super.getTexture();
    }
    updateContent() {
      const gl = this._renderer.gl;
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.bindTexture(gl.TEXTURE_2D, this._texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        canvas
      );
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      this._silhouette.update(canvas);
      this.emitWasAltered();
    }
    resizeCanvas() {
      const nextSize =
        canvasResolution ||
        (renderer.useHighQualityRender
          ? [renderer.canvas.width, renderer.canvas.height]
          : this._nativeSize);
      if (canvas.width === nextSize[0] && canvas.height === nextSize[1]) return;
      canvas.width = nextSize[0];
      canvas.height = nextSize[1];
      if (currentRenderTarget == canvasRenderTarget)
        currentRenderTarget.updateViewport();
      runtime.startHats(`${extensionId}_whenCanvasResized`);
      this.updateContent();
    }
    updateNativeSize() {
      this._nativeSize = canvasNativeSize || renderer.getNativeSize();
      this._rotationCenter = [this._nativeSize[0] / 2, this._nativeSize[1] / 2];
    }
    useNearest() {
      return canvasUseNearest;
    }
  }
  function addSimple3DLayer(publicApi) {
    // Register new drawable group "simple3D"
    // To undertsand how this patch works, first understand how those are interconnected:
    // renderer._groupOrdering => renderer._layerGroups => renderer._drawList => renderer._allDrawables
    let index = renderer._groupOrdering.indexOf("video");
    renderer._groupOrdering.splice(index + 1, 0, "simple3D");
    renderer._layerGroups["simple3D"] = {
      groupIndex: 0,
      drawListOffset: renderer._layerGroups["video"].drawListOffset,
    };
    for (let i = 0; i < renderer._groupOrdering.length; i++) {
      renderer._layerGroups[renderer._groupOrdering[i]].groupIndex = i;
    }

    // Create drawable and skin
    skinId = renderer._nextSkinId++;
    const skin = new SimpleSkin(skinId, renderer);
    renderer._allSkins[skinId] = skin;
    drawableId = renderer.createDrawable("simple3D");
    const drawable = renderer._allDrawables[drawableId];
    renderer.updateDrawableSkinId(drawableId, skinId);

    // Prevent pick() from trying to read all the pixels from the 3D skin as this drawable does not
    // correspond to a target, so it can't be dragged or anything like that. Fixes pick() doing an
    // unnecessary GPU -> CPU transfer (very slow) for a collision test whose result doesn't matter.
    if (renderer.markDrawableAsNoninteractive) {
      renderer.markDrawableAsNoninteractive(drawableId);
    }

    // Detect resizing
    drawable.setHighQuality = function (...args) {
      Object.getPrototypeOf(this).setHighQuality(...args);
      runtime.startHats(`${extensionId}_whenStageResized`);
      if (!canvasNativeSize) this.skin.updateNativeSize();
      if (!canvasResolution) this.skin.resizeCanvas();
    };

    // Support for SharkPool's Layer Control extension
    drawable.customDrawableName = "Simple3D Layer";

    if (!publicApi.redraw) {
      const drawOriginal = renderer.draw;
      renderer.draw = function () {
        if (this.dirty && publicApi.redraw) publicApi.redraw();
        drawOriginal.call(this);
      };
    }

    publicApi.redraw = function () {
      if (canvasDirty) {
        skin.updateContent(canvas);
        canvasDirty = false;
      }
      if (tmpArrayBufferMaxLength * 2 < tmpArrayBuffer.byteLength) {
        tmpArrayBuffer = new ArrayBuffer(tmpArrayBufferMaxLength);
        //console.log("shrunk to ", tmpArrayBufferMaxLength);
      }
      tmpArrayBufferMaxLength = 0;
    };
    publicApi.redraw();
  }
  function removeSimple3DLayer() {
    renderer.destroyDrawable(drawableId, "simple3D");
    renderer.destroySkin(skinId);

    const index = renderer._groupOrdering.indexOf("simple3D");
    if (index == -1) return;
    const start = renderer._layerGroups["simple3D"].drawListOffset;
    const end =
      renderer._layerGroups[renderer._groupOrdering[index + 1]].drawListOffset;
    if (start !== end) return;
    renderer._groupOrdering.splice(index, 1);
    delete renderer._layerGroups["simple3D"];
    for (let i = 0; i < renderer._groupOrdering.length; i++) {
      renderer._layerGroups[renderer._groupOrdering[i]].groupIndex = i;
    }
    publicApi.redraw = null;
  }
  let Locations = {
    a_position: 0,
    a_color: 1,
    a_uv: 2,
    a_index: 3,
    a_weight: 4,
    a_instanceTransform: 5,
    a_instanceColor: 9,
    a_instanceUV: 10,
  };
  let vshSrc = `
#ifdef MSAA_CENTROID
#define INTERPOLATION centroid
#endif
#ifdef MSAA_SAMPLE
#extension GL_OES_shader_multisample_interpolation : require
#define INTERPOLATION sample
#endif
#ifndef INTERPOLATION
#define INTERPOLATION
#endif

precision highp float;

layout (location=${Locations.a_position}) in vec4 a_position;
#ifdef COLORS
layout (location=${Locations.a_color}) in vec4 a_color;
#endif
#ifdef TEXTURES
#if TEXTURES == 2
layout (location=${Locations.a_uv}) in vec2 a_uv;
#elif TEXTURES == 3
layout (location=${Locations.a_uv}) in vec3 a_uv;
#endif
#endif
#ifdef SKINNING
#if SKINNING == 1
layout (location=${Locations.a_index}) in float a_index;
#elif SKINNING == 2
layout (location=${Locations.a_index}) in vec2 a_index;
layout (location=${Locations.a_weight}) in vec2 a_weight;
#elif SKINNING == 3
layout (location=${Locations.a_index}) in vec3 a_index;
layout (location=${Locations.a_weight}) in vec3 a_weight;
#elif SKINNING == 4
layout (location=${Locations.a_index}) in vec4 a_index;
layout (location=${Locations.a_weight}) in vec4 a_weight;
#endif
#endif
#ifdef INSTANCE_POS
layout (location=${Locations.a_instanceTransform}) in vec3 a_instanceTransform;
#endif
#ifdef INSTANCE_POS_SCALE
layout (location=${Locations.a_instanceTransform}) in vec4 a_instanceTransform;
#endif
#ifdef INSTANCE_MATRIX
layout (location=${Locations.a_instanceTransform}) in mat4 a_instanceTransform;
#endif
#ifdef INSTANCE_COLOR
layout (location=${Locations.a_instanceColor}) in vec4 a_instanceColor;
#endif
#ifdef INSTANCE_UV
layout (location=${Locations.a_instanceUV}) in vec2 a_instanceUV;
#endif
#ifdef INSTANCE_UVS
layout (location=${Locations.a_instanceUV}) in vec4 a_instanceUV;
#endif

INTERPOLATION out vec4 v_color;
#ifdef TEXTURES
#if TEXTURES == 2
INTERPOLATION out vec2 v_uv;
#elif TEXTURES == 3
INTERPOLATION out vec3 v_uv;
#endif
#endif
INTERPOLATION out vec3 v_viewpos;

uniform Global {
  highp mat4 u_projection;
  highp mat4 u_view;
  highp mat4 u_model;
  highp vec4 u_color_mul;
  highp vec4 u_color_add;
  highp vec3 u_fog_color;
  highp float u_fog_dist_min;
  highp vec3 u_fog_position;
  highp float u_fog_dist_diff;
};
#ifdef UV_OFFSET
uniform vec2 u_uvOffset;
#endif
#ifdef BONE_COUNT
uniform mat4 u_bones[BONE_COUNT];
#endif
#ifdef POINT_SIZE
uniform float u_point_size;
#endif

void main() {
  vec4 pos = a_position;
#ifdef SKINNING
#if SKINNING == 1
  pos = u_bones[int(a_index)] * a_position;
#elif SKINNING == 2
  pos = u_bones[int(a_index.x)] * a_position * a_weight.x +
        u_bones[int(a_index.y)] * a_position * a_weight.y;
#elif SKINNING == 3
  pos = u_bones[int(a_index.x)] * a_position * a_weight.x +
        u_bones[int(a_index.y)] * a_position * a_weight.y +
        u_bones[int(a_index.z)] * a_position * a_weight.z;
#elif SKINNING == 4
  pos = u_bones[int(a_index.x)] * a_position * a_weight.x +
        u_bones[int(a_index.y)] * a_position * a_weight.y +
        u_bones[int(a_index.z)] * a_position * a_weight.z +
        u_bones[int(a_index.w)] * a_position * a_weight.w;
#endif
#endif
#ifdef FOG_IN_MODEL_SPACE
  v_viewpos = pos.xyz;
#endif
#ifdef INSTANCING
  pos = u_model * pos;
#endif
#ifdef INSTANCE_POS_SCALE
  pos.xyz *= a_instanceTransform.w;
#endif
#ifdef BILLBOARD
  vec4 pos2 = pos;
  pos = vec4(0,0,0,1);
#endif
#if defined(INSTANCE_POS) || defined(INSTANCE_POS_SCALE)
  pos.xyz += a_instanceTransform.xyz;
#endif
#ifdef INSTANCE_MATRIX
  pos = a_instanceTransform * pos;
#endif
#ifndef INSTANCING
  pos = u_model * pos;
#endif
  vec4 view = u_view * pos;
#ifdef BILLBOARD
#ifdef INSTANCE_MATRIX
  pos2 = a_instanceTransform * vec4(pos2.xyz, 0);
#endif
#ifndef INSTANCING
  pos2 = u_model * vec4(pos2.xyz, 0);
#endif
  view += pos2;
#ifdef FOG_IN_WORLD_SPACE
  v_viewpos = vec4(inverse(u_view) * view).xyz;
#endif
#else
#ifdef FOG_IN_WORLD_SPACE
  v_viewpos = pos.xyz;
#endif
#endif
#ifdef TEXTURES
#if TEXTURES == 2
  vec2 uv = a_uv;
#ifdef INSTANCE_UVS
  uv *= a_instanceUV.zw;
  uv += a_instanceUV.xy;
#endif
#ifdef INSTANCE_UV
  uv += a_instanceUV.xy;
#endif
#ifdef UV_OFFSET
  uv += u_uvOffset;
#endif
#elif TEXTURES == 3
  vec3 uv = a_uv;
#endif
#endif
  gl_Position = u_projection * view;
#ifdef COLORS
  vec4 color = a_color;
#else
  vec4 color = vec4(1);
#endif
#ifdef INSTANCE_COLOR
  color *= a_instanceColor;
#endif
  v_color = color;
#ifdef TEXTURES
  v_uv = uv;
#endif
#ifdef FOG_IN_VIEW_SPACE
  v_viewpos = view.xyz;
#endif
#ifdef FOG_POS
  v_viewpos -= u_fog_position;
#endif
#ifdef POINT_SIZE
  gl_PointSize = u_point_size;
#endif
}
`;
  let fshSrc = `
#ifdef MSAA_CENTROID
#define INTERPOLATION centroid
#endif
#ifdef MSAA_SAMPLE
#extension GL_OES_shader_multisample_interpolation : require
#define INTERPOLATION sample
#endif
#ifndef INTERPOLATION
#define INTERPOLATION
#endif

precision mediump float;

INTERPOLATION in vec4 v_color;
#ifdef TEXTURES
#if TEXTURES == 2
INTERPOLATION in vec2 v_uv;
#elif TEXTURES == 3
INTERPOLATION in vec3 v_uv;
#endif
#endif
INTERPOLATION in vec3 v_viewpos;

out vec4 outColor;

#ifdef TEXTURES
#if TEXTURES == 2
uniform sampler2D u_texture;
#elif TEXTURES == 3
uniform samplerCube u_texture;
#endif
#endif

uniform Global {
  highp mat4 u_projection;
  highp mat4 u_view;
  highp mat4 u_model;
  highp vec4 u_color_mul;
  highp vec4 u_color_add;
  highp vec3 u_fog_color;
  highp float u_fog_dist_min;
  highp vec3 u_fog_position;
  highp float u_fog_dist_diff;
};
#ifdef ALPHATEST
uniform float u_alpha_threshold;
#endif

void main() {
#ifdef TEXTURES
  vec4 color = texture(u_texture, v_uv);
  color.rgb /= color.a;
#else
  vec4 color = vec4(1);
#endif
#if defined(COLORS) || defined(INSTANCE_COLOR)
  color = color * v_color;
#endif
#ifdef ALPHATEST
  if (color.a <= u_alpha_threshold) discard;
#endif
#ifdef MAKE_OPAQUE
  color.a = 1.0;
#endif
  color = color * u_color_mul + u_color_add;
#ifdef FOG
  float fog = (length(v_viewpos) - u_fog_dist_min) / u_fog_dist_diff;
  color.rgb = mix(color.rgb, u_fog_color, clamp(fog, 0.0, 1.0));
#endif
  color.a = clamp(color.a, 0.0, 1.0);
  color.rgb *= color.a;
  outColor = color;
}
`;
  function compileProgram(flags) {
    console.log("Compiling program with flags:", flags);
    const defines =
      "#version 300 es\n" + flags.map((flag) => `#define ${flag}\n`).join("");
    const vsh = gl.createShader(gl.VERTEX_SHADER);
    const fsh = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(vsh, defines + vshSrc);
    gl.shaderSource(fsh, defines + fshSrc);
    gl.compileShader(vsh);
    gl.compileShader(fsh);
    const program = gl.createProgram();
    gl.attachShader(program, vsh);
    gl.attachShader(program, fsh);
    gl.linkProgram(program);
    const success = gl.getProgramParameter(program, gl.LINK_STATUS);
    if (!success) {
      console.log("Shader error:");
      console.log(gl.getShaderInfoLog(vsh));
      console.log(gl.getShaderInfoLog(fsh));
      console.log(gl.getProgramInfoLog(program));
      console.log(flags);
      console.log(
        (defines + vshSrc)
          .split("\n")
          .map((m, i) => (i + 1 + "").padStart(3) + ": " + m)
          .join("\n")
      );
      console.log(
        (defines + fshSrc)
          .split("\n")
          .map((m, i) => (i + 1 + "").padStart(3) + ": " + m)
          .join("\n")
      );
    }
    gl.deleteShader(vsh);
    gl.deleteShader(fsh);
    if (!success) {
      gl.deleteProgram(program);
      return {};
    }
    gl.useProgram(program);
    usedProgram = program;
    const aloc = {};
    const numAttribs = gl.getProgramParameter(program, gl.ACTIVE_ATTRIBUTES);
    for (let i = 0; i < numAttribs; i++) {
      const info = gl.getActiveAttrib(program, i);
      aloc[info.name.split("[")[0]] = gl.getAttribLocation(program, info.name);
    }
    const uval = {};
    const uloc = {};
    const numUniforms = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < numUniforms; i++) {
      const info = gl.getActiveUniform(program, i);
      uloc[info.name.split("[")[0]] = gl.getUniformLocation(program, info.name);
      uval[info.name.split("[")[0]] = 0;
    }
    return { program, aloc, uloc, uval };
  }
  class ProgramManager {
    constructor() {
      this.programs = {};
    }
    get(flagsString) {
      return this.programs[flagsString];
    }
    create(flagsString, flagsArray) {
      const program = compileProgram(flagsArray);
      this.programs[flagsString] = program;
      if (program.program) {
        const globalIndex = gl.getUniformBlockIndex(program.program, "Global");
        gl.uniformBlockBinding(program.program, globalIndex, 0);
      }
      return program;
    }
    clear() {
      for (const key in this.programs) {
        if (this.programs[key].program) {
          gl.deleteProgram(this.programs[key].program);
        }
      }
      this.programs = {};
    }
  }
  function getFallbackTexture() {
    const texture = gl.createTexture();
    boundTexture = undefined;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    // eslint-disable-next-line extension/check-can-fetch
    const image = new Image();
    image.src =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAABg2lDQ1BJQ0MgcHJvZmlsZQAAKJF9kT1Iw1AUhU9TpUUqDnYQcchQneyiIo61FYpQIdQKrTqYvPQPmjQkKS6OgmvBwZ/FqoOLs64OroIg+APi7OCk6CIl3pcUWsT44PI+znvncN99gNCqMc3qSwCabpvZdFLMF1bF0CsEhAGqmMwsY16SMvBdX/cI8P0uzrP87/25BtWixYCASJxghmkTbxDPbtoG533iKKvIKvE58aRJDRI/cl3x+I1z2WWBZ0bNXDZFHCUWyz2s9DCrmBrxDHFM1XTKF/Ieq5y3OGu1Buv0yV8YKeory1ynGkMai1iCBBEKGqiiBhtx2nVSLGTpPOnjH3X9ErkUclXByLGAOjTIrh/8D37P1ipNT3lJkSTQ/+I4H+NAaBdoNx3n+9hx2idA8Bm40rv+eguY+yS92dViR8DQNnBx3dWUPeByBxh5MmRTdqUglVAqAe9n9E0FYPgWGFjz5tY5x+kDkKNZZW6Ag0NgokzZ6z7vDvfO7d87nfn9ACRZcoedT/mXAAAAGFBMVEVtbW11dXVtbf+EhIT/bW2goKBt/21t//8Qh6V7AAAACXBIWXMAABhMAAAYdAGfqEAgAAAAB3RJTUUH6AIIAA4YBFj9GAAAABl0RVh0Q29tbWVudABDcmVhdGVkIHdpdGggR0lNUFeBDhcAAABjSURBVAjXPctBDkAwFIThqdey91ygnIAoa9EzcIBGLyDS69MW/26+ZIAvZYwhZkbpNy/saKGOyUjmFeQ2J5Z+SUJNFi+TfK+/uKJCtENbhT2gYO7UNT+ie03nfoLqV4os4X/dFf0TKILDS0AAAAAASUVORK5CYII=";
    image.onload = function () {
      boundTexture = undefined;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image
      );
    };
    return texture;
  }
  function createGlobalUniformBuffer() {
    const vec4Size = 4 * 4;
    const mat4Size = vec4Size * 4;
    const blockSize = mat4Size * 3 + vec4Size * 4;
    const uboBuffer = gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER, uboBuffer);
    gl.bufferData(gl.UNIFORM_BUFFER, blockSize, gl.STREAM_DRAW);
    gl.bindBuffer(gl.UNIFORM_BUFFER, null);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, uboBuffer);
    return uboBuffer;
  }
  function updateGlobal(array, start) {
    globalArray.set(array, start);
    globalMin = Math.min(globalMin, start);
    globalMax = Math.max(globalMax, start + array.length);
  }
  function updateTintUBO() {
    globalArray.set(colorMultiplier, 48); // 16 * 3 = 48
    globalArray.set(colorAdder, 52); // 48 + 4 = 52
    globalMin = Math.min(globalMin, 48);
    globalMax = Math.max(globalMax, 56); // 48 + 4 + 4 = 56
  }
  function updateFogUBO() {
    globalArray[56 + 0] = fogColor[0]; // 16 * 3 + 8 = 56
    globalArray[56 + 1] = fogColor[1];
    globalArray[56 + 2] = fogColor[2];
    globalArray[56 + 3] = fogDistance[0];
    globalArray[56 + 4] = fogPosition[0];
    globalArray[56 + 5] = fogPosition[1];
    globalArray[56 + 6] = fogPosition[2];
    globalArray[56 + 7] = fogDistance[1];
    globalMin = Math.min(globalMin, 56);
    globalMax = Math.max(globalMax, 64);
  }
  // requireNonPackagedRuntime by LilyMakesThings
  function requireNonPackagedRuntime(blockName) {
    if (runtime.isPackaged) {
      alert(
        `To use the Simple3D ${blockName} block, the creator of the packaged project must uncheck "Remove raw asset data after loading to save RAM" under advanced settings in the packager.`
      );
      return false;
    }
    return true;
  }
  /*
   * Profiler has shown that this was the main bottleneck, so:
   * - loops were unrolled
   * - Cast.toNumber was replaced with unary plus
   */
  function compact(target, names, typedArray, scale = 1, makeNew = false) {
    const lists = names.map((name) =>
      target.lookupVariableByNameAndType(name, "list")
    );
    if (lists.includes(null)) return null;
    const targetLength = lists[0].value.length;
    const listCount = lists.length;
    if (lists.find((list) => list.value.length !== targetLength)) return null;
    const length = targetLength * listCount;
    const byteLength = length * typedArray.BYTES_PER_ELEMENT;
    let value;
    if (makeNew) {
      value = new typedArray(length);
    } else {
      if (tmpArrayBuffer.byteLength >= byteLength) {
        value = new typedArray(tmpArrayBuffer, 0, length);
      } else {
        value = new typedArray(length);
        tmpArrayBuffer = value.buffer;
        //console.log("expanded to ", byteLength);
      }
    }
    if (byteLength > tmpArrayBufferMaxLength)
      tmpArrayBufferMaxLength = byteLength;
    if (scale !== 1) {
      if (listCount == 1) {
        const list0 = lists[0].value;
        for (let i = 0; i < targetLength; i++) {
          value[i] = list0[i] * scale;
        }
      } else if (listCount == 2) {
        const list0 = lists[0].value;
        const list1 = lists[1].value;
        for (let i = 0, j = 0; i < targetLength; i++, j += 2) {
          value[j] = list0[i] * scale;
          value[j + 1] = list1[i] * scale;
        }
      } else if (listCount == 3) {
        const list0 = lists[0].value;
        const list1 = lists[1].value;
        const list2 = lists[2].value;
        for (let i = 0, j = 0; i < targetLength; i++, j += 3) {
          value[j] = list0[i] * scale;
          value[j + 1] = list1[i] * scale;
          value[j + 2] = list2[i] * scale;
        }
      } else if (listCount == 4) {
        const list0 = lists[0].value;
        const list1 = lists[1].value;
        const list2 = lists[2].value;
        const list3 = lists[3].value;
        for (let i = 0, j = 0; i < targetLength; i++, j += 4) {
          value[j] = list0[i] * scale;
          value[j + 1] = list1[i] * scale;
          value[j + 2] = list2[i] * scale;
          value[j + 3] = list3[i] * scale;
        }
      } else {
        // Unused
        for (let i = 0, j = 0; i < targetLength; i++) {
          for (let k = 0; k < listCount; k++) {
            value[j++] = lists[k].value[i] * scale;
          }
        }
      }
    } else {
      if (listCount == 1) {
        const list0 = lists[0].value;
        for (let i = 0; i < targetLength; i++) {
          value[i] = +list0[i];
        }
      } else if (listCount == 2) {
        const list0 = lists[0].value;
        const list1 = lists[1].value;
        for (let i = 0, j = 0; i < targetLength; i++, j += 2) {
          value[j] = +list0[i];
          value[j + 1] = +list1[i];
        }
      } else if (listCount == 3) {
        const list0 = lists[0].value;
        const list1 = lists[1].value;
        const list2 = lists[2].value;
        for (let i = 0, j = 0; i < targetLength; i++, j += 3) {
          value[j] = +list0[i];
          value[j + 1] = +list1[i];
          value[j + 2] = +list2[i];
        }
      } else if (listCount == 4) {
        const list0 = lists[0].value;
        const list1 = lists[1].value;
        const list2 = lists[2].value;
        const list3 = lists[3].value;
        for (let i = 0, j = 0; i < targetLength; i++, j += 4) {
          value[j] = +list0[i];
          value[j + 1] = +list1[i];
          value[j + 2] = +list2[i];
          value[j + 3] = +list3[i];
        }
      } else {
        // Unused
        for (let i = 0, j = 0; i < targetLength; i++) {
          for (let k = 0; k < listCount; k++) {
            value[j++] = +lists[k].value[i];
          }
        }
      }
    }
    return value;
  }
  function compactIndices(target, name) {
    const list = target.lookupVariableByNameAndType(name, "list");
    if (!list) return null;
    let maxNum = 0;
    let value = [];
    let restarts = [];
    for (let i = 0; i < list.value.length; i++) {
      let num = Math.floor(Cast.toNumber(list.value[i]) - 1);
      if (num < 0) {
        restarts.push(i);
      } else if (num > maxNum) {
        maxNum = num;
      }
      value.push(num);
    }
    let restartIndex, typedArray;
    if (maxNum > 4294967294) {
      alert(
        `Simple3D error: Found vertex index ${maxNum}. The maximum supported value is 4294967295.`
      );
    }
    if (maxNum > 65534) {
      typedArray = Uint32Array;
      restartIndex = 4294967295;
    } else if (maxNum > 254) {
      typedArray = Uint16Array;
      restartIndex = 65535;
    } else {
      typedArray = Uint8Array;
      restartIndex = 255;
    }
    for (let i of restarts) {
      value[i] = restartIndex;
    }
    return new typedArray(value);
  }
  function chunkArray(array, size) {
    const chunkedArray = [];
    for (let i = 0; i < array.length; i += size) {
      chunkedArray.push(array.slice(i, i + size));
    }
    return chunkedArray;
  }
  function initGlContext(options = {}) {
    lastContextOptions = options;
    canvas = document.createElement("canvas");
    canvas.id = "simple3d-canvas";
    gl = canvas.getContext("webgl2", options);
    if (!gl)
      alert(
        "Simple 3D extension failed to get WebGL2 context. If it worked before, try restarting your browser or rebooting your device. If not, your GPU might not support WebGL2"
      );
    ext_af =
      gl.getExtension("EXT_texture_filter_anisotropic") ||
      gl.getExtension("MOZ_EXT_texture_filter_anisotropic") ||
      gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
    ext_smi = gl.getExtension("OES_shader_multisample_interpolation");
    ext_md = gl.getExtension("WEBGL_multi_draw") || new MultiDrawPolyfill(gl);
    gl.enable(gl.DEPTH_TEST);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    fallbackTexture = getFallbackTexture();
    globalUniformBuffer = createGlobalUniformBuffer();
  }
  function disposeGlContext() {
    gl.deleteTexture(fallbackTexture);
    canvas = null;
    gl = null;
  }

  class MultiDrawPolyfill {
    constructor(gl) {
      this.gl = gl;
    }
    multiDrawArraysWEBGL(
      mode,
      firstsList,
      firstsOffset,
      countsList,
      countsOffset,
      drawcount
    ) {
      for (let i = 0; i < drawcount; i++) {
        this.gl.drawArrays(
          mode,
          firstsList[i + firstsOffset],
          countsList[i + countsOffset]
        );
      }
    }
    multiDrawElementsWEBGL(
      mode,
      countsList,
      countsOffset,
      type,
      offsetsList,
      offsetsOffset,
      drawcount
    ) {
      for (let i = 0; i < drawcount; i++) {
        this.gl.drawElements(
          mode,
          countsList[i + countsOffset],
          type,
          offsetsList[i + offsetsOffset]
        );
      }
    }
    multiDrawArraysInstancedWEBGL(
      mode,
      firstsList,
      firstsOffset,
      countsList,
      countsOffset,
      instanceCountsList,
      instanceCountsOffset,
      drawcount
    ) {
      for (let i = 0; i < drawcount; i++) {
        this.gl.drawArraysInstanced(
          mode,
          firstsList[i + firstsOffset],
          countsList[i + countsOffset],
          instanceCountsList[i + instanceCountsOffset]
        );
      }
    }
    multiDrawElementsInstancedWEBGL(
      mode,
      countsList,
      countsOffset,
      type,
      offsetsList,
      offsetsOffset,
      instanceCountsList,
      instanceCountsOffset,
      drawcount
    ) {
      for (let i = 0; i < drawcount; i++) {
        this.gl.drawElementsInstanced(
          mode,
          countsList[i + countsOffset],
          type,
          offsetsList[i + offsetsOffset],
          instanceCountsList[i + instanceCountsOffset]
        );
      }
    }
  }

  function updateGlobalFlags() {
    const flags = [];
    if (fogEnabled) {
      flags.push("FOG");
      if (fogSpace == "view space") flags.push("FOG_IN_VIEW_SPACE");
      if (fogSpace == "world space") flags.push("FOG_IN_WORLD_SPACE");
      if (fogSpace == "model space") flags.push("FOG_IN_MODEL_SPACE");
      if (fogPositionEnabled) flags.push("FOG_POS");
    }
    globalFlagsArray = flags;
    globalFlagsString = flags.join("|");
  }
  async function releaseImageSource(override = null) {
    const imgSrc = override ?? imageSourceSync ?? (await imageSource);
    if (imgSrc && imgSrc.data instanceof ImageBitmap) {
      imgSrc.data.close();
    }
  }

  if (!Scratch.extensions.unsandboxed)
    throw new Error("Simple 3D extension must be run unsandboxed");

  const ArgumentType = Scratch.ArgumentType;
  const BlockType = Scratch.BlockType;
  const Cast = Scratch.Cast;
  const vm = Scratch.vm;
  const renderer = vm.renderer;
  const runtime = vm.runtime;

  const extensionId = "xeltallivSimple3D";
  let tmpArrayBuffer = new ArrayBuffer(0);
  let tmpArrayBufferMaxLength = 0;
  let lastContextOptions = {};
  let canvasDirty = true;
  let canvas;
  let gl;
  let ext_af;
  let ext_smi;
  let ext_md;
  let fallbackTexture;
  let globalUniformBuffer;
  let usedProgram;
  let boundTexture;
  let boundVao;
  let depthWrite = false;
  let globalArray = new Float32Array(64);
  let globalMin = 0;
  let globalMax = 0;
  initGlContext();

  const Blendings = {};
  function blending(
    name,
    enabled,
    srcRGB,
    dstRGB,
    srcAlpha,
    dstAlpha,
    equation
  ) {
    Blendings[name] = {
      name,
      enabled,
      srcRGB,
      dstRGB,
      srcAlpha,
      dstAlpha,
      equation,
    };
  }
  blending("overwrite color (fastest for opaque)", false, 0, 0, 0, 0, 0);
  blending(
    "default",
    true,
    gl.ONE,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.ONE,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.FUNC_ADD
  );
  blending(
    "default behind",
    true,
    gl.ONE_MINUS_DST_ALPHA,
    gl.ONE,
    gl.ONE_MINUS_DST_ALPHA,
    gl.ONE,
    gl.FUNC_ADD
  );
  blending("additive", true, gl.ONE, gl.ONE, gl.ZERO, gl.ONE, gl.FUNC_ADD);
  blending(
    "subtractive",
    true,
    gl.ONE,
    gl.ONE,
    gl.ZERO,
    gl.ONE,
    gl.FUNC_REVERSE_SUBTRACT
  );
  blending(
    "multiply",
    true,
    gl.DST_COLOR,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.DST_COLOR,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.FUNC_ADD
  );
  blending(
    "invert",
    true,
    gl.ONE_MINUS_DST_COLOR,
    gl.ONE_MINUS_SRC_COLOR,
    gl.ZERO,
    gl.ONE,
    gl.FUNC_ADD
  );
  blending("invisible", true, gl.ZERO, gl.ONE, gl.ZERO, gl.ONE, gl.FUNC_ADD);
  blending(
    "mask",
    true,
    gl.ZERO,
    gl.SRC_ALPHA,
    gl.ZERO,
    gl.SRC_ALPHA,
    gl.FUNC_ADD
  );
  blending(
    "erase",
    true,
    gl.ZERO,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.ZERO,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.FUNC_ADD
  );

  const Cullings = {};
  function culling(name, enabled, face) {
    Cullings[name] = { name, enabled, face };
  }
  culling("nothing", false, 0);
  culling("back faces", true, gl.BACK);
  culling("front faces", true, gl.FRONT);

  // prettier-ignore
  const DepthTests = {
    "nothing": gl.NEVER,
    "closer": gl.LESS,
    "same": gl.EQUAL,
    "further": gl.GREATER,
    "closer or same": gl.LEQUAL,
    "further or same": gl.GEQUAL,
    "not same": gl.NOTEQUAL,
    "everything": gl.ALWAYS,
  };
  // prettier-ignore
  const Primitives = {
    "points": gl.POINTS,
    "lines": gl.LINES,
    "line loop": gl.LINE_LOOP,
    "line strip": gl.LINE_STRIP,
    "triangles": gl.TRIANGLES,
    "triangle strip": gl.TRIANGLE_STRIP,
    "triangle fan": gl.TRIANGLE_FAN,
  };
  // prettier-ignore
  const ClearLayers = {
    "color": gl.COLOR_BUFFER_BIT,
    "depth": gl.DEPTH_BUFFER_BIT,
    "color and depth": gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT,
  };
  const BytesPerElToGlType = [
    0,
    gl.UNSIGNED_BYTE,
    gl.UNSIGNED_SHORT,
    0,
    gl.UNSIGNED_INT,
  ];
  const meshes = new Map();
  const programs = new ProgramManager();
  const modelDecoder = new ModelDecoder();
  const publicApi =
    runtime.ext_xeltallivSimple3Dapi ?? (runtime.ext_xeltallivSimple3Dapi = {});
  const externalTransforms =
    publicApi.externalTransforms ?? (publicApi.externalTransforms = {});
  const canvasRenderTarget = new CanvasRenderTarget();

  let drawableId = null;
  let skinId = null;

  let currentRenderTarget;
  let transforms;
  let transformsUsed;
  let transformed;
  let selectedTransform;
  let colorMultiplier;
  let colorAdder;
  let fogColor;
  let fogDistance;
  let fogEnabled;
  let fogPosition;
  let fogPositionEnabled;
  let fogSpace;
  let globalFlagsArray;
  let globalFlagsString;
  let imageSource;
  let imageSourceSync;
  let currentBlending;
  let currentCulling;
  let currentLineWidth;
  let lastTextMeasurement;
  let canvasNativeSize;
  let canvasResolution;
  let canvasUseNearest;

  // Simple3D is designed with the assumption that the modified transforms
  // are never modified in-place and are always created as new arrays

  function resetEverything(options = {}) {
    for (const mesh of meshes.values()) {
      mesh.destroy();
    }
    meshes.clear();
    programs.clear();
    modelDecoder.clear();
    if (JSON.stringify(lastContextOptions) !== JSON.stringify(options)) {
      console.log(
        "Simple3D: Recreating canvas with different options.\nOld:",
        lastContextOptions,
        "New:",
        options
      );
      disposeGlContext();
      initGlContext(options);
    }
    canvasNativeSize = null;
    canvasResolution = null;
    canvasUseNearest = true;
    if (skinId !== null) {
      renderer._allSkins[skinId].updateNativeSize();
      renderer._allSkins[skinId].resizeCanvas();
    }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    canvasRenderTarget.reset();
    canvasRenderTarget.setAsRenderTarget();
    transforms = {
      modelToWorld: m4.identity(),
      worldToView: m4.identity(),
      viewToProjected: m4.identity(),
      import: m4.identity(),
      custom: m4.identity(),
    };
    transformsUsed = {
      modelToWorld: null,
      worldToView: null,
      viewToProjected: null,
    };
    transformed = [0, 0, 0, 0];
    selectedTransform = "viewToProjected";
    colorMultiplier = [1, 1, 1, 1];
    colorAdder = [0, 0, 0, 0];
    updateTintUBO();
    fogColor = [1, 1, 1];
    fogDistance = [10, 90];
    fogEnabled = false;
    fogPosition = [0, 0, 0];
    fogPositionEnabled = false;
    fogSpace = "view space";
    updateFogUBO();
    globalFlagsArray = [];
    globalFlagsString = "";
    releaseImageSource();
    imageSource = null;
    imageSourceSync = null;
    currentBlending = Blendings.default;
    currentCulling = Cullings.nothing;
    currentLineWidth = 1;
    usedProgram = null;
    boundTexture = null;
    boundVao = null;
    gl.bindVertexArray(null);
    lastTextMeasurement = null;
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(
      currentBlending.srcRGB,
      currentBlending.dstRGB,
      currentBlending.srcAlpha,
      currentBlending.dstAlpha
    );
    gl.blendEquation(currentBlending.equation);
    gl.disable(gl.CULL_FACE);
    gl.lineWidth(1);
    canvasDirty = true;
    renderer.dirty = true;
    runtime.requestRedraw();
  }
  resetEverything();
  addSimple3DLayer(publicApi);
  runtime.on("PROJECT_LOADED", resetEverything);

  const definitions = [
    {
      blockType: BlockType.BUTTON,
      text: "Open extra resources",
      func: "openSite",
      def: function () {
        // Exempted from Scratch.openWindow as initiated by user gesture.
        // docsURI won't ask for permission so it doesn't make sense for this to either.
        // eslint-disable-next-line extension/use-scratch-open-window
        window.open("https://xeltalliv.github.io/simple3d-extension/");
      },
    },
    {
      blockType: BlockType.BUTTON,
      text: "Open sample project",
      func: "getSampleProject",
      def: function () {
        const url = new URL(location.href);
        url.searchParams.set(
          "project_url",
          "https://extensions.turbowarp.org/samples/Simple3D%20template.sb3"
        );
        // Exempted from Scratch.openWindow as it is in response to a user gesture and it does not
        // bring in third-party websites at all.
        // eslint-disable-next-line extension/use-scratch-open-window
        window.open(url.href);
      },
    },
    {
      blockType: BlockType.LABEL,
      text: "Clearing",
    },
    {
      opcode: "resetEverything",
      blockType: BlockType.COMMAND,
      text: "reset everything",
      def: function () {
        resetEverything();
      },
    },
    "---",
    {
      opcode: "clear",
      blockType: BlockType.COMMAND,
      text: "clear [LAYERS]",
      arguments: {
        LAYERS: {
          type: ArgumentType.STRING,
          menu: "clearLayers",
          defaultValue: "color and depth",
        },
      },
      def: function ({ LAYERS }) {
        if (!hasOwn(ClearLayers, LAYERS)) return;
        if (depthWrite || (ClearLayers[LAYERS] & gl.DEPTH_BUFFER_BIT) === 0) {
          gl.clear(ClearLayers[LAYERS]);
        } else {
          gl.depthMask(true);
          gl.clear(ClearLayers[LAYERS]);
          gl.depthMask(false);
        }
        if (currentRenderTarget === canvasRenderTarget) {
          canvasDirty = true; // Telling extension to update texture
          renderer.dirty = true; // Telling renderer to redraw the screen
          runtime.requestRedraw(); // Telling sequencer to yield in loops
        }
      },
    },
    {
      opcode: "clearColor",
      blockType: BlockType.COMMAND,
      text: "set clear color R: [RED] G: [GREEN] B: [BLUE] A: [ALPHA]",
      arguments: {
        RED: {
          type: ArgumentType.NUMBER,
          defaultValue: 0.5,
        },
        GREEN: {
          type: ArgumentType.NUMBER,
          defaultValue: 0.5,
        },
        BLUE: {
          type: ArgumentType.NUMBER,
          defaultValue: 0.5,
        },
        ALPHA: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
      },
      def: function ({ RED, GREEN, BLUE, ALPHA }) {
        const alpha = Cast.toNumber(ALPHA);
        gl.clearColor(
          Cast.toNumber(RED) * alpha,
          Cast.toNumber(GREEN) * alpha,
          Cast.toNumber(BLUE) * alpha,
          alpha
        );
      },
    },
    {
      opcode: "depth",
      blockType: BlockType.COMMAND,
      text: "depth test [TEST] write [WRITE]",
      arguments: {
        TEST: {
          type: ArgumentType.STRING,
          defaultValue: "closer",
          menu: "depthTest",
        },
        WRITE: {
          type: ArgumentType.STRING,
          defaultValue: "true",
          menu: "onOff",
        },
      },
      def: function ({ TEST, WRITE }) {
        let test = Cast.toString(TEST);
        if (!hasOwn(DepthTests, test)) return;
        currentRenderTarget.setDepth(test, Cast.toBoolean(WRITE));
        currentRenderTarget.updateDepth();
      },
    },
    {
      blockType: BlockType.LABEL,
      text: "Meshes",
    },
    {
      opcode: "allMeshes",
      blockType: BlockType.REPORTER,
      text: "all meshes",
      disableMonitor: true,
      def: function () {
        return Array.from(meshes.keys()).join(",");
      },
    },
    {
      opcode: "createMesh",
      blockType: BlockType.COMMAND,
      text: "create mesh [NAME]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
      },
      def: function ({ NAME }) {
        NAME = Cast.toString(NAME).replace(/,/g, "").trim();
        if (NAME.length == 0) return;
        meshes.get(NAME)?.destroy();
        meshes.set(NAME, new Mesh(NAME));
      },
    },
    {
      opcode: "deleteMesh",
      blockType: BlockType.COMMAND,
      text: "delete mesh [NAME]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
      },
      def: function ({ NAME }) {
        NAME = Cast.toString(NAME);
        meshes.get(NAME)?.destroy();
        meshes.delete(NAME);
      },
    },
    {
      opcode: "inheritMeshes",
      blockType: BlockType.COMMAND,
      text: "make [NAME] inherit from meshes [NAMES]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh 3",
        },
        NAMES: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh 1,my mesh 2",
        },
      },
      def: function ({ NAME, NAMES }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        const parentMeshes = Cast.toString(NAMES)
          .split(",")
          .map((s) => meshes.get(s.trim()))
          .filter((m) => m);
        for (let otherMesh of parentMeshes) {
          if (otherMesh.dependsOn(mesh)) return;
        }
        for (let otherMesh of mesh.dependencies) {
          otherMesh.dependants.delete(mesh);
        }
        mesh.dependencies = new Set(parentMeshes);
        for (let otherMesh of parentMeshes) {
          otherMesh.dependants.add(mesh);
        }
        mesh.update(Update_all);
      },
    },
    {
      opcode: "meshInfo",
      blockType: BlockType.REPORTER,
      text: "mesh [NAME] [PROP]",
      allowDropAnywhere: true,
      arguments: {
        PROP: {
          type: ArgumentType.STRING,
          menu: "meshProperties",
          defaultValue: "inherits from",
        },
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
      },
      def: function ({ NAME, PROP }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (PROP == "exists") return !!mesh;
        if (!mesh || !hasOwn(MeshPropFns, PROP)) return "";
        return MeshPropFns[PROP](mesh) ?? "";
      },
    },
    "---",
    {
      opcode: "setMeshIndices",
      blockType: BlockType.COMMAND,
      text: "set [NAME] vertex indices [INDICES]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        INDICES: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, INDICES }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const value = compactIndices(target, INDICES);
        if (!mesh || !value) return;
        mesh.uploadBuffer("indices", value, 1, -1, gl.ELEMENT_ARRAY_BUFFER);
      },
    },
    {
      opcode: "setMeshPositionsXY",
      blockType: BlockType.COMMAND,
      text: "set [NAME] positions XY [X] [Y]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        X: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        Y: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, X, Y }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const value = compact(target, [X, Y], Float32Array);
        if (!mesh || !value) return;
        mesh.uploadBuffer("position", value, 2, 0);
      },
    },
    {
      opcode: "setMeshPositionsXYZ",
      blockType: BlockType.COMMAND,
      text: "set [NAME] positions XYZ [X] [Y] [Z]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        X: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        Y: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        Z: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, X, Y, Z }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const value = compact(target, [X, Y, Z], Float32Array);
        if (!mesh || !value) return;
        mesh.uploadBuffer("position", value, 3, 0);
      },
    },
    {
      opcode: "setMeshColorsRGB",
      blockType: BlockType.COMMAND,
      text: "set [NAME] colors RGB [R] [G] [B]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        R: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        G: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        B: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, R, G, B }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const value = compact(target, [R, G, B], Uint8Array);
        if (!mesh || !value) return;
        mesh.uploadBuffer("colors", value, 3, 0);
      },
    },
    {
      opcode: "setMeshColorsRGBA",
      blockType: BlockType.COMMAND,
      text: "set [NAME] colors RGBA [R] [G] [B] [A]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        R: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        G: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        B: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        A: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, R, G, B, A }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const value = compact(target, [R, G, B, A], Uint8Array);
        if (!mesh || !value) return;
        mesh.uploadBuffer("colors", value, 4, 0);
      },
    },
    {
      opcode: "setMeshTexCoordUV",
      blockType: BlockType.COMMAND,
      text: "set [NAME] texture coordinates UV [U] [V]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        U: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        V: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, U, V }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const value = compact(target, [U, V], Float32Array);
        if (!mesh || !value) return;
        mesh.uploadBuffer("texCoords", value, 2, 0);
      },
    },
    {
      opcode: "setMeshTexture",
      blockType: BlockType.COMMAND,
      text: "set [NAME] texture [TEXTURE] [WRAP] [FILTER]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        TEXTURE: {
          type: null,
        },
        WRAP: {
          type: ArgumentType.STRING,
          menu: "textureWrap",
        },
        FILTER: {
          type: ArgumentType.STRING,
          menu: "textureFilter",
        },
      },
      def: function ({ NAME, TEXTURE, WRAP, FILTER }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        const texture = Cast.toString(TEXTURE);
        if (texture !== "[texture data]") return;
        const wrap =
          Cast.toString(WRAP) == "repeat" ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        const filter =
          Cast.toString(FILTER) == "blurred" ? gl.LINEAR : gl.NEAREST;
        let textureObj = mesh.myData.texture;
        if (!textureObj) {
          textureObj = new Texture2D(mesh);
          mesh.myData.texture = textureObj;
          mesh.update(Update_flags);
        }
        if (!(textureObj instanceof Texture2D)) return;
        textureObj.main.loading = true;
        textureObj.main.failedToLoad = false;
        const onData = function (data) {
          if (data == null || mesh.destroyed || textureObj.destroyed) {
            textureObj.main.loading = false;
            textureObj.main.failedToLoad = true;
            return;
          }
          textureObj.main.setTexture(
            data.data,
            data.width,
            data.height,
            wrap,
            filter
          );
        };
        if (imageSourceSync) {
          onData(imageSourceSync);
        } else if (imageSource) {
          imageSource.then(onData);
        } else {
          onData(null);
        }
      },
    },
    {
      opcode: "setMeshTexCoordUVW",
      blockType: BlockType.COMMAND,
      text: "set [NAME] cube texture coordinates UVW [U] [V] [W]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        U: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        V: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        W: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, U, V, W }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const value = compact(target, [U, V, W], Float32Array);
        if (!mesh || !value) return;
        mesh.uploadBuffer("texCoords", value, 3, 0);
      },
    },
    {
      opcode: "setMeshCubeTexture",
      blockType: BlockType.COMMAND,
      text: "set [NAME] cube texture [SIDE] [TEXTURE] [WRAP] [FILTER]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        SIDE: {
          type: ArgumentType.STRING,
          menu: "cubeSide",
        },
        TEXTURE: {
          type: null,
        },
        WRAP: {
          type: ArgumentType.STRING,
          menu: "textureWrap",
        },
        FILTER: {
          type: ArgumentType.STRING,
          menu: "textureFilter",
        },
      },
      def: function ({ NAME, SIDE, TEXTURE, WRAP, FILTER }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        const texture = Cast.toString(TEXTURE);
        if (texture !== "[texture data]") return;
        const wrap =
          Cast.toString(WRAP) == "repeat" ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        const filter =
          Cast.toString(FILTER) == "blurred" ? gl.LINEAR : gl.NEAREST;
        let textureObj = mesh.myData.texture;
        if (!textureObj) {
          textureObj = new TextureCube(mesh);
          mesh.myData.texture = textureObj;
          mesh.update(Update_flags);
        }
        if (!(textureObj instanceof TextureCube)) return;
        const lookup = {
          "X+": "xpos",
          "X-": "xneg",
          "Y+": "ypos",
          "Y-": "yneg",
          "Z+": "zpos",
          "Z-": "zneg",
        };
        if (!hasOwn(lookup, SIDE)) return;
        textureObj[lookup[SIDE]].loading = true;
        textureObj[lookup[SIDE]].failedToLoad = false;
        const onData = function (data) {
          if (data == null || mesh.destroyed || textureObj.destroyed) {
            textureObj[lookup[SIDE]].loading = false;
            textureObj[lookup[SIDE]].failedToLoad = true;
            return;
          }
          textureObj[lookup[SIDE]].setTexture(
            data.data,
            data.width,
            data.height,
            wrap,
            filter
          );
        };
        if (imageSourceSync) {
          onData(imageSourceSync);
        } else if (imageSource) {
          imageSource.then(onData);
        } else {
          onData(null);
        }
      },
    },
    {
      opcode: "setMeshTextureMipmap",
      blockType: BlockType.COMMAND,
      text: "set [NAME] texture mipmapping [MIPMAPPING]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        MIPMAPPING: {
          type: ArgumentType.STRING,
          menu: "textureMipmapping",
        },
      },
      def: function ({ NAME, MIPMAPPING }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        const textureObj = mesh.myData.texture;
        if (!textureObj) return;
        if (MIPMAPPING == "off") textureObj.setMipmapState(false, gl.NEAREST);
        if (MIPMAPPING == "sharp transitions")
          textureObj.setMipmapState(true, gl.NEAREST);
        if (MIPMAPPING == "smooth transitions")
          textureObj.setMipmapState(true, gl.LINEAR);
      },
    },
    {
      opcode: "setMeshTextureAnisotropy",
      blockType: BlockType.COMMAND,
      text: "set [NAME] texture anisotropic filtering [ANISOTROPY]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        ANISOTROPY: {
          type: ArgumentType.STRING,
          menu: "powersOfTwo",
          defaultValue: 16,
        },
      },
      def: function ({ NAME, ANISOTROPY }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        const textureObj = mesh.myData.texture;
        if (!textureObj) return;
        textureObj.setAnisotropy(
          Math.max(1, Math.round(Cast.toNumber(ANISOTROPY)))
        );
      },
    },
    {
      opcode: "setMeshWeights",
      blockType: BlockType.COMMAND,
      text: "set [NAME] bone indices [INDICES] weights [WEIGHTS] count per vertex [COUNT]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        INDICES: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        WEIGHTS: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        COUNT: {
          type: ArgumentType.NUMBER,
          defaultValue: 3,
        },
      },
      def: function ({ NAME, INDICES, WEIGHTS, COUNT }, { target }) {
        COUNT = Math.floor(Cast.toNumber(COUNT));
        if (COUNT < 1 || COUNT > 4) return;
        const mesh = meshes.get(Cast.toString(NAME));
        let valueI = compact(target, [INDICES], Uint8Array),
          valueW;
        if (!mesh || !valueI || valueI.length % COUNT > 0) return;
        if (COUNT > 1) {
          valueW = compact(target, [WEIGHTS], Uint16Array, 65535, true);
          if (
            !valueW ||
            valueW.length % COUNT > 0 ||
            valueW.length !== valueI.length
          )
            return;
        }
        mesh.uploadBuffer("boneIndices", valueI, COUNT, 0);
        if (COUNT > 1) {
          mesh.uploadBuffer("boneWeights", valueW, COUNT, 0);
        } else if (mesh.myBuffers.boneWeights) {
          mesh.deleteBuffer("boneWeights");
        }
      },
    },
    {
      opcode: "setMeshTransforms",
      blockType: BlockType.COMMAND,
      text: "set [NAME] [TRANSFORMS] transforms [MATRIXES]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        TRANSFORMS: {
          type: ArgumentType.STRING,
          menu: "skinningTransforms",
        },
        MATRIXES: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, TRANSFORMS, MATRIXES }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const list = target.lookupVariableByNameAndType(
          Cast.toString(MATRIXES),
          "list"
        );
        if (!mesh || !list) return;
        if (list.value.length % 16 !== 0) return;
        const value = list.value.map(Cast.toNumber);
        const myData = mesh.myData;

        if (TRANSFORMS == "original") {
          myData.bonesOrig = chunkArray(value, 16).map(m4.inverse);
          if (!myData.bonesCurr) {
            if (myData.bonesCurrRaw) {
              myData.bonesCurr = chunkArray(myData.bonesCurrRaw, 16);
              myData.bonesCurrRaw = null;
            } else {
              myData.bonesCurr = chunkArray(value, 16);
            }
          }
        }
        if (TRANSFORMS == "current") {
          if (myData.bonesOrig) {
            myData.bonesCurr = chunkArray(value, 16);
            myData.bonesCurrRaw = null;
          } else {
            myData.bonesCurrRaw = value;
          }
        }
        if (myData.bonesOrig) {
          const diff = [];
          const end = Math.min(
            myData.bonesCurr.length,
            myData.bonesOrig.length
          );
          let i = 0;
          for (; i < end; i++) {
            diff.push(m4.multiply(myData.bonesCurr[i], myData.bonesOrig[i]));
          }
          for (; i < myData.bonesCurr.length; i++) {
            diff.push(myData.bonesCurr[i]);
          }
          myData.bonesDiff = diff.flat();
        } else {
          myData.bonesDiff = myData.bonesCurrRaw;
        }
        mesh.update(Update_flags);
      },
    },
    {
      opcode: "setMeshInterleaved",
      blockType: BlockType.COMMAND,
      text: "set [NAME] interleaved [PROPERTY] [SRCLIST]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        PROPERTY: {
          type: ArgumentType.STRING,
          menu: "interleavedProperty",
        },
        SRCLIST: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, PROPERTY, SRCLIST }, { target }) {
        let bufferName, size, type;
        if (PROPERTY == "XY positions") {
          bufferName = "position";
          size = 2;
          type = Float32Array;
        }
        if (PROPERTY == "XYZ positions") {
          bufferName = "position";
          size = 3;
          type = Float32Array;
        }
        if (PROPERTY == "RGB colors") {
          bufferName = "colors";
          size = 3;
          type = Uint8Array;
        }
        if (PROPERTY == "RGBA colors") {
          bufferName = "colors";
          size = 4;
          type = Uint8Array;
        }
        if (PROPERTY == "UV texture coordinates") {
          bufferName = "texCoords";
          size = 2;
          type = Float32Array;
        }
        if (PROPERTY == "UVW texture coordinates") {
          bufferName = "texCoords";
          size = 3;
          type = Float32Array;
        }
        if (!bufferName) return;
        const mesh = meshes.get(Cast.toString(NAME));
        const value = compact(target, [SRCLIST], type);
        if (!mesh || !value) return;
        mesh.uploadBuffer(bufferName, value, size, 0);
      },
    },
    {
      opcode: "setMeshInstances",
      blockType: BlockType.COMMAND,
      text: "set [NAME] instance [PROPERTY] [SRCLIST]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        PROPERTY: {
          type: ArgumentType.STRING,
          menu: "instanceProperty",
        },
        SRCLIST: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, PROPERTY, SRCLIST }, { target }) {
        let bufferName, size, type;
        if (PROPERTY == "transforms") {
          bufferName = "instanceTransforms";
          size = 16;
          type = Float32Array;
        }
        if (PROPERTY == "XY positions") {
          bufferName = "instanceTransforms";
          size = 2;
          type = Float32Array;
        }
        if (PROPERTY == "XYZ positions") {
          bufferName = "instanceTransforms";
          size = 3;
          type = Float32Array;
        }
        if (PROPERTY == "XYZ positions and sizes") {
          bufferName = "instanceTransforms";
          size = 4;
          type = Float32Array;
        }
        if (PROPERTY == "RGB colors") {
          bufferName = "instanceColors";
          size = 3;
          type = Float32Array;
        }
        if (PROPERTY == "RGBA colors") {
          bufferName = "instanceColors";
          size = 4;
          type = Float32Array;
        }
        if (PROPERTY == "UV offsets") {
          bufferName = "instanceUVOffsets";
          size = 2;
          type = Float32Array;
        }
        if (PROPERTY == "UV offsets and sizes") {
          bufferName = "instanceUVOffsets";
          size = 4;
          type = Float32Array;
        }
        if (!bufferName) return;
        const mesh = meshes.get(Cast.toString(NAME));
        const value = compact(target, [SRCLIST], type);
        if (!mesh || !value) return;
        mesh.uploadBuffer(bufferName, value, size, 1);
      },
    },
    {
      opcode: "setMeshUploadOffset",
      blockType: BlockType.COMMAND,
      text: "set [NAME] list update offset [OFFSET]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        OFFSET: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
      },
      def: function ({ NAME, OFFSET }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        mesh.uploadOffset = Cast.toNumber(OFFSET) - 1;
      },
    },
    {
      opcode: "setBufferUsageHint",
      text: "set [NAME] optimize next uploaded lists for being [USAGE] updated",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        USAGE: {
          type: ArgumentType.STRING,
          menu: "bufferUsage",
          defaultValue: "rarely",
        },
      },
      def: function ({ NAME, USAGE }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        if (USAGE == "rarely") mesh.uploadUsage = gl.STATIC_DRAW;
        if (USAGE == "frequently fully") mesh.uploadUsage = gl.STREAM_DRAW;
        if (USAGE == "frequently partially") mesh.uploadUsage = gl.DYNAMIC_DRAW;
      },
    },
    {
      opcode: "setMeshFromFile",
      blockType: BlockType.COMMAND,
      text: "set [NAME] from [FILETYPE] [SRCLIST]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        FILETYPE: {
          type: ArgumentType.STRING,
          menu: "filetype",
        },
        SRCLIST: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, FILETYPE, SRCLIST }, { target }) {
        (async function () {
          const mesh = meshes.get(Cast.toString(NAME));
          const list = target.lookupVariableByNameAndType(SRCLIST, "list");
          if (!mesh || !list) return;
          let output = await modelDecoder.decode(
            FILETYPE,
            list.value.join("\n"),
            transforms.import
          );
          if (!output || mesh.destroyed) return;
          if (output.indices) {
            const eab = gl.ELEMENT_ARRAY_BUFFER;
            mesh.uploadBuffer("indices", output.indices, 1, -1, eab);
          }
          if (output.xyz) {
            mesh.uploadBuffer("position", output.xyz, 3, 0);
          }
          if (output.rgba) {
            mesh.uploadBuffer("colors", output.rgba, 4, 0);
          }
          if (output.uv) {
            mesh.uploadBuffer("texCoords", output.uv, 2, 0);
          }
        })();
      },
    },
    {
      opcode: "setMeshPrimitives",
      blockType: BlockType.COMMAND,
      text: "set [NAME] primitives [PRIMITIVES]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        PRIMITIVES: {
          type: ArgumentType.STRING,
          menu: "primitives",
        },
      },
      def: function ({ NAME, PRIMITIVES }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const primitivesName = Cast.toString(PRIMITIVES);
        if (!mesh) return;
        if (!hasOwn(Primitives, primitivesName)) return;
        mesh.myData.primitives = Primitives[primitivesName];
        mesh.myData.primitivesName = primitivesName;
        mesh.myData.primitivesSize = mesh.myData.primitivesSize || 1;
        mesh.update(Update_flagsAndDrawFn);
      },
    },
    {
      opcode: "setMeshPrimitiveSize",
      blockType: BlockType.COMMAND,
      text: "set [NAME] primitive size [SIZE]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        SIZE: {
          type: ArgumentType.STRING,
          defaultValue: 1,
        },
      },
      def: function ({ NAME, SIZE }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        mesh.myData.primitivesSize = Math.max(1, Cast.toNumber(SIZE));
        mesh.update(Update_flags);
      },
    },
    {
      opcode: "setMeshBlending",
      blockType: BlockType.COMMAND,
      text: "set [NAME] blending [BLENDING]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        BLENDING: {
          type: ArgumentType.STRING,
          menu: "blending",
          defaultValue: "default",
        },
      },
      def: function ({ NAME, BLENDING }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const blending = Cast.toString(BLENDING);
        if (!mesh) return;
        if (!hasOwn(Blendings, blending)) return;
        mesh.myData.blending = Blendings[blending];
        mesh.update(Update_nothing);
      },
    },
    {
      opcode: "setMeshCulling",
      blockType: BlockType.COMMAND,
      text: "set [NAME] cull [CULLING]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        CULLING: {
          type: ArgumentType.STRING,
          menu: "culling",
        },
      },
      def: function ({ NAME, CULLING }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const culling = Cast.toString(CULLING);
        if (!mesh) return;
        if (!hasOwn(Cullings, culling)) return;
        mesh.myData.culling = Cullings[culling];
        mesh.update(Update_nothing);
      },
    },
    {
      opcode: "setMeshAlphaTest",
      blockType: BlockType.COMMAND,
      text: "set [NAME] discard pixels less opaque than [ALPHATEST], for those that pass [MAKEOPAQUE]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        ALPHATEST: {
          type: ArgumentType.STRING,
          defaultValue: 0.5,
        },
        MAKEOPAQUE: {
          type: ArgumentType.STRING,
          menu: "alphaTestMode",
          defaultValue: "true",
        },
      },
      def: function ({ NAME, ALPHATEST, MAKEOPAQUE }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const alphaTest = Cast.toNumber(ALPHATEST);
        const makeOpaque = Cast.toBoolean(MAKEOPAQUE);
        if (!mesh) return;
        mesh.myData.alphaTest = alphaTest;
        mesh.myData.makeOpaque = makeOpaque;
        mesh.update(Update_flags);
      },
    },
    {
      opcode: "setMeshBillboarding",
      blockType: BlockType.COMMAND,
      text: "set [NAME] billboarding [BILLBOARDING]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        BILLBOARDING: {
          type: ArgumentType.STRING,
          menu: "onOff",
        },
      },
      def: function ({ NAME, BILLBOARDING }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const billboarding = Cast.toBoolean(BILLBOARDING);
        if (!mesh) return;
        mesh.myData.billboarding = billboarding;
        mesh.update(Update_flags);
      },
    },
    {
      opcode: "setMeshCentroidInterpolation",
      blockType: BlockType.COMMAND,
      text: "set [NAME] accurate interpolation [USECENTROID]",
      hideFromPalette: true,
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        USECENTROID: {
          type: ArgumentType.STRING,
          menu: "onOff",
        },
      },
      def: function ({ NAME, USECENTROID }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const useCentroid = Cast.toBoolean(USECENTROID);
        if (!mesh) return;
        mesh.myData.interpolation = useCentroid ? "MSAA_CENTROID" : "";
        mesh.update(Update_flags);
      },
    },
    {
      opcode: "setMeshMultiSampleInterpolation",
      blockType: BlockType.COMMAND,
      text: "set [NAME] compute color [MODE]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        MODE: {
          type: ArgumentType.STRING,
          menu: "multiSampleInterpolation",
        },
      },
      def: function ({ NAME, MODE }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        if (MODE === "once at pixel center") mesh.myData.interpolation = "";
        if (MODE === "once at midpoint of covered samples")
          mesh.myData.interpolation = "MSAA_CENTROID";
        if (MODE === "separately for each sample" && ext_smi)
          mesh.myData.interpolation = "MSAA_SAMPLE";
        mesh.update(Update_flags);
      },
    },
    {
      opcode: "setMeshDrawRange",
      blockType: BlockType.COMMAND,
      text: "set [NAME] vertex draw range from [START] to [END]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        START: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
        END: {
          type: ArgumentType.NUMBER,
          defaultValue: 6,
        },
      },
      def: function ({ NAME, START, END }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const start = Math.max(1, Math.floor(Cast.toNumber(START))) - 1;
        const end = Math.max(0, Math.floor(Cast.toNumber(END)));
        if (!mesh) return;
        mesh.myData.drawRange = [start, Math.max(0, end - start)];
        mesh.update(Update_drawFn);
      },
    },
    {
      opcode: "setMeshDrawRanges",
      blockType: BlockType.COMMAND,
      text: "set [NAME] vertex draw ranges from [STARTS] to [ENDS]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        STARTS: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        ENDS: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ NAME, STARTS, ENDS }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        const startsList = target.lookupVariableByNameAndType(STARTS, "list");
        const endsList = target.lookupVariableByNameAndType(ENDS, "list");
        if (!startsList || !endsList || !mesh) return;
        const starts = startsList.value.map(
          (x) => Math.max(1, Math.floor(Cast.toNumber(x))) - 1
        );
        const ends = endsList.value.map((x) =>
          Math.max(0, Math.floor(Cast.toNumber(x)))
        );
        const lengths = ends.map((x, i) => Math.max(0, ends[i] - starts[i]));
        mesh.myData.drawRanges = [starts, lengths];
        mesh.update(Update_drawFn);
      },
    },
    {
      opcode: "setMeshInstanceLimit",
      blockType: BlockType.COMMAND,
      text: "set [NAME] instance draw limit [END]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        END: {
          type: ArgumentType.NUMBER,
          defaultValue: 10,
        },
      },
      def: function ({ NAME, END }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        let end = Math.floor(Cast.toNumber(END));
        if (end < 1) end = Infinity;
        if (!mesh) return;
        mesh.myData.maxInstances = end;
        mesh.update(Update_drawFn);
      },
    },
    {
      opcode: "setMeshTexCoordOffsetUV",
      blockType: BlockType.COMMAND,
      text: "set [NAME] texture coordinate offset UV [U] [V]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
        U: {
          type: ArgumentType.NUMBER,
        },
        V: {
          type: ArgumentType.NUMBER,
        },
      },
      def: function ({ NAME, U, V }, { target }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        mesh.myData.uvOffset = [Cast.toNumber(U), Cast.toNumber(V)];
        mesh.update(Update_flags);
      },
    },
    {
      opcode: "drawMesh",
      blockType: BlockType.COMMAND,
      text: "draw mesh [NAME]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
      },
      def: function ({ NAME }, util) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        if (!currentRenderTarget.checkIfValid()) return; // this check is trivial, so no need to cache it
        if (currentRenderTarget.getMesh() === mesh) return;
        if (mesh.lengthsDirty) mesh.checkLengths();
        if (mesh.flagsDirty) mesh.updateFlags();
        if (mesh.drawFnDirty) mesh.updateDrawFn();
        if (mesh.vaoDirty) mesh.createVao();
        if (mesh.lengthsMismatch) return;

        const buffers = mesh.buffers,
          data = mesh.data,
          primitives = data.primitives ?? 4;

        let program = programs.get(globalFlagsString + "|" + mesh.flagsString);
        if (!program)
          program = programs.create(
            globalFlagsString + "|" + mesh.flagsString,
            [...globalFlagsArray, ...mesh.flagsArray]
          );
        if (!program.program) return;

        if (boundVao !== mesh.vao) {
          gl.bindVertexArray(mesh.vao);
          boundVao = mesh.vao;
        }

        if (usedProgram !== program.program) {
          gl.useProgram(program.program);
          usedProgram = program.program;
        }

        const blending = data.blending ?? Blendings.default;
        if (blending !== currentBlending) {
          if (blending.enabled) {
            if (!currentBlending.enabled) gl.enable(gl.BLEND);
            gl.blendFuncSeparate(
              blending.srcRGB,
              blending.dstRGB,
              blending.srcAlpha,
              blending.dstAlpha
            );
            if (blending.equation !== currentBlending.equation)
              gl.blendEquation(blending.equation);
          } else if (currentBlending.enabled) {
            gl.disable(gl.BLEND);
          }
          currentBlending = blending;
        }
        // culling doesn't matter for points and lines
        if (primitives > 3) {
          const culling = data.culling ?? Cullings.nothing;
          if (culling !== currentCulling) {
            if (culling.enabled) {
              if (!currentCulling.enabled) gl.enable(gl.CULL_FACE);
              gl.cullFace(culling.face);
            } else if (currentCulling.enabled) {
              gl.disable(gl.CULL_FACE);
            }
            currentCulling = culling;
          }
        }

        if (buffers.texCoords && data.texture !== boundTexture) {
          //gl.activeTexture(gl.TEXTURE0);
          if (data.texture) {
            boundTexture = data.texture;
            gl.bindTexture(data.texture.target, data.texture.texture);
          } else {
            boundTexture = undefined;
            gl.bindTexture(gl.TEXTURE_2D, fallbackTexture);
          }
          //gl.uniform1i(program.uloc.u_texture, 0);
        }

        if (
          data.alphaTest > 0 &&
          program.uval.u_alpha_threshold !== data.alphaTest
        ) {
          program.uval.u_alpha_threshold = data.alphaTest;
          gl.uniform1f(program.uloc.u_alpha_threshold, data.alphaTest);
        }
        if (
          primitives > 0 &&
          primitives < 4 &&
          currentLineWidth !== data.primitivesSize
        ) {
          gl.lineWidth(data.primitivesSize);
          currentLineWidth = data.primitivesSize;
        }
        if (
          primitives === 0 &&
          program.uval.u_point_size !== data.primitivesSize
        ) {
          gl.uniform1f(program.uloc.u_point_size, data.primitivesSize);
          program.uval.u_point_size = data.primitivesSize;
        }

        if (data.bonesDiff) {
          gl.uniformMatrix4fv(program.uloc.u_bones, false, data.bonesDiff);
        }
        if (data.uvOffset) {
          gl.uniform2fv(program.uloc.u_uvOffset, data.uvOffset);
        }

        //gl.bindBuffer(gl.UNIFORM_BUFFER, globalUniformBuffer); // must always be bound
        if (transforms.viewToProjected !== transformsUsed.viewToProjected) {
          transformsUsed.viewToProjected = transforms.viewToProjected;
          updateGlobal(transforms.viewToProjected, 0);
        }
        if (transforms.worldToView !== transformsUsed.worldToView) {
          transformsUsed.worldToView = transforms.worldToView;
          updateGlobal(transforms.worldToView, 16);
        }
        if (transforms.modelToWorld !== transformsUsed.modelToWorld) {
          transformsUsed.modelToWorld = transforms.modelToWorld;
          updateGlobal(transforms.modelToWorld, 32);
        }

        if (globalMin < globalMax) {
          //Broken on macOS, and doesn't provide much of performance benefit anyways
          //gl.bufferSubData(
          //  gl.UNIFORM_BUFFER,
          //  globalMin * 4,
          //  globalArray,
          //  globalMin,
          //  globalMax - globalMin
          //);
          gl.bufferData(gl.UNIFORM_BUFFER, globalArray, gl.STREAM_DRAW);
          globalMin = globalArray.length;
          globalMax = 0;
        }

        mesh.drawFn();

        if (currentRenderTarget === canvasRenderTarget) {
          canvasDirty = true; // Telling extension to update texture
          renderer.dirty = true; // Telling renderer to redraw the screen
          runtime.requestRedraw(); // Telling sequencer to yield in loops
        }
      },
    },
    {
      blockType: BlockType.LABEL,
      text: "Textures",
    },
    {
      opcode: "textureFromUrl",
      blockType: BlockType.REPORTER,
      text: "texture from URL [TEXURL]",
      arguments: {
        TEXURL: {
          type: ArgumentType.STRING,
          defaultValue: "https://extensions.turbowarp.org/dango.png",
        },
      },
      def: function ({ TEXURL }, { target }) {
        releaseImageSource();
        imageSourceSync = null;
        imageSource = new Promise((resolve, reject) => {
          Scratch.canFetch(TEXURL)
            .then((result) => {
              if (!result) {
                resolve(null);
                return;
              }
              // eslint-disable-next-line extension/check-can-fetch
              const img = new Image();
              if (
                new URL(TEXURL, window.location.href).origin !==
                window.location.origin
              ) {
                img.crossOrigin = "";
              }
              img.src = TEXURL;
              img.onload = function () {
                // This takes time, so no imageSourceSync
                resolve({
                  width: img.width,
                  height: img.height,
                  data: img,
                });
              };
              img.onerror = function () {
                resolve(null);
              };
            })
            .catch(() => {
              resolve(null);
            });
        });
        return "[texture data]";
      },
    },
    {
      opcode: "textureFromCostume",
      blockType: BlockType.REPORTER,
      text: "texture from costume [NAME]",
      arguments: {
        NAME: {
          type: ArgumentType.COSTUME,
        },
      },
      def: function ({ NAME }, { target }) {
        releaseImageSource();
        imageSourceSync = null;
        imageSource = new Promise((resolve, reject) => {
          if (!requireNonPackagedRuntime("texture from costume")) {
            resolve(null);
            return;
          }
          const costumeIndex = target.getCostumeIndexByName(NAME);
          if (costumeIndex == -1) {
            resolve(null);
            return;
          }
          const costume = target.sprite.costumes[costumeIndex];
          // was roughly 4x faster in benchmarks
          if (
            costume.asset.assetType.contentType === "image/png" &&
            window.createImageBitmap
          ) {
            const blob = new Blob([costume.asset.data], {
              type: costume.asset.assetType.contentType,
            });
            createImageBitmap(blob, {
              imageOrientation: "none",
              premultiplyAlpha: "premultiply",
            })
              .then((imageBitmap) => {
                resolve({
                  width: imageBitmap.width,
                  height: imageBitmap.height,
                  data: imageBitmap,
                });
              })
              .catch(() => {
                resolve(null);
              });
          } else {
            const blob = new Blob([costume.asset.data], {
              type: costume.asset.assetType.contentType,
            });
            const url = URL.createObjectURL(blob);
            // eslint-disable-next-line extension/check-can-fetch
            const img = new Image();
            img.src = url;
            img.onload = function () {
              URL.revokeObjectURL(url);
              resolve({
                width: img.width,
                height: img.height,
                data: img,
              });
            };
            img.onerror = function () {
              URL.revokeObjectURL(url);
              resolve(null);
            };
          }
        });
        return "[texture data]";
      },
    },
    {
      opcode: "textureFromText",
      blockType: BlockType.REPORTER,
      text: "texture from text [TEXT] font [FONT] color [COLOR]",
      arguments: {
        TEXT: {
          type: ArgumentType.STRING,
          defaultValue: "Hello World!",
        },
        FONT: {
          type: ArgumentType.STRING,
          defaultValue: "italic bold 32px sans-serif",
        },
        COLOR: {
          type: ArgumentType.COLOR,
          defaultValue: "#ffff00",
        },
      },
      def: function ({ TEXT, FONT, COLOR }) {
        TEXT = Cast.toString(TEXT);
        FONT = Cast.toString(FONT);
        COLOR = Cast.toRgbColorObject(COLOR);
        releaseImageSource();
        imageSourceSync = null;
        imageSource = new Promise((resolve, reject) => {
          const canv = document.createElement("canvas");
          const ctx = canv.getContext("2d");
          ctx.font = FONT;
          const m = ctx.measureText(TEXT);
          canv.width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
          canv.height = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
          ctx.clearRect(0, 0, canv.width, canv.height);
          ctx.font = FONT;
          ctx.fillStyle = `rgba(${COLOR.r},${COLOR.g},${COLOR.b},${(COLOR.a ?? 255) / 255})`;
          ctx.fillText(TEXT, m.actualBoundingBoxLeft, m.fontBoundingBoxAscent);
          imageSourceSync = {
            width: canv.width,
            height: canv.height,
            data: canv,
          };
          resolve(imageSourceSync);
        });
        return "[texture data]";
      },
    },
    {
      opcode: "textureFromTextWithBorder",
      blockType: BlockType.REPORTER,
      text: "texture from text [TEXT] font [FONT] color [COLOR] border [BORDERSIZE] [BORDERCOLOR]",
      arguments: {
        TEXT: {
          type: ArgumentType.STRING,
          defaultValue: "Hello World!",
        },
        FONT: {
          type: ArgumentType.STRING,
          defaultValue: "italic bold 32px sans-serif",
        },
        COLOR: {
          type: ArgumentType.COLOR,
          defaultValue: "#ffff00",
        },
        BORDERSIZE: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
        BORDERCOLOR: {
          type: ArgumentType.COLOR,
          defaultValue: "#000000",
        },
      },
      def: function ({ TEXT, FONT, COLOR, BORDERSIZE, BORDERCOLOR }) {
        TEXT = Cast.toString(TEXT);
        FONT = Cast.toString(FONT);
        COLOR = Cast.toRgbColorObject(COLOR);
        BORDERSIZE = Cast.toNumber(BORDERSIZE);
        BORDERCOLOR = Cast.toRgbColorObject(BORDERCOLOR);
        const BORDERSIZECEIL = Math.ceil(BORDERSIZE);
        releaseImageSource();
        imageSourceSync = null;
        imageSource = new Promise((resolve, reject) => {
          const canv = document.createElement("canvas");
          const ctx = canv.getContext("2d");
          ctx.font = FONT;
          const m = ctx.measureText(TEXT);
          canv.width =
            m.actualBoundingBoxLeft +
            m.actualBoundingBoxRight +
            2 * BORDERSIZECEIL;
          canv.height =
            m.fontBoundingBoxAscent +
            m.fontBoundingBoxDescent +
            2 * BORDERSIZECEIL;
          ctx.clearRect(0, 0, canv.width, canv.height);
          ctx.font = FONT;
          ctx.lineWidth = BORDERSIZE;
          ctx.fillStyle = `rgba(${COLOR.r},${COLOR.g},${COLOR.b},${(COLOR.a ?? 255) / 255})`;
          ctx.strokeStyle = `rgba(${BORDERCOLOR.r},${BORDERCOLOR.g},${BORDERCOLOR.b},${(BORDERCOLOR.a ?? 255) / 255})`;
          ctx.fillText(
            TEXT,
            m.actualBoundingBoxLeft + BORDERSIZECEIL,
            m.fontBoundingBoxAscent + BORDERSIZECEIL
          );
          ctx.strokeText(
            TEXT,
            m.actualBoundingBoxLeft + BORDERSIZECEIL,
            m.fontBoundingBoxAscent + BORDERSIZECEIL
          );
          imageSourceSync = {
            width: canv.width,
            height: canv.height,
            data: canv,
          };
          resolve(imageSourceSync);
        });
        return "[texture data]";
      },
    },
    {
      opcode: "textureFromList",
      blockType: BlockType.REPORTER,
      text: "texture from list [NAME] at [POS] of size [WIDTH] [HEIGHT]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        POS: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
        WIDTH: {
          type: ArgumentType.NUMBER,
          defaultValue: 16,
        },
        HEIGHT: {
          type: ArgumentType.NUMBER,
          defaultValue: 16,
        },
      },
      def: function ({ NAME, POS, WIDTH, HEIGHT }, { target }) {
        let retStatus = "[texture data]";
        releaseImageSource();
        imageSourceSync = null;
        imageSource = new Promise((resolve, reject) => {
          const width = Cast.toNumber(WIDTH);
          const height = Cast.toNumber(HEIGHT);
          const listName = Cast.toString(NAME);
          const lengthRequired = width * height * 4;
          if (
            width < 1 ||
            height < 1 ||
            !Number.isFinite(width) ||
            !Number.isFinite(height)
          ) {
            retStatus = "invalid texture size";
            resolve(null);
            return;
          }
          const list = target.lookupVariableByNameAndType(listName, "list");
          if (!list) {
            retStatus = "list not found";
            resolve(null);
            return;
          }
          const pos = Cast.toNumber(POS) - 1;
          if (!Number.isFinite(pos) || pos < 0) {
            retStatus = "invalid position";
            resolve(null);
            return;
          }
          if (list.value.length < pos + lengthRequired) {
            retStatus = "insufficient list length";
            resolve(null);
            return;
          }
          const data = new Uint8Array(lengthRequired);
          const values = list.value;
          for (let i = 0; i < lengthRequired; i++) {
            data[i] = values[pos + i];
          }
          imageSourceSync = {
            width: width,
            height: height,
            data: data,
          };
          resolve(imageSourceSync);
        });
        return retStatus;
      },
    },
    {
      opcode: "textureFromSize",
      blockType: BlockType.REPORTER,
      text: "texture of size [WIDTH] [HEIGHT]",
      arguments: {
        WIDTH: {
          type: ArgumentType.NUMBER,
          defaultValue: 16,
        },
        HEIGHT: {
          type: ArgumentType.NUMBER,
          defaultValue: 16,
        },
      },
      def: function ({ WIDTH, HEIGHT }, { target }) {
        let retStatus = "[texture data]";
        releaseImageSource();
        imageSourceSync = null;
        imageSource = new Promise((resolve, reject) => {
          const width = Cast.toNumber(WIDTH);
          const height = Cast.toNumber(HEIGHT);
          if (
            width < 1 ||
            height < 1 ||
            !Number.isFinite(width) ||
            !Number.isFinite(height)
          ) {
            retStatus = "invalid texture size";
            resolve(null);
            return;
          }
          imageSourceSync = {
            width: width,
            height: height,
            data: null,
          };
          resolve(imageSourceSync);
        });
        return retStatus;
      },
    },
    {
      opcode: "textureFromLMSVideo",
      blockType: BlockType.REPORTER,
      text: "texture from video [NAME]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my video",
        },
      },
      def: function ({ NAME }, { target }) {
        let retStatus = "[texture data]";
        releaseImageSource();
        imageSourceSync = null;
        imageSource = new Promise((resolve, reject) => {
          if (!runtime.ext_lmsVideo) {
            retStatus = "video extension not detected";
            resolve(null);
            return;
          }
          if (!hasOwn(runtime.ext_lmsVideo.videos, NAME)) {
            retStatus = "video not found";
            resolve(null);
            return;
          }
          const video = runtime.ext_lmsVideo.videos[NAME].videoElement;
          const videoReady =
            video.readyState >= video.HAVE_CURRENT_DATA &&
            video.videoWidth > 0 &&
            video.videoHeight > 0;
          if (!videoReady) {
            retStatus = "video is not ready";
            resolve(null);
            return;
          }
          imageSourceSync = {
            width: video.videoWidth,
            height: video.videoHeight,
            data: video,
          };
          resolve(imageSourceSync);
        });
        return retStatus;
      },
    },
    {
      blockType: BlockType.LABEL,
      text: "Text measurement",
    },
    {
      opcode: "measureText",
      blockType: BlockType.COMMAND,
      text: "measure text [TEXT] font [FONT]",
      arguments: {
        TEXT: {
          type: ArgumentType.STRING,
          defaultValue: "Hello World!",
        },
        FONT: {
          type: ArgumentType.STRING,
          defaultValue: "italic bold 32px sans-serif",
        },
      },
      def: function ({ TEXT, FONT }) {
        TEXT = Cast.toString(TEXT);
        FONT = Cast.toString(FONT);
        const canv = document.createElement("canvas");
        const ctx = canv.getContext("2d");
        ctx.font = FONT;
        lastTextMeasurement = ctx.measureText(TEXT);
      },
    },
    {
      opcode: "readMeasuredText",
      blockType: BlockType.REPORTER,
      text: "measured [DIR] size",
      arguments: {
        DIR: {
          type: ArgumentType.STRING,
          menu: "directions",
          defaultValue: "up",
        },
      },
      def: function ({ DIR }) {
        if (!lastTextMeasurement) return 0;
        DIR = Cast.toString(DIR);
        if (DIR == "up") return lastTextMeasurement.fontBoundingBoxAscent;
        if (DIR == "down") return lastTextMeasurement.fontBoundingBoxDescent;
        if (DIR == "left") return lastTextMeasurement.actualBoundingBoxLeft;
        if (DIR == "right") return lastTextMeasurement.actualBoundingBoxRight;
        if (DIR == "x step") return lastTextMeasurement.width;
        return 0;
      },
    },
    {
      blockType: BlockType.LABEL,
      text: "Fonts",
    },
    {
      opcode: "getFont",
      blockType: BlockType.REPORTER,
      text: "font [FONT] of size [SIZE]",
      arguments: {
        FONT: {
          type: ArgumentType.STRING,
          menu: "fonts",
          defaultValue: "Sans Serif",
        },
        SIZE: {
          type: ArgumentType.NUMBER,
          defaultValue: 32,
        },
      },
      def: function ({ FONT, SIZE }) {
        FONT = Cast.toString(FONT);
        SIZE = Math.min(Math.max(Cast.toNumber(SIZE), 1), 1000);
        return `${SIZE}px ${FONT}`;
      },
    },
    {
      blockType: BlockType.LABEL,
      text: "View transformations",
    },
    {
      opcode: "matSelect",
      blockType: BlockType.COMMAND,
      text: "configure [TRANSFORM] transformation",
      arguments: {
        TRANSFORM: {
          type: ArgumentType.STRING,
          menu: "renderTransforms",
        },
      },
      def: function ({ TRANSFORM }, { target }) {
        if (hasOwn(transforms, TRANSFORM)) {
          selectedTransform = TRANSFORM;
        }
      },
    },
    {
      opcode: "matStartWithPerspective",
      blockType: BlockType.COMMAND,
      text: "start with perspective FOV: [FOV] near: [NEAR] far: [FAR]",
      arguments: {
        FOV: {
          type: ArgumentType.NUMBER,
          defaultValue: 90,
        },
        NEAR: {
          type: ArgumentType.NUMBER,
          defaultValue: 0.1,
        },
        FAR: {
          type: ArgumentType.NUMBER,
          defaultValue: 1000,
        },
      },
      def: function ({ FOV, NEAR, FAR }) {
        transforms[selectedTransform] = m4.perspective(
          (Cast.toNumber(FOV) / 180) * Math.PI,
          currentRenderTarget.getAspectRatio(),
          Cast.toNumber(NEAR),
          Cast.toNumber(FAR)
        );
      },
    },
    {
      opcode: "matStartWithOrthographic",
      blockType: BlockType.COMMAND,
      text: "start with orthographic near: [NEAR] far: [FAR]",
      arguments: {
        NEAR: {
          type: ArgumentType.NUMBER,
          defaultValue: 0.1,
        },
        FAR: {
          type: ArgumentType.NUMBER,
          defaultValue: 1000,
        },
      },
      def: function ({ NEAR, FAR }) {
        transforms[selectedTransform] = m4.orthographic(
          currentRenderTarget.getAspectRatio(),
          Cast.toNumber(NEAR),
          Cast.toNumber(FAR)
        );
      },
    },
    {
      opcode: "matStartWithIdentity",
      blockType: BlockType.COMMAND,
      text: "start with no transformation",
      def: function () {
        transforms[selectedTransform] = m4.identity();
      },
    },
    {
      opcode: "matStartWithExternal",
      blockType: BlockType.COMMAND,
      text: "start with [SOURCE]",
      arguments: {
        SOURCE: {
          type: ArgumentType.STRING,
          menu: "externalTransforms",
        },
      },
      def: function ({ SOURCE }, util) {
        if (!hasOwn(externalTransforms, SOURCE)) return;
        const src = externalTransforms[SOURCE];
        transforms[selectedTransform] = src.get() ?? m4.identity();
      },
    },
    {
      opcode: "matStartWithSavedIn",
      blockType: BlockType.COMMAND,
      text: "start with saved in [SRCLIST] at [POS]",
      arguments: {
        SRCLIST: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        POS: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
      },
      def: function ({ SRCLIST, POS }, { target }) {
        const pos = Math.floor(Cast.toNumber(POS));
        const list = target.lookupVariableByNameAndType(
          Cast.toString(SRCLIST),
          "list"
        );
        if (!list) return;
        if (!Number.isFinite(pos) || pos < 1 || pos + 15 > list.value.length)
          return;

        transforms[selectedTransform] = list.value
          .slice(pos - 1, pos + 15)
          .map(Cast.toNumber);
      },
    },
    {
      opcode: "matMove",
      blockType: BlockType.COMMAND,
      text: "move X: [X] Y: [Y] Z: [Z]",
      arguments: {
        X: {
          type: ArgumentType.NUMBER,
        },
        Y: {
          type: ArgumentType.NUMBER,
        },
        Z: {
          type: ArgumentType.NUMBER,
        },
      },
      def: function ({ X, Y, Z }) {
        transforms[selectedTransform] = m4.translate(
          transforms[selectedTransform],
          Cast.toNumber(X),
          Cast.toNumber(Y),
          Cast.toNumber(Z)
        );
      },
    },
    {
      opcode: "matRotate",
      blockType: BlockType.COMMAND,
      text: "rotate around [AXIS] by [ANGLE] degrees",
      arguments: {
        AXIS: {
          type: ArgumentType.STRING,
          menu: "axis",
        },
        ANGLE: {
          type: ArgumentType.ANGLE,
        },
      },
      def: function ({ AXIS, ANGLE }) {
        let fn;
        if (AXIS == "X") fn = m4.xRotate;
        if (AXIS == "Y") fn = m4.yRotate;
        if (AXIS == "Z") fn = m4.zRotate;
        if (!fn) return;
        transforms[selectedTransform] = fn(
          transforms[selectedTransform],
          (Cast.toNumber(ANGLE) / 180) * Math.PI
        );
      },
    },
    {
      opcode: "matScale",
      blockType: BlockType.COMMAND,
      text: "scale X: [X] Y: [Y] Z: [Z]",
      arguments: {
        X: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
        Y: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
        Z: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
      },
      def: function ({ X, Y, Z }) {
        transforms[selectedTransform] = m4.scale(
          transforms[selectedTransform],
          Cast.toNumber(X),
          Cast.toNumber(Y),
          Cast.toNumber(Z)
        );
      },
    },
    {
      opcode: "matSkew",
      blockType: BlockType.COMMAND,
      text: "skew [AXIS1] by [FACTOR] [AXIS2]",
      arguments: {
        AXIS1: {
          type: ArgumentType.STRING,
          menu: "axis",
        },
        AXIS2: {
          type: ArgumentType.STRING,
          menu: "axis",
        },
        FACTOR: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
      },
      def: function ({ AXIS1, AXIS2, FACTOR }) {
        let index = 0;
        switch (AXIS1) {
          case "X":
            index += 0;
            break;
          case "Y":
            index += 1;
            break;
          case "Z":
            index += 2;
            break;
          default:
            return;
        }
        switch (AXIS2) {
          case "X":
            index += 0;
            break;
          case "Y":
            index += 4;
            break;
          case "Z":
            index += 8;
            break;
          default:
            return;
        }
        transforms[selectedTransform] = transforms[selectedTransform].slice();
        transforms[selectedTransform][index] += Cast.toNumber(FACTOR);
      },
    },
    {
      opcode: "matWrapper",
      blockType: BlockType.CONDITIONAL,
      text: "wrapper",
      def: function (_, util) {
        if (util.stackFrame.undoWrapper) {
          util.stackFrame.undoWrapper = false;
          transforms = util.stackFrame.mat3Dstack.pop();
        } else {
          util.stackFrame.undoWrapper = true;
          if (!util.stackFrame.mat3Dstack) util.stackFrame.mat3Dstack = [];
          util.stackFrame.mat3Dstack.push(Object.assign({}, transforms));
          util.startBranch(1, true);
        }
      },
    },
    {
      opcode: "matSaveInto",
      blockType: BlockType.COMMAND,
      text: "save into [DSTLIST] at [POS]",
      arguments: {
        DSTLIST: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
        POS: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
      },
      def: function ({ DSTLIST, POS }, { target }) {
        const pos = Math.floor(Cast.toNumber(POS)) - 1;
        const list = target.lookupVariableByNameAndType(
          Cast.toString(DSTLIST),
          "list"
        );
        if (!list) return;
        if (pos < 0 || !Number.isFinite(pos)) return;

        const value = list.value;
        const mat = transforms[selectedTransform];
        while (value.length < pos + 15) {
          value.push(0);
        }
        for (let i = 0; i < 16; i++) {
          value[pos + i] = mat[i];
        }
        list._monitorUpToDate = false;
      },
    },
    {
      opcode: "matReset",
      blockType: BlockType.COMMAND,
      text: "reset transformation's [COMPONENT]",
      arguments: {
        COMPONENT: {
          type: ArgumentType.STRING,
          menu: "matComponent",
        },
      },
      def: function ({ COMPONENT }) {
        const a = transforms[selectedTransform];
        if (COMPONENT == "rotation") {
          // prettier-ignore
          transforms[selectedTransform] = [
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            a[12], a[13], a[14], 1,
          ];
        }
        if (COMPONENT == "offset") {
          // prettier-ignore
          transforms[selectedTransform] = [
            a[0], a[1], a[2], 0,
            a[4], a[5], a[6], 0,
            a[8], a[9], a[10], 0,
            0, 0, 0, 1,
          ];
        }
      },
    },
    {
      blockType: BlockType.LABEL,
      text: "Manual transformations",
    },
    {
      opcode: "matTransform",
      blockType: BlockType.COMMAND,
      text: "transform X: [X] Y: [Y] Z: [Z]",
      arguments: {
        X: {
          type: ArgumentType.NUMBER,
        },
        Y: {
          type: ArgumentType.NUMBER,
        },
        Z: {
          type: ArgumentType.NUMBER,
        },
      },
      def: function ({ X, Y, Z }) {
        const vec = [Cast.toNumber(X), Cast.toNumber(Y), Cast.toNumber(Z), 1];
        transformed = m4.multiplyVec(transforms[selectedTransform], vec);
      },
    },

    {
      opcode: "matTransformFromTo",
      blockType: BlockType.COMMAND,
      text: "transform X: [X] Y: [Y] Z: [Z] from [FROM] to [TO]",
      arguments: {
        X: {
          type: ArgumentType.NUMBER,
        },
        Y: {
          type: ArgumentType.NUMBER,
        },
        Z: {
          type: ArgumentType.NUMBER,
        },
        FROM: {
          type: ArgumentType.STRING,
          menu: "vectorTransformsMin2",
          defaultValue: "world space",
        },
        TO: {
          type: ArgumentType.STRING,
          menu: "vectorTransforms",
          defaultValue: "model space",
        },
      },
      def: function ({ X, Y, Z, FROM, TO }) {
        const lookup = {
          projected: 4,
          "projected (scratch units)": 4,
          "view space": 3,
          "world space": 2,
          "model space": 1,
        };
        const lookup2 = [
          null,
          transforms.modelToWorld,
          transforms.worldToView,
          transforms.viewToProjected,
        ];
        let from = lookup[FROM];
        let to = lookup[TO];
        if (!from || !to) return;
        const vec = [Cast.toNumber(X), Cast.toNumber(Y), Cast.toNumber(Z), 1];
        if (from == to) {
          transformed = vec;
          return;
        }
        let swapped = false;
        if (from > to) {
          [from, to] = [to, from];
          swapped = true;
        }
        let totalMat = lookup2[from];
        for (let i = from + 1; i < to; i++) {
          totalMat = m4.multiply(lookup2[i], totalMat);
        }
        if (swapped) totalMat = m4.inverse(totalMat);
        transformed = m4.multiplyVec(totalMat, vec);
        if (TO == "projected (scratch units)") {
          transformed[0] =
            ((transformed[0] / transformed[3]) * runtime.stageWidth) / 2;
          transformed[1] =
            ((transformed[1] / transformed[3]) * runtime.stageHeight) / 2;
          transformed[2] = transformed[3];
        }
      },
    },
    {
      opcode: "matTransformFromToDir",
      blockType: BlockType.COMMAND,
      text: "transform direction X: [X] Y: [Y] Z: [Z] from [FROM] to [TO]",
      arguments: {
        X: {
          type: ArgumentType.NUMBER,
        },
        Y: {
          type: ArgumentType.NUMBER,
        },
        Z: {
          type: ArgumentType.NUMBER,
        },
        FROM: {
          type: ArgumentType.STRING,
          menu: "vectorTransformsMin2",
          defaultValue: "world space",
        },
        TO: {
          type: ArgumentType.STRING,
          menu: "vectorTransformsMin1",
          defaultValue: "model space",
        },
      },
      def: function ({ X, Y, Z, FROM, TO }) {
        const lookup = {
          projected: 4,
          "projected (scratch units)": 4,
          "view space": 3,
          "world space": 2,
          "model space": 1,
        };
        const lookup2 = [
          null,
          transforms.modelToWorld,
          transforms.worldToView,
          transforms.viewToProjected,
        ];
        let from = lookup[FROM];
        let to = lookup[TO];
        if (!from || !to) return;
        const vec = [Cast.toNumber(X), Cast.toNumber(Y), Cast.toNumber(Z), 0];
        if (from == to) {
          transformed = vec;
          return;
        }
        let swapped = false;
        if (from > to) {
          [from, to] = [to, from];
          swapped = true;
        }
        let totalMat = lookup2[from];
        for (let i = from + 1; i < to; i++) {
          totalMat = m4.multiply(lookup2[i], totalMat);
        }
        if (swapped) totalMat = m4.inverse(totalMat);
        transformed = m4.multiplyVec(totalMat, vec);
      },
    },
    {
      opcode: "matTransformResult",
      blockType: BlockType.REPORTER,
      text: "transformed [AXIS]",
      disableMonitor: true,
      arguments: {
        AXIS: {
          type: ArgumentType.STRING,
          menu: "axis",
        },
      },
      def: function ({ AXIS }) {
        const lookup = { X: 1, Y: 2, Z: 3 };
        const index = lookup[AXIS];
        return index ? transformed[index - 1] : "";
      },
    },
    {
      blockType: BlockType.LABEL,
      text: "Rendering into textures",
    },
    {
      opcode: "renderToStage",
      blockType: BlockType.COMMAND,
      text: "render to canvas",
      def: function () {
        canvasRenderTarget.setAsRenderTarget();
      },
    },
    {
      opcode: "renderToTexture",
      blockType: BlockType.COMMAND,
      text: "render to texture of [NAME]",
      arguments: {
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
      },
      def: function ({ NAME }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        if (!mesh.data.texture) return;
        if (!(mesh.data.texture instanceof Texture2D)) return;
        mesh.data.texture.main.setAsRenderTarget();
      },
    },
    {
      opcode: "renderToCubeTexture",
      blockType: BlockType.COMMAND,
      text: "render to cube texture [SIDE] of [NAME]",
      arguments: {
        SIDE: {
          type: ArgumentType.STRING,
          menu: "cubeSide",
        },
        NAME: {
          type: ArgumentType.STRING,
          defaultValue: "my mesh",
        },
      },
      def: function ({ SIDE, NAME }) {
        const mesh = meshes.get(Cast.toString(NAME));
        if (!mesh) return;
        if (!mesh.data.texture) return;
        if (!(mesh.data.texture instanceof TextureCube)) return;
        const lookup = {
          "X+": "xpos",
          "X-": "xneg",
          "Y+": "ypos",
          "Y-": "yneg",
          "Z+": "zpos",
          "Z-": "zneg",
        };
        if (!hasOwn(lookup, SIDE)) return;
        mesh.data.texture[lookup[SIDE]].setAsRenderTarget();
      },
    },
    {
      opcode: "readRenderTarget",
      blockType: BlockType.COMMAND,
      text: "read current render target into [DSTLIST]",
      arguments: {
        DSTLIST: {
          type: ArgumentType.STRING,
          menu: "lists",
        },
      },
      def: function ({ DSTLIST }, { target }) {
        const list = target.lookupVariableByNameAndType(
          Cast.toString(DSTLIST),
          "list"
        );
        if (!list) return;
        if (!currentRenderTarget.checkIfValid()) return;
        const { x, y, w, h } = currentRenderTarget.getReadarea();
        if (w == 0 || h == 0) return;
        const pixels = new Uint8ClampedArray(w * h * 4);
        gl.readPixels(x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        list.value = Array.from(pixels);
        list._monitorUpToDate = false;
      },
    },
    {
      opcode: "renderTargetInfo",
      blockType: BlockType.REPORTER,
      text: "render target [PROPERTY]",
      allowDropAnywhere: true,
      disableMonitor: true,
      arguments: {
        PROPERTY: {
          type: ArgumentType.STRING,
          menu: "renderTargetProperty",
          defaultValue: "width",
        },
      },
      def: function ({ PROPERTY }) {
        if (PROPERTY == "mesh name")
          return currentRenderTarget.getMesh()?.name ?? "";
        if (PROPERTY == "width") return currentRenderTarget.width;
        if (PROPERTY == "height") return currentRenderTarget.height;
        if (PROPERTY == "aspect ratio")
          return currentRenderTarget.getAspectRatio();
        if (PROPERTY == "depth test") return currentRenderTarget.depthTest;
        if (PROPERTY == "depth write") return currentRenderTarget.depthWrite;
        if (PROPERTY == "has depth storage")
          return currentRenderTarget.hasDepthBuffer;
        if (PROPERTY == "image as data URI") {
          if (!currentRenderTarget.checkIfValid()) return "";
          const { x, y, w, h } = currentRenderTarget.getReadarea();
          if (w == 0 || h == 0) return "";
          const pixels = new Uint8ClampedArray(w * h * 4);
          gl.readPixels(x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
          for (let i = 0; i < pixels.length; i += 4) {
            // Internally we store everything with permultiplied alpha. Undoing it
            const alpha = pixels[i + 3] / 255;
            pixels[i + 0] /= alpha;
            pixels[i + 1] /= alpha;
            pixels[i + 2] /= alpha;
          }
          const canv = document.createElement("canvas");
          canv.width = w;
          canv.height = h;
          const ctx = canv.getContext("2d");
          const imgData = new ImageData(pixels, w, h);
          ctx.putImageData(imgData, 0, 0);
          return canv.toDataURL();
        }
        if (PROPERTY == "is valid for being drawn to")
          return currentRenderTarget.checkIfValid();
        if (PROPERTY == "has viewport box")
          return currentRenderTarget.viewport !== null;
        if (PROPERTY == "has clipping box")
          return currentRenderTarget.scissors !== null;
        if (PROPERTY == "has readback box")
          return currentRenderTarget.readarea !== null;
        return "";
      },
    },
    {
      opcode: "setRenderTargetBox",
      blockType: BlockType.COMMAND,
      text: "set [BOXTYPE] to X1:[X1] Y1:[Y1] X2:[X2] Y2:[Y2]",
      arguments: {
        BOXTYPE: {
          type: ArgumentType.STRING,
          menu: "boxType",
        },
        X1: {
          type: ArgumentType.NUMBER,
          defaultValue: 0,
        },
        Y1: {
          type: ArgumentType.NUMBER,
          defaultValue: 0,
        },
        X2: {
          type: ArgumentType.NUMBER,
          defaultValue: 100,
        },
        Y2: {
          type: ArgumentType.NUMBER,
          defaultValue: 100,
        },
      },
      def: function ({ BOXTYPE, X1, Y1, X2, Y2 }) {
        X1 = Math.round(Cast.toNumber(X1));
        Y1 = Math.round(Cast.toNumber(Y1));
        X2 = Math.round(Cast.toNumber(X2));
        Y2 = Math.round(Cast.toNumber(Y2));
        const x = Math.min(X1, X2);
        const y = Math.min(Y1, Y2);
        const w = Math.max(X1, X2) - x;
        const h = Math.max(Y1, Y2) - y;
        if (BOXTYPE == "viewport box") {
          currentRenderTarget.viewport = { x, y, w, h };
        }
        if (BOXTYPE == "clipping box") {
          currentRenderTarget.scissors = { x, y, w, h };
          currentRenderTarget.updateScissorsEnabled();
        }
        if (BOXTYPE == "readback box") {
          currentRenderTarget.readarea = { x, y, w, h };
        }
        currentRenderTarget.updateViewport();
      },
    },
    {
      opcode: "clearRenderTargetBox",
      blockType: BlockType.COMMAND,
      text: "clear [BOXTYPE]",
      arguments: {
        BOXTYPE: {
          type: ArgumentType.STRING,
          menu: "boxType",
        },
      },
      def: function ({ BOXTYPE }) {
        if (BOXTYPE == "viewport box") {
          currentRenderTarget.viewport = null;
        }
        if (BOXTYPE == "clipping box") {
          currentRenderTarget.scissors = null;
          currentRenderTarget.updateScissorsEnabled();
        }
        if (BOXTYPE == "readback box") {
          currentRenderTarget.readarea = null;
        }
        currentRenderTarget.updateViewport();
      },
    },
    {
      blockType: BlockType.LABEL,
      text: "Tinting and fog",
    },
    {
      opcode: "setGlobalColor",
      blockType: BlockType.COMMAND,
      text: "set global color [OPERATION] R: [RED] G: [GREEN] B: [BLUE] A: [ALPHA]",
      arguments: {
        OPERATION: {
          type: ArgumentType.STRING,
          menu: "globalColor",
        },
        RED: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
        GREEN: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
        BLUE: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
        ALPHA: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
      },
      def: function ({ OPERATION, RED, GREEN, BLUE, ALPHA }) {
        const color = [
          Cast.toNumber(RED),
          Cast.toNumber(GREEN),
          Cast.toNumber(BLUE),
          Cast.toNumber(ALPHA),
        ];
        if (OPERATION == "multiplier") colorMultiplier = color;
        if (OPERATION == "adder") colorAdder = color;
        updateTintUBO();
      },
    },
    {
      opcode: "setFogEnabled",
      blockType: BlockType.COMMAND,
      text: "turn fog [STATE]",
      arguments: {
        STATE: {
          type: ArgumentType.STRING,
          menu: "onOff",
        },
      },
      def: function ({ STATE }) {
        fogEnabled = Cast.toBoolean(STATE);
        updateGlobalFlags();
        updateFogUBO();
      },
    },
    {
      opcode: "setFogColor",
      blockType: BlockType.COMMAND,
      text: "set fog color R: [RED] G: [GREEN] B: [BLUE]",
      arguments: {
        RED: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
        GREEN: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
        BLUE: {
          type: ArgumentType.NUMBER,
          defaultValue: 1,
        },
      },
      def: function ({ RED, GREEN, BLUE }) {
        fogColor = [
          Cast.toNumber(RED),
          Cast.toNumber(GREEN),
          Cast.toNumber(BLUE),
        ];
        updateFogUBO();
      },
    },
    {
      opcode: "setFogDistance",
      blockType: BlockType.COMMAND,
      text: "set fog distance near: [NEAR] far: [FAR]",
      arguments: {
        NEAR: {
          type: ArgumentType.NUMBER,
          defaultValue: 10,
        },
        FAR: {
          type: ArgumentType.NUMBER,
          defaultValue: 100,
        },
      },
      def: function ({ NEAR, FAR }) {
        NEAR = Cast.toNumber(NEAR);
        FAR = Cast.toNumber(FAR);
        fogDistance = [NEAR, FAR - NEAR];
        updateFogUBO();
      },
    },
    {
      opcode: "setFogPosition",
      blockType: BlockType.COMMAND,
      text: "set fog [SPACE] origin at X: [X] Y: [Y] Z: [Z]",
      arguments: {
        SPACE: {
          type: ArgumentType.STRING,
          defaultValue: "view space",
          menu: "fogSpace",
        },
        X: {
          type: ArgumentType.NUMBER,
          defaultValue: 0,
        },
        Y: {
          type: ArgumentType.NUMBER,
          defaultValue: 0,
        },
        Z: {
          type: ArgumentType.NUMBER,
          defaultValue: 0,
        },
      },
      def: function ({ SPACE, X, Y, Z }) {
        fogSpace = Cast.toString(SPACE);
        fogPosition = [Cast.toNumber(X), Cast.toNumber(Y), Cast.toNumber(Z)];
        fogPositionEnabled =
          fogPosition[0] !== 0 || fogPosition[1] !== 0 || fogPosition[2] !== 0;
        updateGlobalFlags();
        updateFogUBO();
      },
    },
    {
      blockType: BlockType.LABEL,
      text: "Resolution changes and presentation",
    },
    {
      opcode: "whenStageResized",
      blockType: BlockType.EVENT,
      text: "when stage resolution changes",
      isEdgeActivated: false,
    },
    {
      opcode: "stageResolutionWidth",
      blockType: BlockType.REPORTER,
      text: "horizontal stage resolution",
      def: function () {
        return renderer.canvas.width;
      },
    },
    {
      opcode: "stageResolutionHeight",
      blockType: BlockType.REPORTER,
      text: "vertical stage resolution",
      def: function () {
        return renderer.canvas.height;
      },
    },
    {
      opcode: "stageSizeWidth",
      blockType: BlockType.REPORTER,
      text: "stage width",
      def: function () {
        return runtime.stageWidth;
      },
    },
    {
      opcode: "stageSizeHeight",
      blockType: BlockType.REPORTER,
      text: "stage height",
      def: function () {
        return runtime.stageHeight;
      },
    },
    {
      opcode: "getHqPen",
      blockType: BlockType.BOOLEAN,
      text: "high quality pen enabled?",
      def: function () {
        return renderer.useHighQualityRender;
      },
    },
    {
      opcode: "setCanvasSize",
      blockType: BlockType.COMMAND,
      text: "set canvas [SIZE] to X: [X] Y: [Y]",
      arguments: {
        SIZE: {
          type: ArgumentType.STRING,
          defaultValue: "resolution",
          menu: "canvasSizeProperty",
        },
        X: {
          type: ArgumentType.NUMBER,
          defaultValue: 960,
        },
        Y: {
          type: ArgumentType.NUMBER,
          defaultValue: 720,
        },
      },
      def: function ({ SIZE, X, Y }) {
        if (SIZE === "size") {
          canvasNativeSize = [
            clamp(Cast.toNumber(X), 1, 4096),
            clamp(Cast.toNumber(Y), 1, 4096),
          ];
          renderer._allSkins[skinId].updateNativeSize();
          if (!canvasResolution) renderer._allSkins[skinId].resizeCanvas();
          canvasDirty = true; // Telling extension to update texture
          renderer.dirty = true; // Telling renderer to redraw the screen
          runtime.requestRedraw(); // Telling sequencer to yield in loops
        }
        if (SIZE === "resolution") {
          canvasResolution = [
            clamp(Cast.toNumber(X), 1, 4096),
            clamp(Cast.toNumber(Y), 1, 4096),
          ];
          renderer._allSkins[skinId].resizeCanvas();
          canvasDirty = true; // Telling extension to update texture
          renderer.dirty = true; // Telling renderer to redraw the screen
          runtime.requestRedraw(); // Telling sequencer to yield in loops
        }
      },
    },
    {
      opcode: "clearCanvasSize",
      blockType: BlockType.COMMAND,
      text: "clear canvas [SIZE]",
      arguments: {
        SIZE: {
          type: ArgumentType.STRING,
          defaultValue: "resolution",
          menu: "canvasSizeProperty",
        },
      },
      def: function ({ SIZE }) {
        if (SIZE === "size") {
          canvasNativeSize = null;
          renderer._allSkins[skinId].updateNativeSize();
          canvasDirty = true; // Telling extension to update texture
          renderer.dirty = true; // Telling renderer to redraw the screen
          runtime.requestRedraw(); // Telling sequencer to yield in loops
        }
        if (SIZE === "resolution") {
          canvasResolution = null;
          renderer._allSkins[skinId].resizeCanvas();
          canvasDirty = true; // Telling extension to update texture
          renderer.dirty = true; // Telling renderer to redraw the screen
          runtime.requestRedraw(); // Telling sequencer to yield in loops
        }
      },
    },
    {
      opcode: "canvasFilter",
      blockType: BlockType.COMMAND,
      text: "make scaled canvas look [FILTER]",
      arguments: {
        FILTER: {
          type: ArgumentType.STRING,
          menu: "textureFilter",
        },
      },
      def: function ({ FILTER }) {
        canvasUseNearest = FILTER !== "blurred";
        canvasDirty = true; // Telling extension to update texture
        renderer.dirty = true; // Telling renderer to redraw the screen
        runtime.requestRedraw(); // Telling sequencer to yield in loops
      },
    },
    {
      opcode: "whenCanvasResized",
      blockType: BlockType.EVENT,
      text: "when canvas resolution changes",
      isEdgeActivated: false,
    },
    {
      opcode: "canvasWidth",
      blockType: BlockType.REPORTER,
      text: "canvas width",
      def: function () {
        return canvas.width;
      },
    },
    {
      opcode: "canvasHeight",
      blockType: BlockType.REPORTER,
      text: "canvas height",
      def: function () {
        return canvas.height;
      },
    },
    {
      opcode: "displaySkin",
      blockType: BlockType.COMMAND,
      text: "display canvas on myself",
      def: function (_, { target }) {
        renderer._allDrawables[target.drawableID].skin =
          renderer._allSkins[skinId];
        canvasDirty = true; // Telling extension to update texture
        renderer.dirty = true; // Telling renderer to redraw the screen
        runtime.requestRedraw(); // Telling sequencer to yield in loops
      },
    },
    {
      opcode: "restoreSkin",
      blockType: BlockType.COMMAND,
      text: "restore my look",
      def: function (_, { target }) {
        target.updateAllDrawableProperties();
        canvasDirty = true; // Telling extension to update texture
        renderer.dirty = true; // Telling renderer to redraw the screen
        runtime.requestRedraw(); // Telling sequencer to yield in loops
      },
    },
    {
      opcode: "setLayerVisibility",
      blockType: BlockType.COMMAND,
      text: "set Simple3D layer visibility to [STATE]",
      arguments: {
        STATE: {
          type: ArgumentType.STRING,
          defaultValue: "true",
          menu: "visibility",
        },
      },
      def: function ({ STATE }) {
        renderer._allDrawables[drawableId].updateVisible(Cast.toBoolean(STATE));
        canvasDirty = true; // Telling extension to update texture
        renderer.dirty = true; // Telling renderer to redraw the screen
        runtime.requestRedraw(); // Telling sequencer to yield in loops
      },
    },
    {
      opcode: "resetEverythingWithAntialias",
      blockType: BlockType.COMMAND,
      text: "reset everything with antialiasing [ANTIALIAS]",
      arguments: {
        ANTIALIAS: {
          type: ArgumentType.STRING,
          defaultValue: "true",
          menu: "onOff",
        },
      },
      def: function ({ ANTIALIAS }) {
        resetEverything({ antialias: Cast.toBoolean(ANTIALIAS) });
      },
    },
  ];

  const extInfo = {
    id: extensionId,
    name: "Simple 3D",
    color1: "#5CB1D6",
    color2: "#47A8D1",
    color3: "#2E8EB8",
    docsURI: "https://extensions.turbowarp.org/Xeltalliv/simple3D",
    blocks: definitions,
    menus: {
      fonts: {
        acceptReporters: false,
        items: "fontsMenu",
      },
      lists: {
        acceptReporters: false,
        items: "listsMenu",
      },
      costumes: {
        acceptReporters: true,
        items: "costumesMenu",
      },
      externalTransforms: {
        acceptReporters: true,
        items: "externalTransformsMenu",
      },
      clearLayers: {
        acceptReporters: true,
        items: Object.keys(ClearLayers),
      },
      primitives: {
        acceptReporters: true,
        items: Object.keys(Primitives),
      },
      onOff: {
        acceptReporters: true,
        items: [
          { text: "on", value: "true" },
          { text: "off", value: "false" },
        ],
      },
      visibility: {
        acceptReporters: true,
        items: [
          { text: "visible", value: "true" },
          { text: "hidden", value: "false" },
        ],
      },
      meshProperties: {
        acceptReporters: false,
        items: ["exists", ...Object.keys(MeshPropFns)],
      },
      axis: {
        acceptReporters: false,
        items: ["X", "Y", "Z"],
      },
      textureWrap: {
        acceptReporters: false,
        items: ["clamp to edge", "repeat"],
      },
      textureFilter: {
        acceptReporters: false,
        items: ["pixelated", "blurred"],
      },
      textureMipmapping: {
        acceptReporters: false,
        items: ["off", "sharp transitions", "smooth transitions"],
      },
      cubeSide: {
        acceptReporters: true,
        items: ["X+", "X-", "Y+", "Y-", "Z+", "Z-"],
      },
      blending: {
        acceptReporters: true,
        items: Object.keys(Blendings),
      },
      culling: {
        acceptReporters: true,
        items: Object.keys(Cullings),
      },
      skinningTransforms: {
        acceptReporters: true,
        items: ["original", "current"],
      },
      renderTransforms: {
        acceptReporters: false,
        items: [
          {
            text: "to projected from view space",
            value: "viewToProjected",
          },
          {
            text: "to view space from world space",
            value: "worldToView",
          },
          {
            text: "to world space from model space",
            value: "modelToWorld",
          },
          {
            text: "importing from file",
            value: "import",
          },
          {
            text: "custom",
            value: "custom",
          },
        ],
      },
      matComponent: {
        acceptReporters: true,
        items: ["offset", "rotation"],
      },
      vectorTransforms: {
        acceptReporters: false,
        items: [
          "projected (scratch units)",
          "projected",
          "view space",
          "world space",
          "model space",
        ],
      },
      vectorTransformsMin1: {
        acceptReporters: false,
        items: ["projected", "view space", "world space", "model space"],
      },
      vectorTransformsMin2: {
        acceptReporters: false,
        items: ["view space", "world space", "model space"],
      },
      fogSpace: {
        acceptReporters: false,
        items: ["view space", "world space", "model space"],
      },
      renderTargetProp: {
        acceptReporters: false,
        items: ["width", "height"],
      },
      filetype: {
        acceptReporters: false,
        items: ["obj mtl", "off"],
      },
      globalColor: {
        acceptReporters: false,
        items: ["multiplier", "adder"],
      },
      alphaTestMode: {
        acceptReporters: false,
        items: [
          { text: "preserve opacity", value: "false" },
          { text: "make opaque", value: "true" },
        ],
      },
      instanceProperty: {
        acceptReporters: false,
        items: [
          "transforms",
          "XY positions",
          "XYZ positions",
          "XYZ positions and sizes",
          "RGB colors",
          "RGBA colors",
          "UV offsets",
          "UV offsets and sizes",
        ],
      },
      interleavedProperty: {
        acceptReporters: false,
        items: [
          "XY positions",
          "XYZ positions",
          "RGB colors",
          "RGBA colors",
          "UV texture coordinates",
          "UVW texture coordinates",
        ],
      },
      renderTargetProperty: {
        acceptReporters: false,
        items: [
          "mesh name",
          "width",
          "height",
          "aspect ratio",
          "depth test",
          "depth write",
          "has depth storage",
          "image as data URI",
          "is valid for being drawn to",
          "has viewport box",
          "has clipping box",
          "has readback box",
        ],
      },
      powersOfTwo: {
        acceptReporters: true,
        items: ["1", "2", "4", "8", "16"],
      },
      depthTest: {
        acceptReporters: true,
        items: Object.keys(DepthTests),
      },
      directions: {
        acceptReporters: true,
        items: ["up", "down", "left", "right", "x step"],
      },
      bufferUsage: {
        acceptReporters: true,
        items: ["rarely", "frequently fully", "frequently partially"],
      },
      multiSampleInterpolation: {
        acceptReporters: true,
        items: [
          "once at pixel center",
          "once at midpoint of covered samples",
          "separately for each sample",
        ],
      },
      boxType: {
        acceptReporters: false,
        items: ["viewport box", "clipping box", "readback box"],
      },
      canvasSizeProperty: {
        acceptReporters: false,
        items: ["size", "resolution"],
      },
    },
  };

  class Extension {
    getInfo() {
      definitions.find(
        (b) => b.opcode == "matStartWithExternal"
      ).hideFromPalette = Object.keys(externalTransforms).length == 0;
      definitions.find(
        (b) => b.opcode == "textureFromLMSVideo"
      ).hideFromPalette = !runtime.ext_lmsVideo;
      return extInfo;
    }
    dispose() {
      resetEverything();
      removeSimple3DLayer();
      modelDecoder.destroy();
      runtime.removeListener("PROJECT_LOADED", resetEverything);
      disposeGlContext();
      const noop = () => {};
      for (let block of definitions) {
        if (block == "---") continue;
        Extension.prototype[block.opcode ?? block.func] = noop;
      }
    }
    fontsMenu() {
      const defaultFonts = [
        "Sans Serif",
        "Serif",
        "Handwriting",
        "Marker",
        "Curly",
        "Pixel",
        "Scratch",
      ];
      // Based on https://github.com/TurboWarp/extensions/blob/a6f5944f52163792780ae550fbf2822ce425714d/extensions/lab/text.js#L1198-L1205
      const customFonts = runtime.fontManager
        ? runtime.fontManager.getFonts().map((i) => ({
            text: i.name,
            value: i.family,
          }))
        : [];
      return [...defaultFonts, ...customFonts];
    }
    listsMenu() {
      const stage = vm.runtime.getTargetForStage();
      const editingTarget =
        vm.editingTarget !== stage ? vm.editingTarget : null;
      const local = editingTarget
        ? Object.values(editingTarget.variables)
            .filter((v) => v.type == "list")
            .map((v) => v.name)
        : [];
      const global = stage
        ? Object.values(stage.variables)
            .filter((v) => v.type == "list")
            .map((v) => v.name)
        : [];
      const all = [...local, ...global];
      all.sort();
      if (all.length == 0) return ["list"];
      return all;
    }
    costumesMenu() {
      let editingTarget = vm.editingTarget;
      if (editingTarget) return editingTarget.getCostumes().map((e) => e.name);
      return ["costume 1"];
    }
    externalTransformsMenu() {
      const out = [];
      for (let key in externalTransforms) {
        out.push({
          value: key,
          text: externalTransforms[key].name,
        });
      }
      if (out.length == 0)
        out.push({ value: "", text: "- no external sources -" });
      return out;
    }
  }

  for (let block of definitions) {
    if (block == "---") continue;
    Extension.prototype[block.opcode ?? block.func] = block.def;
  }

  // WebGL call logger for debugging.
  // Add 1 extra slash to the line below to enable
  /*
  const ogl = gl;
  gl = {}
  for(let i in ogl) {
    if(typeof ogl[i] == "function") {
      gl[i] = function(...args) {
        let res = ogl[i](...args);
        if(res === undefined) {
          console.log("gl."+i+"(",...args,")");
        } else {
          console.log("gl."+i+"(",...args,") =>",res);
        }
        return res;
      }
    }
    if(typeof ogl[i] == "number") {
      gl[i] = ogl[i];
    }
  }
  gl.__proto__ = ogl; //*/

  let warningShown = false;
  publicApi.i_will_not_ask_for_help_when_these_break = () => {
    if (!warningShown) {
      console.warn(
        "WARNING: You are accessing Simple3D internals. Expect them to change frequently with no regard to backwards compatibility. WHEN your code breaks, do not expect help.\n\nProper stable APIs will be added later."
      );
      if (
        runtime.extensionManager.isExtensionURLLoaded(
          "https://extensions.turbowarp.org/Xeltalliv/simple3D.js"
        )
      ) {
        alert(
          "WARNING: You are accessing Simple3D internals. Expect them to change frequently with no regard to backwards compatibility. If you are making a project, please load Simple3D from a file or from text to prevent it from auto-updating. To do it, load correct version of Simple3D first, then open sb3 file."
        );
      }
      warningShown = true;
    }
    return {
      canvas,
      gl,
      definitions,
      meshes,
      programs,
      modelDecoder,
      getFshSrc: () => fshSrc,
      setFshSrc: (src) => {
        fshSrc = src;
      },
      getVshSrc: () => vshSrc,
      setVshSrc: (src) => {
        vshSrc = src;
      },
      canvasRenderTarget,
      resetEverything,
      getTransforms: () => transforms,
      setTransforms: (t) => {
        transforms = t;
      },
      getSelectedTransform: () => selectedTransform,
      setSelectedTransform: (t) => {
        selectedTransform = t;
      },
      getWorkerSrc: () => workerSrc,
      setWorkerSrc: (src) => {
        workerSrc = src;
      },
      globalUniformBuffer,
      extInfo,
      m4,
      compact,
      compactIndices,
      classes: {
        Buffer,
        RenderTarget,
        CanvasRenderTarget,
        Texture,
        Texture2D,
        TextureCube,
        TextureSide,
        Mesh,
        ModelDecoder,
        SimpleSkin,
        ProgramManager,
        Extension,
      },
      enums: {
        Blendings,
        Cullings,
        DepthTests,
        Primitives,
        ClearLayers,
      },
      imageSource: {
        releaseImageSource,
        getImageSource() {
          return imageSource;
        },
        setImageSource(t) {
          imageSource = t;
        },
        getImageSourceSync() {
          return imageSourceSync;
        },
        setImageSourceSync(t) {
          imageSourceSync = t;
        },
      },
    };
  };

  Scratch.extensions.register(new Extension());
})(Scratch);
