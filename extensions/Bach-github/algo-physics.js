// Name: AlgoPhysics
// ID: algoPhysics
// Description: Smooth 120Hz sub-step physics, math/polygon operators, and real-time 3D wireframe graphics.
// By: Bach-github <https://github.com/Omni-hub-api>
// License: MIT

(function (Scratch) {
  'use strict';

  if (!Scratch.extensions.unsandboxed) {
    throw new Error('AlgoPhysics extension must run unsandboxed!');
  }

  class AlgoPhysics {
    constructor() {
      this.worldTargetId = null;
      this.spriteState = new Map();
      this.lastTime = performance.now();
      this.startTime = this.lastTime;
      this.deltaTime = 1 / 60;
      this.smoothDt = 1 / 60;
      this._canvas3d = null;

      // Tọa độ dịch chuyển đồ họa 3D
      this.graphicX = 0;
      this.graphicY = 0;
      this.graphicZ = 0;
    }

    updateDeltaTime() {
      const now = performance.now();
      let rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      if (!Number.isFinite(rawDt) || rawDt <= 0) rawDt = 1 / 60;
      if (rawDt > 0.05) rawDt = 0.05;

      // Làm mượt dt để chống giật khung hình (jitter)
      this.smoothDt = this.smoothDt * 0.75 + rawDt * 0.25;
      this.deltaTime = this.smoothDt;
      return this.smoothDt;
    }

    getState(target) {
      if (!this.spriteState.has(target.id)) {
        this.spriteState.set(target.id, {
          vx: 0,
          vy: 0,
          g: -980,         // Trọng lực chuẩn
          friction: 0.90,  // Ma sát trượt
          airDrag: 0.995,  // Lực cản không khí
          bounce: 0.55,    // Độ nảy
          maxSpeed: 1000,  // Tốc độ rơi tối đa
          onGround: false,
          accumulator: 0,
          coyoteTime: 0
        });
      }
      return this.spriteState.get(target.id);
    }

    buildEnv(target) {
      const state = this.getState(target);
      const dt = this.deltaTime;
      const t = (performance.now() - this.startTime) / 1000;
      const toRad = (deg) => (deg * Math.PI) / 180;
      const toDeg = (rad) => (rad * 180) / Math.PI;

      return {
        x: target.x,
        y: target.y,
        dir: target.direction,
        size: target.size,
        color: target.effects.color || 0,
        ghost: target.effects.ghost || 0,
        brightness: target.effects.brightness || 0,

        vx: state.vx,
        vy: state.vy,
        g: state.g,
        friction: state.friction,
        airDrag: state.airDrag,
        bounce: state.bounce,
        maxSpeed: state.maxSpeed,
        onGround: state.onGround ? 1 : 0,

        dt,
        t,

        Math,
        PI: Math.PI,
        E: Math.E,
        TAU: Math.PI * 2,
        PHI: (1 + Math.sqrt(5)) / 2,

        sin: (deg) => Math.sin(toRad(deg)),
        cos: (deg) => Math.cos(toRad(deg)),
        tan: (deg) => Math.tan(toRad(deg)),
        asin: (v) => toDeg(Math.asin(v)),
        acos: (v) => toDeg(Math.acos(v)),
        atan: (v) => toDeg(Math.atan(v)),
        atan2: (y, x) => toDeg(Math.atan2(y, x)),
        sqrt: Math.sqrt,
        cbrt: Math.cbrt,
        pow: Math.pow,
        abs: Math.abs,
        floor: Math.floor,
        ceil: Math.ceil,
        round: Math.round,
        trunc: Math.trunc,
        min: Math.min,
        max: Math.max,
        log: Math.log,
        log10: Math.log10,
        exp: Math.exp,
        sign: Math.sign,
        clamp: (v, lo, hi) => Math.min(Math.max(v, lo), hi),
        lerp: (a, b, f) => a + (b - a) * f
      };
    }

    getInfo() {
      return {
        id: 'algoPhysics',
        name: 'AlgoPhysics',
        color1: '#64748B', // Slate Gray
        color2: '#475569',
        color3: '#334155',
        blocks: [
          {
            opcode: 'setAsWorld',
            blockType: Scratch.BlockType.COMMAND,
            text: 'set this sprite as world'
          },
          {
            opcode: 'unsetAsWorld',
            blockType: Scratch.BlockType.COMMAND,
            text: 'remove this sprite as world'
          },
          '---',
          {
            opcode: 'setGraphicPos',
            blockType: Scratch.BlockType.COMMAND,
            text: 'set graphic x [X] y [Y] z [Z]',
            arguments: {
              X: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
            }
          },
          {
            opcode: 'draw3DGraphic',
            blockType: Scratch.BlockType.COMMAND,
            text: 'draw 3D graphic [EXPR] size:[SIZE] rotX:[RX] rotY:[RY] dist:[DIST]',
            arguments: {
              EXPR: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'sin(sqrt(x*x + z*z) * 18 - t * 180) * 35'
              },
              SIZE: { type: Scratch.ArgumentType.NUMBER, defaultValue: 10 },
              RX: { type: Scratch.ArgumentType.NUMBER, defaultValue: 30 },
              RY: { type: Scratch.ArgumentType.NUMBER, defaultValue: 25 },
              DIST: { type: Scratch.ArgumentType.NUMBER, defaultValue: 300 }
            }
          },
          {
            opcode: 'clear3D',
            blockType: Scratch.BlockType.COMMAND,
            text: 'clear 3D graphics'
          },
          '---',
          {
            opcode: 'stepPhysics',
            blockType: Scratch.BlockType.COMMAND,
            text: 'step smooth physics (120Hz) on this sprite'
          },
          {
            opcode: 'resetPhysics',
            blockType: Scratch.BlockType.COMMAND,
            text: 'reset velocity of this sprite'
          },
          {
            opcode: 'runAlgorithm',
            blockType: Scratch.BlockType.COMMAND,
            text: 'run algorithm [EXPR] on this sprite',
            arguments: {
              EXPR: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'vy = max(vy + g * dt, -maxSpeed); y += vy * dt; x += vx * dt'
              }
            }
          },
          {
            opcode: 'evalAlgorithm',
            blockType: Scratch.BlockType.REPORTER,
            text: 'eval algorithm [EXPR] on this sprite',
            arguments: {
              EXPR: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'lerp(x, 0, clamp(10 * dt, 0, 1))'
              }
            }
          },
          {
            opcode: 'getOnGround',
            blockType: Scratch.BlockType.BOOLEAN,
            text: 'this sprite is on world?'
          },
          '---',
          {
            opcode: 'getDeltaTime',
            blockType: Scratch.BlockType.REPORTER,
            text: 'delta t (s)'
          },
          {
            opcode: 'getElapsedTime',
            blockType: Scratch.BlockType.REPORTER,
            text: 'elapsed time (s)'
          },
          {
            opcode: 'getPhysicsProp',
            blockType: Scratch.BlockType.REPORTER,
            text: '[PROP] of this sprite',
            arguments: {
              PROP: {
                type: Scratch.ArgumentType.STRING,
                menu: 'propMenu',
                defaultValue: 'vy'
              }
            }
          },
          {
            opcode: 'getWorldName',
            blockType: Scratch.BlockType.REPORTER,
            text: 'world sprite name'
          },
          '---',
          {
            opcode: 'mathBasic',
            blockType: Scratch.BlockType.REPORTER,
            text: '[A] [OP] [B]',
            arguments: {
              A: { type: Scratch.ArgumentType.NUMBER, defaultValue: 10 },
              OP: {
                type: Scratch.ArgumentType.STRING,
                menu: 'basicOpMenu',
                defaultValue: '+'
              },
              B: { type: Scratch.ArgumentType.NUMBER, defaultValue: 5 }
            }
          },
          {
            opcode: 'mathRound',
            blockType: Scratch.BlockType.REPORTER,
            text: '[OP] [A]',
            arguments: {
              OP: {
                type: Scratch.ArgumentType.STRING,
                menu: 'roundOpMenu',
                defaultValue: 'round'
              },
              A: { type: Scratch.ArgumentType.NUMBER, defaultValue: 3.14 }
            }
          },
          {
            opcode: 'mathTrig',
            blockType: Scratch.BlockType.REPORTER,
            text: 'trig [OP] of [A] (deg)',
            arguments: {
              OP: {
                type: Scratch.ArgumentType.STRING,
                menu: 'trigOpMenu',
                defaultValue: 'sin'
              },
              A: { type: Scratch.ArgumentType.NUMBER, defaultValue: 30 }
            }
          },
          {
            opcode: 'mathAtan2',
            blockType: Scratch.BlockType.REPORTER,
            text: 'atan2 y:[Y] x:[X] (deg)',
            arguments: {
              Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1 },
              X: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1 }
            }
          },
          {
            opcode: 'mathBinary',
            blockType: Scratch.BlockType.REPORTER,
            text: '[OP]([A], [B])',
            arguments: {
              OP: {
                type: Scratch.ArgumentType.STRING,
                menu: 'binaryOpMenu',
                defaultValue: 'pow'
              },
              A: { type: Scratch.ArgumentType.NUMBER, defaultValue: 2 },
              B: { type: Scratch.ArgumentType.NUMBER, defaultValue: 3 }
            }
          },
          {
            opcode: 'mathPolygon',
            blockType: Scratch.BlockType.REPORTER,
            text: 'polygon [PROP] sides:[N] length:[S]',
            arguments: {
              PROP: {
                type: Scratch.ArgumentType.STRING,
                menu: 'polyPropMenu',
                defaultValue: 'area'
              },
              N: { type: Scratch.ArgumentType.NUMBER, defaultValue: 6 },
              S: { type: Scratch.ArgumentType.NUMBER, defaultValue: 10 }
            }
          },
          {
            opcode: 'mathDistance',
            blockType: Scratch.BlockType.REPORTER,
            text: 'distance x1:[X1] y1:[Y1] to x2:[X2] y2:[Y2]',
            arguments: {
              X1: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Y1: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              X2: { type: Scratch.ArgumentType.NUMBER, defaultValue: 3 },
              Y2: { type: Scratch.ArgumentType.NUMBER, defaultValue: 4 }
            }
          },
          {
            opcode: 'clampValue',
            blockType: Scratch.BlockType.REPORTER,
            text: 'clamp [VAL] between [MIN] and [MAX]',
            arguments: {
              VAL: { type: Scratch.ArgumentType.NUMBER, defaultValue: 150 },
              MIN: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              MAX: { type: Scratch.ArgumentType.NUMBER, defaultValue: 100 }
            }
          },
          {
            opcode: 'lerpValue',
            blockType: Scratch.BlockType.REPORTER,
            text: 'lerp [A] to [B] by [T]',
            arguments: {
              A: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              B: { type: Scratch.ArgumentType.NUMBER, defaultValue: 100 },
              T: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.1 }
            }
          },
          {
            opcode: 'mathConstant',
            blockType: Scratch.BlockType.REPORTER,
            text: 'constant [CONST]',
            arguments: {
              CONST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'constMenu',
                defaultValue: 'PI'
              }
            }
          }
        ],
        menus: {
          propMenu: {
            acceptReporters: true,
            items: ['vx', 'vy', 'g', 'friction', 'airDrag', 'bounce', 'maxSpeed']
          },
          basicOpMenu: {
            acceptReporters: true,
            items: ['+', '-', '*', '/', '^', 'mod']
          },
          roundOpMenu: {
            acceptReporters: true,
            items: ['round', 'floor', 'ceil', 'trunc', 'abs', 'sqrt']
          },
          trigOpMenu: {
            acceptReporters: true,
            items: ['sin', 'cos', 'tan', 'asin', 'acos', 'atan']
          },
          binaryOpMenu: {
            acceptReporters: true,
            items: ['pow', 'min', 'max']
          },
          polyPropMenu: {
            acceptReporters: true,
            items: ['perimeter', 'area', 'interior angle', 'exterior angle']
          },
          constMenu: {
            acceptReporters: true,
            items: ['PI', 'E', 'TAU', 'PHI']
          }
        }
      };
    }

    setAsWorld(args, util) {
      this.worldTargetId = util.target.id;
    }

    unsetAsWorld(args, util) {
      if (this.worldTargetId === util.target.id) {
        this.worldTargetId = null;
      }
    }

    setGraphicPos(args) {
      this.graphicX = Scratch.Cast.toNumber(args.X);
      this.graphicY = Scratch.Cast.toNumber(args.Y);
      this.graphicZ = Scratch.Cast.toNumber(args.Z);
    }

    get3DCanvas(runtime) {
      if (this._canvas3d && document.body.contains(this._canvas3d)) {
        return this._canvas3d;
      }
      const renderer = runtime.renderer;
      const stageCanvas = renderer && renderer.canvas;
      if (!stageCanvas || !stageCanvas.parentElement) return null;

      const parent = stageCanvas.parentElement;
      if (getComputedStyle(parent).position === 'static') {
        parent.style.position = 'relative';
      }

      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      canvas.style.position = 'absolute';
      canvas.style.left = '0';
      canvas.style.top = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.pointerEvents = 'none';
      parent.appendChild(canvas);

      this._canvas3d = canvas;
      return canvas;
    }

    clear3D(args, util) {
      const canvas = this.get3DCanvas(util.runtime);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    draw3DGraphic(args, util) {
      this.updateDeltaTime();
      const canvas = this.get3DCanvas(util.runtime);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      const expr = Scratch.Cast.toString(args.EXPR).trim();
      if (!expr) return;

      const gridSize = Math.max(2, Math.min(28, Math.floor(Scratch.Cast.toNumber(args.SIZE))));
      const rotX = (Scratch.Cast.toNumber(args.RX) * Math.PI) / 180;
      const rotY = (Scratch.Cast.toNumber(args.RY) * Math.PI) / 180;
      const dist = Math.max(80, Scratch.Cast.toNumber(args.DIST));

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);

      const env = this.buildEnv(util.target);
      let evalFn;
      try {
        evalFn = new Function('env', `with (env) { return (${expr}); }`);
      } catch (err) {
        console.warn('AlgoPhysics 3D syntax error:', err);
        return;
      }

      const half = gridSize / 2;
      const spacing = 140 / half;
      const points = [];
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      for (let i = 0; i <= gridSize; i++) {
        points[i] = [];
        const gx = (i - half) * spacing;
        for (let j = 0; j <= gridSize; j++) {
          const gz = (j - half) * spacing;
          env.x = gx;
          env.z = gz;

          let gy = 0;
          try {
            const val = evalFn(env);
            gy = Number.isFinite(val) ? val : 0;
          } catch (_) {
            gy = 0;
          }

          const rx1 = gx * cosY - gz * sinY;
          const rz1 = gx * sinY + gz * cosY;

          const ry2 = gy * cosX - rz1 * sinX;
          const rz2 = gy * sinX + rz1 * cosX;

          const px = rx1 + this.graphicX;
          const py = ry2 + this.graphicY;
          const pz = rz2 + this.graphicZ;

          const perspective = dist / Math.max(20, dist + pz);
          points[i][j] = {
            sx: cx + px * perspective,
            sy: cy - py * perspective,
            yVal: gy
          };
        }
      }

      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';

      const drawSeg = (p1, p2) => {
        const shade = Math.min(1, Math.max(0.25, 0.55 + (p1.yVal + p2.yVal) / 140));
        const r = Math.round((0.22 * shade + 0.15) * 255);
        const g = Math.round((0.65 * shade + 0.15) * 255);
        const b = Math.round(0.95 * shade * 255);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.92)`;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      };

      for (let i = 0; i <= gridSize; i++) {
        for (let j = 0; j <= gridSize; j++) {
          if (i < gridSize) drawSeg(points[i][j], points[i + 1][j]);
          if (j < gridSize) drawSeg(points[i][j], points[i][j + 1]);
        }
      }
    }

    resetPhysics(args, util) {
      const state = this.getState(util.target);
      state.vx = 0;
      state.vy = 0;
      state.accumulator = 0;
      state.onGround = false;
    }

    runAlgorithm(args, util) {
      this.updateDeltaTime();
      const target = util.target;
      const state = this.getState(target);
      const expr = Scratch.Cast.toString(args.EXPR).trim();
      if (!expr) return;

      const env = this.buildEnv(target);

      try {
        const fn = new Function('env', `with (env) { ${expr}; }`);
        fn(env);

        const newX = Number.isFinite(env.x) ? env.x : target.x;
        const newY = Number.isFinite(env.y) ? env.y : target.y;
        if (newX !== target.x || newY !== target.y) {
          target.setXY(newX, newY);
        }

        if (Number.isFinite(env.dir) && env.dir !== target.direction) target.setDirection(env.dir);
        if (Number.isFinite(env.size) && env.size !== target.size) target.setSize(env.size);
        if (Number.isFinite(env.color)) target.setEffect('color', env.color);
        if (Number.isFinite(env.ghost)) target.setEffect('ghost', env.ghost);
        if (Number.isFinite(env.brightness)) target.setEffect('brightness', env.brightness);

        state.vx = Number.isFinite(env.vx) ? env.vx : state.vx;
        state.vy = Number.isFinite(env.vy) ? env.vy : state.vy;
        state.g = Number.isFinite(env.g) ? env.g : state.g;
        state.friction = Number.isFinite(env.friction) ? env.friction : state.friction;
        state.airDrag = Number.isFinite(env.airDrag) ? env.airDrag : state.airDrag;
        state.bounce = Number.isFinite(env.bounce) ? env.bounce : state.bounce;
        state.maxSpeed = Number.isFinite(env.maxSpeed) ? env.maxSpeed : state.maxSpeed;
      } catch (err) {
        console.warn('AlgoPhysics algorithm error:', err);
      }
    }

    evalAlgorithm(args, util) {
      this.updateDeltaTime();
      const expr = Scratch.Cast.toString(args.EXPR).trim();
      if (!expr) return 0;

      const env = this.buildEnv(util.target);
      try {
        const fn = new Function('env', `with (env) { return (${expr}); }`);
        const result = fn(env);
        return result !== undefined && result !== null ? result : 0;
      } catch (err) {
        console.warn('AlgoPhysics eval error:', err);
        return 0;
      }
    }

    moveAxisSmooth(target, dx, dy, worldName) {
      const startX = target.x;
      const startY = target.y;
      const endX = startX + dx;
      const endY = startY + dy;

      target.setXY(endX, endY);
      if (!worldName || !target.isTouchingSprite(worldName)) {
        return false;
      }

      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 6; i++) {
        const mid = (lo + hi) * 0.5;
        target.setXY(startX + dx * mid, startY + dy * mid);
        if (target.isTouchingSprite(worldName)) {
          hi = mid;
        } else {
          lo = mid;
        }
      }
      target.setXY(startX + dx * lo, startY + dy * lo);
      return true;
    }

    stepPhysics(args, util) {
      const target = util.target;
      if (target.id === this.worldTargetId) return;

      const frameDt = this.updateDeltaTime();
      const state = this.getState(target);
      const runtime = util.runtime;

      const worldTarget = this.worldTargetId ? runtime.getTargetById(this.worldTargetId) : null;
      const worldName = worldTarget ? worldTarget.getName() : null;

      const FIXED_DT = 1 / 120;
      state.accumulator = Math.min(state.accumulator + frameDt, 0.05);

      let touchedGroundThisFrame = false;

      while (state.accumulator >= FIXED_DT) {
        state.accumulator -= FIXED_DT;

        state.vy += state.g * FIXED_DT;
        state.vy *= Math.pow(state.airDrag, FIXED_DT * 60);
        if (state.vy < -state.maxSpeed) state.vy = -state.maxSpeed;
        if (state.vy > state.maxSpeed) state.vy = state.maxSpeed;

        if (state.onGround) {
          state.vx *= Math.pow(state.friction, FIXED_DT * 60);
        } else {
          state.vx *= Math.pow(state.airDrag, FIXED_DT * 60);
        }
        if (Math.abs(state.vx) < 0.5) state.vx = 0;

        if (state.vx !== 0) {
          const hitX = this.moveAxisSmooth(target, state.vx * FIXED_DT, 0, worldName);
          if (hitX) state.vx = 0;
        }

        if (state.vy !== 0) {
          const hitY = this.moveAxisSmooth(target, 0, state.vy * FIXED_DT, worldName);
          if (hitY) {
            if (state.vy < 0) {
              touchedGroundThisFrame = true;
              if (Math.abs(state.vy) > 80) {
                state.vy = -state.vy * state.bounce;
              } else {
                state.vy = 0;
              }
            } else {
              state.vy = 0;
            }
          }
        }
      }

      if (touchedGroundThisFrame) {
        state.onGround = true;
        state.coyoteTime = 0.08;
      } else if (state.coyoteTime > 0) {
        state.coyoteTime -= frameDt;
        state.onGround = state.coyoteTime > 0;
      } else {
        state.onGround = false;
      }
    }

    getOnGround(args, util) {
      return this.getState(util.target).onGround;
    }

    getDeltaTime() {
      return this.deltaTime;
    }

    getElapsedTime() {
      return (performance.now() - this.startTime) / 1000;
    }

    getPhysicsProp(args, util) {
      const state = this.getState(util.target);
      const prop = Scratch.Cast.toString(args.PROP);
      return state[prop] !== undefined ? state[prop] : 0;
    }

    getWorldName(args, util) {
      if (!this.worldTargetId) return '';
      const worldTarget = util.runtime.getTargetById(this.worldTargetId);
      return worldTarget ? worldTarget.getName() : '';
    }

    mathBasic(args) {
      const a = Scratch.Cast.toNumber(args.A);
      const b = Scratch.Cast.toNumber(args.B);
      const op = Scratch.Cast.toString(args.OP);
      switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return b === 0 ? 0 : a / b;
        case '^': return Math.pow(a, b);
        case 'mod': return b === 0 ? 0 : ((a % b) + b) % b;
        default: return 0;
      }
    }

    mathRound(args) {
      const op = Scratch.Cast.toString(args.OP);
      const a = Scratch.Cast.toNumber(args.A);
      if (typeof Math[op] === 'function') {
        const res = Math[op](a);
        return Number.isFinite(res) ? res : 0;
      }
      return 0;
    }

    mathTrig(args) {
      const op = Scratch.Cast.toString(args.OP);
      const a = Scratch.Cast.toNumber(args.A);
      const rad = (a * Math.PI) / 180;
      switch (op) {
        case 'sin': return Math.sin(rad);
        case 'cos': return Math.cos(rad);
        case 'tan': return Math.tan(rad);
        case 'asin': return (Math.asin(a) * 180) / Math.PI;
        case 'acos': return (Math.acos(a) * 180) / Math.PI;
        case 'atan': return (Math.atan(a) * 180) / Math.PI;
        default: return 0;
      }
    }

    mathAtan2(args) {
      const y = Scratch.Cast.toNumber(args.Y);
      const x = Scratch.Cast.toNumber(args.X);
      return (Math.atan2(y, x) * 180) / Math.PI;
    }

    mathBinary(args) {
      const a = Scratch.Cast.toNumber(args.A);
      const b = Scratch.Cast.toNumber(args.B);
      const op = Scratch.Cast.toString(args.OP);
      switch (op) {
        case 'pow': return Math.pow(a, b);
        case 'min': return Math.min(a, b);
        case 'max': return Math.max(a, b);
        default: return 0;
      }
    }

    mathPolygon(args) {
      const prop = Scratch.Cast.toString(args.PROP);
      const n = Math.floor(Scratch.Cast.toNumber(args.N));
      const s = Scratch.Cast.toNumber(args.S);
      if (n < 3) return 0;
      switch (prop) {
        case 'perimeter': return n * s;
        case 'area': return (n * s * s) / (4 * Math.tan(Math.PI / n));
        case 'interior angle': return ((n - 2) * 180) / n;
        case 'exterior angle': return 360 / n;
        default: return 0;
      }
    }

    mathDistance(args) {
      const dx = Scratch.Cast.toNumber(args.X2) - Scratch.Cast.toNumber(args.X1);
      const dy = Scratch.Cast.toNumber(args.Y2) - Scratch.Cast.toNumber(args.Y1);
      return Math.sqrt(dx * dx + dy * dy);
    }

    clampValue(args) {
      const v = Scratch.Cast.toNumber(args.VAL);
      const lo = Scratch.Cast.toNumber(args.MIN);
      const hi = Scratch.Cast.toNumber(args.MAX);
      return Math.min(Math.max(v, lo), hi);
    }

    lerpValue(args) {
      const a = Scratch.Cast.toNumber(args.A);
      const b = Scratch.Cast.toNumber(args.B);
      const t = Scratch.Cast.toNumber(args.T);
      return a + (b - a) * t;
    }

    mathConstant(args) {
      const c = Scratch.Cast.toString(args.CONST);
      switch (c) {
        case 'PI': return Math.PI;
        case 'E': return Math.E;
        case 'TAU': return Math.PI * 2;
        case 'PHI': return (1 + Math.sqrt(5)) / 2;
        default: return 0;
      }
    }
  }

  Scratch.extensions.register(new AlgoPhysics());
})(Scratch);
