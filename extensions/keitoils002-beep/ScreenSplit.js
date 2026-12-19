// Name: Screen Split
// ID: screensplit
// Description: Split the stage horizontally, vertically, or diagonally and animate each section independently.
// By: keitoils002-beep
// License: MPL-2.0
(function (Scratch) {
    'use strict';

    if (!Scratch.extensions.unsandboxed) {
        throw new Error('ScreenSplit requires unsandboxed mode');
    }

    const renderer = Scratch.vm.renderer;
    const gl = renderer._gl;
    const canvas = renderer.canvas;

    // ==========================================
    // Settings
    // ==========================================

    let enabled = false;
    let direction = 'horizontal';
    let splitPosition = 50;
    let splitAngle = 45;

    const offsets = {
        first: { x: 0, y: 0 },
        second: { x: 0, y: 0 }
    };

    const targets = {
        first: { x: 0, y: 0 },
        second: { x: 0, y: 0 }
    };

    let animationDuration = 1;
    let animationStart = 0;
    let animationRunning = false;
    let animationFrom = null;

    let program = null;
    let texture = null;
    let buffer = null;

    let textureWidth = 0;
    let textureHeight = 0;

    let aPosition;
    let aUV;

    let uTexture;
    let uPosition;
    let uMode;
    let uAngle;
    let uOffset1;
    let uOffset2;

    // ==========================================
    // Animation
    // ==========================================

    function startAnimation() {
        animationFrom = {
            first: { ...offsets.first },
            second: { ...offsets.second }
        };

        animationStart = performance.now();
        animationRunning = true;
        enabled = true;
        renderer.dirty = true;
    }

    function updateAnimation() {
        if (!animationRunning) return;

        const elapsed = (performance.now() - animationStart) / 1000;
        const duration = Math.max(0.001, animationDuration);
        const progress = Math.min(1, elapsed / duration);

        // Smooth ease-in-out
        const eased = progress * progress * (3 - 2 * progress);

        for (const part of ['first', 'second']) {
            offsets[part].x =
                animationFrom[part].x +
                (targets[part].x - animationFrom[part].x) * eased;

            offsets[part].y =
                animationFrom[part].y +
                (targets[part].y - animationFrom[part].y) * eased;
        }

        if (progress >= 1) {
            offsets.first.x = targets.first.x;
            offsets.first.y = targets.first.y;

            offsets.second.x = targets.second.x;
            offsets.second.y = targets.second.y;

            animationRunning = false;
        }
    }

    function stopAnimation() {
        animationRunning = false;
    }

    function setAnimationTargets(args) {
        const x1 = Number(args.X1);
        const y1 = Number(args.Y1);
        const x2 = Number(args.X2);
        const y2 = Number(args.Y2);
        const time = Number(args.TIME);

        targets.first.x = Number.isFinite(x1) ? x1 : 0;
        targets.first.y = Number.isFinite(y1) ? y1 : 0;

        targets.second.x = Number.isFinite(x2) ? x2 : 0;
        targets.second.y = Number.isFinite(y2) ? y2 : 0;

        if (Number.isFinite(time)) {
            animationDuration = Math.max(0.001, time);
        }
    }

    // ==========================================
    // Shaders
    // ==========================================

    const vertexSource = `
        attribute vec2 a_position;
        attribute vec2 a_uv;

        varying vec2 v_uv;

        void main() {
            gl_Position = vec4(a_position, 0.0, 1.0);
            v_uv = a_uv;
        }
    `;

    const fragmentSource = `
        precision mediump float;

        uniform sampler2D u_texture;
        uniform float u_position;
        uniform int u_mode;
        uniform float u_angle;

        uniform vec2 u_offset1;
        uniform vec2 u_offset2;

        varying vec2 v_uv;

        void main() {
            bool firstSide = false;

            if (u_mode == 0) {
                // Horizontal split
                firstSide = v_uv.y >= u_position;
            }
            else if (u_mode == 1) {
                // Vertical split
                firstSide = v_uv.x <= u_position;
            }
            else {
                // Free-angle split
                float rad = radians(u_angle);

                vec2 normal = vec2(
                    -sin(rad),
                    cos(rad)
                );

                vec2 centeredUV = v_uv - vec2(0.5, 0.5);

                float distanceFromLine = dot(centeredUV, normal);
                float threshold = u_position - 0.5;

                firstSide = distanceFromLine >= threshold;
            }

            vec2 offset = firstSide ? u_offset1 : u_offset2;
            vec2 sourceUV = v_uv - offset;

            if (
                sourceUV.x < 0.0 ||
                sourceUV.x > 1.0 ||
                sourceUV.y < 0.0 ||
                sourceUV.y > 1.0
            ) {
                gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
            }
            else {
                gl_FragColor = texture2D(u_texture, sourceUV);
            }
        }
    `;

    // ==========================================
    // Shader initialization
    // ==========================================

    function compileShader(type, source) {
        const shader = gl.createShader(type);

        gl.shaderSource(shader, source);
        gl.compileShader(shader);

        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            const message = gl.getShaderInfoLog(shader);
            gl.deleteShader(shader);
            throw new Error(message);
        }

        return shader;
    }

    function initialize() {
        if (program) return;

        const vertex = compileShader(gl.VERTEX_SHADER, vertexSource);
        const fragment = compileShader(gl.FRAGMENT_SHADER, fragmentSource);

        program = gl.createProgram();

        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);

        gl.deleteShader(vertex);
        gl.deleteShader(fragment);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(program));
        }

        aPosition = gl.getAttribLocation(program, 'a_position');
        aUV = gl.getAttribLocation(program, 'a_uv');

        uTexture = gl.getUniformLocation(program, 'u_texture');
        uPosition = gl.getUniformLocation(program, 'u_position');
        uMode = gl.getUniformLocation(program, 'u_mode');
        uAngle = gl.getUniformLocation(program, 'u_angle');
        uOffset1 = gl.getUniformLocation(program, 'u_offset1');
        uOffset2 = gl.getUniformLocation(program, 'u_offset2');

        const vertices = new Float32Array([
            -1, -1, 0, 0,
             1, -1, 1, 0,
            -1,  1, 0, 1,

            -1,  1, 0, 1,
             1, -1, 1, 0,
             1,  1, 1, 1
        ]);

        buffer = gl.createBuffer();

        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        texture = gl.createTexture();

        gl.bindTexture(gl.TEXTURE_2D, texture);

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    // ==========================================
    // WebGL state
    // ==========================================

    function saveAttribute(index) {
        if (index < 0) return null;

        return {
            index,
            enabled: gl.getVertexAttrib(index, gl.VERTEX_ATTRIB_ARRAY_ENABLED),
            buffer: gl.getVertexAttrib(index, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),
            size: gl.getVertexAttrib(index, gl.VERTEX_ATTRIB_ARRAY_SIZE),
            type: gl.getVertexAttrib(index, gl.VERTEX_ATTRIB_ARRAY_TYPE),
            normalized: gl.getVertexAttrib(index, gl.VERTEX_ATTRIB_ARRAY_NORMALIZED),
            stride: gl.getVertexAttrib(index, gl.VERTEX_ATTRIB_ARRAY_STRIDE),
            pointer: gl.getVertexAttribOffset(index, gl.VERTEX_ATTRIB_ARRAY_POINTER)
        };
    }

    function restoreAttribute(attr) {
        if (!attr) return;

        if (attr.buffer) {
            gl.bindBuffer(gl.ARRAY_BUFFER, attr.buffer);

            gl.vertexAttribPointer(
                attr.index,
                attr.size,
                attr.type,
                attr.normalized,
                attr.stride,
                attr.pointer
            );
        }

        if (attr.enabled && attr.buffer) {
            gl.enableVertexAttribArray(attr.index);
        } else {
            gl.disableVertexAttribArray(attr.index);
        }
    }

    // ==========================================
    // Screen split rendering
    // ==========================================

    function drawSplit() {
        const width = canvas.width;
        const height = canvas.height;

        if (!width || !height) return;

        initialize();

        const oldProgram = gl.getParameter(gl.CURRENT_PROGRAM);
        const oldBuffer = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
        const oldFramebuffer = gl.getParameter(gl.FRAMEBUFFER_BINDING);
        const oldViewport = gl.getParameter(gl.VIEWPORT);
        const oldActiveTexture = gl.getParameter(gl.ACTIVE_TEXTURE);

        gl.activeTexture(gl.TEXTURE0);
        const oldTexture0 = gl.getParameter(gl.TEXTURE_BINDING_2D);

        const oldBlend = gl.isEnabled(gl.BLEND);
        const oldDepth = gl.isEnabled(gl.DEPTH_TEST);
        const oldScissor = gl.isEnabled(gl.SCISSOR_TEST);
        const oldCull = gl.isEnabled(gl.CULL_FACE);
        const oldStencil = gl.isEnabled(gl.STENCIL_TEST);

        const oldColorMask = gl.getParameter(gl.COLOR_WRITEMASK);

        const oldAttribPosition = saveAttribute(aPosition);
        const oldAttribUV = saveAttribute(aUV);

        try {
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);

            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texture);

            if (textureWidth !== width || textureHeight !== height) {
                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGBA,
                    width,
                    height,
                    0,
                    gl.RGBA,
                    gl.UNSIGNED_BYTE,
                    null
                );

                textureWidth = width;
                textureHeight = height;
            }

            gl.copyTexSubImage2D(
                gl.TEXTURE_2D,
                0,
                0,
                0,
                0,
                0,
                width,
                height
            );

            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, width, height);

            gl.disable(gl.BLEND);
            gl.disable(gl.DEPTH_TEST);
            gl.disable(gl.SCISSOR_TEST);
            gl.disable(gl.CULL_FACE);
            gl.disable(gl.STENCIL_TEST);

            gl.colorMask(true, true, true, true);

            gl.useProgram(program);
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

            gl.enableVertexAttribArray(aPosition);
            gl.enableVertexAttribArray(aUV);

            gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 16, 0);
            gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 16, 8);

            gl.uniform1i(uTexture, 0);

            let mode = 0;
            if (direction === 'vertical') mode = 1;
            if (direction === 'diagonal') mode = 2;

            gl.uniform1i(uMode, mode);
            gl.uniform1f(uPosition, splitPosition / 100);
            gl.uniform1f(uAngle, splitAngle);

            const scaleX = width / (canvas.clientWidth || width);
            const scaleY = height / (canvas.clientHeight || height);

            gl.uniform2f(
                uOffset1,
                offsets.first.x * scaleX / width,
                -offsets.first.y * scaleY / height
            );

            gl.uniform2f(
                uOffset2,
                offsets.second.x * scaleX / width,
                -offsets.second.y * scaleY / height
            );

            gl.drawArrays(gl.TRIANGLES, 0, 6);

        } finally {
            restoreAttribute(oldAttribPosition);
            restoreAttribute(oldAttribUV);

            gl.bindBuffer(gl.ARRAY_BUFFER, oldBuffer);
            gl.useProgram(oldProgram);
            gl.bindFramebuffer(gl.FRAMEBUFFER, oldFramebuffer);

            gl.viewport(
                oldViewport[0],
                oldViewport[1],
                oldViewport[2],
                oldViewport[3]
            );

            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, oldTexture0);
            gl.activeTexture(oldActiveTexture);

            if (oldBlend) gl.enable(gl.BLEND);
            else gl.disable(gl.BLEND);

            if (oldDepth) gl.enable(gl.DEPTH_TEST);
            else gl.disable(gl.DEPTH_TEST);

            if (oldScissor) gl.enable(gl.SCISSOR_TEST);
            else gl.disable(gl.SCISSOR_TEST);

            if (oldCull) gl.enable(gl.CULL_FACE);
            else gl.disable(gl.CULL_FACE);

            if (oldStencil) gl.enable(gl.STENCIL_TEST);
            else gl.disable(gl.STENCIL_TEST);

            gl.colorMask(
                oldColorMask[0],
                oldColorMask[1],
                oldColorMask[2],
                oldColorMask[3]
            );
        }
    }

    // ==========================================
    // Renderer integration
    // ==========================================

    const originalDraw = renderer.draw;

    renderer.draw = function (...args) {
        if (!enabled) {
            return originalDraw.apply(this, args);
        }

        updateAnimation();

        this.dirty = true;

        originalDraw.apply(this, args);

        try {
            drawSplit();
        } catch (error) {
            console.error('[ScreenSplit]', error);
            enabled = false;
            animationRunning = false;
            this.dirty = true;
        }
    };

    // ==========================================
    // Extension
    // ==========================================

    class ScreenSplit {
        
getInfo() {
    return {
        id: 'screensplit',
        name: Scratch.translate('Screen Split'),

        color1: '#6950B8',
        color2: '#513A9B',
        color3: '#382574',

        blocks: [
            {
                opcode: 'setPosition',
                blockType: Scratch.BlockType.COMMAND,
                text: Scratch.translate('Set split position to [POS] %'),
                arguments: {
                    POS: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 50
                    }
                }
            },
            {
                opcode: 'setOffset',
                blockType: Scratch.BlockType.COMMAND,
                text: Scratch.translate('Move [PART] by x [X] y [Y] px'),
                arguments: {
                    PART: {
                        type: Scratch.ArgumentType.STRING,
                        menu: 'parts'
                    },
                    X: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 0
                    },
                    Y: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 50
                    }
                }
            },
            {
                opcode: 'configureNormal',
                blockType: Scratch.BlockType.COMMAND,
                text: Scratch.translate(
                    'Normal settings: [DIR] split, screen 1 x [X1] y [Y1], screen 2 x [X2] y [Y2], duration [TIME] seconds'
                ),
                arguments: {
                    DIR: {
                        type: Scratch.ArgumentType.STRING,
                        menu: 'normalDirections'
                    },
                    X1: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 0
                    },
                    Y1: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 100
                    },
                    X2: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 0
                    },
                    Y2: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: -100
                    },
                    TIME: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 1
                    }
                }
            },
            {
                opcode: 'configureDiagonal',
                blockType: Scratch.BlockType.COMMAND,
                text: Scratch.translate(
                    'Diagonal settings: angle [ANGLE] degrees, screen 1 x [X1] y [Y1], screen 2 x [X2] y [Y2], duration [TIME] seconds'
                ),
                arguments: {
                    ANGLE: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 45
                    },
                    X1: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 0
                    },
                    Y1: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 100
                    },
                    X2: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 0
                    },
                    Y2: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: -100
                    },
                    TIME: {
                        type: Scratch.ArgumentType.NUMBER,
                        defaultValue: 1
                    }
                }
            },
            {
                opcode: 'runConfiguredAnimation',
                blockType: Scratch.BlockType.COMMAND,
                text: Scratch.translate('Run configured animation')
            },
            {
                opcode: 'stopAnimation',
                blockType: Scratch.BlockType.COMMAND,
                text: Scratch.translate('Stop animation')
            },
            {
                opcode: 'startSplit',
                blockType: Scratch.BlockType.COMMAND,
                text: Scratch.translate('Enable screen split')
            },
            {
                opcode: 'stopSplit',
                blockType: Scratch.BlockType.COMMAND,
                text: Scratch.translate('Disable screen split')
            },
            {
                opcode: 'resetOffsets',
                blockType: Scratch.BlockType.COMMAND,
                text: Scratch.translate('Reset offsets')
            }
        ],

        menus: {
            normalDirections: {
                acceptReporters: false,
                items: [
                    {
                        text: Scratch.translate('Horizontal'),
                        value: 'horizontal'
                    },
                    {
                        text: Scratch.translate('Vertical'),
                        value: 'vertical'
                    }
                ]
            },
            parts: {
                acceptReporters: false,
                items: [
                    {
                        text: Scratch.translate('Screen 1'),
                        value: 'first'
                    },
                    {
                        text: Scratch.translate('Screen 2'),
                        value: 'second'
                    }
                ]
            }
        }
    };
}


        setPosition(args) {
            const value = Number(args.POS);

            if (Number.isFinite(value)) {
                splitPosition = Math.max(0, Math.min(100, value));
                renderer.dirty = true;
            }
        }

        setOffset(args) {
            const part = args.PART === 'second' ? 'second' : 'first';

            const x = Number(args.X);
            const y = Number(args.Y);

            offsets[part].x = Number.isFinite(x) ? x : 0;
            offsets[part].y = Number.isFinite(y) ? y : 0;

            renderer.dirty = true;
        }

        configureNormal(args) {
            direction = args.DIR === 'vertical'
                ? 'vertical'
                : 'horizontal';

            setAnimationTargets(args);
        }

        configureDiagonal(args) {
            direction = 'diagonal';

            const angle = Number(args.ANGLE);

            if (Number.isFinite(angle)) {
                splitAngle = Math.max(0, Math.min(180, angle));
            }

            setAnimationTargets(args);
        }

        runConfiguredAnimation() {
            startAnimation();
        }

        stopAnimation() {
            stopAnimation();
        }

        startSplit() {
            enabled = true;
            renderer.dirty = true;
        }

        stopSplit() {
            enabled = false;
            animationRunning = false;
            renderer.dirty = true;
        }

        resetOffsets() {
            stopAnimation();

            offsets.first.x = 0;
            offsets.first.y = 0;
            offsets.second.x = 0;
            offsets.second.y = 0;

            targets.first.x = 0;
            targets.first.y = 0;
            targets.second.x = 0;
            targets.second.y = 0;

            renderer.dirty = true;
        }
    }

    Scratch.extensions.register(new ScreenSplit());

})(Scratch);
