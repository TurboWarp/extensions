// Name: 困难 3D
// ID: hard3d
// Description: 用积木搭 3D 场景：物体、相机、材质、灯光与实时阴影、实例化、3D 刚体物理和空间判断积木。
// By: jiangyan1114-hue <https://github.com/jiangyan1114-hue>
// License: MIT

// 本文件分三部分，都没有压缩：
//   1. cannon-es 0.20.0（3D 刚体物理库，MIT 许可证，见下面的许可证全文）
//      原样嵌入官方发布的 dist/cannon-es.js，只把最后一行 `export { ... }` 换成了 `return { ... }`。
//      原文件：https://cdn.jsdelivr.net/npm/cannon-es@0.20.0/dist/cannon-es.js
//      原文件 SHA-256：f0700cbd3a482954949b9d58c1b0f76dcc74767750297647a39d8c40dd63d37c
//   2. 「打开文档」窗口的内容（困难 3D 自己写的）
//   3. 困难 3D 主代码（自己写的）
// 运行时不会下载任何东西。

(function (Scratch) {
  "use strict";

  // ===================== 第 1 部分：cannon-es 0.20.0 =====================
  // cannon-es 许可证全文（node_modules/cannon-es/LICENSE）：
  /*
   * Copyright (c) 2015 cannon.js Authors
   *
   * Permission is hereby granted, free of charge, to any person
   * obtaining a copy of this software and associated documentation
   * files (the "Software"), to deal in the Software without
   * restriction, including without limitation the rights to use, copy,
   * modify, merge, publish, distribute, sublicense, and/or sell copies
   * of the Software, and to permit persons to whom the Software is
   * furnished to do so, subject to the following conditions:
   *
   * The above copyright notice and this permission notice shall be
   * included in all copies or substantial portions of the Software.
   *
   * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
   * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
   * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
   * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
   * LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
   * OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
   * WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
   */
  // ----- 以下到「cannon-es 结束」为原文件内容，未改动（没有缩进，方便逐行比对）-----
  const CANNON = (function () {
/**
 * Records what objects are colliding with each other
 */
class ObjectCollisionMatrix {
  /**
   * The matrix storage.
   */

  /**
   * @todo Remove useless constructor
   */
  constructor() {
    this.matrix = {};
  }
  /**
   * get
   */


  get(bi, bj) {
    let {
      id: i
    } = bi;
    let {
      id: j
    } = bj;

    if (j > i) {
      const temp = j;
      j = i;
      i = temp;
    }

    return `${i}-${j}` in this.matrix;
  }
  /**
   * set
   */


  set(bi, bj, value) {
    let {
      id: i
    } = bi;
    let {
      id: j
    } = bj;

    if (j > i) {
      const temp = j;
      j = i;
      i = temp;
    }

    if (value) {
      this.matrix[`${i}-${j}`] = true;
    } else {
      delete this.matrix[`${i}-${j}`];
    }
  }
  /**
   * Empty the matrix
   */


  reset() {
    this.matrix = {};
  }
  /**
   * Set max number of objects
   */


  setNumObjects(n) {}

}

/**
 * A 3x3 matrix.
 * Authored by {@link http://github.com/schteppe/ schteppe}
 */
class Mat3 {
  /**
   * A vector of length 9, containing all matrix elements.
   */

  /**
   * @param elements A vector of length 9, containing all matrix elements.
   */
  constructor(elements) {
    if (elements === void 0) {
      elements = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    }

    this.elements = elements;
  }
  /**
   * Sets the matrix to identity
   * @todo Should perhaps be renamed to `setIdentity()` to be more clear.
   * @todo Create another function that immediately creates an identity matrix eg. `eye()`
   */


  identity() {
    const e = this.elements;
    e[0] = 1;
    e[1] = 0;
    e[2] = 0;
    e[3] = 0;
    e[4] = 1;
    e[5] = 0;
    e[6] = 0;
    e[7] = 0;
    e[8] = 1;
  }
  /**
   * Set all elements to zero
   */


  setZero() {
    const e = this.elements;
    e[0] = 0;
    e[1] = 0;
    e[2] = 0;
    e[3] = 0;
    e[4] = 0;
    e[5] = 0;
    e[6] = 0;
    e[7] = 0;
    e[8] = 0;
  }
  /**
   * Sets the matrix diagonal elements from a Vec3
   */


  setTrace(vector) {
    const e = this.elements;
    e[0] = vector.x;
    e[4] = vector.y;
    e[8] = vector.z;
  }
  /**
   * Gets the matrix diagonal elements
   */


  getTrace(target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const e = this.elements;
    target.x = e[0];
    target.y = e[4];
    target.z = e[8];
    return target;
  }
  /**
   * Matrix-Vector multiplication
   * @param v The vector to multiply with
   * @param target Optional, target to save the result in.
   */


  vmult(v, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const e = this.elements;
    const x = v.x;
    const y = v.y;
    const z = v.z;
    target.x = e[0] * x + e[1] * y + e[2] * z;
    target.y = e[3] * x + e[4] * y + e[5] * z;
    target.z = e[6] * x + e[7] * y + e[8] * z;
    return target;
  }
  /**
   * Matrix-scalar multiplication
   */


  smult(s) {
    for (let i = 0; i < this.elements.length; i++) {
      this.elements[i] *= s;
    }
  }
  /**
   * Matrix multiplication
   * @param matrix Matrix to multiply with from left side.
   */


  mmult(matrix, target) {
    if (target === void 0) {
      target = new Mat3();
    }

    const A = this.elements;
    const B = matrix.elements;
    const T = target.elements;
    const a11 = A[0],
          a12 = A[1],
          a13 = A[2],
          a21 = A[3],
          a22 = A[4],
          a23 = A[5],
          a31 = A[6],
          a32 = A[7],
          a33 = A[8];
    const b11 = B[0],
          b12 = B[1],
          b13 = B[2],
          b21 = B[3],
          b22 = B[4],
          b23 = B[5],
          b31 = B[6],
          b32 = B[7],
          b33 = B[8];
    T[0] = a11 * b11 + a12 * b21 + a13 * b31;
    T[1] = a11 * b12 + a12 * b22 + a13 * b32;
    T[2] = a11 * b13 + a12 * b23 + a13 * b33;
    T[3] = a21 * b11 + a22 * b21 + a23 * b31;
    T[4] = a21 * b12 + a22 * b22 + a23 * b32;
    T[5] = a21 * b13 + a22 * b23 + a23 * b33;
    T[6] = a31 * b11 + a32 * b21 + a33 * b31;
    T[7] = a31 * b12 + a32 * b22 + a33 * b32;
    T[8] = a31 * b13 + a32 * b23 + a33 * b33;
    return target;
  }
  /**
   * Scale each column of the matrix
   */


  scale(vector, target) {
    if (target === void 0) {
      target = new Mat3();
    }

    const e = this.elements;
    const t = target.elements;

    for (let i = 0; i !== 3; i++) {
      t[3 * i + 0] = vector.x * e[3 * i + 0];
      t[3 * i + 1] = vector.y * e[3 * i + 1];
      t[3 * i + 2] = vector.z * e[3 * i + 2];
    }

    return target;
  }
  /**
   * Solve Ax=b
   * @param b The right hand side
   * @param target Optional. Target vector to save in.
   * @return The solution x
   * @todo should reuse arrays
   */


  solve(b, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    // Construct equations
    const nr = 3; // num rows

    const nc = 4; // num cols

    const eqns = [];
    let i;
    let j;

    for (i = 0; i < nr * nc; i++) {
      eqns.push(0);
    }

    for (i = 0; i < 3; i++) {
      for (j = 0; j < 3; j++) {
        eqns[i + nc * j] = this.elements[i + 3 * j];
      }
    }

    eqns[3 + 4 * 0] = b.x;
    eqns[3 + 4 * 1] = b.y;
    eqns[3 + 4 * 2] = b.z; // Compute right upper triangular version of the matrix - Gauss elimination

    let n = 3;
    const k = n;
    let np;
    const kp = 4; // num rows

    let p;

    do {
      i = k - n;

      if (eqns[i + nc * i] === 0) {
        // the pivot is null, swap lines
        for (j = i + 1; j < k; j++) {
          if (eqns[i + nc * j] !== 0) {
            np = kp;

            do {
              // do ligne( i ) = ligne( i ) + ligne( k )
              p = kp - np;
              eqns[p + nc * i] += eqns[p + nc * j];
            } while (--np);

            break;
          }
        }
      }

      if (eqns[i + nc * i] !== 0) {
        for (j = i + 1; j < k; j++) {
          const multiplier = eqns[i + nc * j] / eqns[i + nc * i];
          np = kp;

          do {
            // do ligne( k ) = ligne( k ) - multiplier * ligne( i )
            p = kp - np;
            eqns[p + nc * j] = p <= i ? 0 : eqns[p + nc * j] - eqns[p + nc * i] * multiplier;
          } while (--np);
        }
      }
    } while (--n); // Get the solution


    target.z = eqns[2 * nc + 3] / eqns[2 * nc + 2];
    target.y = (eqns[1 * nc + 3] - eqns[1 * nc + 2] * target.z) / eqns[1 * nc + 1];
    target.x = (eqns[0 * nc + 3] - eqns[0 * nc + 2] * target.z - eqns[0 * nc + 1] * target.y) / eqns[0 * nc + 0];

    if (isNaN(target.x) || isNaN(target.y) || isNaN(target.z) || target.x === Infinity || target.y === Infinity || target.z === Infinity) {
      throw `Could not solve equation! Got x=[${target.toString()}], b=[${b.toString()}], A=[${this.toString()}]`;
    }

    return target;
  }
  /**
   * Get an element in the matrix by index. Index starts at 0, not 1!!!
   * @param value If provided, the matrix element will be set to this value.
   */


  e(row, column, value) {
    if (value === undefined) {
      return this.elements[column + 3 * row];
    } else {
      // Set value
      this.elements[column + 3 * row] = value;
    }
  }
  /**
   * Copy another matrix into this matrix object.
   */


  copy(matrix) {
    for (let i = 0; i < matrix.elements.length; i++) {
      this.elements[i] = matrix.elements[i];
    }

    return this;
  }
  /**
   * Returns a string representation of the matrix.
   */


  toString() {
    let r = '';
    const sep = ',';

    for (let i = 0; i < 9; i++) {
      r += this.elements[i] + sep;
    }

    return r;
  }
  /**
   * reverse the matrix
   * @param target Target matrix to save in.
   * @return The solution x
   */


  reverse(target) {
    if (target === void 0) {
      target = new Mat3();
    }

    // Construct equations
    const nr = 3; // num rows

    const nc = 6; // num cols

    const eqns = reverse_eqns;
    let i;
    let j;

    for (i = 0; i < 3; i++) {
      for (j = 0; j < 3; j++) {
        eqns[i + nc * j] = this.elements[i + 3 * j];
      }
    }

    eqns[3 + 6 * 0] = 1;
    eqns[3 + 6 * 1] = 0;
    eqns[3 + 6 * 2] = 0;
    eqns[4 + 6 * 0] = 0;
    eqns[4 + 6 * 1] = 1;
    eqns[4 + 6 * 2] = 0;
    eqns[5 + 6 * 0] = 0;
    eqns[5 + 6 * 1] = 0;
    eqns[5 + 6 * 2] = 1; // Compute right upper triangular version of the matrix - Gauss elimination

    let n = 3;
    const k = n;
    let np;
    const kp = nc; // num rows

    let p;

    do {
      i = k - n;

      if (eqns[i + nc * i] === 0) {
        // the pivot is null, swap lines
        for (j = i + 1; j < k; j++) {
          if (eqns[i + nc * j] !== 0) {
            np = kp;

            do {
              // do line( i ) = line( i ) + line( k )
              p = kp - np;
              eqns[p + nc * i] += eqns[p + nc * j];
            } while (--np);

            break;
          }
        }
      }

      if (eqns[i + nc * i] !== 0) {
        for (j = i + 1; j < k; j++) {
          const multiplier = eqns[i + nc * j] / eqns[i + nc * i];
          np = kp;

          do {
            // do line( k ) = line( k ) - multiplier * line( i )
            p = kp - np;
            eqns[p + nc * j] = p <= i ? 0 : eqns[p + nc * j] - eqns[p + nc * i] * multiplier;
          } while (--np);
        }
      }
    } while (--n); // eliminate the upper left triangle of the matrix


    i = 2;

    do {
      j = i - 1;

      do {
        const multiplier = eqns[i + nc * j] / eqns[i + nc * i];
        np = nc;

        do {
          p = nc - np;
          eqns[p + nc * j] = eqns[p + nc * j] - eqns[p + nc * i] * multiplier;
        } while (--np);
      } while (j--);
    } while (--i); // operations on the diagonal


    i = 2;

    do {
      const multiplier = 1 / eqns[i + nc * i];
      np = nc;

      do {
        p = nc - np;
        eqns[p + nc * i] = eqns[p + nc * i] * multiplier;
      } while (--np);
    } while (i--);

    i = 2;

    do {
      j = 2;

      do {
        p = eqns[nr + j + nc * i];

        if (isNaN(p) || p === Infinity) {
          throw `Could not reverse! A=[${this.toString()}]`;
        }

        target.e(i, j, p);
      } while (j--);
    } while (i--);

    return target;
  }
  /**
   * Set the matrix from a quaterion
   */


  setRotationFromQuaternion(q) {
    const x = q.x;
    const y = q.y;
    const z = q.z;
    const w = q.w;
    const x2 = x + x;
    const y2 = y + y;
    const z2 = z + z;
    const xx = x * x2;
    const xy = x * y2;
    const xz = x * z2;
    const yy = y * y2;
    const yz = y * z2;
    const zz = z * z2;
    const wx = w * x2;
    const wy = w * y2;
    const wz = w * z2;
    const e = this.elements;
    e[3 * 0 + 0] = 1 - (yy + zz);
    e[3 * 0 + 1] = xy - wz;
    e[3 * 0 + 2] = xz + wy;
    e[3 * 1 + 0] = xy + wz;
    e[3 * 1 + 1] = 1 - (xx + zz);
    e[3 * 1 + 2] = yz - wx;
    e[3 * 2 + 0] = xz - wy;
    e[3 * 2 + 1] = yz + wx;
    e[3 * 2 + 2] = 1 - (xx + yy);
    return this;
  }
  /**
   * Transpose the matrix
   * @param target Optional. Where to store the result.
   * @return The target Mat3, or a new Mat3 if target was omitted.
   */


  transpose(target) {
    if (target === void 0) {
      target = new Mat3();
    }

    const M = this.elements;
    const T = target.elements;
    let tmp; //Set diagonals

    T[0] = M[0];
    T[4] = M[4];
    T[8] = M[8];
    tmp = M[1];
    T[1] = M[3];
    T[3] = tmp;
    tmp = M[2];
    T[2] = M[6];
    T[6] = tmp;
    tmp = M[5];
    T[5] = M[7];
    T[7] = tmp;
    return target;
  }

}
const reverse_eqns = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

/**
 * 3-dimensional vector
 * @example
 *     const v = new Vec3(1, 2, 3)
 *     console.log('x=' + v.x) // x=1
 */

class Vec3 {
  constructor(x, y, z) {
    if (x === void 0) {
      x = 0.0;
    }

    if (y === void 0) {
      y = 0.0;
    }

    if (z === void 0) {
      z = 0.0;
    }

    this.x = x;
    this.y = y;
    this.z = z;
  }
  /**
   * Vector cross product
   * @param target Optional target to save in.
   */


  cross(vector, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const vx = vector.x;
    const vy = vector.y;
    const vz = vector.z;
    const x = this.x;
    const y = this.y;
    const z = this.z;
    target.x = y * vz - z * vy;
    target.y = z * vx - x * vz;
    target.z = x * vy - y * vx;
    return target;
  }
  /**
   * Set the vectors' 3 elements
   */


  set(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }
  /**
   * Set all components of the vector to zero.
   */


  setZero() {
    this.x = this.y = this.z = 0;
  }
  /**
   * Vector addition
   */


  vadd(vector, target) {
    if (target) {
      target.x = vector.x + this.x;
      target.y = vector.y + this.y;
      target.z = vector.z + this.z;
    } else {
      return new Vec3(this.x + vector.x, this.y + vector.y, this.z + vector.z);
    }
  }
  /**
   * Vector subtraction
   * @param target Optional target to save in.
   */


  vsub(vector, target) {
    if (target) {
      target.x = this.x - vector.x;
      target.y = this.y - vector.y;
      target.z = this.z - vector.z;
    } else {
      return new Vec3(this.x - vector.x, this.y - vector.y, this.z - vector.z);
    }
  }
  /**
   * Get the cross product matrix a_cross from a vector, such that a x b = a_cross * b = c
   *
   * See {@link https://www8.cs.umu.se/kurser/TDBD24/VT06/lectures/Lecture6.pdf Umeå University Lecture}
   */


  crossmat() {
    return new Mat3([0, -this.z, this.y, this.z, 0, -this.x, -this.y, this.x, 0]);
  }
  /**
   * Normalize the vector. Note that this changes the values in the vector.
    * @return Returns the norm of the vector
   */


  normalize() {
    const x = this.x;
    const y = this.y;
    const z = this.z;
    const n = Math.sqrt(x * x + y * y + z * z);

    if (n > 0.0) {
      const invN = 1 / n;
      this.x *= invN;
      this.y *= invN;
      this.z *= invN;
    } else {
      // Make something up
      this.x = 0;
      this.y = 0;
      this.z = 0;
    }

    return n;
  }
  /**
   * Get the version of this vector that is of length 1.
   * @param target Optional target to save in
   * @return Returns the unit vector
   */


  unit(target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const x = this.x;
    const y = this.y;
    const z = this.z;
    let ninv = Math.sqrt(x * x + y * y + z * z);

    if (ninv > 0.0) {
      ninv = 1.0 / ninv;
      target.x = x * ninv;
      target.y = y * ninv;
      target.z = z * ninv;
    } else {
      target.x = 1;
      target.y = 0;
      target.z = 0;
    }

    return target;
  }
  /**
   * Get the length of the vector
   */


  length() {
    const x = this.x;
    const y = this.y;
    const z = this.z;
    return Math.sqrt(x * x + y * y + z * z);
  }
  /**
   * Get the squared length of the vector.
   */


  lengthSquared() {
    return this.dot(this);
  }
  /**
   * Get distance from this point to another point
   */


  distanceTo(p) {
    const x = this.x;
    const y = this.y;
    const z = this.z;
    const px = p.x;
    const py = p.y;
    const pz = p.z;
    return Math.sqrt((px - x) * (px - x) + (py - y) * (py - y) + (pz - z) * (pz - z));
  }
  /**
   * Get squared distance from this point to another point
   */


  distanceSquared(p) {
    const x = this.x;
    const y = this.y;
    const z = this.z;
    const px = p.x;
    const py = p.y;
    const pz = p.z;
    return (px - x) * (px - x) + (py - y) * (py - y) + (pz - z) * (pz - z);
  }
  /**
   * Multiply all the components of the vector with a scalar.
   * @param target The vector to save the result in.
   */


  scale(scalar, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const x = this.x;
    const y = this.y;
    const z = this.z;
    target.x = scalar * x;
    target.y = scalar * y;
    target.z = scalar * z;
    return target;
  }
  /**
   * Multiply the vector with an other vector, component-wise.
   * @param target The vector to save the result in.
   */


  vmul(vector, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    target.x = vector.x * this.x;
    target.y = vector.y * this.y;
    target.z = vector.z * this.z;
    return target;
  }
  /**
   * Scale a vector and add it to this vector. Save the result in "target". (target = this + vector * scalar)
   * @param target The vector to save the result in.
   */


  addScaledVector(scalar, vector, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    target.x = this.x + scalar * vector.x;
    target.y = this.y + scalar * vector.y;
    target.z = this.z + scalar * vector.z;
    return target;
  }
  /**
   * Calculate dot product
   * @param vector
   */


  dot(vector) {
    return this.x * vector.x + this.y * vector.y + this.z * vector.z;
  }

  isZero() {
    return this.x === 0 && this.y === 0 && this.z === 0;
  }
  /**
   * Make the vector point in the opposite direction.
   * @param target Optional target to save in
   */


  negate(target) {
    if (target === void 0) {
      target = new Vec3();
    }

    target.x = -this.x;
    target.y = -this.y;
    target.z = -this.z;
    return target;
  }
  /**
   * Compute two artificial tangents to the vector
   * @param t1 Vector object to save the first tangent in
   * @param t2 Vector object to save the second tangent in
   */


  tangents(t1, t2) {
    const norm = this.length();

    if (norm > 0.0) {
      const n = Vec3_tangents_n;
      const inorm = 1 / norm;
      n.set(this.x * inorm, this.y * inorm, this.z * inorm);
      const randVec = Vec3_tangents_randVec;

      if (Math.abs(n.x) < 0.9) {
        randVec.set(1, 0, 0);
        n.cross(randVec, t1);
      } else {
        randVec.set(0, 1, 0);
        n.cross(randVec, t1);
      }

      n.cross(t1, t2);
    } else {
      // The normal length is zero, make something up
      t1.set(1, 0, 0);
      t2.set(0, 1, 0);
    }
  }
  /**
   * Converts to a more readable format
   */


  toString() {
    return `${this.x},${this.y},${this.z}`;
  }
  /**
   * Converts to an array
   */


  toArray() {
    return [this.x, this.y, this.z];
  }
  /**
   * Copies value of source to this vector.
   */


  copy(vector) {
    this.x = vector.x;
    this.y = vector.y;
    this.z = vector.z;
    return this;
  }
  /**
   * Do a linear interpolation between two vectors
   * @param t A number between 0 and 1. 0 will make this function return u, and 1 will make it return v. Numbers in between will generate a vector in between them.
   */


  lerp(vector, t, target) {
    const x = this.x;
    const y = this.y;
    const z = this.z;
    target.x = x + (vector.x - x) * t;
    target.y = y + (vector.y - y) * t;
    target.z = z + (vector.z - z) * t;
  }
  /**
   * Check if a vector equals is almost equal to another one.
   */


  almostEquals(vector, precision) {
    if (precision === void 0) {
      precision = 1e-6;
    }

    if (Math.abs(this.x - vector.x) > precision || Math.abs(this.y - vector.y) > precision || Math.abs(this.z - vector.z) > precision) {
      return false;
    }

    return true;
  }
  /**
   * Check if a vector is almost zero
   */


  almostZero(precision) {
    if (precision === void 0) {
      precision = 1e-6;
    }

    if (Math.abs(this.x) > precision || Math.abs(this.y) > precision || Math.abs(this.z) > precision) {
      return false;
    }

    return true;
  }
  /**
   * Check if the vector is anti-parallel to another vector.
   * @param precision Set to zero for exact comparisons
   */


  isAntiparallelTo(vector, precision) {
    this.negate(antip_neg);
    return antip_neg.almostEquals(vector, precision);
  }
  /**
   * Clone the vector
   */


  clone() {
    return new Vec3(this.x, this.y, this.z);
  }

}
Vec3.ZERO = new Vec3(0, 0, 0);
Vec3.UNIT_X = new Vec3(1, 0, 0);
Vec3.UNIT_Y = new Vec3(0, 1, 0);
Vec3.UNIT_Z = new Vec3(0, 0, 1);
const Vec3_tangents_n = new Vec3();
const Vec3_tangents_randVec = new Vec3();
const antip_neg = new Vec3();

/**
 * Axis aligned bounding box class.
 */
class AABB {
  /**
   * The lower bound of the bounding box
   */

  /**
   * The upper bound of the bounding box
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    this.lowerBound = new Vec3();
    this.upperBound = new Vec3();

    if (options.lowerBound) {
      this.lowerBound.copy(options.lowerBound);
    }

    if (options.upperBound) {
      this.upperBound.copy(options.upperBound);
    }
  }
  /**
   * Set the AABB bounds from a set of points.
   * @param points An array of Vec3's.
   * @return The self object
   */


  setFromPoints(points, position, quaternion, skinSize) {
    const l = this.lowerBound;
    const u = this.upperBound;
    const q = quaternion; // Set to the first point

    l.copy(points[0]);

    if (q) {
      q.vmult(l, l);
    }

    u.copy(l);

    for (let i = 1; i < points.length; i++) {
      let p = points[i];

      if (q) {
        q.vmult(p, tmp$1);
        p = tmp$1;
      }

      if (p.x > u.x) {
        u.x = p.x;
      }

      if (p.x < l.x) {
        l.x = p.x;
      }

      if (p.y > u.y) {
        u.y = p.y;
      }

      if (p.y < l.y) {
        l.y = p.y;
      }

      if (p.z > u.z) {
        u.z = p.z;
      }

      if (p.z < l.z) {
        l.z = p.z;
      }
    } // Add offset


    if (position) {
      position.vadd(l, l);
      position.vadd(u, u);
    }

    if (skinSize) {
      l.x -= skinSize;
      l.y -= skinSize;
      l.z -= skinSize;
      u.x += skinSize;
      u.y += skinSize;
      u.z += skinSize;
    }

    return this;
  }
  /**
   * Copy bounds from an AABB to this AABB
   * @param aabb Source to copy from
   * @return The this object, for chainability
   */


  copy(aabb) {
    this.lowerBound.copy(aabb.lowerBound);
    this.upperBound.copy(aabb.upperBound);
    return this;
  }
  /**
   * Clone an AABB
   */


  clone() {
    return new AABB().copy(this);
  }
  /**
   * Extend this AABB so that it covers the given AABB too.
   */


  extend(aabb) {
    this.lowerBound.x = Math.min(this.lowerBound.x, aabb.lowerBound.x);
    this.upperBound.x = Math.max(this.upperBound.x, aabb.upperBound.x);
    this.lowerBound.y = Math.min(this.lowerBound.y, aabb.lowerBound.y);
    this.upperBound.y = Math.max(this.upperBound.y, aabb.upperBound.y);
    this.lowerBound.z = Math.min(this.lowerBound.z, aabb.lowerBound.z);
    this.upperBound.z = Math.max(this.upperBound.z, aabb.upperBound.z);
  }
  /**
   * Returns true if the given AABB overlaps this AABB.
   */


  overlaps(aabb) {
    const l1 = this.lowerBound;
    const u1 = this.upperBound;
    const l2 = aabb.lowerBound;
    const u2 = aabb.upperBound; //      l2        u2
    //      |---------|
    // |--------|
    // l1       u1

    const overlapsX = l2.x <= u1.x && u1.x <= u2.x || l1.x <= u2.x && u2.x <= u1.x;
    const overlapsY = l2.y <= u1.y && u1.y <= u2.y || l1.y <= u2.y && u2.y <= u1.y;
    const overlapsZ = l2.z <= u1.z && u1.z <= u2.z || l1.z <= u2.z && u2.z <= u1.z;
    return overlapsX && overlapsY && overlapsZ;
  } // Mostly for debugging


  volume() {
    const l = this.lowerBound;
    const u = this.upperBound;
    return (u.x - l.x) * (u.y - l.y) * (u.z - l.z);
  }
  /**
   * Returns true if the given AABB is fully contained in this AABB.
   */


  contains(aabb) {
    const l1 = this.lowerBound;
    const u1 = this.upperBound;
    const l2 = aabb.lowerBound;
    const u2 = aabb.upperBound; //      l2        u2
    //      |---------|
    // |---------------|
    // l1              u1

    return l1.x <= l2.x && u1.x >= u2.x && l1.y <= l2.y && u1.y >= u2.y && l1.z <= l2.z && u1.z >= u2.z;
  }

  getCorners(a, b, c, d, e, f, g, h) {
    const l = this.lowerBound;
    const u = this.upperBound;
    a.copy(l);
    b.set(u.x, l.y, l.z);
    c.set(u.x, u.y, l.z);
    d.set(l.x, u.y, u.z);
    e.set(u.x, l.y, u.z);
    f.set(l.x, u.y, l.z);
    g.set(l.x, l.y, u.z);
    h.copy(u);
  }
  /**
   * Get the representation of an AABB in another frame.
   * @return The "target" AABB object.
   */


  toLocalFrame(frame, target) {
    const corners = transformIntoFrame_corners;
    const a = corners[0];
    const b = corners[1];
    const c = corners[2];
    const d = corners[3];
    const e = corners[4];
    const f = corners[5];
    const g = corners[6];
    const h = corners[7]; // Get corners in current frame

    this.getCorners(a, b, c, d, e, f, g, h); // Transform them to new local frame

    for (let i = 0; i !== 8; i++) {
      const corner = corners[i];
      frame.pointToLocal(corner, corner);
    }

    return target.setFromPoints(corners);
  }
  /**
   * Get the representation of an AABB in the global frame.
   * @return The "target" AABB object.
   */


  toWorldFrame(frame, target) {
    const corners = transformIntoFrame_corners;
    const a = corners[0];
    const b = corners[1];
    const c = corners[2];
    const d = corners[3];
    const e = corners[4];
    const f = corners[5];
    const g = corners[6];
    const h = corners[7]; // Get corners in current frame

    this.getCorners(a, b, c, d, e, f, g, h); // Transform them to new local frame

    for (let i = 0; i !== 8; i++) {
      const corner = corners[i];
      frame.pointToWorld(corner, corner);
    }

    return target.setFromPoints(corners);
  }
  /**
   * Check if the AABB is hit by a ray.
   */


  overlapsRay(ray) {
    const {
      direction,
      from
    } = ray; // const t = 0
    // ray.direction is unit direction vector of ray

    const dirFracX = 1 / direction.x;
    const dirFracY = 1 / direction.y;
    const dirFracZ = 1 / direction.z; // this.lowerBound is the corner of AABB with minimal coordinates - left bottom, rt is maximal corner

    const t1 = (this.lowerBound.x - from.x) * dirFracX;
    const t2 = (this.upperBound.x - from.x) * dirFracX;
    const t3 = (this.lowerBound.y - from.y) * dirFracY;
    const t4 = (this.upperBound.y - from.y) * dirFracY;
    const t5 = (this.lowerBound.z - from.z) * dirFracZ;
    const t6 = (this.upperBound.z - from.z) * dirFracZ; // const tmin = Math.max(Math.max(Math.min(t1, t2), Math.min(t3, t4)));
    // const tmax = Math.min(Math.min(Math.max(t1, t2), Math.max(t3, t4)));

    const tmin = Math.max(Math.max(Math.min(t1, t2), Math.min(t3, t4)), Math.min(t5, t6));
    const tmax = Math.min(Math.min(Math.max(t1, t2), Math.max(t3, t4)), Math.max(t5, t6)); // if tmax < 0, ray (line) is intersecting AABB, but whole AABB is behing us

    if (tmax < 0) {
      //t = tmax;
      return false;
    } // if tmin > tmax, ray doesn't intersect AABB


    if (tmin > tmax) {
      //t = tmax;
      return false;
    }

    return true;
  }

}
const tmp$1 = new Vec3();
const transformIntoFrame_corners = [new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3()];

/**
 * Collision "matrix".
 * It's actually a triangular-shaped array of whether two bodies are touching this step, for reference next step
 */
class ArrayCollisionMatrix {
  /**
   * The matrix storage.
   */
  constructor() {
    this.matrix = [];
  }
  /**
   * Get an element
   */


  get(bi, bj) {
    let {
      index: i
    } = bi;
    let {
      index: j
    } = bj;

    if (j > i) {
      const temp = j;
      j = i;
      i = temp;
    }

    return this.matrix[(i * (i + 1) >> 1) + j - 1];
  }
  /**
   * Set an element
   */


  set(bi, bj, value) {
    let {
      index: i
    } = bi;
    let {
      index: j
    } = bj;

    if (j > i) {
      const temp = j;
      j = i;
      i = temp;
    }

    this.matrix[(i * (i + 1) >> 1) + j - 1] = value ? 1 : 0;
  }
  /**
   * Sets all elements to zero
   */


  reset() {
    for (let i = 0, l = this.matrix.length; i !== l; i++) {
      this.matrix[i] = 0;
    }
  }
  /**
   * Sets the max number of objects
   */


  setNumObjects(n) {
    this.matrix.length = n * (n - 1) >> 1;
  }

}

/**
 * Base class for objects that dispatches events.
 */
class EventTarget {
  /**
   * Add an event listener
   * @return The self object, for chainability.
   */
  addEventListener(type, listener) {
    if (this._listeners === undefined) {
      this._listeners = {};
    }

    const listeners = this._listeners;

    if (listeners[type] === undefined) {
      listeners[type] = [];
    }

    if (!listeners[type].includes(listener)) {
      listeners[type].push(listener);
    }

    return this;
  }
  /**
   * Check if an event listener is added
   */


  hasEventListener(type, listener) {
    if (this._listeners === undefined) {
      return false;
    }

    const listeners = this._listeners;

    if (listeners[type] !== undefined && listeners[type].includes(listener)) {
      return true;
    }

    return false;
  }
  /**
   * Check if any event listener of the given type is added
   */


  hasAnyEventListener(type) {
    if (this._listeners === undefined) {
      return false;
    }

    const listeners = this._listeners;
    return listeners[type] !== undefined;
  }
  /**
   * Remove an event listener
   * @return The self object, for chainability.
   */


  removeEventListener(type, listener) {
    if (this._listeners === undefined) {
      return this;
    }

    const listeners = this._listeners;

    if (listeners[type] === undefined) {
      return this;
    }

    const index = listeners[type].indexOf(listener);

    if (index !== -1) {
      listeners[type].splice(index, 1);
    }

    return this;
  }
  /**
   * Emit an event.
   * @return The self object, for chainability.
   */


  dispatchEvent(event) {
    if (this._listeners === undefined) {
      return this;
    }

    const listeners = this._listeners;
    const listenerArray = listeners[event.type];

    if (listenerArray !== undefined) {
      event.target = this;

      for (let i = 0, l = listenerArray.length; i < l; i++) {
        listenerArray[i].call(this, event);
      }
    }

    return this;
  }

}

/**
 * A Quaternion describes a rotation in 3D space. The Quaternion is mathematically defined as Q = x*i + y*j + z*k + w, where (i,j,k) are imaginary basis vectors. (x,y,z) can be seen as a vector related to the axis of rotation, while the real multiplier, w, is related to the amount of rotation.
 * @param x Multiplier of the imaginary basis vector i.
 * @param y Multiplier of the imaginary basis vector j.
 * @param z Multiplier of the imaginary basis vector k.
 * @param w Multiplier of the real part.
 * @see http://en.wikipedia.org/wiki/Quaternion
 */

class Quaternion {
  constructor(x, y, z, w) {
    if (x === void 0) {
      x = 0;
    }

    if (y === void 0) {
      y = 0;
    }

    if (z === void 0) {
      z = 0;
    }

    if (w === void 0) {
      w = 1;
    }

    this.x = x;
    this.y = y;
    this.z = z;
    this.w = w;
  }
  /**
   * Set the value of the quaternion.
   */


  set(x, y, z, w) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.w = w;
    return this;
  }
  /**
   * Convert to a readable format
   * @return "x,y,z,w"
   */


  toString() {
    return `${this.x},${this.y},${this.z},${this.w}`;
  }
  /**
   * Convert to an Array
   * @return [x, y, z, w]
   */


  toArray() {
    return [this.x, this.y, this.z, this.w];
  }
  /**
   * Set the quaternion components given an axis and an angle in radians.
   */


  setFromAxisAngle(vector, angle) {
    const s = Math.sin(angle * 0.5);
    this.x = vector.x * s;
    this.y = vector.y * s;
    this.z = vector.z * s;
    this.w = Math.cos(angle * 0.5);
    return this;
  }
  /**
   * Converts the quaternion to [ axis, angle ] representation.
   * @param targetAxis A vector object to reuse for storing the axis.
   * @return An array, first element is the axis and the second is the angle in radians.
   */


  toAxisAngle(targetAxis) {
    if (targetAxis === void 0) {
      targetAxis = new Vec3();
    }

    this.normalize(); // if w>1 acos and sqrt will produce errors, this cant happen if quaternion is normalised

    const angle = 2 * Math.acos(this.w);
    const s = Math.sqrt(1 - this.w * this.w); // assuming quaternion normalised then w is less than 1, so term always positive.

    if (s < 0.001) {
      // test to avoid divide by zero, s is always positive due to sqrt
      // if s close to zero then direction of axis not important
      targetAxis.x = this.x; // if it is important that axis is normalised then replace with x=1; y=z=0;

      targetAxis.y = this.y;
      targetAxis.z = this.z;
    } else {
      targetAxis.x = this.x / s; // normalise axis

      targetAxis.y = this.y / s;
      targetAxis.z = this.z / s;
    }

    return [targetAxis, angle];
  }
  /**
   * Set the quaternion value given two vectors. The resulting rotation will be the needed rotation to rotate u to v.
   */


  setFromVectors(u, v) {
    if (u.isAntiparallelTo(v)) {
      const t1 = sfv_t1;
      const t2 = sfv_t2;
      u.tangents(t1, t2);
      this.setFromAxisAngle(t1, Math.PI);
    } else {
      const a = u.cross(v);
      this.x = a.x;
      this.y = a.y;
      this.z = a.z;
      this.w = Math.sqrt(u.length() ** 2 * v.length() ** 2) + u.dot(v);
      this.normalize();
    }

    return this;
  }
  /**
   * Multiply the quaternion with an other quaternion.
   */


  mult(quat, target) {
    if (target === void 0) {
      target = new Quaternion();
    }

    const ax = this.x;
    const ay = this.y;
    const az = this.z;
    const aw = this.w;
    const bx = quat.x;
    const by = quat.y;
    const bz = quat.z;
    const bw = quat.w;
    target.x = ax * bw + aw * bx + ay * bz - az * by;
    target.y = ay * bw + aw * by + az * bx - ax * bz;
    target.z = az * bw + aw * bz + ax * by - ay * bx;
    target.w = aw * bw - ax * bx - ay * by - az * bz;
    return target;
  }
  /**
   * Get the inverse quaternion rotation.
   */


  inverse(target) {
    if (target === void 0) {
      target = new Quaternion();
    }

    const x = this.x;
    const y = this.y;
    const z = this.z;
    const w = this.w;
    this.conjugate(target);
    const inorm2 = 1 / (x * x + y * y + z * z + w * w);
    target.x *= inorm2;
    target.y *= inorm2;
    target.z *= inorm2;
    target.w *= inorm2;
    return target;
  }
  /**
   * Get the quaternion conjugate
   */


  conjugate(target) {
    if (target === void 0) {
      target = new Quaternion();
    }

    target.x = -this.x;
    target.y = -this.y;
    target.z = -this.z;
    target.w = this.w;
    return target;
  }
  /**
   * Normalize the quaternion. Note that this changes the values of the quaternion.
   */


  normalize() {
    let l = Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);

    if (l === 0) {
      this.x = 0;
      this.y = 0;
      this.z = 0;
      this.w = 0;
    } else {
      l = 1 / l;
      this.x *= l;
      this.y *= l;
      this.z *= l;
      this.w *= l;
    }

    return this;
  }
  /**
   * Approximation of quaternion normalization. Works best when quat is already almost-normalized.
   * @author unphased, https://github.com/unphased
   */


  normalizeFast() {
    const f = (3.0 - (this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w)) / 2.0;

    if (f === 0) {
      this.x = 0;
      this.y = 0;
      this.z = 0;
      this.w = 0;
    } else {
      this.x *= f;
      this.y *= f;
      this.z *= f;
      this.w *= f;
    }

    return this;
  }
  /**
   * Multiply the quaternion by a vector
   */


  vmult(v, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const x = v.x;
    const y = v.y;
    const z = v.z;
    const qx = this.x;
    const qy = this.y;
    const qz = this.z;
    const qw = this.w; // q*v

    const ix = qw * x + qy * z - qz * y;
    const iy = qw * y + qz * x - qx * z;
    const iz = qw * z + qx * y - qy * x;
    const iw = -qx * x - qy * y - qz * z;
    target.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
    target.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
    target.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
    return target;
  }
  /**
   * Copies value of source to this quaternion.
   * @return this
   */


  copy(quat) {
    this.x = quat.x;
    this.y = quat.y;
    this.z = quat.z;
    this.w = quat.w;
    return this;
  }
  /**
   * Convert the quaternion to euler angle representation. Order: YZX, as this page describes: https://www.euclideanspace.com/maths/standards/index.htm
   * @param order Three-character string, defaults to "YZX"
   */


  toEuler(target, order) {
    if (order === void 0) {
      order = 'YZX';
    }

    let heading;
    let attitude;
    let bank;
    const x = this.x;
    const y = this.y;
    const z = this.z;
    const w = this.w;

    switch (order) {
      case 'YZX':
        const test = x * y + z * w;

        if (test > 0.499) {
          // singularity at north pole
          heading = 2 * Math.atan2(x, w);
          attitude = Math.PI / 2;
          bank = 0;
        }

        if (test < -0.499) {
          // singularity at south pole
          heading = -2 * Math.atan2(x, w);
          attitude = -Math.PI / 2;
          bank = 0;
        }

        if (heading === undefined) {
          const sqx = x * x;
          const sqy = y * y;
          const sqz = z * z;
          heading = Math.atan2(2 * y * w - 2 * x * z, 1 - 2 * sqy - 2 * sqz); // Heading

          attitude = Math.asin(2 * test); // attitude

          bank = Math.atan2(2 * x * w - 2 * y * z, 1 - 2 * sqx - 2 * sqz); // bank
        }

        break;

      default:
        throw new Error(`Euler order ${order} not supported yet.`);
    }

    target.y = heading;
    target.z = attitude;
    target.x = bank;
  }
  /**
   * Set the quaternion components given Euler angle representation.
   *
   * @param order The order to apply angles: 'XYZ' or 'YXZ' or any other combination.
   *
   * See {@link https://www.mathworks.com/matlabcentral/fileexchange/20696-function-to-convert-between-dcm-euler-angles-quaternions-and-euler-vectors MathWorks} reference
   */


  setFromEuler(x, y, z, order) {
    if (order === void 0) {
      order = 'XYZ';
    }

    const c1 = Math.cos(x / 2);
    const c2 = Math.cos(y / 2);
    const c3 = Math.cos(z / 2);
    const s1 = Math.sin(x / 2);
    const s2 = Math.sin(y / 2);
    const s3 = Math.sin(z / 2);

    if (order === 'XYZ') {
      this.x = s1 * c2 * c3 + c1 * s2 * s3;
      this.y = c1 * s2 * c3 - s1 * c2 * s3;
      this.z = c1 * c2 * s3 + s1 * s2 * c3;
      this.w = c1 * c2 * c3 - s1 * s2 * s3;
    } else if (order === 'YXZ') {
      this.x = s1 * c2 * c3 + c1 * s2 * s3;
      this.y = c1 * s2 * c3 - s1 * c2 * s3;
      this.z = c1 * c2 * s3 - s1 * s2 * c3;
      this.w = c1 * c2 * c3 + s1 * s2 * s3;
    } else if (order === 'ZXY') {
      this.x = s1 * c2 * c3 - c1 * s2 * s3;
      this.y = c1 * s2 * c3 + s1 * c2 * s3;
      this.z = c1 * c2 * s3 + s1 * s2 * c3;
      this.w = c1 * c2 * c3 - s1 * s2 * s3;
    } else if (order === 'ZYX') {
      this.x = s1 * c2 * c3 - c1 * s2 * s3;
      this.y = c1 * s2 * c3 + s1 * c2 * s3;
      this.z = c1 * c2 * s3 - s1 * s2 * c3;
      this.w = c1 * c2 * c3 + s1 * s2 * s3;
    } else if (order === 'YZX') {
      this.x = s1 * c2 * c3 + c1 * s2 * s3;
      this.y = c1 * s2 * c3 + s1 * c2 * s3;
      this.z = c1 * c2 * s3 - s1 * s2 * c3;
      this.w = c1 * c2 * c3 - s1 * s2 * s3;
    } else if (order === 'XZY') {
      this.x = s1 * c2 * c3 - c1 * s2 * s3;
      this.y = c1 * s2 * c3 - s1 * c2 * s3;
      this.z = c1 * c2 * s3 + s1 * s2 * c3;
      this.w = c1 * c2 * c3 + s1 * s2 * s3;
    }

    return this;
  }

  clone() {
    return new Quaternion(this.x, this.y, this.z, this.w);
  }
  /**
   * Performs a spherical linear interpolation between two quat
   *
   * @param toQuat second operand
   * @param t interpolation amount between the self quaternion and toQuat
   * @param target A quaternion to store the result in. If not provided, a new one will be created.
   * @returns {Quaternion} The "target" object
   */


  slerp(toQuat, t, target) {
    if (target === void 0) {
      target = new Quaternion();
    }

    const ax = this.x;
    const ay = this.y;
    const az = this.z;
    const aw = this.w;
    let bx = toQuat.x;
    let by = toQuat.y;
    let bz = toQuat.z;
    let bw = toQuat.w;
    let omega;
    let cosom;
    let sinom;
    let scale0;
    let scale1; // calc cosine

    cosom = ax * bx + ay * by + az * bz + aw * bw; // adjust signs (if necessary)

    if (cosom < 0.0) {
      cosom = -cosom;
      bx = -bx;
      by = -by;
      bz = -bz;
      bw = -bw;
    } // calculate coefficients


    if (1.0 - cosom > 0.000001) {
      // standard case (slerp)
      omega = Math.acos(cosom);
      sinom = Math.sin(omega);
      scale0 = Math.sin((1.0 - t) * omega) / sinom;
      scale1 = Math.sin(t * omega) / sinom;
    } else {
      // "from" and "to" quaternions are very close
      //  ... so we can do a linear interpolation
      scale0 = 1.0 - t;
      scale1 = t;
    } // calculate final values


    target.x = scale0 * ax + scale1 * bx;
    target.y = scale0 * ay + scale1 * by;
    target.z = scale0 * az + scale1 * bz;
    target.w = scale0 * aw + scale1 * bw;
    return target;
  }
  /**
   * Rotate an absolute orientation quaternion given an angular velocity and a time step.
   */


  integrate(angularVelocity, dt, angularFactor, target) {
    if (target === void 0) {
      target = new Quaternion();
    }

    const ax = angularVelocity.x * angularFactor.x,
          ay = angularVelocity.y * angularFactor.y,
          az = angularVelocity.z * angularFactor.z,
          bx = this.x,
          by = this.y,
          bz = this.z,
          bw = this.w;
    const half_dt = dt * 0.5;
    target.x += half_dt * (ax * bw + ay * bz - az * by);
    target.y += half_dt * (ay * bw + az * bx - ax * bz);
    target.z += half_dt * (az * bw + ax * by - ay * bx);
    target.w += half_dt * (-ax * bx - ay * by - az * bz);
    return target;
  }

}
const sfv_t1 = new Vec3();
const sfv_t2 = new Vec3();

/**
 * The available shape types.
 */
const SHAPE_TYPES = {
  /** SPHERE */
  SPHERE: 1,

  /** PLANE */
  PLANE: 2,

  /** BOX */
  BOX: 4,

  /** COMPOUND */
  COMPOUND: 8,

  /** CONVEXPOLYHEDRON */
  CONVEXPOLYHEDRON: 16,

  /** HEIGHTFIELD */
  HEIGHTFIELD: 32,

  /** PARTICLE */
  PARTICLE: 64,

  /** CYLINDER */
  CYLINDER: 128,

  /** TRIMESH */
  TRIMESH: 256
};
/**
 * ShapeType
 */

/**
 * Base class for shapes
 */
class Shape {
  /**
   * Identifier of the Shape.
   */

  /**
   * The type of this shape. Must be set to an int > 0 by subclasses.
   */

  /**
   * The local bounding sphere radius of this shape.
   */

  /**
   * Whether to produce contact forces when in contact with other bodies. Note that contacts will be generated, but they will be disabled.
   * @default true
   */

  /**
   * @default 1
   */

  /**
   * @default -1
   */

  /**
   * Optional material of the shape that regulates contact properties.
   */

  /**
   * The body to which the shape is added to.
   */

  /**
   * All the Shape types.
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    this.id = Shape.idCounter++;
    this.type = options.type || 0;
    this.boundingSphereRadius = 0;
    this.collisionResponse = options.collisionResponse ? options.collisionResponse : true;
    this.collisionFilterGroup = options.collisionFilterGroup !== undefined ? options.collisionFilterGroup : 1;
    this.collisionFilterMask = options.collisionFilterMask !== undefined ? options.collisionFilterMask : -1;
    this.material = options.material ? options.material : null;
    this.body = null;
  }
  /**
   * Computes the bounding sphere radius.
   * The result is stored in the property `.boundingSphereRadius`
   */


  updateBoundingSphereRadius() {
    throw `computeBoundingSphereRadius() not implemented for shape type ${this.type}`;
  }
  /**
   * Get the volume of this shape
   */


  volume() {
    throw `volume() not implemented for shape type ${this.type}`;
  }
  /**
   * Calculates the inertia in the local frame for this shape.
   * @see http://en.wikipedia.org/wiki/List_of_moments_of_inertia
   */


  calculateLocalInertia(mass, target) {
    throw `calculateLocalInertia() not implemented for shape type ${this.type}`;
  }
  /**
   * @todo use abstract for these kind of methods
   */


  calculateWorldAABB(pos, quat, min, max) {
    throw `calculateWorldAABB() not implemented for shape type ${this.type}`;
  }

}
Shape.idCounter = 0;
Shape.types = SHAPE_TYPES;

/**
 * Transformation utilities.
 */
class Transform {
  /**
   * position
   */

  /**
   * quaternion
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    this.position = new Vec3();
    this.quaternion = new Quaternion();

    if (options.position) {
      this.position.copy(options.position);
    }

    if (options.quaternion) {
      this.quaternion.copy(options.quaternion);
    }
  }
  /**
   * Get a global point in local transform coordinates.
   */


  pointToLocal(worldPoint, result) {
    return Transform.pointToLocalFrame(this.position, this.quaternion, worldPoint, result);
  }
  /**
   * Get a local point in global transform coordinates.
   */


  pointToWorld(localPoint, result) {
    return Transform.pointToWorldFrame(this.position, this.quaternion, localPoint, result);
  }
  /**
   * vectorToWorldFrame
   */


  vectorToWorldFrame(localVector, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    this.quaternion.vmult(localVector, result);
    return result;
  }
  /**
   * pointToLocalFrame
   */


  static pointToLocalFrame(position, quaternion, worldPoint, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    worldPoint.vsub(position, result);
    quaternion.conjugate(tmpQuat$1);
    tmpQuat$1.vmult(result, result);
    return result;
  }
  /**
   * pointToWorldFrame
   */


  static pointToWorldFrame(position, quaternion, localPoint, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    quaternion.vmult(localPoint, result);
    result.vadd(position, result);
    return result;
  }
  /**
   * vectorToWorldFrame
   */


  static vectorToWorldFrame(quaternion, localVector, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    quaternion.vmult(localVector, result);
    return result;
  }
  /**
   * vectorToLocalFrame
   */


  static vectorToLocalFrame(position, quaternion, worldVector, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    quaternion.w *= -1;
    quaternion.vmult(worldVector, result);
    quaternion.w *= -1;
    return result;
  }

}
const tmpQuat$1 = new Quaternion();

/**
 * A set of polygons describing a convex shape.
 *
 * The shape MUST be convex for the code to work properly. No polygons may be coplanar (contained
 * in the same 3D plane), instead these should be merged into one polygon.
 *
 * @author qiao / https://github.com/qiao (original author, see https://github.com/qiao/three.js/commit/85026f0c769e4000148a67d45a9e9b9c5108836f)
 * @author schteppe / https://github.com/schteppe
 * @see https://www.altdevblogaday.com/2011/05/13/contact-generation-between-3d-convex-meshes/
 *
 * @todo Move the clipping functions to ContactGenerator?
 * @todo Automatically merge coplanar polygons in constructor.
 * @example
 *     const convexShape = new CANNON.ConvexPolyhedron({ vertices, faces })
 *     const convexBody = new CANNON.Body({ mass: 1, shape: convexShape })
 *     world.addBody(convexBody)
 */
class ConvexPolyhedron extends Shape {
  /** vertices */

  /**
   * Array of integer arrays, indicating which vertices each face consists of
   */

  /** faceNormals */

  /** worldVertices */

  /** worldVerticesNeedsUpdate */

  /** worldFaceNormals */

  /** worldFaceNormalsNeedsUpdate */

  /**
   * If given, these locally defined, normalized axes are the only ones being checked when doing separating axis check.
   */

  /** uniqueEdges */

  /**
   * @param vertices An array of Vec3's
   * @param faces Array of integer arrays, describing which vertices that is included in each face.
   */
  constructor(props) {
    if (props === void 0) {
      props = {};
    }

    const {
      vertices = [],
      faces = [],
      normals = [],
      axes,
      boundingSphereRadius
    } = props;
    super({
      type: Shape.types.CONVEXPOLYHEDRON
    });
    this.vertices = vertices;
    this.faces = faces;
    this.faceNormals = normals;

    if (this.faceNormals.length === 0) {
      this.computeNormals();
    }

    if (!boundingSphereRadius) {
      this.updateBoundingSphereRadius();
    } else {
      this.boundingSphereRadius = boundingSphereRadius;
    }

    this.worldVertices = []; // World transformed version of .vertices

    this.worldVerticesNeedsUpdate = true;
    this.worldFaceNormals = []; // World transformed version of .faceNormals

    this.worldFaceNormalsNeedsUpdate = true;
    this.uniqueAxes = axes ? axes.slice() : null;
    this.uniqueEdges = [];
    this.computeEdges();
  }
  /**
   * Computes uniqueEdges
   */


  computeEdges() {
    const faces = this.faces;
    const vertices = this.vertices;
    const edges = this.uniqueEdges;
    edges.length = 0;
    const edge = new Vec3();

    for (let i = 0; i !== faces.length; i++) {
      const face = faces[i];
      const numVertices = face.length;

      for (let j = 0; j !== numVertices; j++) {
        const k = (j + 1) % numVertices;
        vertices[face[j]].vsub(vertices[face[k]], edge);
        edge.normalize();
        let found = false;

        for (let p = 0; p !== edges.length; p++) {
          if (edges[p].almostEquals(edge) || edges[p].almostEquals(edge)) {
            found = true;
            break;
          }
        }

        if (!found) {
          edges.push(edge.clone());
        }
      }
    }
  }
  /**
   * Compute the normals of the faces.
   * Will reuse existing Vec3 objects in the `faceNormals` array if they exist.
   */


  computeNormals() {
    this.faceNormals.length = this.faces.length; // Generate normals

    for (let i = 0; i < this.faces.length; i++) {
      // Check so all vertices exists for this face
      for (let j = 0; j < this.faces[i].length; j++) {
        if (!this.vertices[this.faces[i][j]]) {
          throw new Error(`Vertex ${this.faces[i][j]} not found!`);
        }
      }

      const n = this.faceNormals[i] || new Vec3();
      this.getFaceNormal(i, n);
      n.negate(n);
      this.faceNormals[i] = n;
      const vertex = this.vertices[this.faces[i][0]];

      if (n.dot(vertex) < 0) {
        console.error(`.faceNormals[${i}] = Vec3(${n.toString()}) looks like it points into the shape? The vertices follow. Make sure they are ordered CCW around the normal, using the right hand rule.`);

        for (let j = 0; j < this.faces[i].length; j++) {
          console.warn(`.vertices[${this.faces[i][j]}] = Vec3(${this.vertices[this.faces[i][j]].toString()})`);
        }
      }
    }
  }
  /**
   * Compute the normal of a face from its vertices
   */


  getFaceNormal(i, target) {
    const f = this.faces[i];
    const va = this.vertices[f[0]];
    const vb = this.vertices[f[1]];
    const vc = this.vertices[f[2]];
    ConvexPolyhedron.computeNormal(va, vb, vc, target);
  }
  /**
   * Get face normal given 3 vertices
   */


  static computeNormal(va, vb, vc, target) {
    const cb = new Vec3();
    const ab = new Vec3();
    vb.vsub(va, ab);
    vc.vsub(vb, cb);
    cb.cross(ab, target);

    if (!target.isZero()) {
      target.normalize();
    }
  }
  /**
   * @param minDist Clamp distance
   * @param result The an array of contact point objects, see clipFaceAgainstHull
   */


  clipAgainstHull(posA, quatA, hullB, posB, quatB, separatingNormal, minDist, maxDist, result) {
    const WorldNormal = new Vec3();
    let closestFaceB = -1;
    let dmax = -Number.MAX_VALUE;

    for (let face = 0; face < hullB.faces.length; face++) {
      WorldNormal.copy(hullB.faceNormals[face]);
      quatB.vmult(WorldNormal, WorldNormal);
      const d = WorldNormal.dot(separatingNormal);

      if (d > dmax) {
        dmax = d;
        closestFaceB = face;
      }
    }

    const worldVertsB1 = [];

    for (let i = 0; i < hullB.faces[closestFaceB].length; i++) {
      const b = hullB.vertices[hullB.faces[closestFaceB][i]];
      const worldb = new Vec3();
      worldb.copy(b);
      quatB.vmult(worldb, worldb);
      posB.vadd(worldb, worldb);
      worldVertsB1.push(worldb);
    }

    if (closestFaceB >= 0) {
      this.clipFaceAgainstHull(separatingNormal, posA, quatA, worldVertsB1, minDist, maxDist, result);
    }
  }
  /**
   * Find the separating axis between this hull and another
   * @param target The target vector to save the axis in
   * @return Returns false if a separation is found, else true
   */


  findSeparatingAxis(hullB, posA, quatA, posB, quatB, target, faceListA, faceListB) {
    const faceANormalWS3 = new Vec3();
    const Worldnormal1 = new Vec3();
    const deltaC = new Vec3();
    const worldEdge0 = new Vec3();
    const worldEdge1 = new Vec3();
    const Cross = new Vec3();
    let dmin = Number.MAX_VALUE;
    const hullA = this;

    if (!hullA.uniqueAxes) {
      const numFacesA = faceListA ? faceListA.length : hullA.faces.length; // Test face normals from hullA

      for (let i = 0; i < numFacesA; i++) {
        const fi = faceListA ? faceListA[i] : i; // Get world face normal

        faceANormalWS3.copy(hullA.faceNormals[fi]);
        quatA.vmult(faceANormalWS3, faceANormalWS3);
        const d = hullA.testSepAxis(faceANormalWS3, hullB, posA, quatA, posB, quatB);

        if (d === false) {
          return false;
        }

        if (d < dmin) {
          dmin = d;
          target.copy(faceANormalWS3);
        }
      }
    } else {
      // Test unique axes
      for (let i = 0; i !== hullA.uniqueAxes.length; i++) {
        // Get world axis
        quatA.vmult(hullA.uniqueAxes[i], faceANormalWS3);
        const d = hullA.testSepAxis(faceANormalWS3, hullB, posA, quatA, posB, quatB);

        if (d === false) {
          return false;
        }

        if (d < dmin) {
          dmin = d;
          target.copy(faceANormalWS3);
        }
      }
    }

    if (!hullB.uniqueAxes) {
      // Test face normals from hullB
      const numFacesB = faceListB ? faceListB.length : hullB.faces.length;

      for (let i = 0; i < numFacesB; i++) {
        const fi = faceListB ? faceListB[i] : i;
        Worldnormal1.copy(hullB.faceNormals[fi]);
        quatB.vmult(Worldnormal1, Worldnormal1);
        const d = hullA.testSepAxis(Worldnormal1, hullB, posA, quatA, posB, quatB);

        if (d === false) {
          return false;
        }

        if (d < dmin) {
          dmin = d;
          target.copy(Worldnormal1);
        }
      }
    } else {
      // Test unique axes in B
      for (let i = 0; i !== hullB.uniqueAxes.length; i++) {
        quatB.vmult(hullB.uniqueAxes[i], Worldnormal1);
        const d = hullA.testSepAxis(Worldnormal1, hullB, posA, quatA, posB, quatB);

        if (d === false) {
          return false;
        }

        if (d < dmin) {
          dmin = d;
          target.copy(Worldnormal1);
        }
      }
    } // Test edges


    for (let e0 = 0; e0 !== hullA.uniqueEdges.length; e0++) {
      // Get world edge
      quatA.vmult(hullA.uniqueEdges[e0], worldEdge0);

      for (let e1 = 0; e1 !== hullB.uniqueEdges.length; e1++) {
        // Get world edge 2
        quatB.vmult(hullB.uniqueEdges[e1], worldEdge1);
        worldEdge0.cross(worldEdge1, Cross);

        if (!Cross.almostZero()) {
          Cross.normalize();
          const dist = hullA.testSepAxis(Cross, hullB, posA, quatA, posB, quatB);

          if (dist === false) {
            return false;
          }

          if (dist < dmin) {
            dmin = dist;
            target.copy(Cross);
          }
        }
      }
    }

    posB.vsub(posA, deltaC);

    if (deltaC.dot(target) > 0.0) {
      target.negate(target);
    }

    return true;
  }
  /**
   * Test separating axis against two hulls. Both hulls are projected onto the axis and the overlap size is returned if there is one.
   * @return The overlap depth, or FALSE if no penetration.
   */


  testSepAxis(axis, hullB, posA, quatA, posB, quatB) {
    const hullA = this;
    ConvexPolyhedron.project(hullA, axis, posA, quatA, maxminA);
    ConvexPolyhedron.project(hullB, axis, posB, quatB, maxminB);
    const maxA = maxminA[0];
    const minA = maxminA[1];
    const maxB = maxminB[0];
    const minB = maxminB[1];

    if (maxA < minB || maxB < minA) {
      return false; // Separated
    }

    const d0 = maxA - minB;
    const d1 = maxB - minA;
    const depth = d0 < d1 ? d0 : d1;
    return depth;
  }
  /**
   * calculateLocalInertia
   */


  calculateLocalInertia(mass, target) {
    // Approximate with box inertia
    // Exact inertia calculation is overkill, but see http://geometrictools.com/Documentation/PolyhedralMassProperties.pdf for the correct way to do it
    const aabbmax = new Vec3();
    const aabbmin = new Vec3();
    this.computeLocalAABB(aabbmin, aabbmax);
    const x = aabbmax.x - aabbmin.x;
    const y = aabbmax.y - aabbmin.y;
    const z = aabbmax.z - aabbmin.z;
    target.x = 1.0 / 12.0 * mass * (2 * y * 2 * y + 2 * z * 2 * z);
    target.y = 1.0 / 12.0 * mass * (2 * x * 2 * x + 2 * z * 2 * z);
    target.z = 1.0 / 12.0 * mass * (2 * y * 2 * y + 2 * x * 2 * x);
  }
  /**
   * @param face_i Index of the face
   */


  getPlaneConstantOfFace(face_i) {
    const f = this.faces[face_i];
    const n = this.faceNormals[face_i];
    const v = this.vertices[f[0]];
    const c = -n.dot(v);
    return c;
  }
  /**
   * Clip a face against a hull.
   * @param worldVertsB1 An array of Vec3 with vertices in the world frame.
   * @param minDist Distance clamping
   * @param Array result Array to store resulting contact points in. Will be objects with properties: point, depth, normal. These are represented in world coordinates.
   */


  clipFaceAgainstHull(separatingNormal, posA, quatA, worldVertsB1, minDist, maxDist, result) {
    const faceANormalWS = new Vec3();
    const edge0 = new Vec3();
    const WorldEdge0 = new Vec3();
    const worldPlaneAnormal1 = new Vec3();
    const planeNormalWS1 = new Vec3();
    const worldA1 = new Vec3();
    const localPlaneNormal = new Vec3();
    const planeNormalWS = new Vec3();
    const hullA = this;
    const worldVertsB2 = [];
    const pVtxIn = worldVertsB1;
    const pVtxOut = worldVertsB2;
    let closestFaceA = -1;
    let dmin = Number.MAX_VALUE; // Find the face with normal closest to the separating axis

    for (let face = 0; face < hullA.faces.length; face++) {
      faceANormalWS.copy(hullA.faceNormals[face]);
      quatA.vmult(faceANormalWS, faceANormalWS);
      const d = faceANormalWS.dot(separatingNormal);

      if (d < dmin) {
        dmin = d;
        closestFaceA = face;
      }
    }

    if (closestFaceA < 0) {
      return;
    } // Get the face and construct connected faces


    const polyA = hullA.faces[closestFaceA];
    polyA.connectedFaces = [];

    for (let i = 0; i < hullA.faces.length; i++) {
      for (let j = 0; j < hullA.faces[i].length; j++) {
        if (
        /* Sharing a vertex*/
        polyA.indexOf(hullA.faces[i][j]) !== -1 &&
        /* Not the one we are looking for connections from */
        i !== closestFaceA &&
        /* Not already added */
        polyA.connectedFaces.indexOf(i) === -1) {
          polyA.connectedFaces.push(i);
        }
      }
    } // Clip the polygon to the back of the planes of all faces of hull A,
    // that are adjacent to the witness face


    const numVerticesA = polyA.length;

    for (let i = 0; i < numVerticesA; i++) {
      const a = hullA.vertices[polyA[i]];
      const b = hullA.vertices[polyA[(i + 1) % numVerticesA]];
      a.vsub(b, edge0);
      WorldEdge0.copy(edge0);
      quatA.vmult(WorldEdge0, WorldEdge0);
      posA.vadd(WorldEdge0, WorldEdge0);
      worldPlaneAnormal1.copy(this.faceNormals[closestFaceA]);
      quatA.vmult(worldPlaneAnormal1, worldPlaneAnormal1);
      posA.vadd(worldPlaneAnormal1, worldPlaneAnormal1);
      WorldEdge0.cross(worldPlaneAnormal1, planeNormalWS1);
      planeNormalWS1.negate(planeNormalWS1);
      worldA1.copy(a);
      quatA.vmult(worldA1, worldA1);
      posA.vadd(worldA1, worldA1);
      const otherFace = polyA.connectedFaces[i];
      localPlaneNormal.copy(this.faceNormals[otherFace]);
      const localPlaneEq = this.getPlaneConstantOfFace(otherFace);
      planeNormalWS.copy(localPlaneNormal);
      quatA.vmult(planeNormalWS, planeNormalWS);
      const planeEqWS = localPlaneEq - planeNormalWS.dot(posA); // Clip face against our constructed plane

      this.clipFaceAgainstPlane(pVtxIn, pVtxOut, planeNormalWS, planeEqWS); // Throw away all clipped points, but save the remaining until next clip

      while (pVtxIn.length) {
        pVtxIn.shift();
      }

      while (pVtxOut.length) {
        pVtxIn.push(pVtxOut.shift());
      }
    } // only keep contact points that are behind the witness face


    localPlaneNormal.copy(this.faceNormals[closestFaceA]);
    const localPlaneEq = this.getPlaneConstantOfFace(closestFaceA);
    planeNormalWS.copy(localPlaneNormal);
    quatA.vmult(planeNormalWS, planeNormalWS);
    const planeEqWS = localPlaneEq - planeNormalWS.dot(posA);

    for (let i = 0; i < pVtxIn.length; i++) {
      let depth = planeNormalWS.dot(pVtxIn[i]) + planeEqWS; // ???

      if (depth <= minDist) {
        console.log(`clamped: depth=${depth} to minDist=${minDist}`);
        depth = minDist;
      }

      if (depth <= maxDist) {
        const point = pVtxIn[i];

        if (depth <= 1e-6) {
          const p = {
            point,
            normal: planeNormalWS,
            depth
          };
          result.push(p);
        }
      }
    }
  }
  /**
   * Clip a face in a hull against the back of a plane.
   * @param planeConstant The constant in the mathematical plane equation
   */


  clipFaceAgainstPlane(inVertices, outVertices, planeNormal, planeConstant) {
    let n_dot_first;
    let n_dot_last;
    const numVerts = inVertices.length;

    if (numVerts < 2) {
      return outVertices;
    }

    let firstVertex = inVertices[inVertices.length - 1];
    let lastVertex = inVertices[0];
    n_dot_first = planeNormal.dot(firstVertex) + planeConstant;

    for (let vi = 0; vi < numVerts; vi++) {
      lastVertex = inVertices[vi];
      n_dot_last = planeNormal.dot(lastVertex) + planeConstant;

      if (n_dot_first < 0) {
        if (n_dot_last < 0) {
          // Start < 0, end < 0, so output lastVertex
          const newv = new Vec3();
          newv.copy(lastVertex);
          outVertices.push(newv);
        } else {
          // Start < 0, end >= 0, so output intersection
          const newv = new Vec3();
          firstVertex.lerp(lastVertex, n_dot_first / (n_dot_first - n_dot_last), newv);
          outVertices.push(newv);
        }
      } else {
        if (n_dot_last < 0) {
          // Start >= 0, end < 0 so output intersection and end
          const newv = new Vec3();
          firstVertex.lerp(lastVertex, n_dot_first / (n_dot_first - n_dot_last), newv);
          outVertices.push(newv);
          outVertices.push(lastVertex);
        }
      }

      firstVertex = lastVertex;
      n_dot_first = n_dot_last;
    }

    return outVertices;
  }
  /**
   * Updates `.worldVertices` and sets `.worldVerticesNeedsUpdate` to false.
   */


  computeWorldVertices(position, quat) {
    while (this.worldVertices.length < this.vertices.length) {
      this.worldVertices.push(new Vec3());
    }

    const verts = this.vertices;
    const worldVerts = this.worldVertices;

    for (let i = 0; i !== this.vertices.length; i++) {
      quat.vmult(verts[i], worldVerts[i]);
      position.vadd(worldVerts[i], worldVerts[i]);
    }

    this.worldVerticesNeedsUpdate = false;
  }

  computeLocalAABB(aabbmin, aabbmax) {
    const vertices = this.vertices;
    aabbmin.set(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
    aabbmax.set(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);

    for (let i = 0; i < this.vertices.length; i++) {
      const v = vertices[i];

      if (v.x < aabbmin.x) {
        aabbmin.x = v.x;
      } else if (v.x > aabbmax.x) {
        aabbmax.x = v.x;
      }

      if (v.y < aabbmin.y) {
        aabbmin.y = v.y;
      } else if (v.y > aabbmax.y) {
        aabbmax.y = v.y;
      }

      if (v.z < aabbmin.z) {
        aabbmin.z = v.z;
      } else if (v.z > aabbmax.z) {
        aabbmax.z = v.z;
      }
    }
  }
  /**
   * Updates `worldVertices` and sets `worldVerticesNeedsUpdate` to false.
   */


  computeWorldFaceNormals(quat) {
    const N = this.faceNormals.length;

    while (this.worldFaceNormals.length < N) {
      this.worldFaceNormals.push(new Vec3());
    }

    const normals = this.faceNormals;
    const worldNormals = this.worldFaceNormals;

    for (let i = 0; i !== N; i++) {
      quat.vmult(normals[i], worldNormals[i]);
    }

    this.worldFaceNormalsNeedsUpdate = false;
  }
  /**
   * updateBoundingSphereRadius
   */


  updateBoundingSphereRadius() {
    // Assume points are distributed with local (0,0,0) as center
    let max2 = 0;
    const verts = this.vertices;

    for (let i = 0; i !== verts.length; i++) {
      const norm2 = verts[i].lengthSquared();

      if (norm2 > max2) {
        max2 = norm2;
      }
    }

    this.boundingSphereRadius = Math.sqrt(max2);
  }
  /**
   * calculateWorldAABB
   */


  calculateWorldAABB(pos, quat, min, max) {
    const verts = this.vertices;
    let minx;
    let miny;
    let minz;
    let maxx;
    let maxy;
    let maxz;
    let tempWorldVertex = new Vec3();

    for (let i = 0; i < verts.length; i++) {
      tempWorldVertex.copy(verts[i]);
      quat.vmult(tempWorldVertex, tempWorldVertex);
      pos.vadd(tempWorldVertex, tempWorldVertex);
      const v = tempWorldVertex;

      if (minx === undefined || v.x < minx) {
        minx = v.x;
      }

      if (maxx === undefined || v.x > maxx) {
        maxx = v.x;
      }

      if (miny === undefined || v.y < miny) {
        miny = v.y;
      }

      if (maxy === undefined || v.y > maxy) {
        maxy = v.y;
      }

      if (minz === undefined || v.z < minz) {
        minz = v.z;
      }

      if (maxz === undefined || v.z > maxz) {
        maxz = v.z;
      }
    }

    min.set(minx, miny, minz);
    max.set(maxx, maxy, maxz);
  }
  /**
   * Get approximate convex volume
   */


  volume() {
    return 4.0 * Math.PI * this.boundingSphereRadius / 3.0;
  }
  /**
   * Get an average of all the vertices positions
   */


  getAveragePointLocal(target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const verts = this.vertices;

    for (let i = 0; i < verts.length; i++) {
      target.vadd(verts[i], target);
    }

    target.scale(1 / verts.length, target);
    return target;
  }
  /**
   * Transform all local points. Will change the .vertices
   */


  transformAllPoints(offset, quat) {
    const n = this.vertices.length;
    const verts = this.vertices; // Apply rotation

    if (quat) {
      // Rotate vertices
      for (let i = 0; i < n; i++) {
        const v = verts[i];
        quat.vmult(v, v);
      } // Rotate face normals


      for (let i = 0; i < this.faceNormals.length; i++) {
        const v = this.faceNormals[i];
        quat.vmult(v, v);
      }
      /*
            // Rotate edges
            for(let i=0; i<this.uniqueEdges.length; i++){
                const v = this.uniqueEdges[i];
                quat.vmult(v,v);
            }*/

    } // Apply offset


    if (offset) {
      for (let i = 0; i < n; i++) {
        const v = verts[i];
        v.vadd(offset, v);
      }
    }
  }
  /**
   * Checks whether p is inside the polyhedra. Must be in local coords.
   * The point lies outside of the convex hull of the other points if and only if the direction
   * of all the vectors from it to those other points are on less than one half of a sphere around it.
   * @param p A point given in local coordinates
   */


  pointIsInside(p) {
    const verts = this.vertices;
    const faces = this.faces;
    const normals = this.faceNormals;
    const positiveResult = null;
    const pointInside = new Vec3();
    this.getAveragePointLocal(pointInside);

    for (let i = 0; i < this.faces.length; i++) {
      let n = normals[i];
      const v = verts[faces[i][0]]; // We only need one point in the face
      // This dot product determines which side of the edge the point is

      const vToP = new Vec3();
      p.vsub(v, vToP);
      const r1 = n.dot(vToP);
      const vToPointInside = new Vec3();
      pointInside.vsub(v, vToPointInside);
      const r2 = n.dot(vToPointInside);

      if (r1 < 0 && r2 > 0 || r1 > 0 && r2 < 0) {
        return false; // Encountered some other sign. Exit.
      }
    } // If we got here, all dot products were of the same sign.


    return positiveResult ? 1 : -1;
  }
  /**
   * Get max and min dot product of a convex hull at position (pos,quat) projected onto an axis.
   * Results are saved in the array maxmin.
   * @param result result[0] and result[1] will be set to maximum and minimum, respectively.
   */


  static project(shape, axis, pos, quat, result) {
    const n = shape.vertices.length;
    project_worldVertex;
    const localAxis = project_localAxis;
    let max = 0;
    let min = 0;
    const localOrigin = project_localOrigin;
    const vs = shape.vertices;
    localOrigin.setZero(); // Transform the axis to local

    Transform.vectorToLocalFrame(pos, quat, axis, localAxis);
    Transform.pointToLocalFrame(pos, quat, localOrigin, localOrigin);
    const add = localOrigin.dot(localAxis);
    min = max = vs[0].dot(localAxis);

    for (let i = 1; i < n; i++) {
      const val = vs[i].dot(localAxis);

      if (val > max) {
        max = val;
      }

      if (val < min) {
        min = val;
      }
    }

    min -= add;
    max -= add;

    if (min > max) {
      // Inconsistent - swap
      const temp = min;
      min = max;
      max = temp;
    } // Output


    result[0] = max;
    result[1] = min;
  }

}
const maxminA = [];
const maxminB = [];
const project_worldVertex = new Vec3();
const project_localAxis = new Vec3();
const project_localOrigin = new Vec3();

/**
 * A 3d box shape.
 * @example
 *     const size = 1
 *     const halfExtents = new CANNON.Vec3(size, size, size)
 *     const boxShape = new CANNON.Box(halfExtents)
 *     const boxBody = new CANNON.Body({ mass: 1, shape: boxShape })
 *     world.addBody(boxBody)
 */
class Box extends Shape {
  /**
   * The half extents of the box.
   */

  /**
   * Used by the contact generator to make contacts with other convex polyhedra for example.
   */
  constructor(halfExtents) {
    super({
      type: Shape.types.BOX
    });
    this.halfExtents = halfExtents;
    this.convexPolyhedronRepresentation = null;
    this.updateConvexPolyhedronRepresentation();
    this.updateBoundingSphereRadius();
  }
  /**
   * Updates the local convex polyhedron representation used for some collisions.
   */


  updateConvexPolyhedronRepresentation() {
    const sx = this.halfExtents.x;
    const sy = this.halfExtents.y;
    const sz = this.halfExtents.z;
    const V = Vec3;
    const vertices = [new V(-sx, -sy, -sz), new V(sx, -sy, -sz), new V(sx, sy, -sz), new V(-sx, sy, -sz), new V(-sx, -sy, sz), new V(sx, -sy, sz), new V(sx, sy, sz), new V(-sx, sy, sz)];
    const faces = [[3, 2, 1, 0], // -z
    [4, 5, 6, 7], // +z
    [5, 4, 0, 1], // -y
    [2, 3, 7, 6], // +y
    [0, 4, 7, 3], // -x
    [1, 2, 6, 5] // +x
    ];
    const axes = [new V(0, 0, 1), new V(0, 1, 0), new V(1, 0, 0)];
    const h = new ConvexPolyhedron({
      vertices,
      faces,
      axes
    });
    this.convexPolyhedronRepresentation = h;
    h.material = this.material;
  }
  /**
   * Calculate the inertia of the box.
   */


  calculateLocalInertia(mass, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    Box.calculateInertia(this.halfExtents, mass, target);
    return target;
  }

  static calculateInertia(halfExtents, mass, target) {
    const e = halfExtents;
    target.x = 1.0 / 12.0 * mass * (2 * e.y * 2 * e.y + 2 * e.z * 2 * e.z);
    target.y = 1.0 / 12.0 * mass * (2 * e.x * 2 * e.x + 2 * e.z * 2 * e.z);
    target.z = 1.0 / 12.0 * mass * (2 * e.y * 2 * e.y + 2 * e.x * 2 * e.x);
  }
  /**
   * Get the box 6 side normals
   * @param sixTargetVectors An array of 6 vectors, to store the resulting side normals in.
   * @param quat Orientation to apply to the normal vectors. If not provided, the vectors will be in respect to the local frame.
   */


  getSideNormals(sixTargetVectors, quat) {
    const sides = sixTargetVectors;
    const ex = this.halfExtents;
    sides[0].set(ex.x, 0, 0);
    sides[1].set(0, ex.y, 0);
    sides[2].set(0, 0, ex.z);
    sides[3].set(-ex.x, 0, 0);
    sides[4].set(0, -ex.y, 0);
    sides[5].set(0, 0, -ex.z);

    if (quat !== undefined) {
      for (let i = 0; i !== sides.length; i++) {
        quat.vmult(sides[i], sides[i]);
      }
    }

    return sides;
  }
  /**
   * Returns the volume of the box.
   */


  volume() {
    return 8.0 * this.halfExtents.x * this.halfExtents.y * this.halfExtents.z;
  }
  /**
   * updateBoundingSphereRadius
   */


  updateBoundingSphereRadius() {
    this.boundingSphereRadius = this.halfExtents.length();
  }
  /**
   * forEachWorldCorner
   */


  forEachWorldCorner(pos, quat, callback) {
    const e = this.halfExtents;
    const corners = [[e.x, e.y, e.z], [-e.x, e.y, e.z], [-e.x, -e.y, e.z], [-e.x, -e.y, -e.z], [e.x, -e.y, -e.z], [e.x, e.y, -e.z], [-e.x, e.y, -e.z], [e.x, -e.y, e.z]];

    for (let i = 0; i < corners.length; i++) {
      worldCornerTempPos.set(corners[i][0], corners[i][1], corners[i][2]);
      quat.vmult(worldCornerTempPos, worldCornerTempPos);
      pos.vadd(worldCornerTempPos, worldCornerTempPos);
      callback(worldCornerTempPos.x, worldCornerTempPos.y, worldCornerTempPos.z);
    }
  }
  /**
   * calculateWorldAABB
   */


  calculateWorldAABB(pos, quat, min, max) {
    const e = this.halfExtents;
    worldCornersTemp[0].set(e.x, e.y, e.z);
    worldCornersTemp[1].set(-e.x, e.y, e.z);
    worldCornersTemp[2].set(-e.x, -e.y, e.z);
    worldCornersTemp[3].set(-e.x, -e.y, -e.z);
    worldCornersTemp[4].set(e.x, -e.y, -e.z);
    worldCornersTemp[5].set(e.x, e.y, -e.z);
    worldCornersTemp[6].set(-e.x, e.y, -e.z);
    worldCornersTemp[7].set(e.x, -e.y, e.z);
    const wc = worldCornersTemp[0];
    quat.vmult(wc, wc);
    pos.vadd(wc, wc);
    max.copy(wc);
    min.copy(wc);

    for (let i = 1; i < 8; i++) {
      const wc = worldCornersTemp[i];
      quat.vmult(wc, wc);
      pos.vadd(wc, wc);
      const x = wc.x;
      const y = wc.y;
      const z = wc.z;

      if (x > max.x) {
        max.x = x;
      }

      if (y > max.y) {
        max.y = y;
      }

      if (z > max.z) {
        max.z = z;
      }

      if (x < min.x) {
        min.x = x;
      }

      if (y < min.y) {
        min.y = y;
      }

      if (z < min.z) {
        min.z = z;
      }
    } // Get each axis max
    // min.set(Infinity,Infinity,Infinity);
    // max.set(-Infinity,-Infinity,-Infinity);
    // this.forEachWorldCorner(pos,quat,function(x,y,z){
    //     if(x > max.x){
    //         max.x = x;
    //     }
    //     if(y > max.y){
    //         max.y = y;
    //     }
    //     if(z > max.z){
    //         max.z = z;
    //     }
    //     if(x < min.x){
    //         min.x = x;
    //     }
    //     if(y < min.y){
    //         min.y = y;
    //     }
    //     if(z < min.z){
    //         min.z = z;
    //     }
    // });

  }

}
const worldCornerTempPos = new Vec3();
const worldCornersTemp = [new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3()];

/**
 * BODY_TYPES
 */
const BODY_TYPES = {
  /** DYNAMIC */
  DYNAMIC: 1,

  /** STATIC */
  STATIC: 2,

  /** KINEMATIC */
  KINEMATIC: 4
};
/**
 * BodyType
 */

/**
 * BODY_SLEEP_STATES
 */
const BODY_SLEEP_STATES = {
  /** AWAKE */
  AWAKE: 0,

  /** SLEEPY */
  SLEEPY: 1,

  /** SLEEPING */
  SLEEPING: 2
};
/**
 * BodySleepState
 */

/**
 * Base class for all body types.
 * @example
 *     const shape = new CANNON.Sphere(1)
 *     const body = new CANNON.Body({
 *       mass: 1,
 *       shape,
 *     })
 *     world.addBody(body)
 */
class Body extends EventTarget {
  /**
   * Dispatched after two bodies collide. This event is dispatched on each
   * of the two bodies involved in the collision.
   * @event collide
   * @param body The body that was involved in the collision.
   * @param contact The details of the collision.
   */

  /**
   * A dynamic body is fully simulated. Can be moved manually by the user, but normally they move according to forces. A dynamic body can collide with all body types. A dynamic body always has finite, non-zero mass.
   */

  /**
   * A static body does not move during simulation and behaves as if it has infinite mass. Static bodies can be moved manually by setting the position of the body. The velocity of a static body is always zero. Static bodies do not collide with other static or kinematic bodies.
   */

  /**
   * A kinematic body moves under simulation according to its velocity. They do not respond to forces. They can be moved manually, but normally a kinematic body is moved by setting its velocity. A kinematic body behaves as if it has infinite mass. Kinematic bodies do not collide with other static or kinematic bodies.
   */

  /**
   * AWAKE
   */

  /**
   * SLEEPY
   */

  /**
   * SLEEPING
   */

  /**
   * Dispatched after a sleeping body has woken up.
   * @event wakeup
   */

  /**
   * Dispatched after a body has gone in to the sleepy state.
   * @event sleepy
   */

  /**
   * Dispatched after a body has fallen asleep.
   * @event sleep
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    super();
    this.id = Body.idCounter++;
    this.index = -1;
    this.world = null;
    this.vlambda = new Vec3();
    this.collisionFilterGroup = typeof options.collisionFilterGroup === 'number' ? options.collisionFilterGroup : 1;
    this.collisionFilterMask = typeof options.collisionFilterMask === 'number' ? options.collisionFilterMask : -1;
    this.collisionResponse = typeof options.collisionResponse === 'boolean' ? options.collisionResponse : true;
    this.position = new Vec3();
    this.previousPosition = new Vec3();
    this.interpolatedPosition = new Vec3();
    this.initPosition = new Vec3();

    if (options.position) {
      this.position.copy(options.position);
      this.previousPosition.copy(options.position);
      this.interpolatedPosition.copy(options.position);
      this.initPosition.copy(options.position);
    }

    this.velocity = new Vec3();

    if (options.velocity) {
      this.velocity.copy(options.velocity);
    }

    this.initVelocity = new Vec3();
    this.force = new Vec3();
    const mass = typeof options.mass === 'number' ? options.mass : 0;
    this.mass = mass;
    this.invMass = mass > 0 ? 1.0 / mass : 0;
    this.material = options.material || null;
    this.linearDamping = typeof options.linearDamping === 'number' ? options.linearDamping : 0.01;
    this.type = mass <= 0.0 ? Body.STATIC : Body.DYNAMIC;

    if (typeof options.type === typeof Body.STATIC) {
      this.type = options.type;
    }

    this.allowSleep = typeof options.allowSleep !== 'undefined' ? options.allowSleep : true;
    this.sleepState = Body.AWAKE;
    this.sleepSpeedLimit = typeof options.sleepSpeedLimit !== 'undefined' ? options.sleepSpeedLimit : 0.1;
    this.sleepTimeLimit = typeof options.sleepTimeLimit !== 'undefined' ? options.sleepTimeLimit : 1;
    this.timeLastSleepy = 0;
    this.wakeUpAfterNarrowphase = false;
    this.torque = new Vec3();
    this.quaternion = new Quaternion();
    this.initQuaternion = new Quaternion();
    this.previousQuaternion = new Quaternion();
    this.interpolatedQuaternion = new Quaternion();

    if (options.quaternion) {
      this.quaternion.copy(options.quaternion);
      this.initQuaternion.copy(options.quaternion);
      this.previousQuaternion.copy(options.quaternion);
      this.interpolatedQuaternion.copy(options.quaternion);
    }

    this.angularVelocity = new Vec3();

    if (options.angularVelocity) {
      this.angularVelocity.copy(options.angularVelocity);
    }

    this.initAngularVelocity = new Vec3();
    this.shapes = [];
    this.shapeOffsets = [];
    this.shapeOrientations = [];
    this.inertia = new Vec3();
    this.invInertia = new Vec3();
    this.invInertiaWorld = new Mat3();
    this.invMassSolve = 0;
    this.invInertiaSolve = new Vec3();
    this.invInertiaWorldSolve = new Mat3();
    this.fixedRotation = typeof options.fixedRotation !== 'undefined' ? options.fixedRotation : false;
    this.angularDamping = typeof options.angularDamping !== 'undefined' ? options.angularDamping : 0.01;
    this.linearFactor = new Vec3(1, 1, 1);

    if (options.linearFactor) {
      this.linearFactor.copy(options.linearFactor);
    }

    this.angularFactor = new Vec3(1, 1, 1);

    if (options.angularFactor) {
      this.angularFactor.copy(options.angularFactor);
    }

    this.aabb = new AABB();
    this.aabbNeedsUpdate = true;
    this.boundingRadius = 0;
    this.wlambda = new Vec3();
    this.isTrigger = Boolean(options.isTrigger);

    if (options.shape) {
      this.addShape(options.shape);
    }

    this.updateMassProperties();
  }
  /**
   * Wake the body up.
   */


  wakeUp() {
    const prevState = this.sleepState;
    this.sleepState = Body.AWAKE;
    this.wakeUpAfterNarrowphase = false;

    if (prevState === Body.SLEEPING) {
      this.dispatchEvent(Body.wakeupEvent);
    }
  }
  /**
   * Force body sleep
   */


  sleep() {
    this.sleepState = Body.SLEEPING;
    this.velocity.set(0, 0, 0);
    this.angularVelocity.set(0, 0, 0);
    this.wakeUpAfterNarrowphase = false;
  }
  /**
   * Called every timestep to update internal sleep timer and change sleep state if needed.
   * @param time The world time in seconds
   */


  sleepTick(time) {
    if (this.allowSleep) {
      const sleepState = this.sleepState;
      const speedSquared = this.velocity.lengthSquared() + this.angularVelocity.lengthSquared();
      const speedLimitSquared = this.sleepSpeedLimit ** 2;

      if (sleepState === Body.AWAKE && speedSquared < speedLimitSquared) {
        this.sleepState = Body.SLEEPY; // Sleepy

        this.timeLastSleepy = time;
        this.dispatchEvent(Body.sleepyEvent);
      } else if (sleepState === Body.SLEEPY && speedSquared > speedLimitSquared) {
        this.wakeUp(); // Wake up
      } else if (sleepState === Body.SLEEPY && time - this.timeLastSleepy > this.sleepTimeLimit) {
        this.sleep(); // Sleeping

        this.dispatchEvent(Body.sleepEvent);
      }
    }
  }
  /**
   * If the body is sleeping, it should be immovable / have infinite mass during solve. We solve it by having a separate "solve mass".
   */


  updateSolveMassProperties() {
    if (this.sleepState === Body.SLEEPING || this.type === Body.KINEMATIC) {
      this.invMassSolve = 0;
      this.invInertiaSolve.setZero();
      this.invInertiaWorldSolve.setZero();
    } else {
      this.invMassSolve = this.invMass;
      this.invInertiaSolve.copy(this.invInertia);
      this.invInertiaWorldSolve.copy(this.invInertiaWorld);
    }
  }
  /**
   * Convert a world point to local body frame.
   */


  pointToLocalFrame(worldPoint, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    worldPoint.vsub(this.position, result);
    this.quaternion.conjugate().vmult(result, result);
    return result;
  }
  /**
   * Convert a world vector to local body frame.
   */


  vectorToLocalFrame(worldVector, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    this.quaternion.conjugate().vmult(worldVector, result);
    return result;
  }
  /**
   * Convert a local body point to world frame.
   */


  pointToWorldFrame(localPoint, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    this.quaternion.vmult(localPoint, result);
    result.vadd(this.position, result);
    return result;
  }
  /**
   * Convert a local body point to world frame.
   */


  vectorToWorldFrame(localVector, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    this.quaternion.vmult(localVector, result);
    return result;
  }
  /**
   * Add a shape to the body with a local offset and orientation.
   * @return The body object, for chainability.
   */


  addShape(shape, _offset, _orientation) {
    const offset = new Vec3();
    const orientation = new Quaternion();

    if (_offset) {
      offset.copy(_offset);
    }

    if (_orientation) {
      orientation.copy(_orientation);
    }

    this.shapes.push(shape);
    this.shapeOffsets.push(offset);
    this.shapeOrientations.push(orientation);
    this.updateMassProperties();
    this.updateBoundingRadius();
    this.aabbNeedsUpdate = true;
    shape.body = this;
    return this;
  }
  /**
   * Remove a shape from the body.
   * @return The body object, for chainability.
   */


  removeShape(shape) {
    const index = this.shapes.indexOf(shape);

    if (index === -1) {
      console.warn('Shape does not belong to the body');
      return this;
    }

    this.shapes.splice(index, 1);
    this.shapeOffsets.splice(index, 1);
    this.shapeOrientations.splice(index, 1);
    this.updateMassProperties();
    this.updateBoundingRadius();
    this.aabbNeedsUpdate = true;
    shape.body = null;
    return this;
  }
  /**
   * Update the bounding radius of the body. Should be done if any of the shapes are changed.
   */


  updateBoundingRadius() {
    const shapes = this.shapes;
    const shapeOffsets = this.shapeOffsets;
    const N = shapes.length;
    let radius = 0;

    for (let i = 0; i !== N; i++) {
      const shape = shapes[i];
      shape.updateBoundingSphereRadius();
      const offset = shapeOffsets[i].length();
      const r = shape.boundingSphereRadius;

      if (offset + r > radius) {
        radius = offset + r;
      }
    }

    this.boundingRadius = radius;
  }
  /**
   * Updates the .aabb
   */


  updateAABB() {
    const shapes = this.shapes;
    const shapeOffsets = this.shapeOffsets;
    const shapeOrientations = this.shapeOrientations;
    const N = shapes.length;
    const offset = tmpVec;
    const orientation = tmpQuat;
    const bodyQuat = this.quaternion;
    const aabb = this.aabb;
    const shapeAABB = updateAABB_shapeAABB;

    for (let i = 0; i !== N; i++) {
      const shape = shapes[i]; // Get shape world position

      bodyQuat.vmult(shapeOffsets[i], offset);
      offset.vadd(this.position, offset); // Get shape world quaternion

      bodyQuat.mult(shapeOrientations[i], orientation); // Get shape AABB

      shape.calculateWorldAABB(offset, orientation, shapeAABB.lowerBound, shapeAABB.upperBound);

      if (i === 0) {
        aabb.copy(shapeAABB);
      } else {
        aabb.extend(shapeAABB);
      }
    }

    this.aabbNeedsUpdate = false;
  }
  /**
   * Update `.inertiaWorld` and `.invInertiaWorld`
   */


  updateInertiaWorld(force) {
    const I = this.invInertia;

    if (I.x === I.y && I.y === I.z && !force) ; else {
      const m1 = uiw_m1;
      const m2 = uiw_m2;
      uiw_m3;
      m1.setRotationFromQuaternion(this.quaternion);
      m1.transpose(m2);
      m1.scale(I, m1);
      m1.mmult(m2, this.invInertiaWorld);
    }
  }
  /**
   * Apply force to a point of the body. This could for example be a point on the Body surface.
   * Applying force this way will add to Body.force and Body.torque.
   * @param force The amount of force to add.
   * @param relativePoint A point relative to the center of mass to apply the force on.
   */


  applyForce(force, relativePoint) {
    if (relativePoint === void 0) {
      relativePoint = new Vec3();
    }

    // Needed?
    if (this.type !== Body.DYNAMIC) {
      return;
    }

    if (this.sleepState === Body.SLEEPING) {
      this.wakeUp();
    } // Compute produced rotational force


    const rotForce = Body_applyForce_rotForce;
    relativePoint.cross(force, rotForce); // Add linear force

    this.force.vadd(force, this.force); // Add rotational force

    this.torque.vadd(rotForce, this.torque);
  }
  /**
   * Apply force to a local point in the body.
   * @param force The force vector to apply, defined locally in the body frame.
   * @param localPoint A local point in the body to apply the force on.
   */


  applyLocalForce(localForce, localPoint) {
    if (localPoint === void 0) {
      localPoint = new Vec3();
    }

    if (this.type !== Body.DYNAMIC) {
      return;
    }

    const worldForce = Body_applyLocalForce_worldForce;
    const relativePointWorld = Body_applyLocalForce_relativePointWorld; // Transform the force vector to world space

    this.vectorToWorldFrame(localForce, worldForce);
    this.vectorToWorldFrame(localPoint, relativePointWorld);
    this.applyForce(worldForce, relativePointWorld);
  }
  /**
   * Apply torque to the body.
   * @param torque The amount of torque to add.
   */


  applyTorque(torque) {
    if (this.type !== Body.DYNAMIC) {
      return;
    }

    if (this.sleepState === Body.SLEEPING) {
      this.wakeUp();
    } // Add rotational force


    this.torque.vadd(torque, this.torque);
  }
  /**
   * Apply impulse to a point of the body. This could for example be a point on the Body surface.
   * An impulse is a force added to a body during a short period of time (impulse = force * time).
   * Impulses will be added to Body.velocity and Body.angularVelocity.
   * @param impulse The amount of impulse to add.
   * @param relativePoint A point relative to the center of mass to apply the force on.
   */


  applyImpulse(impulse, relativePoint) {
    if (relativePoint === void 0) {
      relativePoint = new Vec3();
    }

    if (this.type !== Body.DYNAMIC) {
      return;
    }

    if (this.sleepState === Body.SLEEPING) {
      this.wakeUp();
    } // Compute point position relative to the body center


    const r = relativePoint; // Compute produced central impulse velocity

    const velo = Body_applyImpulse_velo;
    velo.copy(impulse);
    velo.scale(this.invMass, velo); // Add linear impulse

    this.velocity.vadd(velo, this.velocity); // Compute produced rotational impulse velocity

    const rotVelo = Body_applyImpulse_rotVelo;
    r.cross(impulse, rotVelo);
    /*
     rotVelo.x *= this.invInertia.x;
     rotVelo.y *= this.invInertia.y;
     rotVelo.z *= this.invInertia.z;
     */

    this.invInertiaWorld.vmult(rotVelo, rotVelo); // Add rotational Impulse

    this.angularVelocity.vadd(rotVelo, this.angularVelocity);
  }
  /**
   * Apply locally-defined impulse to a local point in the body.
   * @param force The force vector to apply, defined locally in the body frame.
   * @param localPoint A local point in the body to apply the force on.
   */


  applyLocalImpulse(localImpulse, localPoint) {
    if (localPoint === void 0) {
      localPoint = new Vec3();
    }

    if (this.type !== Body.DYNAMIC) {
      return;
    }

    const worldImpulse = Body_applyLocalImpulse_worldImpulse;
    const relativePointWorld = Body_applyLocalImpulse_relativePoint; // Transform the force vector to world space

    this.vectorToWorldFrame(localImpulse, worldImpulse);
    this.vectorToWorldFrame(localPoint, relativePointWorld);
    this.applyImpulse(worldImpulse, relativePointWorld);
  }
  /**
   * Should be called whenever you change the body shape or mass.
   */


  updateMassProperties() {
    const halfExtents = Body_updateMassProperties_halfExtents;
    this.invMass = this.mass > 0 ? 1.0 / this.mass : 0;
    const I = this.inertia;
    const fixed = this.fixedRotation; // Approximate with AABB box

    this.updateAABB();
    halfExtents.set((this.aabb.upperBound.x - this.aabb.lowerBound.x) / 2, (this.aabb.upperBound.y - this.aabb.lowerBound.y) / 2, (this.aabb.upperBound.z - this.aabb.lowerBound.z) / 2);
    Box.calculateInertia(halfExtents, this.mass, I);
    this.invInertia.set(I.x > 0 && !fixed ? 1.0 / I.x : 0, I.y > 0 && !fixed ? 1.0 / I.y : 0, I.z > 0 && !fixed ? 1.0 / I.z : 0);
    this.updateInertiaWorld(true);
  }
  /**
   * Get world velocity of a point in the body.
   * @param worldPoint
   * @param result
   * @return The result vector.
   */


  getVelocityAtWorldPoint(worldPoint, result) {
    const r = new Vec3();
    worldPoint.vsub(this.position, r);
    this.angularVelocity.cross(r, result);
    this.velocity.vadd(result, result);
    return result;
  }
  /**
   * Move the body forward in time.
   * @param dt Time step
   * @param quatNormalize Set to true to normalize the body quaternion
   * @param quatNormalizeFast If the quaternion should be normalized using "fast" quaternion normalization
   */


  integrate(dt, quatNormalize, quatNormalizeFast) {
    // Save previous position
    this.previousPosition.copy(this.position);
    this.previousQuaternion.copy(this.quaternion);

    if (!(this.type === Body.DYNAMIC || this.type === Body.KINEMATIC) || this.sleepState === Body.SLEEPING) {
      // Only for dynamic
      return;
    }

    const velo = this.velocity;
    const angularVelo = this.angularVelocity;
    const pos = this.position;
    const force = this.force;
    const torque = this.torque;
    const quat = this.quaternion;
    const invMass = this.invMass;
    const invInertia = this.invInertiaWorld;
    const linearFactor = this.linearFactor;
    const iMdt = invMass * dt;
    velo.x += force.x * iMdt * linearFactor.x;
    velo.y += force.y * iMdt * linearFactor.y;
    velo.z += force.z * iMdt * linearFactor.z;
    const e = invInertia.elements;
    const angularFactor = this.angularFactor;
    const tx = torque.x * angularFactor.x;
    const ty = torque.y * angularFactor.y;
    const tz = torque.z * angularFactor.z;
    angularVelo.x += dt * (e[0] * tx + e[1] * ty + e[2] * tz);
    angularVelo.y += dt * (e[3] * tx + e[4] * ty + e[5] * tz);
    angularVelo.z += dt * (e[6] * tx + e[7] * ty + e[8] * tz); // Use new velocity  - leap frog

    pos.x += velo.x * dt;
    pos.y += velo.y * dt;
    pos.z += velo.z * dt;
    quat.integrate(this.angularVelocity, dt, this.angularFactor, quat);

    if (quatNormalize) {
      if (quatNormalizeFast) {
        quat.normalizeFast();
      } else {
        quat.normalize();
      }
    }

    this.aabbNeedsUpdate = true; // Update world inertia

    this.updateInertiaWorld();
  }

}
Body.idCounter = 0;
Body.COLLIDE_EVENT_NAME = 'collide';
Body.DYNAMIC = BODY_TYPES.DYNAMIC;
Body.STATIC = BODY_TYPES.STATIC;
Body.KINEMATIC = BODY_TYPES.KINEMATIC;
Body.AWAKE = BODY_SLEEP_STATES.AWAKE;
Body.SLEEPY = BODY_SLEEP_STATES.SLEEPY;
Body.SLEEPING = BODY_SLEEP_STATES.SLEEPING;
Body.wakeupEvent = {
  type: 'wakeup'
};
Body.sleepyEvent = {
  type: 'sleepy'
};
Body.sleepEvent = {
  type: 'sleep'
};
const tmpVec = new Vec3();
const tmpQuat = new Quaternion();
const updateAABB_shapeAABB = new AABB();
const uiw_m1 = new Mat3();
const uiw_m2 = new Mat3();
const uiw_m3 = new Mat3();
const Body_applyForce_rotForce = new Vec3();
const Body_applyLocalForce_worldForce = new Vec3();
const Body_applyLocalForce_relativePointWorld = new Vec3();
const Body_applyImpulse_velo = new Vec3();
const Body_applyImpulse_rotVelo = new Vec3();
const Body_applyLocalImpulse_worldImpulse = new Vec3();
const Body_applyLocalImpulse_relativePoint = new Vec3();
const Body_updateMassProperties_halfExtents = new Vec3();

/**
 * Base class for broadphase implementations
 * @author schteppe
 */
class Broadphase {
  /**
   * The world to search for collisions in.
   */

  /**
   * If set to true, the broadphase uses bounding boxes for intersection tests, else it uses bounding spheres.
   */

  /**
   * Set to true if the objects in the world moved.
   */
  constructor() {
    this.world = null;
    this.useBoundingBoxes = false;
    this.dirty = true;
  }
  /**
   * Get the collision pairs from the world
   * @param world The world to search in
   * @param p1 Empty array to be filled with body objects
   * @param p2 Empty array to be filled with body objects
   */


  collisionPairs(world, p1, p2) {
    throw new Error('collisionPairs not implemented for this BroadPhase class!');
  }
  /**
   * Check if a body pair needs to be intersection tested at all.
   */


  needBroadphaseCollision(bodyA, bodyB) {
    // Check collision filter masks
    if ((bodyA.collisionFilterGroup & bodyB.collisionFilterMask) === 0 || (bodyB.collisionFilterGroup & bodyA.collisionFilterMask) === 0) {
      return false;
    } // Check types


    if (((bodyA.type & Body.STATIC) !== 0 || bodyA.sleepState === Body.SLEEPING) && ((bodyB.type & Body.STATIC) !== 0 || bodyB.sleepState === Body.SLEEPING)) {
      // Both bodies are static or sleeping. Skip.
      return false;
    }

    return true;
  }
  /**
   * Check if the bounding volumes of two bodies intersect.
   */


  intersectionTest(bodyA, bodyB, pairs1, pairs2) {
    if (this.useBoundingBoxes) {
      this.doBoundingBoxBroadphase(bodyA, bodyB, pairs1, pairs2);
    } else {
      this.doBoundingSphereBroadphase(bodyA, bodyB, pairs1, pairs2);
    }
  }
  /**
   * Check if the bounding spheres of two bodies are intersecting.
   * @param pairs1 bodyA is appended to this array if intersection
   * @param pairs2 bodyB is appended to this array if intersection
   */


  doBoundingSphereBroadphase(bodyA, bodyB, pairs1, pairs2) {
    const r = Broadphase_collisionPairs_r;
    bodyB.position.vsub(bodyA.position, r);
    const boundingRadiusSum2 = (bodyA.boundingRadius + bodyB.boundingRadius) ** 2;
    const norm2 = r.lengthSquared();

    if (norm2 < boundingRadiusSum2) {
      pairs1.push(bodyA);
      pairs2.push(bodyB);
    }
  }
  /**
   * Check if the bounding boxes of two bodies are intersecting.
   */


  doBoundingBoxBroadphase(bodyA, bodyB, pairs1, pairs2) {
    if (bodyA.aabbNeedsUpdate) {
      bodyA.updateAABB();
    }

    if (bodyB.aabbNeedsUpdate) {
      bodyB.updateAABB();
    } // Check AABB / AABB


    if (bodyA.aabb.overlaps(bodyB.aabb)) {
      pairs1.push(bodyA);
      pairs2.push(bodyB);
    }
  }
  /**
   * Removes duplicate pairs from the pair arrays.
   */


  makePairsUnique(pairs1, pairs2) {
    const t = Broadphase_makePairsUnique_temp;
    const p1 = Broadphase_makePairsUnique_p1;
    const p2 = Broadphase_makePairsUnique_p2;
    const N = pairs1.length;

    for (let i = 0; i !== N; i++) {
      p1[i] = pairs1[i];
      p2[i] = pairs2[i];
    }

    pairs1.length = 0;
    pairs2.length = 0;

    for (let i = 0; i !== N; i++) {
      const id1 = p1[i].id;
      const id2 = p2[i].id;
      const key = id1 < id2 ? `${id1},${id2}` : `${id2},${id1}`;
      t[key] = i;
      t.keys.push(key);
    }

    for (let i = 0; i !== t.keys.length; i++) {
      const key = t.keys.pop();
      const pairIndex = t[key];
      pairs1.push(p1[pairIndex]);
      pairs2.push(p2[pairIndex]);
      delete t[key];
    }
  }
  /**
   * To be implemented by subcasses
   */


  setWorld(world) {}
  /**
   * Check if the bounding spheres of two bodies overlap.
   */


  static boundingSphereCheck(bodyA, bodyB) {
    const dist = new Vec3(); // bsc_dist;

    bodyA.position.vsub(bodyB.position, dist);
    const sa = bodyA.shapes[0];
    const sb = bodyB.shapes[0];
    return Math.pow(sa.boundingSphereRadius + sb.boundingSphereRadius, 2) > dist.lengthSquared();
  }
  /**
   * Returns all the bodies within the AABB.
   */


  aabbQuery(world, aabb, result) {
    console.warn('.aabbQuery is not implemented in this Broadphase subclass.');
    return [];
  }

} // Temp objects

const Broadphase_collisionPairs_r = new Vec3();
new Vec3();
new Quaternion();
new Vec3();
const Broadphase_makePairsUnique_temp = {
  keys: []
};
const Broadphase_makePairsUnique_p1 = [];
const Broadphase_makePairsUnique_p2 = [];
new Vec3();

/**
 * Axis aligned uniform grid broadphase.
 * @todo Needs support for more than just planes and spheres.
 */
class GridBroadphase extends Broadphase {
  /**
   * Number of boxes along x
   */

  /**
   * Number of boxes along y
   */

  /**
   * Number of boxes along z
   */

  /**
   * aabbMin
   */

  /**
   * aabbMax
   */

  /**
   * bins
   */

  /**
   * binLengths
   */

  /**
   * @param nx Number of boxes along x.
   * @param ny Number of boxes along y.
   * @param nz Number of boxes along z.
   */
  constructor(aabbMin, aabbMax, nx, ny, nz) {
    if (aabbMin === void 0) {
      aabbMin = new Vec3(100, 100, 100);
    }

    if (aabbMax === void 0) {
      aabbMax = new Vec3(-100, -100, -100);
    }

    if (nx === void 0) {
      nx = 10;
    }

    if (ny === void 0) {
      ny = 10;
    }

    if (nz === void 0) {
      nz = 10;
    }

    super();
    this.nx = nx;
    this.ny = ny;
    this.nz = nz;
    this.aabbMin = aabbMin;
    this.aabbMax = aabbMax;
    const nbins = this.nx * this.ny * this.nz;

    if (nbins <= 0) {
      throw "GridBroadphase: Each dimension's n must be >0";
    }

    this.bins = [];
    this.binLengths = []; // Rather than continually resizing arrays (thrashing the memory), just record length and allow them to grow

    this.bins.length = nbins;
    this.binLengths.length = nbins;

    for (let i = 0; i < nbins; i++) {
      this.bins[i] = [];
      this.binLengths[i] = 0;
    }
  }
  /**
   * Get all the collision pairs in the physics world
   */


  collisionPairs(world, pairs1, pairs2) {
    const N = world.bodies.length;
    const bodies = world.bodies;
    const max = this.aabbMax;
    const min = this.aabbMin;
    const nx = this.nx;
    const ny = this.ny;
    const nz = this.nz;
    const xstep = ny * nz;
    const ystep = nz;
    const zstep = 1;
    const xmax = max.x;
    const ymax = max.y;
    const zmax = max.z;
    const xmin = min.x;
    const ymin = min.y;
    const zmin = min.z;
    const xmult = nx / (xmax - xmin);
    const ymult = ny / (ymax - ymin);
    const zmult = nz / (zmax - zmin);
    const binsizeX = (xmax - xmin) / nx;
    const binsizeY = (ymax - ymin) / ny;
    const binsizeZ = (zmax - zmin) / nz;
    const binRadius = Math.sqrt(binsizeX * binsizeX + binsizeY * binsizeY + binsizeZ * binsizeZ) * 0.5;
    const types = Shape.types;
    const SPHERE = types.SPHERE;
    const PLANE = types.PLANE;
    types.BOX;
    types.COMPOUND;
    types.CONVEXPOLYHEDRON;
    const bins = this.bins;
    const binLengths = this.binLengths;
    const Nbins = this.bins.length; // Reset bins

    for (let i = 0; i !== Nbins; i++) {
      binLengths[i] = 0;
    }

    const ceil = Math.ceil;

    function addBoxToBins(x0, y0, z0, x1, y1, z1, bi) {
      let xoff0 = (x0 - xmin) * xmult | 0;
      let yoff0 = (y0 - ymin) * ymult | 0;
      let zoff0 = (z0 - zmin) * zmult | 0;
      let xoff1 = ceil((x1 - xmin) * xmult);
      let yoff1 = ceil((y1 - ymin) * ymult);
      let zoff1 = ceil((z1 - zmin) * zmult);

      if (xoff0 < 0) {
        xoff0 = 0;
      } else if (xoff0 >= nx) {
        xoff0 = nx - 1;
      }

      if (yoff0 < 0) {
        yoff0 = 0;
      } else if (yoff0 >= ny) {
        yoff0 = ny - 1;
      }

      if (zoff0 < 0) {
        zoff0 = 0;
      } else if (zoff0 >= nz) {
        zoff0 = nz - 1;
      }

      if (xoff1 < 0) {
        xoff1 = 0;
      } else if (xoff1 >= nx) {
        xoff1 = nx - 1;
      }

      if (yoff1 < 0) {
        yoff1 = 0;
      } else if (yoff1 >= ny) {
        yoff1 = ny - 1;
      }

      if (zoff1 < 0) {
        zoff1 = 0;
      } else if (zoff1 >= nz) {
        zoff1 = nz - 1;
      }

      xoff0 *= xstep;
      yoff0 *= ystep;
      zoff0 *= zstep;
      xoff1 *= xstep;
      yoff1 *= ystep;
      zoff1 *= zstep;

      for (let xoff = xoff0; xoff <= xoff1; xoff += xstep) {
        for (let yoff = yoff0; yoff <= yoff1; yoff += ystep) {
          for (let zoff = zoff0; zoff <= zoff1; zoff += zstep) {
            const idx = xoff + yoff + zoff;
            bins[idx][binLengths[idx]++] = bi;
          }
        }
      }
    } // Put all bodies into the bins


    for (let i = 0; i !== N; i++) {
      const bi = bodies[i];
      const si = bi.shapes[0];

      switch (si.type) {
        case SPHERE:
          {
            const shape = si; // Put in bin
            // check if overlap with other bins

            const x = bi.position.x;
            const y = bi.position.y;
            const z = bi.position.z;
            const r = shape.radius;
            addBoxToBins(x - r, y - r, z - r, x + r, y + r, z + r, bi);
            break;
          }

        case PLANE:
          {
            const shape = si;

            if (shape.worldNormalNeedsUpdate) {
              shape.computeWorldNormal(bi.quaternion);
            }

            const planeNormal = shape.worldNormal; //Relative position from origin of plane object to the first bin
            //Incremented as we iterate through the bins

            const xreset = xmin + binsizeX * 0.5 - bi.position.x;
            const yreset = ymin + binsizeY * 0.5 - bi.position.y;
            const zreset = zmin + binsizeZ * 0.5 - bi.position.z;
            const d = GridBroadphase_collisionPairs_d;
            d.set(xreset, yreset, zreset);

            for (let xi = 0, xoff = 0; xi !== nx; xi++, xoff += xstep, d.y = yreset, d.x += binsizeX) {
              for (let yi = 0, yoff = 0; yi !== ny; yi++, yoff += ystep, d.z = zreset, d.y += binsizeY) {
                for (let zi = 0, zoff = 0; zi !== nz; zi++, zoff += zstep, d.z += binsizeZ) {
                  if (d.dot(planeNormal) < binRadius) {
                    const idx = xoff + yoff + zoff;
                    bins[idx][binLengths[idx]++] = bi;
                  }
                }
              }
            }

            break;
          }

        default:
          {
            if (bi.aabbNeedsUpdate) {
              bi.updateAABB();
            }

            addBoxToBins(bi.aabb.lowerBound.x, bi.aabb.lowerBound.y, bi.aabb.lowerBound.z, bi.aabb.upperBound.x, bi.aabb.upperBound.y, bi.aabb.upperBound.z, bi);
            break;
          }
      }
    } // Check each bin


    for (let i = 0; i !== Nbins; i++) {
      const binLength = binLengths[i]; //Skip bins with no potential collisions

      if (binLength > 1) {
        const bin = bins[i]; // Do N^2 broadphase inside

        for (let xi = 0; xi !== binLength; xi++) {
          const bi = bin[xi];

          for (let yi = 0; yi !== xi; yi++) {
            const bj = bin[yi];

            if (this.needBroadphaseCollision(bi, bj)) {
              this.intersectionTest(bi, bj, pairs1, pairs2);
            }
          }
        }
      }
    } //	for (let zi = 0, zoff=0; zi < nz; zi++, zoff+= zstep) {
    //		console.log("layer "+zi);
    //		for (let yi = 0, yoff=0; yi < ny; yi++, yoff += ystep) {
    //			const row = '';
    //			for (let xi = 0, xoff=0; xi < nx; xi++, xoff += xstep) {
    //				const idx = xoff + yoff + zoff;
    //				row += ' ' + binLengths[idx];
    //			}
    //			console.log(row);
    //		}
    //	}


    this.makePairsUnique(pairs1, pairs2);
  }

}
const GridBroadphase_collisionPairs_d = new Vec3();
new Vec3();

/**
 * Naive broadphase implementation, used in lack of better ones.
 *
 * The naive broadphase looks at all possible pairs without restriction, therefore it has complexity N^2 _(which is bad)_
 */
class NaiveBroadphase extends Broadphase {
  /**
   * @todo Remove useless constructor
   */
  constructor() {
    super();
  }
  /**
   * Get all the collision pairs in the physics world
   */


  collisionPairs(world, pairs1, pairs2) {
    const bodies = world.bodies;
    const n = bodies.length;
    let bi;
    let bj; // Naive N^2 ftw!

    for (let i = 0; i !== n; i++) {
      for (let j = 0; j !== i; j++) {
        bi = bodies[i];
        bj = bodies[j];

        if (!this.needBroadphaseCollision(bi, bj)) {
          continue;
        }

        this.intersectionTest(bi, bj, pairs1, pairs2);
      }
    }
  }
  /**
   * Returns all the bodies within an AABB.
   * @param result An array to store resulting bodies in.
   */


  aabbQuery(world, aabb, result) {
    if (result === void 0) {
      result = [];
    }

    for (let i = 0; i < world.bodies.length; i++) {
      const b = world.bodies[i];

      if (b.aabbNeedsUpdate) {
        b.updateAABB();
      } // Ugly hack until Body gets aabb


      if (b.aabb.overlaps(aabb)) {
        result.push(b);
      }
    }

    return result;
  }

}

/**
 * Storage for Ray casting data
 */
class RaycastResult {
  /**
   * rayFromWorld
   */

  /**
   * rayToWorld
   */

  /**
   * hitNormalWorld
   */

  /**
   * hitPointWorld
   */

  /**
   * hasHit
   */

  /**
   * shape
   */

  /**
   * body
   */

  /**
   * The index of the hit triangle, if the hit shape was a trimesh
   */

  /**
   * Distance to the hit. Will be set to -1 if there was no hit
   */

  /**
   * If the ray should stop traversing the bodies
   */
  constructor() {
    this.rayFromWorld = new Vec3();
    this.rayToWorld = new Vec3();
    this.hitNormalWorld = new Vec3();
    this.hitPointWorld = new Vec3();
    this.hasHit = false;
    this.shape = null;
    this.body = null;
    this.hitFaceIndex = -1;
    this.distance = -1;
    this.shouldStop = false;
  }
  /**
   * Reset all result data.
   */


  reset() {
    this.rayFromWorld.setZero();
    this.rayToWorld.setZero();
    this.hitNormalWorld.setZero();
    this.hitPointWorld.setZero();
    this.hasHit = false;
    this.shape = null;
    this.body = null;
    this.hitFaceIndex = -1;
    this.distance = -1;
    this.shouldStop = false;
  }
  /**
   * abort
   */


  abort() {
    this.shouldStop = true;
  }
  /**
   * Set result data.
   */


  set(rayFromWorld, rayToWorld, hitNormalWorld, hitPointWorld, shape, body, distance) {
    this.rayFromWorld.copy(rayFromWorld);
    this.rayToWorld.copy(rayToWorld);
    this.hitNormalWorld.copy(hitNormalWorld);
    this.hitPointWorld.copy(hitPointWorld);
    this.shape = shape;
    this.body = body;
    this.distance = distance;
  }

}

let _Shape$types$SPHERE, _Shape$types$PLANE, _Shape$types$BOX, _Shape$types$CYLINDER, _Shape$types$CONVEXPO, _Shape$types$HEIGHTFI, _Shape$types$TRIMESH;

/**
 * RAY_MODES
 */
const RAY_MODES = {
  /** CLOSEST */
  CLOSEST: 1,

  /** ANY */
  ANY: 2,

  /** ALL */
  ALL: 4
};
/**
 * RayMode
 */

_Shape$types$SPHERE = Shape.types.SPHERE;
_Shape$types$PLANE = Shape.types.PLANE;
_Shape$types$BOX = Shape.types.BOX;
_Shape$types$CYLINDER = Shape.types.CYLINDER;
_Shape$types$CONVEXPO = Shape.types.CONVEXPOLYHEDRON;
_Shape$types$HEIGHTFI = Shape.types.HEIGHTFIELD;
_Shape$types$TRIMESH = Shape.types.TRIMESH;

/**
 * A line in 3D space that intersects bodies and return points.
 */
class Ray {
  /**
   * from
   */

  /**
   * to
   */

  /**
   * direction
   */

  /**
   * The precision of the ray. Used when checking parallelity etc.
   * @default 0.0001
   */

  /**
   * Set to `false` if you don't want the Ray to take `collisionResponse` flags into account on bodies and shapes.
   * @default true
   */

  /**
   * If set to `true`, the ray skips any hits with normal.dot(rayDirection) < 0.
   * @default false
   */

  /**
   * collisionFilterMask
   * @default -1
   */

  /**
   * collisionFilterGroup
   * @default -1
   */

  /**
   * The intersection mode. Should be Ray.ANY, Ray.ALL or Ray.CLOSEST.
   * @default RAY.ANY
   */

  /**
   * Current result object.
   */

  /**
   * Will be set to `true` during intersectWorld() if the ray hit anything.
   */

  /**
   * User-provided result callback. Will be used if mode is Ray.ALL.
   */

  /**
   * CLOSEST
   */

  /**
   * ANY
   */

  /**
   * ALL
   */
  get [_Shape$types$SPHERE]() {
    return this._intersectSphere;
  }

  get [_Shape$types$PLANE]() {
    return this._intersectPlane;
  }

  get [_Shape$types$BOX]() {
    return this._intersectBox;
  }

  get [_Shape$types$CYLINDER]() {
    return this._intersectConvex;
  }

  get [_Shape$types$CONVEXPO]() {
    return this._intersectConvex;
  }

  get [_Shape$types$HEIGHTFI]() {
    return this._intersectHeightfield;
  }

  get [_Shape$types$TRIMESH]() {
    return this._intersectTrimesh;
  }

  constructor(from, to) {
    if (from === void 0) {
      from = new Vec3();
    }

    if (to === void 0) {
      to = new Vec3();
    }

    this.from = from.clone();
    this.to = to.clone();
    this.direction = new Vec3();
    this.precision = 0.0001;
    this.checkCollisionResponse = true;
    this.skipBackfaces = false;
    this.collisionFilterMask = -1;
    this.collisionFilterGroup = -1;
    this.mode = Ray.ANY;
    this.result = new RaycastResult();
    this.hasHit = false;

    this.callback = result => {};
  }
  /**
   * Do itersection against all bodies in the given World.
   * @return True if the ray hit anything, otherwise false.
   */


  intersectWorld(world, options) {
    this.mode = options.mode || Ray.ANY;
    this.result = options.result || new RaycastResult();
    this.skipBackfaces = !!options.skipBackfaces;
    this.collisionFilterMask = typeof options.collisionFilterMask !== 'undefined' ? options.collisionFilterMask : -1;
    this.collisionFilterGroup = typeof options.collisionFilterGroup !== 'undefined' ? options.collisionFilterGroup : -1;
    this.checkCollisionResponse = typeof options.checkCollisionResponse !== 'undefined' ? options.checkCollisionResponse : true;

    if (options.from) {
      this.from.copy(options.from);
    }

    if (options.to) {
      this.to.copy(options.to);
    }

    this.callback = options.callback || (() => {});

    this.hasHit = false;
    this.result.reset();
    this.updateDirection();
    this.getAABB(tmpAABB$1);
    tmpArray.length = 0;
    world.broadphase.aabbQuery(world, tmpAABB$1, tmpArray);
    this.intersectBodies(tmpArray);
    return this.hasHit;
  }
  /**
   * Shoot a ray at a body, get back information about the hit.
   * @deprecated @param result set the result property of the Ray instead.
   */


  intersectBody(body, result) {
    if (result) {
      this.result = result;
      this.updateDirection();
    }

    const checkCollisionResponse = this.checkCollisionResponse;

    if (checkCollisionResponse && !body.collisionResponse) {
      return;
    }

    if ((this.collisionFilterGroup & body.collisionFilterMask) === 0 || (body.collisionFilterGroup & this.collisionFilterMask) === 0) {
      return;
    }

    const xi = intersectBody_xi;
    const qi = intersectBody_qi;

    for (let i = 0, N = body.shapes.length; i < N; i++) {
      const shape = body.shapes[i];

      if (checkCollisionResponse && !shape.collisionResponse) {
        continue; // Skip
      }

      body.quaternion.mult(body.shapeOrientations[i], qi);
      body.quaternion.vmult(body.shapeOffsets[i], xi);
      xi.vadd(body.position, xi);
      this.intersectShape(shape, qi, xi, body);

      if (this.result.shouldStop) {
        break;
      }
    }
  }
  /**
   * Shoot a ray at an array bodies, get back information about the hit.
   * @param bodies An array of Body objects.
   * @deprecated @param result set the result property of the Ray instead.
   *
   */


  intersectBodies(bodies, result) {
    if (result) {
      this.result = result;
      this.updateDirection();
    }

    for (let i = 0, l = bodies.length; !this.result.shouldStop && i < l; i++) {
      this.intersectBody(bodies[i]);
    }
  }
  /**
   * Updates the direction vector.
   */


  updateDirection() {
    this.to.vsub(this.from, this.direction);
    this.direction.normalize();
  }

  intersectShape(shape, quat, position, body) {
    const from = this.from; // Checking boundingSphere

    const distance = distanceFromIntersection(from, this.direction, position);

    if (distance > shape.boundingSphereRadius) {
      return;
    }

    const intersectMethod = this[shape.type];

    if (intersectMethod) {
      intersectMethod.call(this, shape, quat, position, body, shape);
    }
  }

  _intersectBox(box, quat, position, body, reportedShape) {
    return this._intersectConvex(box.convexPolyhedronRepresentation, quat, position, body, reportedShape);
  }

  _intersectPlane(shape, quat, position, body, reportedShape) {
    const from = this.from;
    const to = this.to;
    const direction = this.direction; // Get plane normal

    const worldNormal = new Vec3(0, 0, 1);
    quat.vmult(worldNormal, worldNormal);
    const len = new Vec3();
    from.vsub(position, len);
    const planeToFrom = len.dot(worldNormal);
    to.vsub(position, len);
    const planeToTo = len.dot(worldNormal);

    if (planeToFrom * planeToTo > 0) {
      // "from" and "to" are on the same side of the plane... bail out
      return;
    }

    if (from.distanceTo(to) < planeToFrom) {
      return;
    }

    const n_dot_dir = worldNormal.dot(direction);

    if (Math.abs(n_dot_dir) < this.precision) {
      // No intersection
      return;
    }

    const planePointToFrom = new Vec3();
    const dir_scaled_with_t = new Vec3();
    const hitPointWorld = new Vec3();
    from.vsub(position, planePointToFrom);
    const t = -worldNormal.dot(planePointToFrom) / n_dot_dir;
    direction.scale(t, dir_scaled_with_t);
    from.vadd(dir_scaled_with_t, hitPointWorld);
    this.reportIntersection(worldNormal, hitPointWorld, reportedShape, body, -1);
  }
  /**
   * Get the world AABB of the ray.
   */


  getAABB(aabb) {
    const {
      lowerBound,
      upperBound
    } = aabb;
    const to = this.to;
    const from = this.from;
    lowerBound.x = Math.min(to.x, from.x);
    lowerBound.y = Math.min(to.y, from.y);
    lowerBound.z = Math.min(to.z, from.z);
    upperBound.x = Math.max(to.x, from.x);
    upperBound.y = Math.max(to.y, from.y);
    upperBound.z = Math.max(to.z, from.z);
  }

  _intersectHeightfield(shape, quat, position, body, reportedShape) {
    shape.data;
    shape.elementSize; // Convert the ray to local heightfield coordinates

    const localRay = intersectHeightfield_localRay; //new Ray(this.from, this.to);

    localRay.from.copy(this.from);
    localRay.to.copy(this.to);
    Transform.pointToLocalFrame(position, quat, localRay.from, localRay.from);
    Transform.pointToLocalFrame(position, quat, localRay.to, localRay.to);
    localRay.updateDirection(); // Get the index of the data points to test against

    const index = intersectHeightfield_index;
    let iMinX;
    let iMinY;
    let iMaxX;
    let iMaxY; // Set to max

    iMinX = iMinY = 0;
    iMaxX = iMaxY = shape.data.length - 1;
    const aabb = new AABB();
    localRay.getAABB(aabb);
    shape.getIndexOfPosition(aabb.lowerBound.x, aabb.lowerBound.y, index, true);
    iMinX = Math.max(iMinX, index[0]);
    iMinY = Math.max(iMinY, index[1]);
    shape.getIndexOfPosition(aabb.upperBound.x, aabb.upperBound.y, index, true);
    iMaxX = Math.min(iMaxX, index[0] + 1);
    iMaxY = Math.min(iMaxY, index[1] + 1);

    for (let i = iMinX; i < iMaxX; i++) {
      for (let j = iMinY; j < iMaxY; j++) {
        if (this.result.shouldStop) {
          return;
        }

        shape.getAabbAtIndex(i, j, aabb);

        if (!aabb.overlapsRay(localRay)) {
          continue;
        } // Lower triangle


        shape.getConvexTrianglePillar(i, j, false);
        Transform.pointToWorldFrame(position, quat, shape.pillarOffset, worldPillarOffset);

        this._intersectConvex(shape.pillarConvex, quat, worldPillarOffset, body, reportedShape, intersectConvexOptions);

        if (this.result.shouldStop) {
          return;
        } // Upper triangle


        shape.getConvexTrianglePillar(i, j, true);
        Transform.pointToWorldFrame(position, quat, shape.pillarOffset, worldPillarOffset);

        this._intersectConvex(shape.pillarConvex, quat, worldPillarOffset, body, reportedShape, intersectConvexOptions);
      }
    }
  }

  _intersectSphere(sphere, quat, position, body, reportedShape) {
    const from = this.from;
    const to = this.to;
    const r = sphere.radius;
    const a = (to.x - from.x) ** 2 + (to.y - from.y) ** 2 + (to.z - from.z) ** 2;
    const b = 2 * ((to.x - from.x) * (from.x - position.x) + (to.y - from.y) * (from.y - position.y) + (to.z - from.z) * (from.z - position.z));
    const c = (from.x - position.x) ** 2 + (from.y - position.y) ** 2 + (from.z - position.z) ** 2 - r ** 2;
    const delta = b ** 2 - 4 * a * c;
    const intersectionPoint = Ray_intersectSphere_intersectionPoint;
    const normal = Ray_intersectSphere_normal;

    if (delta < 0) {
      // No intersection
      return;
    } else if (delta === 0) {
      // single intersection point
      from.lerp(to, delta, intersectionPoint);
      intersectionPoint.vsub(position, normal);
      normal.normalize();
      this.reportIntersection(normal, intersectionPoint, reportedShape, body, -1);
    } else {
      const d1 = (-b - Math.sqrt(delta)) / (2 * a);
      const d2 = (-b + Math.sqrt(delta)) / (2 * a);

      if (d1 >= 0 && d1 <= 1) {
        from.lerp(to, d1, intersectionPoint);
        intersectionPoint.vsub(position, normal);
        normal.normalize();
        this.reportIntersection(normal, intersectionPoint, reportedShape, body, -1);
      }

      if (this.result.shouldStop) {
        return;
      }

      if (d2 >= 0 && d2 <= 1) {
        from.lerp(to, d2, intersectionPoint);
        intersectionPoint.vsub(position, normal);
        normal.normalize();
        this.reportIntersection(normal, intersectionPoint, reportedShape, body, -1);
      }
    }
  }

  _intersectConvex(shape, quat, position, body, reportedShape, options) {
    intersectConvex_minDistNormal;
    const normal = intersectConvex_normal;
    const vector = intersectConvex_vector;
    intersectConvex_minDistIntersect;
    const faceList = options && options.faceList || null; // Checking faces

    const faces = shape.faces;
    const vertices = shape.vertices;
    const normals = shape.faceNormals;
    const direction = this.direction;
    const from = this.from;
    const to = this.to;
    const fromToDistance = from.distanceTo(to);
    const Nfaces = faceList ? faceList.length : faces.length;
    const result = this.result;

    for (let j = 0; !result.shouldStop && j < Nfaces; j++) {
      const fi = faceList ? faceList[j] : j;
      const face = faces[fi];
      const faceNormal = normals[fi];
      const q = quat;
      const x = position; // determine if ray intersects the plane of the face
      // note: this works regardless of the direction of the face normal
      // Get plane point in world coordinates...

      vector.copy(vertices[face[0]]);
      q.vmult(vector, vector);
      vector.vadd(x, vector); // ...but make it relative to the ray from. We'll fix this later.

      vector.vsub(from, vector); // Get plane normal

      q.vmult(faceNormal, normal); // If this dot product is negative, we have something interesting

      const dot = direction.dot(normal); // Bail out if ray and plane are parallel

      if (Math.abs(dot) < this.precision) {
        continue;
      } // calc distance to plane


      const scalar = normal.dot(vector) / dot; // if negative distance, then plane is behind ray

      if (scalar < 0) {
        continue;
      } // if (dot < 0) {
      // Intersection point is from + direction * scalar


      direction.scale(scalar, intersectPoint);
      intersectPoint.vadd(from, intersectPoint); // a is the point we compare points b and c with.

      a.copy(vertices[face[0]]);
      q.vmult(a, a);
      x.vadd(a, a);

      for (let i = 1; !result.shouldStop && i < face.length - 1; i++) {
        // Transform 3 vertices to world coords
        b.copy(vertices[face[i]]);
        c.copy(vertices[face[i + 1]]);
        q.vmult(b, b);
        q.vmult(c, c);
        x.vadd(b, b);
        x.vadd(c, c);
        const distance = intersectPoint.distanceTo(from);

        if (!(Ray.pointInTriangle(intersectPoint, a, b, c) || Ray.pointInTriangle(intersectPoint, b, a, c)) || distance > fromToDistance) {
          continue;
        }

        this.reportIntersection(normal, intersectPoint, reportedShape, body, fi);
      } // }

    }
  }
  /**
   * @todo Optimize by transforming the world to local space first.
   * @todo Use Octree lookup
   */


  _intersectTrimesh(mesh, quat, position, body, reportedShape, options) {
    const normal = intersectTrimesh_normal;
    const triangles = intersectTrimesh_triangles;
    const treeTransform = intersectTrimesh_treeTransform;
    const vector = intersectConvex_vector;
    const localDirection = intersectTrimesh_localDirection;
    const localFrom = intersectTrimesh_localFrom;
    const localTo = intersectTrimesh_localTo;
    const worldIntersectPoint = intersectTrimesh_worldIntersectPoint;
    const worldNormal = intersectTrimesh_worldNormal; // Checking faces

    const indices = mesh.indices;
    mesh.vertices; // const normals = mesh.faceNormals

    const from = this.from;
    const to = this.to;
    const direction = this.direction;
    treeTransform.position.copy(position);
    treeTransform.quaternion.copy(quat); // Transform ray to local space!

    Transform.vectorToLocalFrame(position, quat, direction, localDirection);
    Transform.pointToLocalFrame(position, quat, from, localFrom);
    Transform.pointToLocalFrame(position, quat, to, localTo);
    localTo.x *= mesh.scale.x;
    localTo.y *= mesh.scale.y;
    localTo.z *= mesh.scale.z;
    localFrom.x *= mesh.scale.x;
    localFrom.y *= mesh.scale.y;
    localFrom.z *= mesh.scale.z;
    localTo.vsub(localFrom, localDirection);
    localDirection.normalize();
    const fromToDistanceSquared = localFrom.distanceSquared(localTo);
    mesh.tree.rayQuery(this, treeTransform, triangles);

    for (let i = 0, N = triangles.length; !this.result.shouldStop && i !== N; i++) {
      const trianglesIndex = triangles[i];
      mesh.getNormal(trianglesIndex, normal); // determine if ray intersects the plane of the face
      // note: this works regardless of the direction of the face normal
      // Get plane point in world coordinates...

      mesh.getVertex(indices[trianglesIndex * 3], a); // ...but make it relative to the ray from. We'll fix this later.

      a.vsub(localFrom, vector); // If this dot product is negative, we have something interesting

      const dot = localDirection.dot(normal); // Bail out if ray and plane are parallel
      // if (Math.abs( dot ) < this.precision){
      //     continue;
      // }
      // calc distance to plane

      const scalar = normal.dot(vector) / dot; // if negative distance, then plane is behind ray

      if (scalar < 0) {
        continue;
      } // Intersection point is from + direction * scalar


      localDirection.scale(scalar, intersectPoint);
      intersectPoint.vadd(localFrom, intersectPoint); // Get triangle vertices

      mesh.getVertex(indices[trianglesIndex * 3 + 1], b);
      mesh.getVertex(indices[trianglesIndex * 3 + 2], c);
      const squaredDistance = intersectPoint.distanceSquared(localFrom);

      if (!(Ray.pointInTriangle(intersectPoint, b, a, c) || Ray.pointInTriangle(intersectPoint, a, b, c)) || squaredDistance > fromToDistanceSquared) {
        continue;
      } // transform intersectpoint and normal to world


      Transform.vectorToWorldFrame(quat, normal, worldNormal);
      Transform.pointToWorldFrame(position, quat, intersectPoint, worldIntersectPoint);
      this.reportIntersection(worldNormal, worldIntersectPoint, reportedShape, body, trianglesIndex);
    }

    triangles.length = 0;
  }
  /**
   * @return True if the intersections should continue
   */


  reportIntersection(normal, hitPointWorld, shape, body, hitFaceIndex) {
    const from = this.from;
    const to = this.to;
    const distance = from.distanceTo(hitPointWorld);
    const result = this.result; // Skip back faces?

    if (this.skipBackfaces && normal.dot(this.direction) > 0) {
      return;
    }

    result.hitFaceIndex = typeof hitFaceIndex !== 'undefined' ? hitFaceIndex : -1;

    switch (this.mode) {
      case Ray.ALL:
        this.hasHit = true;
        result.set(from, to, normal, hitPointWorld, shape, body, distance);
        result.hasHit = true;
        this.callback(result);
        break;

      case Ray.CLOSEST:
        // Store if closer than current closest
        if (distance < result.distance || !result.hasHit) {
          this.hasHit = true;
          result.hasHit = true;
          result.set(from, to, normal, hitPointWorld, shape, body, distance);
        }

        break;

      case Ray.ANY:
        // Report and stop.
        this.hasHit = true;
        result.hasHit = true;
        result.set(from, to, normal, hitPointWorld, shape, body, distance);
        result.shouldStop = true;
        break;
    }
  }
  /**
   * As per "Barycentric Technique" as named
   * {@link https://www.blackpawn.com/texts/pointinpoly/default.html here} but without the division
   */


  static pointInTriangle(p, a, b, c) {
    c.vsub(a, v0);
    b.vsub(a, v1);
    p.vsub(a, v2);
    const dot00 = v0.dot(v0);
    const dot01 = v0.dot(v1);
    const dot02 = v0.dot(v2);
    const dot11 = v1.dot(v1);
    const dot12 = v1.dot(v2);
    let u;
    let v;
    return (u = dot11 * dot02 - dot01 * dot12) >= 0 && (v = dot00 * dot12 - dot01 * dot02) >= 0 && u + v < dot00 * dot11 - dot01 * dot01;
  }

}
Ray.CLOSEST = RAY_MODES.CLOSEST;
Ray.ANY = RAY_MODES.ANY;
Ray.ALL = RAY_MODES.ALL;
const tmpAABB$1 = new AABB();
const tmpArray = [];
const v1 = new Vec3();
const v2 = new Vec3();
const intersectBody_xi = new Vec3();
const intersectBody_qi = new Quaternion();
const intersectPoint = new Vec3();
const a = new Vec3();
const b = new Vec3();
const c = new Vec3();
new Vec3();
new RaycastResult();
const intersectConvexOptions = {
  faceList: [0]
};
const worldPillarOffset = new Vec3();
const intersectHeightfield_localRay = new Ray();
const intersectHeightfield_index = [];
const Ray_intersectSphere_intersectionPoint = new Vec3();
const Ray_intersectSphere_normal = new Vec3();
const intersectConvex_normal = new Vec3();
const intersectConvex_minDistNormal = new Vec3();
const intersectConvex_minDistIntersect = new Vec3();
const intersectConvex_vector = new Vec3();
const intersectTrimesh_normal = new Vec3();
const intersectTrimesh_localDirection = new Vec3();
const intersectTrimesh_localFrom = new Vec3();
const intersectTrimesh_localTo = new Vec3();
const intersectTrimesh_worldNormal = new Vec3();
const intersectTrimesh_worldIntersectPoint = new Vec3();
new AABB();
const intersectTrimesh_triangles = [];
const intersectTrimesh_treeTransform = new Transform();
const v0 = new Vec3();
const intersect = new Vec3();

function distanceFromIntersection(from, direction, position) {
  // v0 is vector from from to position
  position.vsub(from, v0);
  const dot = v0.dot(direction); // intersect = direction*dot + from

  direction.scale(dot, intersect);
  intersect.vadd(from, intersect);
  const distance = position.distanceTo(intersect);
  return distance;
}

/**
 * Sweep and prune broadphase along one axis.
 */
class SAPBroadphase extends Broadphase {
  /**
   * List of bodies currently in the broadphase.
   */

  /**
   * The world to search in.
   */

  /**
   * Axis to sort the bodies along.
   * Set to 0 for x axis, and 1 for y axis.
   * For best performance, pick the axis where bodies are most distributed.
   */

  /**
   * Check if the bounds of two bodies overlap, along the given SAP axis.
   */
  static checkBounds(bi, bj, axisIndex) {
    let biPos;
    let bjPos;

    if (axisIndex === 0) {
      biPos = bi.position.x;
      bjPos = bj.position.x;
    } else if (axisIndex === 1) {
      biPos = bi.position.y;
      bjPos = bj.position.y;
    } else if (axisIndex === 2) {
      biPos = bi.position.z;
      bjPos = bj.position.z;
    }

    const ri = bi.boundingRadius,
          rj = bj.boundingRadius,
          boundA2 = biPos + ri,
          boundB1 = bjPos - rj;
    return boundB1 < boundA2;
  } // Note: these are identical, save for x/y/z lowerbound

  /**
   * insertionSortX
   */


  static insertionSortX(a) {
    for (let i = 1, l = a.length; i < l; i++) {
      const v = a[i];
      let j;

      for (j = i - 1; j >= 0; j--) {
        if (a[j].aabb.lowerBound.x <= v.aabb.lowerBound.x) {
          break;
        }

        a[j + 1] = a[j];
      }

      a[j + 1] = v;
    }

    return a;
  }
  /**
   * insertionSortY
   */


  static insertionSortY(a) {
    for (let i = 1, l = a.length; i < l; i++) {
      const v = a[i];
      let j;

      for (j = i - 1; j >= 0; j--) {
        if (a[j].aabb.lowerBound.y <= v.aabb.lowerBound.y) {
          break;
        }

        a[j + 1] = a[j];
      }

      a[j + 1] = v;
    }

    return a;
  }
  /**
   * insertionSortZ
   */


  static insertionSortZ(a) {
    for (let i = 1, l = a.length; i < l; i++) {
      const v = a[i];
      let j;

      for (j = i - 1; j >= 0; j--) {
        if (a[j].aabb.lowerBound.z <= v.aabb.lowerBound.z) {
          break;
        }

        a[j + 1] = a[j];
      }

      a[j + 1] = v;
    }

    return a;
  }

  constructor(world) {
    super();
    this.axisList = [];
    this.world = null;
    this.axisIndex = 0;
    const axisList = this.axisList;

    this._addBodyHandler = event => {
      axisList.push(event.body);
    };

    this._removeBodyHandler = event => {
      const idx = axisList.indexOf(event.body);

      if (idx !== -1) {
        axisList.splice(idx, 1);
      }
    };

    if (world) {
      this.setWorld(world);
    }
  }
  /**
   * Change the world
   */


  setWorld(world) {
    // Clear the old axis array
    this.axisList.length = 0; // Add all bodies from the new world

    for (let i = 0; i < world.bodies.length; i++) {
      this.axisList.push(world.bodies[i]);
    } // Remove old handlers, if any


    world.removeEventListener('addBody', this._addBodyHandler);
    world.removeEventListener('removeBody', this._removeBodyHandler); // Add handlers to update the list of bodies.

    world.addEventListener('addBody', this._addBodyHandler);
    world.addEventListener('removeBody', this._removeBodyHandler);
    this.world = world;
    this.dirty = true;
  }
  /**
   * Collect all collision pairs
   */


  collisionPairs(world, p1, p2) {
    const bodies = this.axisList;
    const N = bodies.length;
    const axisIndex = this.axisIndex;
    let i;
    let j;

    if (this.dirty) {
      this.sortList();
      this.dirty = false;
    } // Look through the list


    for (i = 0; i !== N; i++) {
      const bi = bodies[i];

      for (j = i + 1; j < N; j++) {
        const bj = bodies[j];

        if (!this.needBroadphaseCollision(bi, bj)) {
          continue;
        }

        if (!SAPBroadphase.checkBounds(bi, bj, axisIndex)) {
          break;
        }

        this.intersectionTest(bi, bj, p1, p2);
      }
    }
  }

  sortList() {
    const axisList = this.axisList;
    const axisIndex = this.axisIndex;
    const N = axisList.length; // Update AABBs

    for (let i = 0; i !== N; i++) {
      const bi = axisList[i];

      if (bi.aabbNeedsUpdate) {
        bi.updateAABB();
      }
    } // Sort the list


    if (axisIndex === 0) {
      SAPBroadphase.insertionSortX(axisList);
    } else if (axisIndex === 1) {
      SAPBroadphase.insertionSortY(axisList);
    } else if (axisIndex === 2) {
      SAPBroadphase.insertionSortZ(axisList);
    }
  }
  /**
   * Computes the variance of the body positions and estimates the best axis to use.
   * Will automatically set property `axisIndex`.
   */


  autoDetectAxis() {
    let sumX = 0;
    let sumX2 = 0;
    let sumY = 0;
    let sumY2 = 0;
    let sumZ = 0;
    let sumZ2 = 0;
    const bodies = this.axisList;
    const N = bodies.length;
    const invN = 1 / N;

    for (let i = 0; i !== N; i++) {
      const b = bodies[i];
      const centerX = b.position.x;
      sumX += centerX;
      sumX2 += centerX * centerX;
      const centerY = b.position.y;
      sumY += centerY;
      sumY2 += centerY * centerY;
      const centerZ = b.position.z;
      sumZ += centerZ;
      sumZ2 += centerZ * centerZ;
    }

    const varianceX = sumX2 - sumX * sumX * invN;
    const varianceY = sumY2 - sumY * sumY * invN;
    const varianceZ = sumZ2 - sumZ * sumZ * invN;

    if (varianceX > varianceY) {
      if (varianceX > varianceZ) {
        this.axisIndex = 0;
      } else {
        this.axisIndex = 2;
      }
    } else if (varianceY > varianceZ) {
      this.axisIndex = 1;
    } else {
      this.axisIndex = 2;
    }
  }
  /**
   * Returns all the bodies within an AABB.
   * @param result An array to store resulting bodies in.
   */


  aabbQuery(world, aabb, result) {
    if (result === void 0) {
      result = [];
    }

    if (this.dirty) {
      this.sortList();
      this.dirty = false;
    }

    const axisIndex = this.axisIndex;
    let axis = 'x';

    if (axisIndex === 1) {
      axis = 'y';
    }

    if (axisIndex === 2) {
      axis = 'z';
    }

    const axisList = this.axisList;
    aabb.lowerBound[axis];
    aabb.upperBound[axis];

    for (let i = 0; i < axisList.length; i++) {
      const b = axisList[i];

      if (b.aabbNeedsUpdate) {
        b.updateAABB();
      }

      if (b.aabb.overlaps(aabb)) {
        result.push(b);
      }
    }

    return result;
  }

}

class Utils {
  /**
   * Extend an options object with default values.
   * @param options The options object. May be falsy: in this case, a new object is created and returned.
   * @param defaults An object containing default values.
   * @return The modified options object.
   */
  static defaults(options, defaults) {
    if (options === void 0) {
      options = {};
    }

    for (let key in defaults) {
      if (!(key in options)) {
        options[key] = defaults[key];
      }
    }

    return options;
  }

}

/**
 * Constraint base class
 */
class Constraint {
  /**
   * Equations to be solved in this constraint.
   */

  /**
   * Body A.
   */

  /**
   * Body B.
   */

  /**
   * Set to false if you don't want the bodies to collide when they are connected.
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    options = Utils.defaults(options, {
      collideConnected: true,
      wakeUpBodies: true
    });
    this.equations = [];
    this.bodyA = bodyA;
    this.bodyB = bodyB;
    this.id = Constraint.idCounter++;
    this.collideConnected = options.collideConnected;

    if (options.wakeUpBodies) {
      if (bodyA) {
        bodyA.wakeUp();
      }

      if (bodyB) {
        bodyB.wakeUp();
      }
    }
  }
  /**
   * Update all the equations with data.
   */


  update() {
    throw new Error('method update() not implmemented in this Constraint subclass!');
  }
  /**
   * Enables all equations in the constraint.
   */


  enable() {
    const eqs = this.equations;

    for (let i = 0; i < eqs.length; i++) {
      eqs[i].enabled = true;
    }
  }
  /**
   * Disables all equations in the constraint.
   */


  disable() {
    const eqs = this.equations;

    for (let i = 0; i < eqs.length; i++) {
      eqs[i].enabled = false;
    }
  }

}
Constraint.idCounter = 0;

/**
 * An element containing 6 entries, 3 spatial and 3 rotational degrees of freedom.
 */

class JacobianElement {
  /**
   * spatial
   */

  /**
   * rotational
   */
  constructor() {
    this.spatial = new Vec3();
    this.rotational = new Vec3();
  }
  /**
   * Multiply with other JacobianElement
   */


  multiplyElement(element) {
    return element.spatial.dot(this.spatial) + element.rotational.dot(this.rotational);
  }
  /**
   * Multiply with two vectors
   */


  multiplyVectors(spatial, rotational) {
    return spatial.dot(this.spatial) + rotational.dot(this.rotational);
  }

}

/**
 * Equation base class.
 *
 * `a`, `b` and `eps` are {@link https://www8.cs.umu.se/kurser/5DV058/VT15/lectures/SPOOKlabnotes.pdf SPOOK} parameters that default to `0.0`. See {@link https://github.com/schteppe/cannon.js/issues/238#issuecomment-147172327 this exchange} for more details on Cannon's physics implementation.
 */
class Equation {
  /**
   * Minimum (read: negative max) force to be applied by the constraint.
   */

  /**
   * Maximum (read: positive max) force to be applied by the constraint.
   */

  /**
   * SPOOK parameter
   */

  /**
   * SPOOK parameter
   */

  /**
   * SPOOK parameter
   */

  /**
   * A number, proportional to the force added to the bodies.
   */
  constructor(bi, bj, minForce, maxForce) {
    if (minForce === void 0) {
      minForce = -1e6;
    }

    if (maxForce === void 0) {
      maxForce = 1e6;
    }

    this.id = Equation.idCounter++;
    this.minForce = minForce;
    this.maxForce = maxForce;
    this.bi = bi;
    this.bj = bj;
    this.a = 0.0; // SPOOK parameter

    this.b = 0.0; // SPOOK parameter

    this.eps = 0.0; // SPOOK parameter

    this.jacobianElementA = new JacobianElement();
    this.jacobianElementB = new JacobianElement();
    this.enabled = true;
    this.multiplier = 0;
    this.setSpookParams(1e7, 4, 1 / 60); // Set typical spook params
  }
  /**
   * Recalculates a, b, and eps.
   *
   * The Equation constructor sets typical SPOOK parameters as such:
   * * `stiffness` = 1e7
   * * `relaxation` = 4
   * * `timeStep`= 1 / 60, _note the hardcoded refresh rate._
   */


  setSpookParams(stiffness, relaxation, timeStep) {
    const d = relaxation;
    const k = stiffness;
    const h = timeStep;
    this.a = 4.0 / (h * (1 + 4 * d));
    this.b = 4.0 * d / (1 + 4 * d);
    this.eps = 4.0 / (h * h * k * (1 + 4 * d));
  }
  /**
   * Computes the right hand side of the SPOOK equation
   */


  computeB(a, b, h) {
    const GW = this.computeGW();
    const Gq = this.computeGq();
    const GiMf = this.computeGiMf();
    return -Gq * a - GW * b - GiMf * h;
  }
  /**
   * Computes G*q, where q are the generalized body coordinates
   */


  computeGq() {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const xi = bi.position;
    const xj = bj.position;
    return GA.spatial.dot(xi) + GB.spatial.dot(xj);
  }
  /**
   * Computes G*W, where W are the body velocities
   */


  computeGW() {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const vi = bi.velocity;
    const vj = bj.velocity;
    const wi = bi.angularVelocity;
    const wj = bj.angularVelocity;
    return GA.multiplyVectors(vi, wi) + GB.multiplyVectors(vj, wj);
  }
  /**
   * Computes G*Wlambda, where W are the body velocities
   */


  computeGWlambda() {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const vi = bi.vlambda;
    const vj = bj.vlambda;
    const wi = bi.wlambda;
    const wj = bj.wlambda;
    return GA.multiplyVectors(vi, wi) + GB.multiplyVectors(vj, wj);
  }
  /**
   * Computes G*inv(M)*f, where M is the mass matrix with diagonal blocks for each body, and f are the forces on the bodies.
   */


  computeGiMf() {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const fi = bi.force;
    const ti = bi.torque;
    const fj = bj.force;
    const tj = bj.torque;
    const invMassi = bi.invMassSolve;
    const invMassj = bj.invMassSolve;
    fi.scale(invMassi, iMfi);
    fj.scale(invMassj, iMfj);
    bi.invInertiaWorldSolve.vmult(ti, invIi_vmult_taui);
    bj.invInertiaWorldSolve.vmult(tj, invIj_vmult_tauj);
    return GA.multiplyVectors(iMfi, invIi_vmult_taui) + GB.multiplyVectors(iMfj, invIj_vmult_tauj);
  }
  /**
   * Computes G*inv(M)*G'
   */


  computeGiMGt() {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const invMassi = bi.invMassSolve;
    const invMassj = bj.invMassSolve;
    const invIi = bi.invInertiaWorldSolve;
    const invIj = bj.invInertiaWorldSolve;
    let result = invMassi + invMassj;
    invIi.vmult(GA.rotational, tmp);
    result += tmp.dot(GA.rotational);
    invIj.vmult(GB.rotational, tmp);
    result += tmp.dot(GB.rotational);
    return result;
  }
  /**
   * Add constraint velocity to the bodies.
   */


  addToWlambda(deltalambda) {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const temp = addToWlambda_temp; // Add to linear velocity
    // v_lambda += inv(M) * delta_lamba * G

    bi.vlambda.addScaledVector(bi.invMassSolve * deltalambda, GA.spatial, bi.vlambda);
    bj.vlambda.addScaledVector(bj.invMassSolve * deltalambda, GB.spatial, bj.vlambda); // Add to angular velocity

    bi.invInertiaWorldSolve.vmult(GA.rotational, temp);
    bi.wlambda.addScaledVector(deltalambda, temp, bi.wlambda);
    bj.invInertiaWorldSolve.vmult(GB.rotational, temp);
    bj.wlambda.addScaledVector(deltalambda, temp, bj.wlambda);
  }
  /**
   * Compute the denominator part of the SPOOK equation: C = G*inv(M)*G' + eps
   */


  computeC() {
    return this.computeGiMGt() + this.eps;
  }

}
Equation.idCounter = 0;
const iMfi = new Vec3();
const iMfj = new Vec3();
const invIi_vmult_taui = new Vec3();
const invIj_vmult_tauj = new Vec3();
const tmp = new Vec3();
const addToWlambda_temp = new Vec3();

/**
 * Contact/non-penetration constraint equation
 */
class ContactEquation extends Equation {
  /**
   * "bounciness": u1 = -e*u0
   */

  /**
   * World-oriented vector that goes from the center of bi to the contact point.
   */

  /**
   * World-oriented vector that starts in body j position and goes to the contact point.
   */

  /**
   * Contact normal, pointing out of body i.
   */
  constructor(bodyA, bodyB, maxForce) {
    if (maxForce === void 0) {
      maxForce = 1e6;
    }

    super(bodyA, bodyB, 0, maxForce);
    this.restitution = 0.0;
    this.ri = new Vec3();
    this.rj = new Vec3();
    this.ni = new Vec3();
  }

  computeB(h) {
    const a = this.a;
    const b = this.b;
    const bi = this.bi;
    const bj = this.bj;
    const ri = this.ri;
    const rj = this.rj;
    const rixn = ContactEquation_computeB_temp1;
    const rjxn = ContactEquation_computeB_temp2;
    const vi = bi.velocity;
    const wi = bi.angularVelocity;
    bi.force;
    bi.torque;
    const vj = bj.velocity;
    const wj = bj.angularVelocity;
    bj.force;
    bj.torque;
    const penetrationVec = ContactEquation_computeB_temp3;
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const n = this.ni; // Caluclate cross products

    ri.cross(n, rixn);
    rj.cross(n, rjxn); // g = xj+rj -(xi+ri)
    // G = [ -ni  -rixn  ni  rjxn ]

    n.negate(GA.spatial);
    rixn.negate(GA.rotational);
    GB.spatial.copy(n);
    GB.rotational.copy(rjxn); // Calculate the penetration vector

    penetrationVec.copy(bj.position);
    penetrationVec.vadd(rj, penetrationVec);
    penetrationVec.vsub(bi.position, penetrationVec);
    penetrationVec.vsub(ri, penetrationVec);
    const g = n.dot(penetrationVec); // Compute iteration

    const ePlusOne = this.restitution + 1;
    const GW = ePlusOne * vj.dot(n) - ePlusOne * vi.dot(n) + wj.dot(rjxn) - wi.dot(rixn);
    const GiMf = this.computeGiMf();
    const B = -g * a - GW * b - h * GiMf;
    return B;
  }
  /**
   * Get the current relative velocity in the contact point.
   */


  getImpactVelocityAlongNormal() {
    const vi = ContactEquation_getImpactVelocityAlongNormal_vi;
    const vj = ContactEquation_getImpactVelocityAlongNormal_vj;
    const xi = ContactEquation_getImpactVelocityAlongNormal_xi;
    const xj = ContactEquation_getImpactVelocityAlongNormal_xj;
    const relVel = ContactEquation_getImpactVelocityAlongNormal_relVel;
    this.bi.position.vadd(this.ri, xi);
    this.bj.position.vadd(this.rj, xj);
    this.bi.getVelocityAtWorldPoint(xi, vi);
    this.bj.getVelocityAtWorldPoint(xj, vj);
    vi.vsub(vj, relVel);
    return this.ni.dot(relVel);
  }

}
const ContactEquation_computeB_temp1 = new Vec3(); // Temp vectors

const ContactEquation_computeB_temp2 = new Vec3();
const ContactEquation_computeB_temp3 = new Vec3();
const ContactEquation_getImpactVelocityAlongNormal_vi = new Vec3();
const ContactEquation_getImpactVelocityAlongNormal_vj = new Vec3();
const ContactEquation_getImpactVelocityAlongNormal_xi = new Vec3();
const ContactEquation_getImpactVelocityAlongNormal_xj = new Vec3();
const ContactEquation_getImpactVelocityAlongNormal_relVel = new Vec3();

/**
 * Connects two bodies at given offset points.
 * @example
 *     const bodyA = new Body({ mass: 1 })
 *     const bodyB = new Body({ mass: 1 })
 *     bodyA.position.set(-1, 0, 0)
 *     bodyB.position.set(1, 0, 0)
 *     bodyA.addShape(shapeA)
 *     bodyB.addShape(shapeB)
 *     world.addBody(bodyA)
 *     world.addBody(bodyB)
 *     const localPivotA = new Vec3(1, 0, 0)
 *     const localPivotB = new Vec3(-1, 0, 0)
 *     const constraint = new PointToPointConstraint(bodyA, localPivotA, bodyB, localPivotB)
 *     world.addConstraint(constraint)
 */
class PointToPointConstraint extends Constraint {
  /**
   * Pivot, defined locally in bodyA.
   */

  /**
   * Pivot, defined locally in bodyB.
   */

  /**
   * @param pivotA The point relative to the center of mass of bodyA which bodyA is constrained to.
   * @param bodyB Body that will be constrained in a similar way to the same point as bodyA. We will therefore get a link between bodyA and bodyB. If not specified, bodyA will be constrained to a static point.
   * @param pivotB The point relative to the center of mass of bodyB which bodyB is constrained to.
   * @param maxForce The maximum force that should be applied to constrain the bodies.
   */
  constructor(bodyA, pivotA, bodyB, pivotB, maxForce) {
    if (pivotA === void 0) {
      pivotA = new Vec3();
    }

    if (pivotB === void 0) {
      pivotB = new Vec3();
    }

    if (maxForce === void 0) {
      maxForce = 1e6;
    }

    super(bodyA, bodyB);
    this.pivotA = pivotA.clone();
    this.pivotB = pivotB.clone();
    const x = this.equationX = new ContactEquation(bodyA, bodyB);
    const y = this.equationY = new ContactEquation(bodyA, bodyB);
    const z = this.equationZ = new ContactEquation(bodyA, bodyB); // Equations to be fed to the solver

    this.equations.push(x, y, z); // Make the equations bidirectional

    x.minForce = y.minForce = z.minForce = -maxForce;
    x.maxForce = y.maxForce = z.maxForce = maxForce;
    x.ni.set(1, 0, 0);
    y.ni.set(0, 1, 0);
    z.ni.set(0, 0, 1);
  }

  update() {
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    const x = this.equationX;
    const y = this.equationY;
    const z = this.equationZ; // Rotate the pivots to world space

    bodyA.quaternion.vmult(this.pivotA, x.ri);
    bodyB.quaternion.vmult(this.pivotB, x.rj);
    y.ri.copy(x.ri);
    y.rj.copy(x.rj);
    z.ri.copy(x.ri);
    z.rj.copy(x.rj);
  }

}

/**
 * Cone equation. Works to keep the given body world vectors aligned, or tilted within a given angle from each other.
 */
class ConeEquation extends Equation {
  /**
   * Local axis in A
   */

  /**
   * Local axis in B
   */

  /**
   * The "cone angle" to keep
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    const maxForce = typeof options.maxForce !== 'undefined' ? options.maxForce : 1e6;
    super(bodyA, bodyB, -maxForce, maxForce);
    this.axisA = options.axisA ? options.axisA.clone() : new Vec3(1, 0, 0);
    this.axisB = options.axisB ? options.axisB.clone() : new Vec3(0, 1, 0);
    this.angle = typeof options.angle !== 'undefined' ? options.angle : 0;
  }

  computeB(h) {
    const a = this.a;
    const b = this.b;
    const ni = this.axisA;
    const nj = this.axisB;
    const nixnj = tmpVec1$2;
    const njxni = tmpVec2$2;
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB; // Caluclate cross products

    ni.cross(nj, nixnj);
    nj.cross(ni, njxni); // The angle between two vector is:
    // cos(theta) = a * b / (length(a) * length(b) = { len(a) = len(b) = 1 } = a * b
    // g = a * b
    // gdot = (b x a) * wi + (a x b) * wj
    // G = [0 bxa 0 axb]
    // W = [vi wi vj wj]

    GA.rotational.copy(njxni);
    GB.rotational.copy(nixnj);
    const g = Math.cos(this.angle) - ni.dot(nj);
    const GW = this.computeGW();
    const GiMf = this.computeGiMf();
    const B = -g * a - GW * b - h * GiMf;
    return B;
  }

}
const tmpVec1$2 = new Vec3();
const tmpVec2$2 = new Vec3();

/**
 * Rotational constraint. Works to keep the local vectors orthogonal to each other in world space.
 */
class RotationalEquation extends Equation {
  /**
   * World oriented rotational axis.
   */

  /**
   * World oriented rotational axis.
   */

  /**
   * maxAngle
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    const maxForce = typeof options.maxForce !== 'undefined' ? options.maxForce : 1e6;
    super(bodyA, bodyB, -maxForce, maxForce);
    this.axisA = options.axisA ? options.axisA.clone() : new Vec3(1, 0, 0);
    this.axisB = options.axisB ? options.axisB.clone() : new Vec3(0, 1, 0);
    this.maxAngle = Math.PI / 2;
  }

  computeB(h) {
    const a = this.a;
    const b = this.b;
    const ni = this.axisA;
    const nj = this.axisB;
    const nixnj = tmpVec1$1;
    const njxni = tmpVec2$1;
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB; // Caluclate cross products

    ni.cross(nj, nixnj);
    nj.cross(ni, njxni); // g = ni * nj
    // gdot = (nj x ni) * wi + (ni x nj) * wj
    // G = [0 njxni 0 nixnj]
    // W = [vi wi vj wj]

    GA.rotational.copy(njxni);
    GB.rotational.copy(nixnj);
    const g = Math.cos(this.maxAngle) - ni.dot(nj);
    const GW = this.computeGW();
    const GiMf = this.computeGiMf();
    const B = -g * a - GW * b - h * GiMf;
    return B;
  }

}
const tmpVec1$1 = new Vec3();
const tmpVec2$1 = new Vec3();

/**
 * A Cone Twist constraint, useful for ragdolls.
 */
class ConeTwistConstraint extends PointToPointConstraint {
  /**
   * The axis direction for the constraint of the body A.
   */

  /**
   * The axis direction for the constraint of the body B.
   */

  /**
   * The aperture angle of the cone.
   */

  /**
   * The twist angle of the joint.
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    const maxForce = typeof options.maxForce !== 'undefined' ? options.maxForce : 1e6; // Set pivot point in between

    const pivotA = options.pivotA ? options.pivotA.clone() : new Vec3();
    const pivotB = options.pivotB ? options.pivotB.clone() : new Vec3();
    super(bodyA, pivotA, bodyB, pivotB, maxForce);
    this.axisA = options.axisA ? options.axisA.clone() : new Vec3();
    this.axisB = options.axisB ? options.axisB.clone() : new Vec3();
    this.collideConnected = !!options.collideConnected;
    this.angle = typeof options.angle !== 'undefined' ? options.angle : 0;
    const c = this.coneEquation = new ConeEquation(bodyA, bodyB, options);
    const t = this.twistEquation = new RotationalEquation(bodyA, bodyB, options);
    this.twistAngle = typeof options.twistAngle !== 'undefined' ? options.twistAngle : 0; // Make the cone equation push the bodies toward the cone axis, not outward

    c.maxForce = 0;
    c.minForce = -maxForce; // Make the twist equation add torque toward the initial position

    t.maxForce = 0;
    t.minForce = -maxForce;
    this.equations.push(c, t);
  }

  update() {
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    const cone = this.coneEquation;
    const twist = this.twistEquation;
    super.update(); // Update the axes to the cone constraint

    bodyA.vectorToWorldFrame(this.axisA, cone.axisA);
    bodyB.vectorToWorldFrame(this.axisB, cone.axisB); // Update the world axes in the twist constraint

    this.axisA.tangents(twist.axisA, twist.axisA);
    bodyA.vectorToWorldFrame(twist.axisA, twist.axisA);
    this.axisB.tangents(twist.axisB, twist.axisB);
    bodyB.vectorToWorldFrame(twist.axisB, twist.axisB);
    cone.angle = this.angle;
    twist.maxAngle = this.twistAngle;
  }

}
new Vec3();
new Vec3();

/**
 * Constrains two bodies to be at a constant distance from each others center of mass.
 */
class DistanceConstraint extends Constraint {
  /**
   * The distance to keep. If undefined, it will be set to the current distance between bodyA and bodyB
   */

  /**
   * @param distance The distance to keep. If undefined, it will be set to the current distance between bodyA and bodyB.
   * @param maxForce The maximum force that should be applied to constrain the bodies.
   */
  constructor(bodyA, bodyB, distance, maxForce) {
    if (maxForce === void 0) {
      maxForce = 1e6;
    }

    super(bodyA, bodyB);

    if (typeof distance === 'undefined') {
      distance = bodyA.position.distanceTo(bodyB.position);
    }

    this.distance = distance;
    const eq = this.distanceEquation = new ContactEquation(bodyA, bodyB);
    this.equations.push(eq); // Make it bidirectional

    eq.minForce = -maxForce;
    eq.maxForce = maxForce;
  }
  /**
   * update
   */


  update() {
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    const eq = this.distanceEquation;
    const halfDist = this.distance * 0.5;
    const normal = eq.ni;
    bodyB.position.vsub(bodyA.position, normal);
    normal.normalize();
    normal.scale(halfDist, eq.ri);
    normal.scale(-halfDist, eq.rj);
  }

}

/**
 * Lock constraint. Will remove all degrees of freedom between the bodies.
 */
class LockConstraint extends PointToPointConstraint {
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    const maxForce = typeof options.maxForce !== 'undefined' ? options.maxForce : 1e6; // Set pivot point in between

    const pivotA = new Vec3();
    const pivotB = new Vec3();
    const halfWay = new Vec3();
    bodyA.position.vadd(bodyB.position, halfWay);
    halfWay.scale(0.5, halfWay);
    bodyB.pointToLocalFrame(halfWay, pivotB);
    bodyA.pointToLocalFrame(halfWay, pivotA); // The point-to-point constraint will keep a point shared between the bodies

    super(bodyA, pivotA, bodyB, pivotB, maxForce); // Store initial rotation of the bodies as unit vectors in the local body spaces

    this.xA = bodyA.vectorToLocalFrame(Vec3.UNIT_X);
    this.xB = bodyB.vectorToLocalFrame(Vec3.UNIT_X);
    this.yA = bodyA.vectorToLocalFrame(Vec3.UNIT_Y);
    this.yB = bodyB.vectorToLocalFrame(Vec3.UNIT_Y);
    this.zA = bodyA.vectorToLocalFrame(Vec3.UNIT_Z);
    this.zB = bodyB.vectorToLocalFrame(Vec3.UNIT_Z); // ...and the following rotational equations will keep all rotational DOF's in place

    const r1 = this.rotationalEquation1 = new RotationalEquation(bodyA, bodyB, options);
    const r2 = this.rotationalEquation2 = new RotationalEquation(bodyA, bodyB, options);
    const r3 = this.rotationalEquation3 = new RotationalEquation(bodyA, bodyB, options);
    this.equations.push(r1, r2, r3);
  }
  /**
   * update
   */


  update() {
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    this.motorEquation;
    const r1 = this.rotationalEquation1;
    const r2 = this.rotationalEquation2;
    const r3 = this.rotationalEquation3;
    LockConstraint_update_tmpVec1;
    LockConstraint_update_tmpVec2;
    super.update(); // These vector pairs must be orthogonal

    bodyA.vectorToWorldFrame(this.xA, r1.axisA);
    bodyB.vectorToWorldFrame(this.yB, r1.axisB);
    bodyA.vectorToWorldFrame(this.yA, r2.axisA);
    bodyB.vectorToWorldFrame(this.zB, r2.axisB);
    bodyA.vectorToWorldFrame(this.zA, r3.axisA);
    bodyB.vectorToWorldFrame(this.xB, r3.axisB);
  }

}
const LockConstraint_update_tmpVec1 = new Vec3();
const LockConstraint_update_tmpVec2 = new Vec3();

/**
 * Rotational motor constraint. Tries to keep the relative angular velocity of the bodies to a given value.
 */
class RotationalMotorEquation extends Equation {
  /**
   * World oriented rotational axis.
   */

  /**
   * World oriented rotational axis.
   */

  /**
   * Motor velocity.
   */
  constructor(bodyA, bodyB, maxForce) {
    if (maxForce === void 0) {
      maxForce = 1e6;
    }

    super(bodyA, bodyB, -maxForce, maxForce);
    this.axisA = new Vec3();
    this.axisB = new Vec3();
    this.targetVelocity = 0;
  }

  computeB(h) {
    this.a;
    const b = this.b;
    this.bi;
    this.bj;
    const axisA = this.axisA;
    const axisB = this.axisB;
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB; // g = 0
    // gdot = axisA * wi - axisB * wj
    // gdot = G * W = G * [vi wi vj wj]
    // =>
    // G = [0 axisA 0 -axisB]

    GA.rotational.copy(axisA);
    axisB.negate(GB.rotational);
    const GW = this.computeGW() - this.targetVelocity;
    const GiMf = this.computeGiMf();
    const B = -GW * b - h * GiMf;
    return B;
  }

}

/**
 * Hinge constraint. Think of it as a door hinge. It tries to keep the door in the correct place and with the correct orientation.
 */
class HingeConstraint extends PointToPointConstraint {
  /**
   * Rotation axis, defined locally in bodyA.
   */

  /**
   * Rotation axis, defined locally in bodyB.
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    const maxForce = typeof options.maxForce !== 'undefined' ? options.maxForce : 1e6;
    const pivotA = options.pivotA ? options.pivotA.clone() : new Vec3();
    const pivotB = options.pivotB ? options.pivotB.clone() : new Vec3();
    super(bodyA, pivotA, bodyB, pivotB, maxForce);
    const axisA = this.axisA = options.axisA ? options.axisA.clone() : new Vec3(1, 0, 0);
    axisA.normalize();
    const axisB = this.axisB = options.axisB ? options.axisB.clone() : new Vec3(1, 0, 0);
    axisB.normalize();
    this.collideConnected = !!options.collideConnected;
    const rotational1 = this.rotationalEquation1 = new RotationalEquation(bodyA, bodyB, options);
    const rotational2 = this.rotationalEquation2 = new RotationalEquation(bodyA, bodyB, options);
    const motor = this.motorEquation = new RotationalMotorEquation(bodyA, bodyB, maxForce);
    motor.enabled = false; // Not enabled by default
    // Equations to be fed to the solver

    this.equations.push(rotational1, rotational2, motor);
  }
  /**
   * enableMotor
   */


  enableMotor() {
    this.motorEquation.enabled = true;
  }
  /**
   * disableMotor
   */


  disableMotor() {
    this.motorEquation.enabled = false;
  }
  /**
   * setMotorSpeed
   */


  setMotorSpeed(speed) {
    this.motorEquation.targetVelocity = speed;
  }
  /**
   * setMotorMaxForce
   */


  setMotorMaxForce(maxForce) {
    this.motorEquation.maxForce = maxForce;
    this.motorEquation.minForce = -maxForce;
  }
  /**
   * update
   */


  update() {
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    const motor = this.motorEquation;
    const r1 = this.rotationalEquation1;
    const r2 = this.rotationalEquation2;
    const worldAxisA = HingeConstraint_update_tmpVec1;
    const worldAxisB = HingeConstraint_update_tmpVec2;
    const axisA = this.axisA;
    const axisB = this.axisB;
    super.update(); // Get world axes

    bodyA.quaternion.vmult(axisA, worldAxisA);
    bodyB.quaternion.vmult(axisB, worldAxisB);
    worldAxisA.tangents(r1.axisA, r2.axisA);
    r1.axisB.copy(worldAxisB);
    r2.axisB.copy(worldAxisB);

    if (this.motorEquation.enabled) {
      bodyA.quaternion.vmult(this.axisA, motor.axisA);
      bodyB.quaternion.vmult(this.axisB, motor.axisB);
    }
  }

}
const HingeConstraint_update_tmpVec1 = new Vec3();
const HingeConstraint_update_tmpVec2 = new Vec3();

/**
 * Constrains the slipping in a contact along a tangent
 */
class FrictionEquation extends Equation {
  // Tangent

  /**
   * @param slipForce should be +-F_friction = +-mu * F_normal = +-mu * m * g
   */
  constructor(bodyA, bodyB, slipForce) {
    super(bodyA, bodyB, -slipForce, slipForce);
    this.ri = new Vec3();
    this.rj = new Vec3();
    this.t = new Vec3();
  }

  computeB(h) {
    this.a;
    const b = this.b;
    this.bi;
    this.bj;
    const ri = this.ri;
    const rj = this.rj;
    const rixt = FrictionEquation_computeB_temp1;
    const rjxt = FrictionEquation_computeB_temp2;
    const t = this.t; // Caluclate cross products

    ri.cross(t, rixt);
    rj.cross(t, rjxt); // G = [-t -rixt t rjxt]
    // And remember, this is a pure velocity constraint, g is always zero!

    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    t.negate(GA.spatial);
    rixt.negate(GA.rotational);
    GB.spatial.copy(t);
    GB.rotational.copy(rjxt);
    const GW = this.computeGW();
    const GiMf = this.computeGiMf();
    const B = -GW * b - h * GiMf;
    return B;
  }

}
const FrictionEquation_computeB_temp1 = new Vec3();
const FrictionEquation_computeB_temp2 = new Vec3();

/**
 * Defines what happens when two materials meet.
 * @todo Refactor materials to materialA and materialB
 */
class ContactMaterial {
  /**
   * Identifier of this material.
   */

  /**
   * Participating materials.
   */

  /**
   * Friction coefficient.
   * @default 0.3
   */

  /**
   * Restitution coefficient.
   * @default 0.3
   */

  /**
   * Stiffness of the produced contact equations.
   * @default 1e7
   */

  /**
   * Relaxation time of the produced contact equations.
   * @default 3
   */

  /**
   * Stiffness of the produced friction equations.
   * @default 1e7
   */

  /**
   * Relaxation time of the produced friction equations
   * @default 3
   */
  constructor(m1, m2, options) {
    options = Utils.defaults(options, {
      friction: 0.3,
      restitution: 0.3,
      contactEquationStiffness: 1e7,
      contactEquationRelaxation: 3,
      frictionEquationStiffness: 1e7,
      frictionEquationRelaxation: 3
    });
    this.id = ContactMaterial.idCounter++;
    this.materials = [m1, m2];
    this.friction = options.friction;
    this.restitution = options.restitution;
    this.contactEquationStiffness = options.contactEquationStiffness;
    this.contactEquationRelaxation = options.contactEquationRelaxation;
    this.frictionEquationStiffness = options.frictionEquationStiffness;
    this.frictionEquationRelaxation = options.frictionEquationRelaxation;
  }

}
ContactMaterial.idCounter = 0;

/**
 * Defines a physics material.
 */
class Material {
  /**
   * Material name.
   * If options is a string, name will be set to that string.
   * @todo Deprecate this
   */

  /** Material id. */

  /**
   * Friction for this material.
   * If non-negative, it will be used instead of the friction given by ContactMaterials. If there's no matching ContactMaterial, the value from `defaultContactMaterial` in the World will be used.
   */

  /**
   * Restitution for this material.
   * If non-negative, it will be used instead of the restitution given by ContactMaterials. If there's no matching ContactMaterial, the value from `defaultContactMaterial` in the World will be used.
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    let name = ''; // Backwards compatibility fix

    if (typeof options === 'string') {
      //console.warn(`Passing a string to MaterialOptions is deprecated, and has no effect`)
      name = options;
      options = {};
    }

    this.name = name;
    this.id = Material.idCounter++;
    this.friction = typeof options.friction !== 'undefined' ? options.friction : -1;
    this.restitution = typeof options.restitution !== 'undefined' ? options.restitution : -1;
  }

}
Material.idCounter = 0;

/**
 * A spring, connecting two bodies.
 * @example
 *     const spring = new Spring(boxBody, sphereBody, {
 *       restLength: 0,
 *       stiffness: 50,
 *       damping: 1,
 *     })
 *
 *     // Compute the force after each step
 *     world.addEventListener('postStep', (event) => {
 *       spring.applyForce()
 *     })
 */
class Spring {
  /**
   * Rest length of the spring. A number > 0.
   * @default 1
   */

  /**
   * Stiffness of the spring. A number >= 0.
   * @default 100
   */

  /**
   * Damping of the spring. A number >= 0.
   * @default 1
   */

  /**
   * First connected body.
   */

  /**
   * Second connected body.
   */

  /**
   * Anchor for bodyA in local bodyA coordinates.
   * Where to hook the spring to body A, in local body coordinates.
   * @default new Vec3()
   */

  /**
   * Anchor for bodyB in local bodyB coordinates.
   * Where to hook the spring to body B, in local body coordinates.
   * @default new Vec3()
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    this.restLength = typeof options.restLength === 'number' ? options.restLength : 1;
    this.stiffness = options.stiffness || 100;
    this.damping = options.damping || 1;
    this.bodyA = bodyA;
    this.bodyB = bodyB;
    this.localAnchorA = new Vec3();
    this.localAnchorB = new Vec3();

    if (options.localAnchorA) {
      this.localAnchorA.copy(options.localAnchorA);
    }

    if (options.localAnchorB) {
      this.localAnchorB.copy(options.localAnchorB);
    }

    if (options.worldAnchorA) {
      this.setWorldAnchorA(options.worldAnchorA);
    }

    if (options.worldAnchorB) {
      this.setWorldAnchorB(options.worldAnchorB);
    }
  }
  /**
   * Set the anchor point on body A, using world coordinates.
   */


  setWorldAnchorA(worldAnchorA) {
    this.bodyA.pointToLocalFrame(worldAnchorA, this.localAnchorA);
  }
  /**
   * Set the anchor point on body B, using world coordinates.
   */


  setWorldAnchorB(worldAnchorB) {
    this.bodyB.pointToLocalFrame(worldAnchorB, this.localAnchorB);
  }
  /**
   * Get the anchor point on body A, in world coordinates.
   * @param result The vector to store the result in.
   */


  getWorldAnchorA(result) {
    this.bodyA.pointToWorldFrame(this.localAnchorA, result);
  }
  /**
   * Get the anchor point on body B, in world coordinates.
   * @param result The vector to store the result in.
   */


  getWorldAnchorB(result) {
    this.bodyB.pointToWorldFrame(this.localAnchorB, result);
  }
  /**
   * Apply the spring force to the connected bodies.
   */


  applyForce() {
    const k = this.stiffness;
    const d = this.damping;
    const l = this.restLength;
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    const r = applyForce_r;
    const r_unit = applyForce_r_unit;
    const u = applyForce_u;
    const f = applyForce_f;
    const tmp = applyForce_tmp;
    const worldAnchorA = applyForce_worldAnchorA;
    const worldAnchorB = applyForce_worldAnchorB;
    const ri = applyForce_ri;
    const rj = applyForce_rj;
    const ri_x_f = applyForce_ri_x_f;
    const rj_x_f = applyForce_rj_x_f; // Get world anchors

    this.getWorldAnchorA(worldAnchorA);
    this.getWorldAnchorB(worldAnchorB); // Get offset points

    worldAnchorA.vsub(bodyA.position, ri);
    worldAnchorB.vsub(bodyB.position, rj); // Compute distance vector between world anchor points

    worldAnchorB.vsub(worldAnchorA, r);
    const rlen = r.length();
    r_unit.copy(r);
    r_unit.normalize(); // Compute relative velocity of the anchor points, u

    bodyB.velocity.vsub(bodyA.velocity, u); // Add rotational velocity

    bodyB.angularVelocity.cross(rj, tmp);
    u.vadd(tmp, u);
    bodyA.angularVelocity.cross(ri, tmp);
    u.vsub(tmp, u); // F = - k * ( x - L ) - D * ( u )

    r_unit.scale(-k * (rlen - l) - d * u.dot(r_unit), f); // Add forces to bodies

    bodyA.force.vsub(f, bodyA.force);
    bodyB.force.vadd(f, bodyB.force); // Angular force

    ri.cross(f, ri_x_f);
    rj.cross(f, rj_x_f);
    bodyA.torque.vsub(ri_x_f, bodyA.torque);
    bodyB.torque.vadd(rj_x_f, bodyB.torque);
  }

}
const applyForce_r = new Vec3();
const applyForce_r_unit = new Vec3();
const applyForce_u = new Vec3();
const applyForce_f = new Vec3();
const applyForce_worldAnchorA = new Vec3();
const applyForce_worldAnchorB = new Vec3();
const applyForce_ri = new Vec3();
const applyForce_rj = new Vec3();
const applyForce_ri_x_f = new Vec3();
const applyForce_rj_x_f = new Vec3();
const applyForce_tmp = new Vec3();

/**
 * WheelInfo
 */
class WheelInfo {
  /**
   * Max travel distance of the suspension, in meters.
   * @default 1
   */

  /**
   * Speed to apply to the wheel rotation when the wheel is sliding.
   * @default -0.1
   */

  /**
   * If the customSlidingRotationalSpeed should be used.
   * @default false
   */

  /**
   * sliding
   */

  /**
   * Connection point, defined locally in the chassis body frame.
   */

  /**
   * chassisConnectionPointWorld
   */

  /**
   * directionLocal
   */

  /**
   * directionWorld
   */

  /**
   * axleLocal
   */

  /**
   * axleWorld
   */

  /**
   * suspensionRestLength
   * @default 1
   */

  /**
   * suspensionMaxLength
   * @default 2
   */

  /**
   * radius
   * @default 1
   */

  /**
   * suspensionStiffness
   * @default 100
   */

  /**
   * dampingCompression
   * @default 10
   */

  /**
   * dampingRelaxation
   * @default 10
   */

  /**
   * frictionSlip
   * @default 10.5
   */

  /** forwardAcceleration */

  /** sideAcceleration */

  /**
   * steering
   * @default 0
   */

  /**
   * Rotation value, in radians.
   * @default 0
   */

  /**
   * deltaRotation
   * @default 0
   */

  /**
   * rollInfluence
   * @default 0.01
   */

  /**
   * maxSuspensionForce
   */

  /**
   * engineForce
   */

  /**
   * brake
   */

  /**
   * isFrontWheel
   * @default true
   */

  /**
   * clippedInvContactDotSuspension
   * @default 1
   */

  /**
   * suspensionRelativeVelocity
   * @default 0
   */

  /**
   * suspensionForce
   * @default 0
   */

  /**
   * slipInfo
   */

  /**
   * skidInfo
   * @default 0
   */

  /**
   * suspensionLength
   * @default 0
   */

  /**
   * sideImpulse
   */

  /**
   * forwardImpulse
   */

  /**
   * The result from raycasting.
   */

  /**
   * Wheel world transform.
   */

  /**
   * isInContact
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    options = Utils.defaults(options, {
      chassisConnectionPointLocal: new Vec3(),
      chassisConnectionPointWorld: new Vec3(),
      directionLocal: new Vec3(),
      directionWorld: new Vec3(),
      axleLocal: new Vec3(),
      axleWorld: new Vec3(),
      suspensionRestLength: 1,
      suspensionMaxLength: 2,
      radius: 1,
      suspensionStiffness: 100,
      dampingCompression: 10,
      dampingRelaxation: 10,
      frictionSlip: 10.5,
      forwardAcceleration: 1,
      sideAcceleration: 1,
      steering: 0,
      rotation: 0,
      deltaRotation: 0,
      rollInfluence: 0.01,
      maxSuspensionForce: Number.MAX_VALUE,
      isFrontWheel: true,
      clippedInvContactDotSuspension: 1,
      suspensionRelativeVelocity: 0,
      suspensionForce: 0,
      slipInfo: 0,
      skidInfo: 0,
      suspensionLength: 0,
      maxSuspensionTravel: 1,
      useCustomSlidingRotationalSpeed: false,
      customSlidingRotationalSpeed: -0.1
    });
    this.maxSuspensionTravel = options.maxSuspensionTravel;
    this.customSlidingRotationalSpeed = options.customSlidingRotationalSpeed;
    this.useCustomSlidingRotationalSpeed = options.useCustomSlidingRotationalSpeed;
    this.sliding = false;
    this.chassisConnectionPointLocal = options.chassisConnectionPointLocal.clone();
    this.chassisConnectionPointWorld = options.chassisConnectionPointWorld.clone();
    this.directionLocal = options.directionLocal.clone();
    this.directionWorld = options.directionWorld.clone();
    this.axleLocal = options.axleLocal.clone();
    this.axleWorld = options.axleWorld.clone();
    this.suspensionRestLength = options.suspensionRestLength;
    this.suspensionMaxLength = options.suspensionMaxLength;
    this.radius = options.radius;
    this.suspensionStiffness = options.suspensionStiffness;
    this.dampingCompression = options.dampingCompression;
    this.dampingRelaxation = options.dampingRelaxation;
    this.frictionSlip = options.frictionSlip;
    this.forwardAcceleration = options.forwardAcceleration;
    this.sideAcceleration = options.sideAcceleration;
    this.steering = 0;
    this.rotation = 0;
    this.deltaRotation = 0;
    this.rollInfluence = options.rollInfluence;
    this.maxSuspensionForce = options.maxSuspensionForce;
    this.engineForce = 0;
    this.brake = 0;
    this.isFrontWheel = options.isFrontWheel;
    this.clippedInvContactDotSuspension = 1;
    this.suspensionRelativeVelocity = 0;
    this.suspensionForce = 0;
    this.slipInfo = 0;
    this.skidInfo = 0;
    this.suspensionLength = 0;
    this.sideImpulse = 0;
    this.forwardImpulse = 0;
    this.raycastResult = new RaycastResult();
    this.worldTransform = new Transform();
    this.isInContact = false;
  }

  updateWheel(chassis) {
    const raycastResult = this.raycastResult;

    if (this.isInContact) {
      const project = raycastResult.hitNormalWorld.dot(raycastResult.directionWorld);
      raycastResult.hitPointWorld.vsub(chassis.position, relpos);
      chassis.getVelocityAtWorldPoint(relpos, chassis_velocity_at_contactPoint);
      const projVel = raycastResult.hitNormalWorld.dot(chassis_velocity_at_contactPoint);

      if (project >= -0.1) {
        this.suspensionRelativeVelocity = 0.0;
        this.clippedInvContactDotSuspension = 1.0 / 0.1;
      } else {
        const inv = -1 / project;
        this.suspensionRelativeVelocity = projVel * inv;
        this.clippedInvContactDotSuspension = inv;
      }
    } else {
      // Not in contact : position wheel in a nice (rest length) position
      raycastResult.suspensionLength = this.suspensionRestLength;
      this.suspensionRelativeVelocity = 0.0;
      raycastResult.directionWorld.scale(-1, raycastResult.hitNormalWorld);
      this.clippedInvContactDotSuspension = 1.0;
    }
  }

}
const chassis_velocity_at_contactPoint = new Vec3();
const relpos = new Vec3();

/**
 * Vehicle helper class that casts rays from the wheel positions towards the ground and applies forces.
 */
class RaycastVehicle {
  /** The car chassis body. */

  /** The wheels. */

  /** Will be set to true if the car is sliding. */

  /** Index of the right axis. x=0, y=1, z=2 */

  /** Index of the forward axis. x=0, y=1, z=2 */

  /** Index of the up axis. x=0, y=1, z=2 */

  /** The constraints. */

  /** Optional pre-step callback. */

  /** Number of wheels on the ground. */
  constructor(options) {
    this.chassisBody = options.chassisBody;
    this.wheelInfos = [];
    this.sliding = false;
    this.world = null;
    this.indexRightAxis = typeof options.indexRightAxis !== 'undefined' ? options.indexRightAxis : 2;
    this.indexForwardAxis = typeof options.indexForwardAxis !== 'undefined' ? options.indexForwardAxis : 0;
    this.indexUpAxis = typeof options.indexUpAxis !== 'undefined' ? options.indexUpAxis : 1;
    this.constraints = [];

    this.preStepCallback = () => {};

    this.currentVehicleSpeedKmHour = 0;
    this.numWheelsOnGround = 0;
  }
  /**
   * Add a wheel. For information about the options, see `WheelInfo`.
   */


  addWheel(options) {
    if (options === void 0) {
      options = {};
    }

    const info = new WheelInfo(options);
    const index = this.wheelInfos.length;
    this.wheelInfos.push(info);
    return index;
  }
  /**
   * Set the steering value of a wheel.
   */


  setSteeringValue(value, wheelIndex) {
    const wheel = this.wheelInfos[wheelIndex];
    wheel.steering = value;
  }
  /**
   * Set the wheel force to apply on one of the wheels each time step
   */


  applyEngineForce(value, wheelIndex) {
    this.wheelInfos[wheelIndex].engineForce = value;
  }
  /**
   * Set the braking force of a wheel
   */


  setBrake(brake, wheelIndex) {
    this.wheelInfos[wheelIndex].brake = brake;
  }
  /**
   * Add the vehicle including its constraints to the world.
   */


  addToWorld(world) {
    world.addBody(this.chassisBody);
    const that = this;

    this.preStepCallback = () => {
      that.updateVehicle(world.dt);
    };

    world.addEventListener('preStep', this.preStepCallback);
    this.world = world;
  }
  /**
   * Get one of the wheel axles, world-oriented.
   */


  getVehicleAxisWorld(axisIndex, result) {
    result.set(axisIndex === 0 ? 1 : 0, axisIndex === 1 ? 1 : 0, axisIndex === 2 ? 1 : 0);
    this.chassisBody.vectorToWorldFrame(result, result);
  }

  updateVehicle(timeStep) {
    const wheelInfos = this.wheelInfos;
    const numWheels = wheelInfos.length;
    const chassisBody = this.chassisBody;

    for (let i = 0; i < numWheels; i++) {
      this.updateWheelTransform(i);
    }

    this.currentVehicleSpeedKmHour = 3.6 * chassisBody.velocity.length();
    const forwardWorld = new Vec3();
    this.getVehicleAxisWorld(this.indexForwardAxis, forwardWorld);

    if (forwardWorld.dot(chassisBody.velocity) < 0) {
      this.currentVehicleSpeedKmHour *= -1;
    } // simulate suspension


    for (let i = 0; i < numWheels; i++) {
      this.castRay(wheelInfos[i]);
    }

    this.updateSuspension(timeStep);
    const impulse = new Vec3();
    const relpos = new Vec3();

    for (let i = 0; i < numWheels; i++) {
      //apply suspension force
      const wheel = wheelInfos[i];
      let suspensionForce = wheel.suspensionForce;

      if (suspensionForce > wheel.maxSuspensionForce) {
        suspensionForce = wheel.maxSuspensionForce;
      }

      wheel.raycastResult.hitNormalWorld.scale(suspensionForce * timeStep, impulse);
      wheel.raycastResult.hitPointWorld.vsub(chassisBody.position, relpos);
      chassisBody.applyImpulse(impulse, relpos);
    }

    this.updateFriction(timeStep);
    const hitNormalWorldScaledWithProj = new Vec3();
    const fwd = new Vec3();
    const vel = new Vec3();

    for (let i = 0; i < numWheels; i++) {
      const wheel = wheelInfos[i]; //const relpos = new Vec3();
      //wheel.chassisConnectionPointWorld.vsub(chassisBody.position, relpos);

      chassisBody.getVelocityAtWorldPoint(wheel.chassisConnectionPointWorld, vel); // Hack to get the rotation in the correct direction

      let m = 1;

      switch (this.indexUpAxis) {
        case 1:
          m = -1;
          break;
      }

      if (wheel.isInContact) {
        this.getVehicleAxisWorld(this.indexForwardAxis, fwd);
        const proj = fwd.dot(wheel.raycastResult.hitNormalWorld);
        wheel.raycastResult.hitNormalWorld.scale(proj, hitNormalWorldScaledWithProj);
        fwd.vsub(hitNormalWorldScaledWithProj, fwd);
        const proj2 = fwd.dot(vel);
        wheel.deltaRotation = m * proj2 * timeStep / wheel.radius;
      }

      if ((wheel.sliding || !wheel.isInContact) && wheel.engineForce !== 0 && wheel.useCustomSlidingRotationalSpeed) {
        // Apply custom rotation when accelerating and sliding
        wheel.deltaRotation = (wheel.engineForce > 0 ? 1 : -1) * wheel.customSlidingRotationalSpeed * timeStep;
      } // Lock wheels


      if (Math.abs(wheel.brake) > Math.abs(wheel.engineForce)) {
        wheel.deltaRotation = 0;
      }

      wheel.rotation += wheel.deltaRotation; // Use the old value

      wheel.deltaRotation *= 0.99; // damping of rotation when not in contact
    }
  }

  updateSuspension(deltaTime) {
    const chassisBody = this.chassisBody;
    const chassisMass = chassisBody.mass;
    const wheelInfos = this.wheelInfos;
    const numWheels = wheelInfos.length;

    for (let w_it = 0; w_it < numWheels; w_it++) {
      const wheel = wheelInfos[w_it];

      if (wheel.isInContact) {
        let force; // Spring

        const susp_length = wheel.suspensionRestLength;
        const current_length = wheel.suspensionLength;
        const length_diff = susp_length - current_length;
        force = wheel.suspensionStiffness * length_diff * wheel.clippedInvContactDotSuspension; // Damper

        const projected_rel_vel = wheel.suspensionRelativeVelocity;
        let susp_damping;

        if (projected_rel_vel < 0) {
          susp_damping = wheel.dampingCompression;
        } else {
          susp_damping = wheel.dampingRelaxation;
        }

        force -= susp_damping * projected_rel_vel;
        wheel.suspensionForce = force * chassisMass;

        if (wheel.suspensionForce < 0) {
          wheel.suspensionForce = 0;
        }
      } else {
        wheel.suspensionForce = 0;
      }
    }
  }
  /**
   * Remove the vehicle including its constraints from the world.
   */


  removeFromWorld(world) {
    this.constraints;
    world.removeBody(this.chassisBody);
    world.removeEventListener('preStep', this.preStepCallback);
    this.world = null;
  }

  castRay(wheel) {
    const rayvector = castRay_rayvector;
    const target = castRay_target;
    this.updateWheelTransformWorld(wheel);
    const chassisBody = this.chassisBody;
    let depth = -1;
    const raylen = wheel.suspensionRestLength + wheel.radius;
    wheel.directionWorld.scale(raylen, rayvector);
    const source = wheel.chassisConnectionPointWorld;
    source.vadd(rayvector, target);
    const raycastResult = wheel.raycastResult;
    raycastResult.reset(); // Turn off ray collision with the chassis temporarily

    const oldState = chassisBody.collisionResponse;
    chassisBody.collisionResponse = false; // Cast ray against world

    this.world.rayTest(source, target, raycastResult);
    chassisBody.collisionResponse = oldState;
    const object = raycastResult.body;
    wheel.raycastResult.groundObject = 0;

    if (object) {
      depth = raycastResult.distance;
      wheel.raycastResult.hitNormalWorld = raycastResult.hitNormalWorld;
      wheel.isInContact = true;
      const hitDistance = raycastResult.distance;
      wheel.suspensionLength = hitDistance - wheel.radius; // clamp on max suspension travel

      const minSuspensionLength = wheel.suspensionRestLength - wheel.maxSuspensionTravel;
      const maxSuspensionLength = wheel.suspensionRestLength + wheel.maxSuspensionTravel;

      if (wheel.suspensionLength < minSuspensionLength) {
        wheel.suspensionLength = minSuspensionLength;
      }

      if (wheel.suspensionLength > maxSuspensionLength) {
        wheel.suspensionLength = maxSuspensionLength;
        wheel.raycastResult.reset();
      }

      const denominator = wheel.raycastResult.hitNormalWorld.dot(wheel.directionWorld);
      const chassis_velocity_at_contactPoint = new Vec3();
      chassisBody.getVelocityAtWorldPoint(wheel.raycastResult.hitPointWorld, chassis_velocity_at_contactPoint);
      const projVel = wheel.raycastResult.hitNormalWorld.dot(chassis_velocity_at_contactPoint);

      if (denominator >= -0.1) {
        wheel.suspensionRelativeVelocity = 0;
        wheel.clippedInvContactDotSuspension = 1 / 0.1;
      } else {
        const inv = -1 / denominator;
        wheel.suspensionRelativeVelocity = projVel * inv;
        wheel.clippedInvContactDotSuspension = inv;
      }
    } else {
      //put wheel info as in rest position
      wheel.suspensionLength = wheel.suspensionRestLength + 0 * wheel.maxSuspensionTravel;
      wheel.suspensionRelativeVelocity = 0.0;
      wheel.directionWorld.scale(-1, wheel.raycastResult.hitNormalWorld);
      wheel.clippedInvContactDotSuspension = 1.0;
    }

    return depth;
  }

  updateWheelTransformWorld(wheel) {
    wheel.isInContact = false;
    const chassisBody = this.chassisBody;
    chassisBody.pointToWorldFrame(wheel.chassisConnectionPointLocal, wheel.chassisConnectionPointWorld);
    chassisBody.vectorToWorldFrame(wheel.directionLocal, wheel.directionWorld);
    chassisBody.vectorToWorldFrame(wheel.axleLocal, wheel.axleWorld);
  }
  /**
   * Update one of the wheel transform.
   * Note when rendering wheels: during each step, wheel transforms are updated BEFORE the chassis; ie. their position becomes invalid after the step. Thus when you render wheels, you must update wheel transforms before rendering them. See raycastVehicle demo for an example.
   * @param wheelIndex The wheel index to update.
   */


  updateWheelTransform(wheelIndex) {
    const up = tmpVec4;
    const right = tmpVec5;
    const fwd = tmpVec6;
    const wheel = this.wheelInfos[wheelIndex];
    this.updateWheelTransformWorld(wheel);
    wheel.directionLocal.scale(-1, up);
    right.copy(wheel.axleLocal);
    up.cross(right, fwd);
    fwd.normalize();
    right.normalize(); // Rotate around steering over the wheelAxle

    const steering = wheel.steering;
    const steeringOrn = new Quaternion();
    steeringOrn.setFromAxisAngle(up, steering);
    const rotatingOrn = new Quaternion();
    rotatingOrn.setFromAxisAngle(right, wheel.rotation); // World rotation of the wheel

    const q = wheel.worldTransform.quaternion;
    this.chassisBody.quaternion.mult(steeringOrn, q);
    q.mult(rotatingOrn, q);
    q.normalize(); // world position of the wheel

    const p = wheel.worldTransform.position;
    p.copy(wheel.directionWorld);
    p.scale(wheel.suspensionLength, p);
    p.vadd(wheel.chassisConnectionPointWorld, p);
  }
  /**
   * Get the world transform of one of the wheels
   */


  getWheelTransformWorld(wheelIndex) {
    return this.wheelInfos[wheelIndex].worldTransform;
  }

  updateFriction(timeStep) {
    const surfNormalWS_scaled_proj = updateFriction_surfNormalWS_scaled_proj; //calculate the impulse, so that the wheels don't move sidewards

    const wheelInfos = this.wheelInfos;
    const numWheels = wheelInfos.length;
    const chassisBody = this.chassisBody;
    const forwardWS = updateFriction_forwardWS;
    const axle = updateFriction_axle;
    this.numWheelsOnGround = 0;

    for (let i = 0; i < numWheels; i++) {
      const wheel = wheelInfos[i];
      const groundObject = wheel.raycastResult.body;

      if (groundObject) {
        this.numWheelsOnGround++;
      }

      wheel.sideImpulse = 0;
      wheel.forwardImpulse = 0;

      if (!forwardWS[i]) {
        forwardWS[i] = new Vec3();
      }

      if (!axle[i]) {
        axle[i] = new Vec3();
      }
    }

    for (let i = 0; i < numWheels; i++) {
      const wheel = wheelInfos[i];
      const groundObject = wheel.raycastResult.body;

      if (groundObject) {
        const axlei = axle[i];
        const wheelTrans = this.getWheelTransformWorld(i); // Get world axle

        wheelTrans.vectorToWorldFrame(directions[this.indexRightAxis], axlei);
        const surfNormalWS = wheel.raycastResult.hitNormalWorld;
        const proj = axlei.dot(surfNormalWS);
        surfNormalWS.scale(proj, surfNormalWS_scaled_proj);
        axlei.vsub(surfNormalWS_scaled_proj, axlei);
        axlei.normalize();
        surfNormalWS.cross(axlei, forwardWS[i]);
        forwardWS[i].normalize();
        wheel.sideImpulse = resolveSingleBilateral(chassisBody, wheel.raycastResult.hitPointWorld, groundObject, wheel.raycastResult.hitPointWorld, axlei);
        wheel.sideImpulse *= sideFrictionStiffness2;
      }
    }

    const sideFactor = 1;
    const fwdFactor = 0.5;
    this.sliding = false;

    for (let i = 0; i < numWheels; i++) {
      const wheel = wheelInfos[i];
      const groundObject = wheel.raycastResult.body;
      let rollingFriction = 0;
      wheel.slipInfo = 1;

      if (groundObject) {
        const defaultRollingFrictionImpulse = 0;
        const maxImpulse = wheel.brake ? wheel.brake : defaultRollingFrictionImpulse; // btWheelContactPoint contactPt(chassisBody,groundObject,wheelInfraycastInfo.hitPointWorld,forwardWS[wheel],maxImpulse);
        // rollingFriction = calcRollingFriction(contactPt);

        rollingFriction = calcRollingFriction(chassisBody, groundObject, wheel.raycastResult.hitPointWorld, forwardWS[i], maxImpulse);
        rollingFriction += wheel.engineForce * timeStep; // rollingFriction = 0;

        const factor = maxImpulse / rollingFriction;
        wheel.slipInfo *= factor;
      } //switch between active rolling (throttle), braking and non-active rolling friction (nthrottle/break)


      wheel.forwardImpulse = 0;
      wheel.skidInfo = 1;

      if (groundObject) {
        wheel.skidInfo = 1;
        const maximp = wheel.suspensionForce * timeStep * wheel.frictionSlip;
        const maximpSide = maximp;
        const maximpSquared = maximp * maximpSide;
        wheel.forwardImpulse = rollingFriction; //wheelInfo.engineForce* timeStep;

        const x = wheel.forwardImpulse * fwdFactor / wheel.forwardAcceleration;
        const y = wheel.sideImpulse * sideFactor / wheel.sideAcceleration;
        const impulseSquared = x * x + y * y;
        wheel.sliding = false;

        if (impulseSquared > maximpSquared) {
          this.sliding = true;
          wheel.sliding = true;
          const factor = maximp / Math.sqrt(impulseSquared);
          wheel.skidInfo *= factor;
        }
      }
    }

    if (this.sliding) {
      for (let i = 0; i < numWheels; i++) {
        const wheel = wheelInfos[i];

        if (wheel.sideImpulse !== 0) {
          if (wheel.skidInfo < 1) {
            wheel.forwardImpulse *= wheel.skidInfo;
            wheel.sideImpulse *= wheel.skidInfo;
          }
        }
      }
    } // apply the impulses


    for (let i = 0; i < numWheels; i++) {
      const wheel = wheelInfos[i];
      const rel_pos = new Vec3();
      wheel.raycastResult.hitPointWorld.vsub(chassisBody.position, rel_pos); // cannons applyimpulse is using world coord for the position
      //rel_pos.copy(wheel.raycastResult.hitPointWorld);

      if (wheel.forwardImpulse !== 0) {
        const impulse = new Vec3();
        forwardWS[i].scale(wheel.forwardImpulse, impulse);
        chassisBody.applyImpulse(impulse, rel_pos);
      }

      if (wheel.sideImpulse !== 0) {
        const groundObject = wheel.raycastResult.body;
        const rel_pos2 = new Vec3();
        wheel.raycastResult.hitPointWorld.vsub(groundObject.position, rel_pos2); //rel_pos2.copy(wheel.raycastResult.hitPointWorld);

        const sideImp = new Vec3();
        axle[i].scale(wheel.sideImpulse, sideImp); // Scale the relative position in the up direction with rollInfluence.
        // If rollInfluence is 1, the impulse will be applied on the hitPoint (easy to roll over), if it is zero it will be applied in the same plane as the center of mass (not easy to roll over).

        chassisBody.vectorToLocalFrame(rel_pos, rel_pos);
        rel_pos['xyz'[this.indexUpAxis]] *= wheel.rollInfluence;
        chassisBody.vectorToWorldFrame(rel_pos, rel_pos);
        chassisBody.applyImpulse(sideImp, rel_pos); //apply friction impulse on the ground

        sideImp.scale(-1, sideImp);
        groundObject.applyImpulse(sideImp, rel_pos2);
      }
    }
  }

}
new Vec3();
new Vec3();
new Vec3();
const tmpVec4 = new Vec3();
const tmpVec5 = new Vec3();
const tmpVec6 = new Vec3();
new Ray();
new Vec3();
const castRay_rayvector = new Vec3();
const castRay_target = new Vec3();
const directions = [new Vec3(1, 0, 0), new Vec3(0, 1, 0), new Vec3(0, 0, 1)];
const updateFriction_surfNormalWS_scaled_proj = new Vec3();
const updateFriction_axle = [];
const updateFriction_forwardWS = [];
const sideFrictionStiffness2 = 1;
const calcRollingFriction_vel1 = new Vec3();
const calcRollingFriction_vel2 = new Vec3();
const calcRollingFriction_vel = new Vec3();

function calcRollingFriction(body0, body1, frictionPosWorld, frictionDirectionWorld, maxImpulse) {
  let j1 = 0;
  const contactPosWorld = frictionPosWorld; // const rel_pos1 = new Vec3();
  // const rel_pos2 = new Vec3();

  const vel1 = calcRollingFriction_vel1;
  const vel2 = calcRollingFriction_vel2;
  const vel = calcRollingFriction_vel; // contactPosWorld.vsub(body0.position, rel_pos1);
  // contactPosWorld.vsub(body1.position, rel_pos2);

  body0.getVelocityAtWorldPoint(contactPosWorld, vel1);
  body1.getVelocityAtWorldPoint(contactPosWorld, vel2);
  vel1.vsub(vel2, vel);
  const vrel = frictionDirectionWorld.dot(vel);
  const denom0 = computeImpulseDenominator(body0, frictionPosWorld, frictionDirectionWorld);
  const denom1 = computeImpulseDenominator(body1, frictionPosWorld, frictionDirectionWorld);
  const relaxation = 1;
  const jacDiagABInv = relaxation / (denom0 + denom1); // calculate j that moves us to zero relative velocity

  j1 = -vrel * jacDiagABInv;

  if (maxImpulse < j1) {
    j1 = maxImpulse;
  }

  if (j1 < -maxImpulse) {
    j1 = -maxImpulse;
  }

  return j1;
}

const computeImpulseDenominator_r0 = new Vec3();
const computeImpulseDenominator_c0 = new Vec3();
const computeImpulseDenominator_vec = new Vec3();
const computeImpulseDenominator_m = new Vec3();

function computeImpulseDenominator(body, pos, normal) {
  const r0 = computeImpulseDenominator_r0;
  const c0 = computeImpulseDenominator_c0;
  const vec = computeImpulseDenominator_vec;
  const m = computeImpulseDenominator_m;
  pos.vsub(body.position, r0);
  r0.cross(normal, c0);
  body.invInertiaWorld.vmult(c0, m);
  m.cross(r0, vec);
  return body.invMass + normal.dot(vec);
}

const resolveSingleBilateral_vel1 = new Vec3();
const resolveSingleBilateral_vel2 = new Vec3();
const resolveSingleBilateral_vel = new Vec3(); // bilateral constraint between two dynamic objects

function resolveSingleBilateral(body1, pos1, body2, pos2, normal) {
  const normalLenSqr = normal.lengthSquared();

  if (normalLenSqr > 1.1) {
    return 0; // no impulse
  } // const rel_pos1 = new Vec3();
  // const rel_pos2 = new Vec3();
  // pos1.vsub(body1.position, rel_pos1);
  // pos2.vsub(body2.position, rel_pos2);


  const vel1 = resolveSingleBilateral_vel1;
  const vel2 = resolveSingleBilateral_vel2;
  const vel = resolveSingleBilateral_vel;
  body1.getVelocityAtWorldPoint(pos1, vel1);
  body2.getVelocityAtWorldPoint(pos2, vel2);
  vel1.vsub(vel2, vel);
  const rel_vel = normal.dot(vel);
  const contactDamping = 0.2;
  const massTerm = 1 / (body1.invMass + body2.invMass);
  const impulse = -contactDamping * rel_vel * massTerm;
  return impulse;
}

/**
 * Spherical shape
 * @example
 *     const radius = 1
 *     const sphereShape = new CANNON.Sphere(radius)
 *     const sphereBody = new CANNON.Body({ mass: 1, shape: sphereShape })
 *     world.addBody(sphereBody)
 */
class Sphere extends Shape {
  /**
   * The radius of the sphere.
   */

  /**
   *
   * @param radius The radius of the sphere, a non-negative number.
   */
  constructor(radius) {
    super({
      type: Shape.types.SPHERE
    });
    this.radius = radius !== undefined ? radius : 1.0;

    if (this.radius < 0) {
      throw new Error('The sphere radius cannot be negative.');
    }

    this.updateBoundingSphereRadius();
  }
  /** calculateLocalInertia */


  calculateLocalInertia(mass, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const I = 2.0 * mass * this.radius * this.radius / 5.0;
    target.x = I;
    target.y = I;
    target.z = I;
    return target;
  }
  /** volume */


  volume() {
    return 4.0 * Math.PI * Math.pow(this.radius, 3) / 3.0;
  }

  updateBoundingSphereRadius() {
    this.boundingSphereRadius = this.radius;
  }

  calculateWorldAABB(pos, quat, min, max) {
    const r = this.radius;
    const axes = ['x', 'y', 'z'];

    for (let i = 0; i < axes.length; i++) {
      const ax = axes[i];
      min[ax] = pos[ax] - r;
      max[ax] = pos[ax] + r;
    }
  }

}

/**
 * Simple vehicle helper class with spherical rigid body wheels.
 */
class RigidVehicle {
  /**
   * The bodies of the wheels.
   */

  /**
   * The chassis body.
   */

  /**
   * The constraints.
   */

  /**
   * The wheel axes.
   */

  /**
   * The wheel forces.
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    this.wheelBodies = [];
    this.coordinateSystem = typeof options.coordinateSystem !== 'undefined' ? options.coordinateSystem.clone() : new Vec3(1, 2, 3);

    if (options.chassisBody) {
      this.chassisBody = options.chassisBody;
    } else {
      // No chassis body given. Create it!
      this.chassisBody = new Body({
        mass: 1,
        shape: new Box(new Vec3(5, 0.5, 2))
      });
    }

    this.constraints = [];
    this.wheelAxes = [];
    this.wheelForces = [];
  }
  /**
   * Add a wheel
   */


  addWheel(options) {
    if (options === void 0) {
      options = {};
    }

    let wheelBody;

    if (options.body) {
      wheelBody = options.body;
    } else {
      // No wheel body given. Create it!
      wheelBody = new Body({
        mass: 1,
        shape: new Sphere(1.2)
      });
    }

    this.wheelBodies.push(wheelBody);
    this.wheelForces.push(0); // Position constrain wheels

    const position = typeof options.position !== 'undefined' ? options.position.clone() : new Vec3(); // Set position locally to the chassis

    const worldPosition = new Vec3();
    this.chassisBody.pointToWorldFrame(position, worldPosition);
    wheelBody.position.set(worldPosition.x, worldPosition.y, worldPosition.z); // Constrain wheel

    const axis = typeof options.axis !== 'undefined' ? options.axis.clone() : new Vec3(0, 0, 1);
    this.wheelAxes.push(axis);
    const hingeConstraint = new HingeConstraint(this.chassisBody, wheelBody, {
      pivotA: position,
      axisA: axis,
      pivotB: Vec3.ZERO,
      axisB: axis,
      collideConnected: false
    });
    this.constraints.push(hingeConstraint);
    return this.wheelBodies.length - 1;
  }
  /**
   * Set the steering value of a wheel.
   * @todo check coordinateSystem
   */


  setSteeringValue(value, wheelIndex) {
    // Set angle of the hinge axis
    const axis = this.wheelAxes[wheelIndex];
    const c = Math.cos(value);
    const s = Math.sin(value);
    const x = axis.x;
    const z = axis.z;
    this.constraints[wheelIndex].axisA.set(-c * x + s * z, 0, s * x + c * z);
  }
  /**
   * Set the target rotational speed of the hinge constraint.
   */


  setMotorSpeed(value, wheelIndex) {
    const hingeConstraint = this.constraints[wheelIndex];
    hingeConstraint.enableMotor();
    hingeConstraint.motorTargetVelocity = value;
  }
  /**
   * Set the target rotational speed of the hinge constraint.
   */


  disableMotor(wheelIndex) {
    const hingeConstraint = this.constraints[wheelIndex];
    hingeConstraint.disableMotor();
  }
  /**
   * Set the wheel force to apply on one of the wheels each time step
   */


  setWheelForce(value, wheelIndex) {
    this.wheelForces[wheelIndex] = value;
  }
  /**
   * Apply a torque on one of the wheels.
   */


  applyWheelForce(value, wheelIndex) {
    const axis = this.wheelAxes[wheelIndex];
    const wheelBody = this.wheelBodies[wheelIndex];
    const bodyTorque = wheelBody.torque;
    axis.scale(value, torque);
    wheelBody.vectorToWorldFrame(torque, torque);
    bodyTorque.vadd(torque, bodyTorque);
  }
  /**
   * Add the vehicle including its constraints to the world.
   */


  addToWorld(world) {
    const constraints = this.constraints;
    const bodies = this.wheelBodies.concat([this.chassisBody]);

    for (let i = 0; i < bodies.length; i++) {
      world.addBody(bodies[i]);
    }

    for (let i = 0; i < constraints.length; i++) {
      world.addConstraint(constraints[i]);
    }

    world.addEventListener('preStep', this._update.bind(this));
  }

  _update() {
    const wheelForces = this.wheelForces;

    for (let i = 0; i < wheelForces.length; i++) {
      this.applyWheelForce(wheelForces[i], i);
    }
  }
  /**
   * Remove the vehicle including its constraints from the world.
   */


  removeFromWorld(world) {
    const constraints = this.constraints;
    const bodies = this.wheelBodies.concat([this.chassisBody]);

    for (let i = 0; i < bodies.length; i++) {
      world.removeBody(bodies[i]);
    }

    for (let i = 0; i < constraints.length; i++) {
      world.removeConstraint(constraints[i]);
    }
  }
  /**
   * Get current rotational velocity of a wheel
   */


  getWheelSpeed(wheelIndex) {
    const axis = this.wheelAxes[wheelIndex];
    const wheelBody = this.wheelBodies[wheelIndex];
    const w = wheelBody.angularVelocity;
    this.chassisBody.vectorToWorldFrame(axis, worldAxis);
    return w.dot(worldAxis);
  }

}
const torque = new Vec3();
const worldAxis = new Vec3();

/**
 * Smoothed-particle hydrodynamics system
 * @todo Make parameters customizable in the constructor
 */
class SPHSystem {
  /**
   * The particles array.
   */

  /**
   * Density of the system (kg/m3).
   * @default 1
   */

  /**
   * Distance below which two particles are considered to be neighbors.
   * It should be adjusted so there are about 15-20 neighbor particles within this radius.
   * @default 1
   */

  /**
   * @default 1
   */

  /**
   * Viscosity of the system.
   * @default 0.01
   */

  /**
   * @default 0.000001
   */
  constructor() {
    this.particles = [];
    this.density = 1;
    this.smoothingRadius = 1;
    this.speedOfSound = 1;
    this.viscosity = 0.01;
    this.eps = 0.000001; // Stuff Computed per particle

    this.pressures = [];
    this.densities = [];
    this.neighbors = [];
  }
  /**
   * Add a particle to the system.
   */


  add(particle) {
    this.particles.push(particle);

    if (this.neighbors.length < this.particles.length) {
      this.neighbors.push([]);
    }
  }
  /**
   * Remove a particle from the system.
   */


  remove(particle) {
    const idx = this.particles.indexOf(particle);

    if (idx !== -1) {
      this.particles.splice(idx, 1);

      if (this.neighbors.length > this.particles.length) {
        this.neighbors.pop();
      }
    }
  }
  /**
   * Get neighbors within smoothing volume, save in the array neighbors
   */


  getNeighbors(particle, neighbors) {
    const N = this.particles.length;
    const id = particle.id;
    const R2 = this.smoothingRadius * this.smoothingRadius;
    const dist = SPHSystem_getNeighbors_dist;

    for (let i = 0; i !== N; i++) {
      const p = this.particles[i];
      p.position.vsub(particle.position, dist);

      if (id !== p.id && dist.lengthSquared() < R2) {
        neighbors.push(p);
      }
    }
  }

  update() {
    const N = this.particles.length;
    const dist = SPHSystem_update_dist;
    const cs = this.speedOfSound;
    const eps = this.eps;

    for (let i = 0; i !== N; i++) {
      const p = this.particles[i]; // Current particle

      const neighbors = this.neighbors[i]; // Get neighbors

      neighbors.length = 0;
      this.getNeighbors(p, neighbors);
      neighbors.push(this.particles[i]); // Add current too

      const numNeighbors = neighbors.length; // Accumulate density for the particle

      let sum = 0.0;

      for (let j = 0; j !== numNeighbors; j++) {
        //printf("Current particle has position %f %f %f\n",objects[id].pos.x(),objects[id].pos.y(),objects[id].pos.z());
        p.position.vsub(neighbors[j].position, dist);
        const len = dist.length();
        const weight = this.w(len);
        sum += neighbors[j].mass * weight;
      } // Save


      this.densities[i] = sum;
      this.pressures[i] = cs * cs * (this.densities[i] - this.density);
    } // Add forces
    // Sum to these accelerations


    const a_pressure = SPHSystem_update_a_pressure;
    const a_visc = SPHSystem_update_a_visc;
    const gradW = SPHSystem_update_gradW;
    const r_vec = SPHSystem_update_r_vec;
    const u = SPHSystem_update_u;

    for (let i = 0; i !== N; i++) {
      const particle = this.particles[i];
      a_pressure.set(0, 0, 0);
      a_visc.set(0, 0, 0); // Init vars

      let Pij;
      let nabla;

      const neighbors = this.neighbors[i];
      const numNeighbors = neighbors.length; //printf("Neighbors: ");

      for (let j = 0; j !== numNeighbors; j++) {
        const neighbor = neighbors[j]; //printf("%d ",nj);
        // Get r once for all..

        particle.position.vsub(neighbor.position, r_vec);
        const r = r_vec.length(); // Pressure contribution

        Pij = -neighbor.mass * (this.pressures[i] / (this.densities[i] * this.densities[i] + eps) + this.pressures[j] / (this.densities[j] * this.densities[j] + eps));
        this.gradw(r_vec, gradW); // Add to pressure acceleration

        gradW.scale(Pij, gradW);
        a_pressure.vadd(gradW, a_pressure); // Viscosity contribution

        neighbor.velocity.vsub(particle.velocity, u);
        u.scale(1.0 / (0.0001 + this.densities[i] * this.densities[j]) * this.viscosity * neighbor.mass, u);
        nabla = this.nablaw(r);
        u.scale(nabla, u); // Add to viscosity acceleration

        a_visc.vadd(u, a_visc);
      } // Calculate force


      a_visc.scale(particle.mass, a_visc);
      a_pressure.scale(particle.mass, a_pressure); // Add force to particles

      particle.force.vadd(a_visc, particle.force);
      particle.force.vadd(a_pressure, particle.force);
    }
  } // Calculate the weight using the W(r) weightfunction


  w(r) {
    // 315
    const h = this.smoothingRadius;
    return 315.0 / (64.0 * Math.PI * h ** 9) * (h * h - r * r) ** 3;
  } // calculate gradient of the weight function


  gradw(rVec, resultVec) {
    const r = rVec.length();
    const h = this.smoothingRadius;
    rVec.scale(945.0 / (32.0 * Math.PI * h ** 9) * (h * h - r * r) ** 2, resultVec);
  } // Calculate nabla(W)


  nablaw(r) {
    const h = this.smoothingRadius;
    const nabla = 945.0 / (32.0 * Math.PI * h ** 9) * (h * h - r * r) * (7 * r * r - 3 * h * h);
    return nabla;
  }

}
const SPHSystem_getNeighbors_dist = new Vec3(); // Temp vectors for calculation

const SPHSystem_update_dist = new Vec3(); // Relative velocity

const SPHSystem_update_a_pressure = new Vec3();
const SPHSystem_update_a_visc = new Vec3();
const SPHSystem_update_gradW = new Vec3();
const SPHSystem_update_r_vec = new Vec3();
const SPHSystem_update_u = new Vec3();

/**
 * Cylinder class.
 * @example
 *     const radiusTop = 0.5
 *     const radiusBottom = 0.5
 *     const height = 2
 *     const numSegments = 12
 *     const cylinderShape = new CANNON.Cylinder(radiusTop, radiusBottom, height, numSegments)
 *     const cylinderBody = new CANNON.Body({ mass: 1, shape: cylinderShape })
 *     world.addBody(cylinderBody)
 */

class Cylinder extends ConvexPolyhedron {
  /** The radius of the top of the Cylinder. */

  /** The radius of the bottom of the Cylinder. */

  /** The height of the Cylinder. */

  /** The number of segments to build the cylinder out of. */

  /**
   * @param radiusTop The radius of the top of the Cylinder.
   * @param radiusBottom The radius of the bottom of the Cylinder.
   * @param height The height of the Cylinder.
   * @param numSegments The number of segments to build the cylinder out of.
   */
  constructor(radiusTop, radiusBottom, height, numSegments) {
    if (radiusTop === void 0) {
      radiusTop = 1;
    }

    if (radiusBottom === void 0) {
      radiusBottom = 1;
    }

    if (height === void 0) {
      height = 1;
    }

    if (numSegments === void 0) {
      numSegments = 8;
    }

    if (radiusTop < 0) {
      throw new Error('The cylinder radiusTop cannot be negative.');
    }

    if (radiusBottom < 0) {
      throw new Error('The cylinder radiusBottom cannot be negative.');
    }

    const N = numSegments;
    const vertices = [];
    const axes = [];
    const faces = [];
    const bottomface = [];
    const topface = [];
    const cos = Math.cos;
    const sin = Math.sin; // First bottom point

    vertices.push(new Vec3(-radiusBottom * sin(0), -height * 0.5, radiusBottom * cos(0)));
    bottomface.push(0); // First top point

    vertices.push(new Vec3(-radiusTop * sin(0), height * 0.5, radiusTop * cos(0)));
    topface.push(1);

    for (let i = 0; i < N; i++) {
      const theta = 2 * Math.PI / N * (i + 1);
      const thetaN = 2 * Math.PI / N * (i + 0.5);

      if (i < N - 1) {
        // Bottom
        vertices.push(new Vec3(-radiusBottom * sin(theta), -height * 0.5, radiusBottom * cos(theta)));
        bottomface.push(2 * i + 2); // Top

        vertices.push(new Vec3(-radiusTop * sin(theta), height * 0.5, radiusTop * cos(theta)));
        topface.push(2 * i + 3); // Face

        faces.push([2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2]);
      } else {
        faces.push([2 * i, 2 * i + 1, 1, 0]); // Connect
      } // Axis: we can cut off half of them if we have even number of segments


      if (N % 2 === 1 || i < N / 2) {
        axes.push(new Vec3(-sin(thetaN), 0, cos(thetaN)));
      }
    }

    faces.push(bottomface);
    axes.push(new Vec3(0, 1, 0)); // Reorder top face

    const temp = [];

    for (let i = 0; i < topface.length; i++) {
      temp.push(topface[topface.length - i - 1]);
    }

    faces.push(temp);
    super({
      vertices,
      faces,
      axes
    });
    this.type = Shape.types.CYLINDER;
    this.radiusTop = radiusTop;
    this.radiusBottom = radiusBottom;
    this.height = height;
    this.numSegments = numSegments;
  }

}

/**
 * Particle shape.
 * @example
 *     const particleShape = new CANNON.Particle()
 *     const particleBody = new CANNON.Body({ mass: 1, shape: particleShape })
 *     world.addBody(particleBody)
 */
class Particle extends Shape {
  constructor() {
    super({
      type: Shape.types.PARTICLE
    });
  }
  /**
   * calculateLocalInertia
   */


  calculateLocalInertia(mass, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    target.set(0, 0, 0);
    return target;
  }

  volume() {
    return 0;
  }

  updateBoundingSphereRadius() {
    this.boundingSphereRadius = 0;
  }

  calculateWorldAABB(pos, quat, min, max) {
    // Get each axis max
    min.copy(pos);
    max.copy(pos);
  }

}

/**
 * A plane, facing in the Z direction. The plane has its surface at z=0 and everything below z=0 is assumed to be solid plane. To make the plane face in some other direction than z, you must put it inside a Body and rotate that body. See the demos.
 * @example
 *     const planeShape = new CANNON.Plane()
 *     const planeBody = new CANNON.Body({ mass: 0, shape:  planeShape })
 *     planeBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0) // make it face up
 *     world.addBody(planeBody)
 */
class Plane extends Shape {
  /** worldNormal */

  /** worldNormalNeedsUpdate */
  constructor() {
    super({
      type: Shape.types.PLANE
    }); // World oriented normal

    this.worldNormal = new Vec3();
    this.worldNormalNeedsUpdate = true;
    this.boundingSphereRadius = Number.MAX_VALUE;
  }
  /** computeWorldNormal */


  computeWorldNormal(quat) {
    const n = this.worldNormal;
    n.set(0, 0, 1);
    quat.vmult(n, n);
    this.worldNormalNeedsUpdate = false;
  }

  calculateLocalInertia(mass, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    return target;
  }

  volume() {
    return (// The plane is infinite...
      Number.MAX_VALUE
    );
  }

  calculateWorldAABB(pos, quat, min, max) {
    // The plane AABB is infinite, except if the normal is pointing along any axis
    tempNormal.set(0, 0, 1); // Default plane normal is z

    quat.vmult(tempNormal, tempNormal);
    const maxVal = Number.MAX_VALUE;
    min.set(-maxVal, -maxVal, -maxVal);
    max.set(maxVal, maxVal, maxVal);

    if (tempNormal.x === 1) {
      max.x = pos.x;
    } else if (tempNormal.x === -1) {
      min.x = pos.x;
    }

    if (tempNormal.y === 1) {
      max.y = pos.y;
    } else if (tempNormal.y === -1) {
      min.y = pos.y;
    }

    if (tempNormal.z === 1) {
      max.z = pos.z;
    } else if (tempNormal.z === -1) {
      min.z = pos.z;
    }
  }

  updateBoundingSphereRadius() {
    this.boundingSphereRadius = Number.MAX_VALUE;
  }

}
const tempNormal = new Vec3();

/**
 * Heightfield shape class. Height data is given as an array. These data points are spread out evenly with a given distance.
 * @todo Should be possible to use along all axes, not just y
 * @todo should be possible to scale along all axes
 * @todo Refactor elementSize to elementSizeX and elementSizeY
 *
 * @example
 *     // Generate some height data (y-values).
 *     const data = []
 *     for (let i = 0; i < 1000; i++) {
 *         const y = 0.5 * Math.cos(0.2 * i)
 *         data.push(y)
 *     }
 *
 *     // Create the heightfield shape
 *     const heightfieldShape = new CANNON.Heightfield(data, {
 *         elementSize: 1 // Distance between the data points in X and Y directions
 *     })
 *     const heightfieldBody = new CANNON.Body({ shape: heightfieldShape })
 *     world.addBody(heightfieldBody)
 */
class Heightfield extends Shape {
  /**
   * An array of numbers, or height values, that are spread out along the x axis.
   */

  /**
   * Max value of the data points in the data array.
   */

  /**
   * Minimum value of the data points in the data array.
   */

  /**
   * World spacing between the data points in X and Y direction.
   * @todo elementSizeX and Y
   * @default 1
   */

  /**
   * @default true
   */

  /**
   * @param data An array of numbers, or height values, that are spread out along the x axis.
   */
  constructor(data, options) {
    if (options === void 0) {
      options = {};
    }

    options = Utils.defaults(options, {
      maxValue: null,
      minValue: null,
      elementSize: 1
    });
    super({
      type: Shape.types.HEIGHTFIELD
    });
    this.data = data;
    this.maxValue = options.maxValue;
    this.minValue = options.minValue;
    this.elementSize = options.elementSize;

    if (options.minValue === null) {
      this.updateMinValue();
    }

    if (options.maxValue === null) {
      this.updateMaxValue();
    }

    this.cacheEnabled = true;
    this.pillarConvex = new ConvexPolyhedron();
    this.pillarOffset = new Vec3();
    this.updateBoundingSphereRadius(); // "i_j_isUpper" => { convex: ..., offset: ... }
    // for example:
    // _cachedPillars["0_2_1"]

    this._cachedPillars = {};
  }
  /**
   * Call whenever you change the data array.
   */


  update() {
    this._cachedPillars = {};
  }
  /**
   * Update the `minValue` property
   */


  updateMinValue() {
    const data = this.data;
    let minValue = data[0][0];

    for (let i = 0; i !== data.length; i++) {
      for (let j = 0; j !== data[i].length; j++) {
        const v = data[i][j];

        if (v < minValue) {
          minValue = v;
        }
      }
    }

    this.minValue = minValue;
  }
  /**
   * Update the `maxValue` property
   */


  updateMaxValue() {
    const data = this.data;
    let maxValue = data[0][0];

    for (let i = 0; i !== data.length; i++) {
      for (let j = 0; j !== data[i].length; j++) {
        const v = data[i][j];

        if (v > maxValue) {
          maxValue = v;
        }
      }
    }

    this.maxValue = maxValue;
  }
  /**
   * Set the height value at an index. Don't forget to update maxValue and minValue after you're done.
   */


  setHeightValueAtIndex(xi, yi, value) {
    const data = this.data;
    data[xi][yi] = value; // Invalidate cache

    this.clearCachedConvexTrianglePillar(xi, yi, false);

    if (xi > 0) {
      this.clearCachedConvexTrianglePillar(xi - 1, yi, true);
      this.clearCachedConvexTrianglePillar(xi - 1, yi, false);
    }

    if (yi > 0) {
      this.clearCachedConvexTrianglePillar(xi, yi - 1, true);
      this.clearCachedConvexTrianglePillar(xi, yi - 1, false);
    }

    if (yi > 0 && xi > 0) {
      this.clearCachedConvexTrianglePillar(xi - 1, yi - 1, true);
    }
  }
  /**
   * Get max/min in a rectangle in the matrix data
   * @param result An array to store the results in.
   * @return The result array, if it was passed in. Minimum will be at position 0 and max at 1.
   */


  getRectMinMax(iMinX, iMinY, iMaxX, iMaxY, result) {
    if (result === void 0) {
      result = [];
    }

    // Get max and min of the data
    const data = this.data; // Set first value

    let max = this.minValue;

    for (let i = iMinX; i <= iMaxX; i++) {
      for (let j = iMinY; j <= iMaxY; j++) {
        const height = data[i][j];

        if (height > max) {
          max = height;
        }
      }
    }

    result[0] = this.minValue;
    result[1] = max;
  }
  /**
   * Get the index of a local position on the heightfield. The indexes indicate the rectangles, so if your terrain is made of N x N height data points, you will have rectangle indexes ranging from 0 to N-1.
   * @param result Two-element array
   * @param clamp If the position should be clamped to the heightfield edge.
   */


  getIndexOfPosition(x, y, result, clamp) {
    // Get the index of the data points to test against
    const w = this.elementSize;
    const data = this.data;
    let xi = Math.floor(x / w);
    let yi = Math.floor(y / w);
    result[0] = xi;
    result[1] = yi;

    if (clamp) {
      // Clamp index to edges
      if (xi < 0) {
        xi = 0;
      }

      if (yi < 0) {
        yi = 0;
      }

      if (xi >= data.length - 1) {
        xi = data.length - 1;
      }

      if (yi >= data[0].length - 1) {
        yi = data[0].length - 1;
      }
    } // Bail out if we are out of the terrain


    if (xi < 0 || yi < 0 || xi >= data.length - 1 || yi >= data[0].length - 1) {
      return false;
    }

    return true;
  }

  getTriangleAt(x, y, edgeClamp, a, b, c) {
    const idx = getHeightAt_idx;
    this.getIndexOfPosition(x, y, idx, edgeClamp);
    let xi = idx[0];
    let yi = idx[1];
    const data = this.data;

    if (edgeClamp) {
      xi = Math.min(data.length - 2, Math.max(0, xi));
      yi = Math.min(data[0].length - 2, Math.max(0, yi));
    }

    const elementSize = this.elementSize;
    const lowerDist2 = (x / elementSize - xi) ** 2 + (y / elementSize - yi) ** 2;
    const upperDist2 = (x / elementSize - (xi + 1)) ** 2 + (y / elementSize - (yi + 1)) ** 2;
    const upper = lowerDist2 > upperDist2;
    this.getTriangle(xi, yi, upper, a, b, c);
    return upper;
  }

  getNormalAt(x, y, edgeClamp, result) {
    const a = getNormalAt_a;
    const b = getNormalAt_b;
    const c = getNormalAt_c;
    const e0 = getNormalAt_e0;
    const e1 = getNormalAt_e1;
    this.getTriangleAt(x, y, edgeClamp, a, b, c);
    b.vsub(a, e0);
    c.vsub(a, e1);
    e0.cross(e1, result);
    result.normalize();
  }
  /**
   * Get an AABB of a square in the heightfield
   * @param xi
   * @param yi
   * @param result
   */


  getAabbAtIndex(xi, yi, _ref) {
    let {
      lowerBound,
      upperBound
    } = _ref;
    const data = this.data;
    const elementSize = this.elementSize;
    lowerBound.set(xi * elementSize, yi * elementSize, data[xi][yi]);
    upperBound.set((xi + 1) * elementSize, (yi + 1) * elementSize, data[xi + 1][yi + 1]);
  }
  /**
   * Get the height in the heightfield at a given position
   */


  getHeightAt(x, y, edgeClamp) {
    const data = this.data;
    const a = getHeightAt_a;
    const b = getHeightAt_b;
    const c = getHeightAt_c;
    const idx = getHeightAt_idx;
    this.getIndexOfPosition(x, y, idx, edgeClamp);
    let xi = idx[0];
    let yi = idx[1];

    if (edgeClamp) {
      xi = Math.min(data.length - 2, Math.max(0, xi));
      yi = Math.min(data[0].length - 2, Math.max(0, yi));
    }

    const upper = this.getTriangleAt(x, y, edgeClamp, a, b, c);
    barycentricWeights(x, y, a.x, a.y, b.x, b.y, c.x, c.y, getHeightAt_weights);
    const w = getHeightAt_weights;

    if (upper) {
      // Top triangle verts
      return data[xi + 1][yi + 1] * w.x + data[xi][yi + 1] * w.y + data[xi + 1][yi] * w.z;
    } else {
      // Top triangle verts
      return data[xi][yi] * w.x + data[xi + 1][yi] * w.y + data[xi][yi + 1] * w.z;
    }
  }

  getCacheConvexTrianglePillarKey(xi, yi, getUpperTriangle) {
    return `${xi}_${yi}_${getUpperTriangle ? 1 : 0}`;
  }

  getCachedConvexTrianglePillar(xi, yi, getUpperTriangle) {
    return this._cachedPillars[this.getCacheConvexTrianglePillarKey(xi, yi, getUpperTriangle)];
  }

  setCachedConvexTrianglePillar(xi, yi, getUpperTriangle, convex, offset) {
    this._cachedPillars[this.getCacheConvexTrianglePillarKey(xi, yi, getUpperTriangle)] = {
      convex,
      offset
    };
  }

  clearCachedConvexTrianglePillar(xi, yi, getUpperTriangle) {
    delete this._cachedPillars[this.getCacheConvexTrianglePillarKey(xi, yi, getUpperTriangle)];
  }
  /**
   * Get a triangle from the heightfield
   */


  getTriangle(xi, yi, upper, a, b, c) {
    const data = this.data;
    const elementSize = this.elementSize;

    if (upper) {
      // Top triangle verts
      a.set((xi + 1) * elementSize, (yi + 1) * elementSize, data[xi + 1][yi + 1]);
      b.set(xi * elementSize, (yi + 1) * elementSize, data[xi][yi + 1]);
      c.set((xi + 1) * elementSize, yi * elementSize, data[xi + 1][yi]);
    } else {
      // Top triangle verts
      a.set(xi * elementSize, yi * elementSize, data[xi][yi]);
      b.set((xi + 1) * elementSize, yi * elementSize, data[xi + 1][yi]);
      c.set(xi * elementSize, (yi + 1) * elementSize, data[xi][yi + 1]);
    }
  }
  /**
   * Get a triangle in the terrain in the form of a triangular convex shape.
   */


  getConvexTrianglePillar(xi, yi, getUpperTriangle) {
    let result = this.pillarConvex;
    let offsetResult = this.pillarOffset;

    if (this.cacheEnabled) {
      const data = this.getCachedConvexTrianglePillar(xi, yi, getUpperTriangle);

      if (data) {
        this.pillarConvex = data.convex;
        this.pillarOffset = data.offset;
        return;
      }

      result = new ConvexPolyhedron();
      offsetResult = new Vec3();
      this.pillarConvex = result;
      this.pillarOffset = offsetResult;
    }

    const data = this.data;
    const elementSize = this.elementSize;
    const faces = result.faces; // Reuse verts if possible

    result.vertices.length = 6;

    for (let i = 0; i < 6; i++) {
      if (!result.vertices[i]) {
        result.vertices[i] = new Vec3();
      }
    } // Reuse faces if possible


    faces.length = 5;

    for (let i = 0; i < 5; i++) {
      if (!faces[i]) {
        faces[i] = [];
      }
    }

    const verts = result.vertices;
    const h = (Math.min(data[xi][yi], data[xi + 1][yi], data[xi][yi + 1], data[xi + 1][yi + 1]) - this.minValue) / 2 + this.minValue;

    if (!getUpperTriangle) {
      // Center of the triangle pillar - all polygons are given relative to this one
      offsetResult.set((xi + 0.25) * elementSize, // sort of center of a triangle
      (yi + 0.25) * elementSize, h // vertical center
      ); // Top triangle verts

      verts[0].set(-0.25 * elementSize, -0.25 * elementSize, data[xi][yi] - h);
      verts[1].set(0.75 * elementSize, -0.25 * elementSize, data[xi + 1][yi] - h);
      verts[2].set(-0.25 * elementSize, 0.75 * elementSize, data[xi][yi + 1] - h); // bottom triangle verts

      verts[3].set(-0.25 * elementSize, -0.25 * elementSize, -Math.abs(h) - 1);
      verts[4].set(0.75 * elementSize, -0.25 * elementSize, -Math.abs(h) - 1);
      verts[5].set(-0.25 * elementSize, 0.75 * elementSize, -Math.abs(h) - 1); // top triangle

      faces[0][0] = 0;
      faces[0][1] = 1;
      faces[0][2] = 2; // bottom triangle

      faces[1][0] = 5;
      faces[1][1] = 4;
      faces[1][2] = 3; // -x facing quad

      faces[2][0] = 0;
      faces[2][1] = 2;
      faces[2][2] = 5;
      faces[2][3] = 3; // -y facing quad

      faces[3][0] = 1;
      faces[3][1] = 0;
      faces[3][2] = 3;
      faces[3][3] = 4; // +xy facing quad

      faces[4][0] = 4;
      faces[4][1] = 5;
      faces[4][2] = 2;
      faces[4][3] = 1;
    } else {
      // Center of the triangle pillar - all polygons are given relative to this one
      offsetResult.set((xi + 0.75) * elementSize, // sort of center of a triangle
      (yi + 0.75) * elementSize, h // vertical center
      ); // Top triangle verts

      verts[0].set(0.25 * elementSize, 0.25 * elementSize, data[xi + 1][yi + 1] - h);
      verts[1].set(-0.75 * elementSize, 0.25 * elementSize, data[xi][yi + 1] - h);
      verts[2].set(0.25 * elementSize, -0.75 * elementSize, data[xi + 1][yi] - h); // bottom triangle verts

      verts[3].set(0.25 * elementSize, 0.25 * elementSize, -Math.abs(h) - 1);
      verts[4].set(-0.75 * elementSize, 0.25 * elementSize, -Math.abs(h) - 1);
      verts[5].set(0.25 * elementSize, -0.75 * elementSize, -Math.abs(h) - 1); // Top triangle

      faces[0][0] = 0;
      faces[0][1] = 1;
      faces[0][2] = 2; // bottom triangle

      faces[1][0] = 5;
      faces[1][1] = 4;
      faces[1][2] = 3; // +x facing quad

      faces[2][0] = 2;
      faces[2][1] = 5;
      faces[2][2] = 3;
      faces[2][3] = 0; // +y facing quad

      faces[3][0] = 3;
      faces[3][1] = 4;
      faces[3][2] = 1;
      faces[3][3] = 0; // -xy facing quad

      faces[4][0] = 1;
      faces[4][1] = 4;
      faces[4][2] = 5;
      faces[4][3] = 2;
    }

    result.computeNormals();
    result.computeEdges();
    result.updateBoundingSphereRadius();
    this.setCachedConvexTrianglePillar(xi, yi, getUpperTriangle, result, offsetResult);
  }

  calculateLocalInertia(mass, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    target.set(0, 0, 0);
    return target;
  }

  volume() {
    return (// The terrain is infinite
      Number.MAX_VALUE
    );
  }

  calculateWorldAABB(pos, quat, min, max) {
    /** @TODO do it properly */
    min.set(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);
    max.set(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
  }

  updateBoundingSphereRadius() {
    // Use the bounding box of the min/max values
    const data = this.data;
    const s = this.elementSize;
    this.boundingSphereRadius = new Vec3(data.length * s, data[0].length * s, Math.max(Math.abs(this.maxValue), Math.abs(this.minValue))).length();
  }
  /**
   * Sets the height values from an image. Currently only supported in browser.
   */


  setHeightsFromImage(image, scale) {
    const {
      x,
      z,
      y
    } = scale;
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const imageData = context.getImageData(0, 0, image.width, image.height);
    const matrix = this.data;
    matrix.length = 0;
    this.elementSize = Math.abs(x) / imageData.width;

    for (let i = 0; i < imageData.height; i++) {
      const row = [];

      for (let j = 0; j < imageData.width; j++) {
        const a = imageData.data[(i * imageData.height + j) * 4];
        const b = imageData.data[(i * imageData.height + j) * 4 + 1];
        const c = imageData.data[(i * imageData.height + j) * 4 + 2];
        const height = (a + b + c) / 4 / 255 * z;

        if (x < 0) {
          row.push(height);
        } else {
          row.unshift(height);
        }
      }

      if (y < 0) {
        matrix.unshift(row);
      } else {
        matrix.push(row);
      }
    }

    this.updateMaxValue();
    this.updateMinValue();
    this.update();
  }

}
const getHeightAt_idx = [];
const getHeightAt_weights = new Vec3();
const getHeightAt_a = new Vec3();
const getHeightAt_b = new Vec3();
const getHeightAt_c = new Vec3();
const getNormalAt_a = new Vec3();
const getNormalAt_b = new Vec3();
const getNormalAt_c = new Vec3();
const getNormalAt_e0 = new Vec3();
const getNormalAt_e1 = new Vec3(); // from https://en.wikipedia.org/wiki/Barycentric_coordinate_system

function barycentricWeights(x, y, ax, ay, bx, by, cx, cy, result) {
  result.x = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / ((by - cy) * (ax - cx) + (cx - bx) * (ay - cy));
  result.y = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / ((by - cy) * (ax - cx) + (cx - bx) * (ay - cy));
  result.z = 1 - result.x - result.y;
}

/**
 * OctreeNode
 */
class OctreeNode {
  /** The root node */

  /** Boundary of this node */

  /** Contained data at the current node level */

  /** Children to this node */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    this.root = options.root || null;
    this.aabb = options.aabb ? options.aabb.clone() : new AABB();
    this.data = [];
    this.children = [];
  }
  /**
   * reset
   */


  reset() {
    this.children.length = this.data.length = 0;
  }
  /**
   * Insert data into this node
   * @return True if successful, otherwise false
   */


  insert(aabb, elementData, level) {
    if (level === void 0) {
      level = 0;
    }

    const nodeData = this.data; // Ignore objects that do not belong in this node

    if (!this.aabb.contains(aabb)) {
      return false; // object cannot be added
    }

    const children = this.children;
    const maxDepth = this.maxDepth || this.root.maxDepth;

    if (level < maxDepth) {
      // Subdivide if there are no children yet
      let subdivided = false;

      if (!children.length) {
        this.subdivide();
        subdivided = true;
      } // add to whichever node will accept it


      for (let i = 0; i !== 8; i++) {
        if (children[i].insert(aabb, elementData, level + 1)) {
          return true;
        }
      }

      if (subdivided) {
        // No children accepted! Might as well just remove em since they contain none
        children.length = 0;
      }
    } // Too deep, or children didnt want it. add it in current node


    nodeData.push(elementData);
    return true;
  }
  /**
   * Create 8 equally sized children nodes and put them in the `children` array.
   */


  subdivide() {
    const aabb = this.aabb;
    const l = aabb.lowerBound;
    const u = aabb.upperBound;
    const children = this.children;
    children.push(new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(0, 0, 0)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(1, 0, 0)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(1, 1, 0)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(1, 1, 1)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(0, 1, 1)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(0, 0, 1)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(1, 0, 1)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(0, 1, 0)
      })
    }));
    u.vsub(l, halfDiagonal);
    halfDiagonal.scale(0.5, halfDiagonal);
    const root = this.root || this;

    for (let i = 0; i !== 8; i++) {
      const child = children[i]; // Set current node as root

      child.root = root; // Compute bounds

      const lowerBound = child.aabb.lowerBound;
      lowerBound.x *= halfDiagonal.x;
      lowerBound.y *= halfDiagonal.y;
      lowerBound.z *= halfDiagonal.z;
      lowerBound.vadd(l, lowerBound); // Upper bound is always lower bound + halfDiagonal

      lowerBound.vadd(halfDiagonal, child.aabb.upperBound);
    }
  }
  /**
   * Get all data, potentially within an AABB
   * @return The "result" object
   */


  aabbQuery(aabb, result) {
    this.data; // abort if the range does not intersect this node
    // if (!this.aabb.overlaps(aabb)){
    //     return result;
    // }
    // Add objects at this level
    // Array.prototype.push.apply(result, nodeData);
    // Add child data
    // @todo unwrap recursion into a queue / loop, that's faster in JS

    this.children; // for (let i = 0, N = this.children.length; i !== N; i++) {
    //     children[i].aabbQuery(aabb, result);
    // }

    const queue = [this];

    while (queue.length) {
      const node = queue.pop();

      if (node.aabb.overlaps(aabb)) {
        Array.prototype.push.apply(result, node.data);
      }

      Array.prototype.push.apply(queue, node.children);
    }

    return result;
  }
  /**
   * Get all data, potentially intersected by a ray.
   * @return The "result" object
   */


  rayQuery(ray, treeTransform, result) {
    // Use aabb query for now.

    /** @todo implement real ray query which needs less lookups */
    ray.getAABB(tmpAABB);
    tmpAABB.toLocalFrame(treeTransform, tmpAABB);
    this.aabbQuery(tmpAABB, result);
    return result;
  }
  /**
   * removeEmptyNodes
   */


  removeEmptyNodes() {
    for (let i = this.children.length - 1; i >= 0; i--) {
      this.children[i].removeEmptyNodes();

      if (!this.children[i].children.length && !this.children[i].data.length) {
        this.children.splice(i, 1);
      }
    }
  }

}
/**
 * Octree
 */


class Octree extends OctreeNode {
  /**
   * Maximum subdivision depth
   * @default 8
   */

  /**
   * @param aabb The total AABB of the tree
   */
  constructor(aabb, options) {
    if (options === void 0) {
      options = {};
    }

    super({
      root: null,
      aabb
    });
    this.maxDepth = typeof options.maxDepth !== 'undefined' ? options.maxDepth : 8;
  }

}
const halfDiagonal = new Vec3();
const tmpAABB = new AABB();

/**
 * Trimesh.
 * @example
 *     // How to make a mesh with a single triangle
 *     const vertices = [
 *         0, 0, 0, // vertex 0
 *         1, 0, 0, // vertex 1
 *         0, 1, 0  // vertex 2
 *     ]
 *     const indices = [
 *         0, 1, 2  // triangle 0
 *     ]
 *     const trimeshShape = new CANNON.Trimesh(vertices, indices)
 */
class Trimesh extends Shape {
  /**
   * vertices
   */

  /**
   * Array of integers, indicating which vertices each triangle consists of. The length of this array is thus 3 times the number of triangles.
   */

  /**
   * The normals data.
   */

  /**
   * The local AABB of the mesh.
   */

  /**
   * References to vertex pairs, making up all unique edges in the trimesh.
   */

  /**
   * Local scaling of the mesh. Use .setScale() to set it.
   */

  /**
   * The indexed triangles. Use .updateTree() to update it.
   */
  constructor(vertices, indices) {
    super({
      type: Shape.types.TRIMESH
    });
    this.vertices = new Float32Array(vertices);
    this.indices = new Int16Array(indices);
    this.normals = new Float32Array(indices.length);
    this.aabb = new AABB();
    this.edges = null;
    this.scale = new Vec3(1, 1, 1);
    this.tree = new Octree();
    this.updateEdges();
    this.updateNormals();
    this.updateAABB();
    this.updateBoundingSphereRadius();
    this.updateTree();
  }
  /**
   * updateTree
   */


  updateTree() {
    const tree = this.tree;
    tree.reset();
    tree.aabb.copy(this.aabb);
    const scale = this.scale; // The local mesh AABB is scaled, but the octree AABB should be unscaled

    tree.aabb.lowerBound.x *= 1 / scale.x;
    tree.aabb.lowerBound.y *= 1 / scale.y;
    tree.aabb.lowerBound.z *= 1 / scale.z;
    tree.aabb.upperBound.x *= 1 / scale.x;
    tree.aabb.upperBound.y *= 1 / scale.y;
    tree.aabb.upperBound.z *= 1 / scale.z; // Insert all triangles

    const triangleAABB = new AABB();
    const a = new Vec3();
    const b = new Vec3();
    const c = new Vec3();
    const points = [a, b, c];

    for (let i = 0; i < this.indices.length / 3; i++) {
      //this.getTriangleVertices(i, a, b, c);
      // Get unscaled triangle verts
      const i3 = i * 3;

      this._getUnscaledVertex(this.indices[i3], a);

      this._getUnscaledVertex(this.indices[i3 + 1], b);

      this._getUnscaledVertex(this.indices[i3 + 2], c);

      triangleAABB.setFromPoints(points);
      tree.insert(triangleAABB, i);
    }

    tree.removeEmptyNodes();
  }
  /**
   * Get triangles in a local AABB from the trimesh.
   * @param result An array of integers, referencing the queried triangles.
   */


  getTrianglesInAABB(aabb, result) {
    unscaledAABB.copy(aabb); // Scale it to local

    const scale = this.scale;
    const isx = scale.x;
    const isy = scale.y;
    const isz = scale.z;
    const l = unscaledAABB.lowerBound;
    const u = unscaledAABB.upperBound;
    l.x /= isx;
    l.y /= isy;
    l.z /= isz;
    u.x /= isx;
    u.y /= isy;
    u.z /= isz;
    return this.tree.aabbQuery(unscaledAABB, result);
  }
  /**
   * setScale
   */


  setScale(scale) {
    const wasUniform = this.scale.x === this.scale.y && this.scale.y === this.scale.z;
    const isUniform = scale.x === scale.y && scale.y === scale.z;

    if (!(wasUniform && isUniform)) {
      // Non-uniform scaling. Need to update normals.
      this.updateNormals();
    }

    this.scale.copy(scale);
    this.updateAABB();
    this.updateBoundingSphereRadius();
  }
  /**
   * Compute the normals of the faces. Will save in the `.normals` array.
   */


  updateNormals() {
    const n = computeNormals_n; // Generate normals

    const normals = this.normals;

    for (let i = 0; i < this.indices.length / 3; i++) {
      const i3 = i * 3;
      const a = this.indices[i3];
      const b = this.indices[i3 + 1];
      const c = this.indices[i3 + 2];
      this.getVertex(a, va);
      this.getVertex(b, vb);
      this.getVertex(c, vc);
      Trimesh.computeNormal(vb, va, vc, n);
      normals[i3] = n.x;
      normals[i3 + 1] = n.y;
      normals[i3 + 2] = n.z;
    }
  }
  /**
   * Update the `.edges` property
   */


  updateEdges() {
    const edges = {};

    const add = (a, b) => {
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      edges[key] = true;
    };

    for (let i = 0; i < this.indices.length / 3; i++) {
      const i3 = i * 3;
      const a = this.indices[i3];
      const b = this.indices[i3 + 1];
      const c = this.indices[i3 + 2];
      add(a, b);
      add(b, c);
      add(c, a);
    }

    const keys = Object.keys(edges);
    this.edges = new Int16Array(keys.length * 2);

    for (let i = 0; i < keys.length; i++) {
      const indices = keys[i].split('_');
      this.edges[2 * i] = parseInt(indices[0], 10);
      this.edges[2 * i + 1] = parseInt(indices[1], 10);
    }
  }
  /**
   * Get an edge vertex
   * @param firstOrSecond 0 or 1, depending on which one of the vertices you need.
   * @param vertexStore Where to store the result
   */


  getEdgeVertex(edgeIndex, firstOrSecond, vertexStore) {
    const vertexIndex = this.edges[edgeIndex * 2 + (firstOrSecond ? 1 : 0)];
    this.getVertex(vertexIndex, vertexStore);
  }
  /**
   * Get a vector along an edge.
   */


  getEdgeVector(edgeIndex, vectorStore) {
    const va = getEdgeVector_va;
    const vb = getEdgeVector_vb;
    this.getEdgeVertex(edgeIndex, 0, va);
    this.getEdgeVertex(edgeIndex, 1, vb);
    vb.vsub(va, vectorStore);
  }
  /**
   * Get face normal given 3 vertices
   */


  static computeNormal(va, vb, vc, target) {
    vb.vsub(va, ab);
    vc.vsub(vb, cb);
    cb.cross(ab, target);

    if (!target.isZero()) {
      target.normalize();
    }
  }
  /**
   * Get vertex i.
   * @return The "out" vector object
   */


  getVertex(i, out) {
    const scale = this.scale;

    this._getUnscaledVertex(i, out);

    out.x *= scale.x;
    out.y *= scale.y;
    out.z *= scale.z;
    return out;
  }
  /**
   * Get raw vertex i
   * @return The "out" vector object
   */


  _getUnscaledVertex(i, out) {
    const i3 = i * 3;
    const vertices = this.vertices;
    return out.set(vertices[i3], vertices[i3 + 1], vertices[i3 + 2]);
  }
  /**
   * Get a vertex from the trimesh,transformed by the given position and quaternion.
   * @return The "out" vector object
   */


  getWorldVertex(i, pos, quat, out) {
    this.getVertex(i, out);
    Transform.pointToWorldFrame(pos, quat, out, out);
    return out;
  }
  /**
   * Get the three vertices for triangle i.
   */


  getTriangleVertices(i, a, b, c) {
    const i3 = i * 3;
    this.getVertex(this.indices[i3], a);
    this.getVertex(this.indices[i3 + 1], b);
    this.getVertex(this.indices[i3 + 2], c);
  }
  /**
   * Compute the normal of triangle i.
   * @return The "target" vector object
   */


  getNormal(i, target) {
    const i3 = i * 3;
    return target.set(this.normals[i3], this.normals[i3 + 1], this.normals[i3 + 2]);
  }
  /**
   * @return The "target" vector object
   */


  calculateLocalInertia(mass, target) {
    // Approximate with box inertia
    // Exact inertia calculation is overkill, but see http://geometrictools.com/Documentation/PolyhedralMassProperties.pdf for the correct way to do it
    this.computeLocalAABB(cli_aabb);
    const x = cli_aabb.upperBound.x - cli_aabb.lowerBound.x;
    const y = cli_aabb.upperBound.y - cli_aabb.lowerBound.y;
    const z = cli_aabb.upperBound.z - cli_aabb.lowerBound.z;
    return target.set(1.0 / 12.0 * mass * (2 * y * 2 * y + 2 * z * 2 * z), 1.0 / 12.0 * mass * (2 * x * 2 * x + 2 * z * 2 * z), 1.0 / 12.0 * mass * (2 * y * 2 * y + 2 * x * 2 * x));
  }
  /**
   * Compute the local AABB for the trimesh
   */


  computeLocalAABB(aabb) {
    const l = aabb.lowerBound;
    const u = aabb.upperBound;
    const n = this.vertices.length;
    this.vertices;
    const v = computeLocalAABB_worldVert;
    this.getVertex(0, v);
    l.copy(v);
    u.copy(v);

    for (let i = 0; i !== n; i++) {
      this.getVertex(i, v);

      if (v.x < l.x) {
        l.x = v.x;
      } else if (v.x > u.x) {
        u.x = v.x;
      }

      if (v.y < l.y) {
        l.y = v.y;
      } else if (v.y > u.y) {
        u.y = v.y;
      }

      if (v.z < l.z) {
        l.z = v.z;
      } else if (v.z > u.z) {
        u.z = v.z;
      }
    }
  }
  /**
   * Update the `.aabb` property
   */


  updateAABB() {
    this.computeLocalAABB(this.aabb);
  }
  /**
   * Will update the `.boundingSphereRadius` property
   */


  updateBoundingSphereRadius() {
    // Assume points are distributed with local (0,0,0) as center
    let max2 = 0;
    const vertices = this.vertices;
    const v = new Vec3();

    for (let i = 0, N = vertices.length / 3; i !== N; i++) {
      this.getVertex(i, v);
      const norm2 = v.lengthSquared();

      if (norm2 > max2) {
        max2 = norm2;
      }
    }

    this.boundingSphereRadius = Math.sqrt(max2);
  }
  /**
   * calculateWorldAABB
   */


  calculateWorldAABB(pos, quat, min, max) {
    /*
        const n = this.vertices.length / 3,
            verts = this.vertices;
        const minx,miny,minz,maxx,maxy,maxz;
         const v = tempWorldVertex;
        for(let i=0; i<n; i++){
            this.getVertex(i, v);
            quat.vmult(v, v);
            pos.vadd(v, v);
            if (v.x < minx || minx===undefined){
                minx = v.x;
            } else if(v.x > maxx || maxx===undefined){
                maxx = v.x;
            }
             if (v.y < miny || miny===undefined){
                miny = v.y;
            } else if(v.y > maxy || maxy===undefined){
                maxy = v.y;
            }
             if (v.z < minz || minz===undefined){
                minz = v.z;
            } else if(v.z > maxz || maxz===undefined){
                maxz = v.z;
            }
        }
        min.set(minx,miny,minz);
        max.set(maxx,maxy,maxz);
        */
    // Faster approximation using local AABB
    const frame = calculateWorldAABB_frame;
    const result = calculateWorldAABB_aabb;
    frame.position = pos;
    frame.quaternion = quat;
    this.aabb.toWorldFrame(frame, result);
    min.copy(result.lowerBound);
    max.copy(result.upperBound);
  }
  /**
   * Get approximate volume
   */


  volume() {
    return 4.0 * Math.PI * this.boundingSphereRadius / 3.0;
  }
  /**
   * Create a Trimesh instance, shaped as a torus.
   */


  static createTorus(radius, tube, radialSegments, tubularSegments, arc) {
    if (radius === void 0) {
      radius = 1;
    }

    if (tube === void 0) {
      tube = 0.5;
    }

    if (radialSegments === void 0) {
      radialSegments = 8;
    }

    if (tubularSegments === void 0) {
      tubularSegments = 6;
    }

    if (arc === void 0) {
      arc = Math.PI * 2;
    }

    const vertices = [];
    const indices = [];

    for (let j = 0; j <= radialSegments; j++) {
      for (let i = 0; i <= tubularSegments; i++) {
        const u = i / tubularSegments * arc;
        const v = j / radialSegments * Math.PI * 2;
        const x = (radius + tube * Math.cos(v)) * Math.cos(u);
        const y = (radius + tube * Math.cos(v)) * Math.sin(u);
        const z = tube * Math.sin(v);
        vertices.push(x, y, z);
      }
    }

    for (let j = 1; j <= radialSegments; j++) {
      for (let i = 1; i <= tubularSegments; i++) {
        const a = (tubularSegments + 1) * j + i - 1;
        const b = (tubularSegments + 1) * (j - 1) + i - 1;
        const c = (tubularSegments + 1) * (j - 1) + i;
        const d = (tubularSegments + 1) * j + i;
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    return new Trimesh(vertices, indices);
  }

}
const computeNormals_n = new Vec3();
const unscaledAABB = new AABB();
const getEdgeVector_va = new Vec3();
const getEdgeVector_vb = new Vec3();
const cb = new Vec3();
const ab = new Vec3();
const va = new Vec3();
const vb = new Vec3();
const vc = new Vec3();
const cli_aabb = new AABB();
const computeLocalAABB_worldVert = new Vec3();
const calculateWorldAABB_frame = new Transform();
const calculateWorldAABB_aabb = new AABB();

/**
 * Constraint equation solver base class.
 */
class Solver {
  /**
   * All equations to be solved
   */

  /**
   * @todo remove useless constructor
   */
  constructor() {
    this.equations = [];
  }
  /**
   * Should be implemented in subclasses!
   * @todo use abstract
   * @return number of iterations performed
   */


  solve(dt, world) {
    return (// Should return the number of iterations done!
      0
    );
  }
  /**
   * Add an equation
   */


  addEquation(eq) {
    if (eq.enabled && !eq.bi.isTrigger && !eq.bj.isTrigger) {
      this.equations.push(eq);
    }
  }
  /**
   * Remove an equation
   */


  removeEquation(eq) {
    const eqs = this.equations;
    const i = eqs.indexOf(eq);

    if (i !== -1) {
      eqs.splice(i, 1);
    }
  }
  /**
   * Add all equations
   */


  removeAllEquations() {
    this.equations.length = 0;
  }

}

/**
 * Constraint equation Gauss-Seidel solver.
 * @todo The spook parameters should be specified for each constraint, not globally.
 * @see https://www8.cs.umu.se/kurser/5DV058/VT09/lectures/spooknotes.pdf
 */
class GSSolver extends Solver {
  /**
   * The number of solver iterations determines quality of the constraints in the world.
   * The more iterations, the more correct simulation. More iterations need more computations though. If you have a large gravity force in your world, you will need more iterations.
   */

  /**
   * When tolerance is reached, the system is assumed to be converged.
   */

  /**
   * @todo remove useless constructor
   */
  constructor() {
    super();
    this.iterations = 10;
    this.tolerance = 1e-7;
  }
  /**
   * Solve
   * @return number of iterations performed
   */


  solve(dt, world) {
    let iter = 0;
    const maxIter = this.iterations;
    const tolSquared = this.tolerance * this.tolerance;
    const equations = this.equations;
    const Neq = equations.length;
    const bodies = world.bodies;
    const Nbodies = bodies.length;
    const h = dt;
    let B;
    let invC;
    let deltalambda;
    let deltalambdaTot;
    let GWlambda;
    let lambdaj; // Update solve mass

    if (Neq !== 0) {
      for (let i = 0; i !== Nbodies; i++) {
        bodies[i].updateSolveMassProperties();
      }
    } // Things that do not change during iteration can be computed once


    const invCs = GSSolver_solve_invCs;
    const Bs = GSSolver_solve_Bs;
    const lambda = GSSolver_solve_lambda;
    invCs.length = Neq;
    Bs.length = Neq;
    lambda.length = Neq;

    for (let i = 0; i !== Neq; i++) {
      const c = equations[i];
      lambda[i] = 0.0;
      Bs[i] = c.computeB(h);
      invCs[i] = 1.0 / c.computeC();
    }

    if (Neq !== 0) {
      // Reset vlambda
      for (let i = 0; i !== Nbodies; i++) {
        const b = bodies[i];
        const vlambda = b.vlambda;
        const wlambda = b.wlambda;
        vlambda.set(0, 0, 0);
        wlambda.set(0, 0, 0);
      } // Iterate over equations


      for (iter = 0; iter !== maxIter; iter++) {
        // Accumulate the total error for each iteration.
        deltalambdaTot = 0.0;

        for (let j = 0; j !== Neq; j++) {
          const c = equations[j]; // Compute iteration

          B = Bs[j];
          invC = invCs[j];
          lambdaj = lambda[j];
          GWlambda = c.computeGWlambda();
          deltalambda = invC * (B - GWlambda - c.eps * lambdaj); // Clamp if we are not within the min/max interval

          if (lambdaj + deltalambda < c.minForce) {
            deltalambda = c.minForce - lambdaj;
          } else if (lambdaj + deltalambda > c.maxForce) {
            deltalambda = c.maxForce - lambdaj;
          }

          lambda[j] += deltalambda;
          deltalambdaTot += deltalambda > 0.0 ? deltalambda : -deltalambda; // abs(deltalambda)

          c.addToWlambda(deltalambda);
        } // If the total error is small enough - stop iterate


        if (deltalambdaTot * deltalambdaTot < tolSquared) {
          break;
        }
      } // Add result to velocity


      for (let i = 0; i !== Nbodies; i++) {
        const b = bodies[i];
        const v = b.velocity;
        const w = b.angularVelocity;
        b.vlambda.vmul(b.linearFactor, b.vlambda);
        v.vadd(b.vlambda, v);
        b.wlambda.vmul(b.angularFactor, b.wlambda);
        w.vadd(b.wlambda, w);
      } // Set the `.multiplier` property of each equation


      let l = equations.length;
      const invDt = 1 / h;

      while (l--) {
        equations[l].multiplier = lambda[l] * invDt;
      }
    }

    return iter;
  }

} // Just temporary number holders that we want to reuse each iteration.

const GSSolver_solve_lambda = [];
const GSSolver_solve_invCs = [];
const GSSolver_solve_Bs = [];

/**
 * Splits the equations into islands and solves them independently. Can improve performance.
 */
class SplitSolver extends Solver {
  /**
   * The number of solver iterations determines quality of the constraints in the world. The more iterations, the more correct simulation. More iterations need more computations though. If you have a large gravity force in your world, you will need more iterations.
   */

  /**
   * When tolerance is reached, the system is assumed to be converged.
   */

  /** subsolver */
  constructor(subsolver) {
    super();
    this.iterations = 10;
    this.tolerance = 1e-7;
    this.subsolver = subsolver;
    this.nodes = [];
    this.nodePool = []; // Create needed nodes, reuse if possible

    while (this.nodePool.length < 128) {
      this.nodePool.push(this.createNode());
    }
  }
  /**
   * createNode
   */


  createNode() {
    return {
      body: null,
      children: [],
      eqs: [],
      visited: false
    };
  }
  /**
   * Solve the subsystems
   * @return number of iterations performed
   */


  solve(dt, world) {
    const nodes = SplitSolver_solve_nodes;
    const nodePool = this.nodePool;
    const bodies = world.bodies;
    const equations = this.equations;
    const Neq = equations.length;
    const Nbodies = bodies.length;
    const subsolver = this.subsolver; // Create needed nodes, reuse if possible

    while (nodePool.length < Nbodies) {
      nodePool.push(this.createNode());
    }

    nodes.length = Nbodies;

    for (let i = 0; i < Nbodies; i++) {
      nodes[i] = nodePool[i];
    } // Reset node values


    for (let i = 0; i !== Nbodies; i++) {
      const node = nodes[i];
      node.body = bodies[i];
      node.children.length = 0;
      node.eqs.length = 0;
      node.visited = false;
    }

    for (let k = 0; k !== Neq; k++) {
      const eq = equations[k];
      const i = bodies.indexOf(eq.bi);
      const j = bodies.indexOf(eq.bj);
      const ni = nodes[i];
      const nj = nodes[j];
      ni.children.push(nj);
      ni.eqs.push(eq);
      nj.children.push(ni);
      nj.eqs.push(eq);
    }

    let child;
    let n = 0;
    let eqs = SplitSolver_solve_eqs;
    subsolver.tolerance = this.tolerance;
    subsolver.iterations = this.iterations;
    const dummyWorld = SplitSolver_solve_dummyWorld;

    while (child = getUnvisitedNode(nodes)) {
      eqs.length = 0;
      dummyWorld.bodies.length = 0;
      bfs(child, visitFunc, dummyWorld.bodies, eqs);
      const Neqs = eqs.length;
      eqs = eqs.sort(sortById);

      for (let i = 0; i !== Neqs; i++) {
        subsolver.addEquation(eqs[i]);
      }

      subsolver.solve(dt, dummyWorld);
      subsolver.removeAllEquations();
      n++;
    }

    return n;
  }

} // Returns the number of subsystems

const SplitSolver_solve_nodes = []; // All allocated node objects

const SplitSolver_solve_eqs = []; // Temp array

const SplitSolver_solve_dummyWorld = {
  bodies: []
}; // Temp object

const STATIC = Body.STATIC;

function getUnvisitedNode(nodes) {
  const Nnodes = nodes.length;

  for (let i = 0; i !== Nnodes; i++) {
    const node = nodes[i];

    if (!node.visited && !(node.body.type & STATIC)) {
      return node;
    }
  }

  return false;
}

const queue = [];

function bfs(root, visitFunc, bds, eqs) {
  queue.push(root);
  root.visited = true;
  visitFunc(root, bds, eqs);

  while (queue.length) {
    const node = queue.pop(); // Loop over unvisited child nodes

    let child;

    while (child = getUnvisitedNode(node.children)) {
      child.visited = true;
      visitFunc(child, bds, eqs);
      queue.push(child);
    }
  }
}

function visitFunc(node, bds, eqs) {
  bds.push(node.body);
  const Neqs = node.eqs.length;

  for (let i = 0; i !== Neqs; i++) {
    const eq = node.eqs[i];

    if (!eqs.includes(eq)) {
      eqs.push(eq);
    }
  }
}

function sortById(a, b) {
  return b.id - a.id;
}

/**
 * For pooling objects that can be reused.
 */
class Pool {
  constructor() {
    this.objects = [];
    this.type = Object;
  }

  /**
   * Release an object after use
   */
  release() {
    const Nargs = arguments.length;

    for (let i = 0; i !== Nargs; i++) {
      this.objects.push(i < 0 || arguments.length <= i ? undefined : arguments[i]);
    }

    return this;
  }
  /**
   * Get an object
   */


  get() {
    if (this.objects.length === 0) {
      return this.constructObject();
    } else {
      return this.objects.pop();
    }
  }
  /**
   * Construct an object. Should be implemented in each subclass.
   */


  constructObject() {
    throw new Error('constructObject() not implemented in this Pool subclass yet!');
  }
  /**
   * @return Self, for chaining
   */


  resize(size) {
    const objects = this.objects;

    while (objects.length > size) {
      objects.pop();
    }

    while (objects.length < size) {
      objects.push(this.constructObject());
    }

    return this;
  }

}

/**
 * Vec3Pool
 */

class Vec3Pool extends Pool {
  constructor() {
    super(...arguments);
    this.type = Vec3;
  }

  /**
   * Construct a vector
   */
  constructObject() {
    return new Vec3();
  }

}

// Naming rule: based of the order in SHAPE_TYPES,
// the first part of the method is formed by the
// shape type that comes before, in the second part
// there is the shape type that comes after in the SHAPE_TYPES list
const COLLISION_TYPES = {
  sphereSphere: Shape.types.SPHERE,
  spherePlane: Shape.types.SPHERE | Shape.types.PLANE,
  boxBox: Shape.types.BOX | Shape.types.BOX,
  sphereBox: Shape.types.SPHERE | Shape.types.BOX,
  planeBox: Shape.types.PLANE | Shape.types.BOX,
  convexConvex: Shape.types.CONVEXPOLYHEDRON,
  sphereConvex: Shape.types.SPHERE | Shape.types.CONVEXPOLYHEDRON,
  planeConvex: Shape.types.PLANE | Shape.types.CONVEXPOLYHEDRON,
  boxConvex: Shape.types.BOX | Shape.types.CONVEXPOLYHEDRON,
  sphereHeightfield: Shape.types.SPHERE | Shape.types.HEIGHTFIELD,
  boxHeightfield: Shape.types.BOX | Shape.types.HEIGHTFIELD,
  convexHeightfield: Shape.types.CONVEXPOLYHEDRON | Shape.types.HEIGHTFIELD,
  sphereParticle: Shape.types.PARTICLE | Shape.types.SPHERE,
  planeParticle: Shape.types.PLANE | Shape.types.PARTICLE,
  boxParticle: Shape.types.BOX | Shape.types.PARTICLE,
  convexParticle: Shape.types.PARTICLE | Shape.types.CONVEXPOLYHEDRON,
  cylinderCylinder: Shape.types.CYLINDER,
  sphereCylinder: Shape.types.SPHERE | Shape.types.CYLINDER,
  planeCylinder: Shape.types.PLANE | Shape.types.CYLINDER,
  boxCylinder: Shape.types.BOX | Shape.types.CYLINDER,
  convexCylinder: Shape.types.CONVEXPOLYHEDRON | Shape.types.CYLINDER,
  heightfieldCylinder: Shape.types.HEIGHTFIELD | Shape.types.CYLINDER,
  particleCylinder: Shape.types.PARTICLE | Shape.types.CYLINDER,
  sphereTrimesh: Shape.types.SPHERE | Shape.types.TRIMESH,
  planeTrimesh: Shape.types.PLANE | Shape.types.TRIMESH
};

/**
 * Helper class for the World. Generates ContactEquations.
 * @todo Sphere-ConvexPolyhedron contacts
 * @todo Contact reduction
 * @todo should move methods to prototype
 */
class Narrowphase {
  /**
   * Internal storage of pooled contact points.
   */

  /**
   * Pooled vectors.
   */
  get [COLLISION_TYPES.sphereSphere]() {
    return this.sphereSphere;
  }

  get [COLLISION_TYPES.spherePlane]() {
    return this.spherePlane;
  }

  get [COLLISION_TYPES.boxBox]() {
    return this.boxBox;
  }

  get [COLLISION_TYPES.sphereBox]() {
    return this.sphereBox;
  }

  get [COLLISION_TYPES.planeBox]() {
    return this.planeBox;
  }

  get [COLLISION_TYPES.convexConvex]() {
    return this.convexConvex;
  }

  get [COLLISION_TYPES.sphereConvex]() {
    return this.sphereConvex;
  }

  get [COLLISION_TYPES.planeConvex]() {
    return this.planeConvex;
  }

  get [COLLISION_TYPES.boxConvex]() {
    return this.boxConvex;
  }

  get [COLLISION_TYPES.sphereHeightfield]() {
    return this.sphereHeightfield;
  }

  get [COLLISION_TYPES.boxHeightfield]() {
    return this.boxHeightfield;
  }

  get [COLLISION_TYPES.convexHeightfield]() {
    return this.convexHeightfield;
  }

  get [COLLISION_TYPES.sphereParticle]() {
    return this.sphereParticle;
  }

  get [COLLISION_TYPES.planeParticle]() {
    return this.planeParticle;
  }

  get [COLLISION_TYPES.boxParticle]() {
    return this.boxParticle;
  }

  get [COLLISION_TYPES.convexParticle]() {
    return this.convexParticle;
  }

  get [COLLISION_TYPES.cylinderCylinder]() {
    return this.convexConvex;
  }

  get [COLLISION_TYPES.sphereCylinder]() {
    return this.sphereConvex;
  }

  get [COLLISION_TYPES.planeCylinder]() {
    return this.planeConvex;
  }

  get [COLLISION_TYPES.boxCylinder]() {
    return this.boxConvex;
  }

  get [COLLISION_TYPES.convexCylinder]() {
    return this.convexConvex;
  }

  get [COLLISION_TYPES.heightfieldCylinder]() {
    return this.heightfieldCylinder;
  }

  get [COLLISION_TYPES.particleCylinder]() {
    return this.particleCylinder;
  }

  get [COLLISION_TYPES.sphereTrimesh]() {
    return this.sphereTrimesh;
  }

  get [COLLISION_TYPES.planeTrimesh]() {
    return this.planeTrimesh;
  } // get [COLLISION_TYPES.convexTrimesh]() {
  //   return this.convexTrimesh
  // }


  constructor(world) {
    this.contactPointPool = [];
    this.frictionEquationPool = [];
    this.result = [];
    this.frictionResult = [];
    this.v3pool = new Vec3Pool();
    this.world = world;
    this.currentContactMaterial = world.defaultContactMaterial;
    this.enableFrictionReduction = false;
  }
  /**
   * Make a contact object, by using the internal pool or creating a new one.
   */


  createContactEquation(bi, bj, si, sj, overrideShapeA, overrideShapeB) {
    let c;

    if (this.contactPointPool.length) {
      c = this.contactPointPool.pop();
      c.bi = bi;
      c.bj = bj;
    } else {
      c = new ContactEquation(bi, bj);
    }

    c.enabled = bi.collisionResponse && bj.collisionResponse && si.collisionResponse && sj.collisionResponse;
    const cm = this.currentContactMaterial;
    c.restitution = cm.restitution;
    c.setSpookParams(cm.contactEquationStiffness, cm.contactEquationRelaxation, this.world.dt);
    const matA = si.material || bi.material;
    const matB = sj.material || bj.material;

    if (matA && matB && matA.restitution >= 0 && matB.restitution >= 0) {
      c.restitution = matA.restitution * matB.restitution;
    }

    c.si = overrideShapeA || si;
    c.sj = overrideShapeB || sj;
    return c;
  }

  createFrictionEquationsFromContact(contactEquation, outArray) {
    const bodyA = contactEquation.bi;
    const bodyB = contactEquation.bj;
    const shapeA = contactEquation.si;
    const shapeB = contactEquation.sj;
    const world = this.world;
    const cm = this.currentContactMaterial; // If friction or restitution were specified in the material, use them

    let friction = cm.friction;
    const matA = shapeA.material || bodyA.material;
    const matB = shapeB.material || bodyB.material;

    if (matA && matB && matA.friction >= 0 && matB.friction >= 0) {
      friction = matA.friction * matB.friction;
    }

    if (friction > 0) {
      // Create 2 tangent equations
      // Users may provide a force different from global gravity to use when computing contact friction.
      const mug = friction * (world.frictionGravity || world.gravity).length();
      let reducedMass = bodyA.invMass + bodyB.invMass;

      if (reducedMass > 0) {
        reducedMass = 1 / reducedMass;
      }

      const pool = this.frictionEquationPool;
      const c1 = pool.length ? pool.pop() : new FrictionEquation(bodyA, bodyB, mug * reducedMass);
      const c2 = pool.length ? pool.pop() : new FrictionEquation(bodyA, bodyB, mug * reducedMass);
      c1.bi = c2.bi = bodyA;
      c1.bj = c2.bj = bodyB;
      c1.minForce = c2.minForce = -mug * reducedMass;
      c1.maxForce = c2.maxForce = mug * reducedMass; // Copy over the relative vectors

      c1.ri.copy(contactEquation.ri);
      c1.rj.copy(contactEquation.rj);
      c2.ri.copy(contactEquation.ri);
      c2.rj.copy(contactEquation.rj); // Construct tangents

      contactEquation.ni.tangents(c1.t, c2.t); // Set spook params

      c1.setSpookParams(cm.frictionEquationStiffness, cm.frictionEquationRelaxation, world.dt);
      c2.setSpookParams(cm.frictionEquationStiffness, cm.frictionEquationRelaxation, world.dt);
      c1.enabled = c2.enabled = contactEquation.enabled;
      outArray.push(c1, c2);
      return true;
    }

    return false;
  }
  /**
   * Take the average N latest contact point on the plane.
   */


  createFrictionFromAverage(numContacts) {
    // The last contactEquation
    let c = this.result[this.result.length - 1]; // Create the result: two "average" friction equations

    if (!this.createFrictionEquationsFromContact(c, this.frictionResult) || numContacts === 1) {
      return;
    }

    const f1 = this.frictionResult[this.frictionResult.length - 2];
    const f2 = this.frictionResult[this.frictionResult.length - 1];
    averageNormal.setZero();
    averageContactPointA.setZero();
    averageContactPointB.setZero();
    const bodyA = c.bi;
    c.bj;

    for (let i = 0; i !== numContacts; i++) {
      c = this.result[this.result.length - 1 - i];

      if (c.bi !== bodyA) {
        averageNormal.vadd(c.ni, averageNormal);
        averageContactPointA.vadd(c.ri, averageContactPointA);
        averageContactPointB.vadd(c.rj, averageContactPointB);
      } else {
        averageNormal.vsub(c.ni, averageNormal);
        averageContactPointA.vadd(c.rj, averageContactPointA);
        averageContactPointB.vadd(c.ri, averageContactPointB);
      }
    }

    const invNumContacts = 1 / numContacts;
    averageContactPointA.scale(invNumContacts, f1.ri);
    averageContactPointB.scale(invNumContacts, f1.rj);
    f2.ri.copy(f1.ri); // Should be the same

    f2.rj.copy(f1.rj);
    averageNormal.normalize();
    averageNormal.tangents(f1.t, f2.t); // return eq;
  }
  /**
   * Generate all contacts between a list of body pairs
   * @param p1 Array of body indices
   * @param p2 Array of body indices
   * @param result Array to store generated contacts
   * @param oldcontacts Optional. Array of reusable contact objects
   */


  getContacts(p1, p2, world, result, oldcontacts, frictionResult, frictionPool) {
    // Save old contact objects
    this.contactPointPool = oldcontacts;
    this.frictionEquationPool = frictionPool;
    this.result = result;
    this.frictionResult = frictionResult;
    const qi = tmpQuat1;
    const qj = tmpQuat2;
    const xi = tmpVec1;
    const xj = tmpVec2;

    for (let k = 0, N = p1.length; k !== N; k++) {
      // Get current collision bodies
      const bi = p1[k];
      const bj = p2[k]; // Get contact material

      let bodyContactMaterial = null;

      if (bi.material && bj.material) {
        bodyContactMaterial = world.getContactMaterial(bi.material, bj.material) || null;
      }

      const justTest = bi.type & Body.KINEMATIC && bj.type & Body.STATIC || bi.type & Body.STATIC && bj.type & Body.KINEMATIC || bi.type & Body.KINEMATIC && bj.type & Body.KINEMATIC;

      for (let i = 0; i < bi.shapes.length; i++) {
        bi.quaternion.mult(bi.shapeOrientations[i], qi);
        bi.quaternion.vmult(bi.shapeOffsets[i], xi);
        xi.vadd(bi.position, xi);
        const si = bi.shapes[i];

        for (let j = 0; j < bj.shapes.length; j++) {
          // Compute world transform of shapes
          bj.quaternion.mult(bj.shapeOrientations[j], qj);
          bj.quaternion.vmult(bj.shapeOffsets[j], xj);
          xj.vadd(bj.position, xj);
          const sj = bj.shapes[j];

          if (!(si.collisionFilterMask & sj.collisionFilterGroup && sj.collisionFilterMask & si.collisionFilterGroup)) {
            continue;
          }

          if (xi.distanceTo(xj) > si.boundingSphereRadius + sj.boundingSphereRadius) {
            continue;
          } // Get collision material


          let shapeContactMaterial = null;

          if (si.material && sj.material) {
            shapeContactMaterial = world.getContactMaterial(si.material, sj.material) || null;
          }

          this.currentContactMaterial = shapeContactMaterial || bodyContactMaterial || world.defaultContactMaterial; // Get contacts

          const resolverIndex = si.type | sj.type;
          const resolver = this[resolverIndex];

          if (resolver) {
            let retval = false; // TO DO: investigate why sphereParticle and convexParticle
            // resolvers expect si and sj shapes to be in reverse order
            // (i.e. larger integer value type first instead of smaller first)

            if (si.type < sj.type) {
              retval = resolver.call(this, si, sj, xi, xj, qi, qj, bi, bj, si, sj, justTest);
            } else {
              retval = resolver.call(this, sj, si, xj, xi, qj, qi, bj, bi, si, sj, justTest);
            }

            if (retval && justTest) {
              // Register overlap
              world.shapeOverlapKeeper.set(si.id, sj.id);
              world.bodyOverlapKeeper.set(bi.id, bj.id);
            }
          }
        }
      }
    }
  }

  sphereSphere(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    if (justTest) {
      return xi.distanceSquared(xj) < (si.radius + sj.radius) ** 2;
    } // We will have only one contact in this case


    const contactEq = this.createContactEquation(bi, bj, si, sj, rsi, rsj); // Contact normal

    xj.vsub(xi, contactEq.ni);
    contactEq.ni.normalize(); // Contact point locations

    contactEq.ri.copy(contactEq.ni);
    contactEq.rj.copy(contactEq.ni);
    contactEq.ri.scale(si.radius, contactEq.ri);
    contactEq.rj.scale(-sj.radius, contactEq.rj);
    contactEq.ri.vadd(xi, contactEq.ri);
    contactEq.ri.vsub(bi.position, contactEq.ri);
    contactEq.rj.vadd(xj, contactEq.rj);
    contactEq.rj.vsub(bj.position, contactEq.rj);
    this.result.push(contactEq);
    this.createFrictionEquationsFromContact(contactEq, this.frictionResult);
  }

  spherePlane(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    // We will have one contact in this case
    const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj); // Contact normal

    r.ni.set(0, 0, 1);
    qj.vmult(r.ni, r.ni);
    r.ni.negate(r.ni); // body i is the sphere, flip normal

    r.ni.normalize(); // Needed?
    // Vector from sphere center to contact point

    r.ni.scale(si.radius, r.ri); // Project down sphere on plane

    xi.vsub(xj, point_on_plane_to_sphere);
    r.ni.scale(r.ni.dot(point_on_plane_to_sphere), plane_to_sphere_ortho);
    point_on_plane_to_sphere.vsub(plane_to_sphere_ortho, r.rj); // The sphere position projected to plane

    if (-point_on_plane_to_sphere.dot(r.ni) <= si.radius) {
      if (justTest) {
        return true;
      } // Make it relative to the body


      const ri = r.ri;
      const rj = r.rj;
      ri.vadd(xi, ri);
      ri.vsub(bi.position, ri);
      rj.vadd(xj, rj);
      rj.vsub(bj.position, rj);
      this.result.push(r);
      this.createFrictionEquationsFromContact(r, this.frictionResult);
    }
  }

  boxBox(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    si.convexPolyhedronRepresentation.material = si.material;
    sj.convexPolyhedronRepresentation.material = sj.material;
    si.convexPolyhedronRepresentation.collisionResponse = si.collisionResponse;
    sj.convexPolyhedronRepresentation.collisionResponse = sj.collisionResponse;
    return this.convexConvex(si.convexPolyhedronRepresentation, sj.convexPolyhedronRepresentation, xi, xj, qi, qj, bi, bj, si, sj, justTest);
  }

  sphereBox(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    const v3pool = this.v3pool; // we refer to the box as body j

    const sides = sphereBox_sides;
    xi.vsub(xj, box_to_sphere);
    sj.getSideNormals(sides, qj);
    const R = si.radius;

    let found = false; // Store the resulting side penetration info

    const side_ns = sphereBox_side_ns;
    const side_ns1 = sphereBox_side_ns1;
    const side_ns2 = sphereBox_side_ns2;
    let side_h = null;
    let side_penetrations = 0;
    let side_dot1 = 0;
    let side_dot2 = 0;
    let side_distance = null;

    for (let idx = 0, nsides = sides.length; idx !== nsides && found === false; idx++) {
      // Get the plane side normal (ns)
      const ns = sphereBox_ns;
      ns.copy(sides[idx]);
      const h = ns.length();
      ns.normalize(); // The normal/distance dot product tells which side of the plane we are

      const dot = box_to_sphere.dot(ns);

      if (dot < h + R && dot > 0) {
        // Intersects plane. Now check the other two dimensions
        const ns1 = sphereBox_ns1;
        const ns2 = sphereBox_ns2;
        ns1.copy(sides[(idx + 1) % 3]);
        ns2.copy(sides[(idx + 2) % 3]);
        const h1 = ns1.length();
        const h2 = ns2.length();
        ns1.normalize();
        ns2.normalize();
        const dot1 = box_to_sphere.dot(ns1);
        const dot2 = box_to_sphere.dot(ns2);

        if (dot1 < h1 && dot1 > -h1 && dot2 < h2 && dot2 > -h2) {
          const dist = Math.abs(dot - h - R);

          if (side_distance === null || dist < side_distance) {
            side_distance = dist;
            side_dot1 = dot1;
            side_dot2 = dot2;
            side_h = h;
            side_ns.copy(ns);
            side_ns1.copy(ns1);
            side_ns2.copy(ns2);
            side_penetrations++;

            if (justTest) {
              return true;
            }
          }
        }
      }
    }

    if (side_penetrations) {
      found = true;
      const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
      side_ns.scale(-R, r.ri); // Sphere r

      r.ni.copy(side_ns);
      r.ni.negate(r.ni); // Normal should be out of sphere

      side_ns.scale(side_h, side_ns);
      side_ns1.scale(side_dot1, side_ns1);
      side_ns.vadd(side_ns1, side_ns);
      side_ns2.scale(side_dot2, side_ns2);
      side_ns.vadd(side_ns2, r.rj); // Make relative to bodies

      r.ri.vadd(xi, r.ri);
      r.ri.vsub(bi.position, r.ri);
      r.rj.vadd(xj, r.rj);
      r.rj.vsub(bj.position, r.rj);
      this.result.push(r);
      this.createFrictionEquationsFromContact(r, this.frictionResult);
    } // Check corners


    let rj = v3pool.get();
    const sphere_to_corner = sphereBox_sphere_to_corner;

    for (let j = 0; j !== 2 && !found; j++) {
      for (let k = 0; k !== 2 && !found; k++) {
        for (let l = 0; l !== 2 && !found; l++) {
          rj.set(0, 0, 0);

          if (j) {
            rj.vadd(sides[0], rj);
          } else {
            rj.vsub(sides[0], rj);
          }

          if (k) {
            rj.vadd(sides[1], rj);
          } else {
            rj.vsub(sides[1], rj);
          }

          if (l) {
            rj.vadd(sides[2], rj);
          } else {
            rj.vsub(sides[2], rj);
          } // World position of corner


          xj.vadd(rj, sphere_to_corner);
          sphere_to_corner.vsub(xi, sphere_to_corner);

          if (sphere_to_corner.lengthSquared() < R * R) {
            if (justTest) {
              return true;
            }

            found = true;
            const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
            r.ri.copy(sphere_to_corner);
            r.ri.normalize();
            r.ni.copy(r.ri);
            r.ri.scale(R, r.ri);
            r.rj.copy(rj); // Make relative to bodies

            r.ri.vadd(xi, r.ri);
            r.ri.vsub(bi.position, r.ri);
            r.rj.vadd(xj, r.rj);
            r.rj.vsub(bj.position, r.rj);
            this.result.push(r);
            this.createFrictionEquationsFromContact(r, this.frictionResult);
          }
        }
      }
    }

    v3pool.release(rj);
    rj = null; // Check edges

    const edgeTangent = v3pool.get();
    const edgeCenter = v3pool.get();
    const r = v3pool.get(); // r = edge center to sphere center

    const orthogonal = v3pool.get();
    const dist = v3pool.get();
    const Nsides = sides.length;

    for (let j = 0; j !== Nsides && !found; j++) {
      for (let k = 0; k !== Nsides && !found; k++) {
        if (j % 3 !== k % 3) {
          // Get edge tangent
          sides[k].cross(sides[j], edgeTangent);
          edgeTangent.normalize();
          sides[j].vadd(sides[k], edgeCenter);
          r.copy(xi);
          r.vsub(edgeCenter, r);
          r.vsub(xj, r);
          const orthonorm = r.dot(edgeTangent); // distance from edge center to sphere center in the tangent direction

          edgeTangent.scale(orthonorm, orthogonal); // Vector from edge center to sphere center in the tangent direction
          // Find the third side orthogonal to this one

          let l = 0;

          while (l === j % 3 || l === k % 3) {
            l++;
          } // vec from edge center to sphere projected to the plane orthogonal to the edge tangent


          dist.copy(xi);
          dist.vsub(orthogonal, dist);
          dist.vsub(edgeCenter, dist);
          dist.vsub(xj, dist); // Distances in tangent direction and distance in the plane orthogonal to it

          const tdist = Math.abs(orthonorm);
          const ndist = dist.length();

          if (tdist < sides[l].length() && ndist < R) {
            if (justTest) {
              return true;
            }

            found = true;
            const res = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
            edgeCenter.vadd(orthogonal, res.rj); // box rj

            res.rj.copy(res.rj);
            dist.negate(res.ni);
            res.ni.normalize();
            res.ri.copy(res.rj);
            res.ri.vadd(xj, res.ri);
            res.ri.vsub(xi, res.ri);
            res.ri.normalize();
            res.ri.scale(R, res.ri); // Make relative to bodies

            res.ri.vadd(xi, res.ri);
            res.ri.vsub(bi.position, res.ri);
            res.rj.vadd(xj, res.rj);
            res.rj.vsub(bj.position, res.rj);
            this.result.push(res);
            this.createFrictionEquationsFromContact(res, this.frictionResult);
          }
        }
      }
    }

    v3pool.release(edgeTangent, edgeCenter, r, orthogonal, dist);
  }

  planeBox(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    sj.convexPolyhedronRepresentation.material = sj.material;
    sj.convexPolyhedronRepresentation.collisionResponse = sj.collisionResponse;
    sj.convexPolyhedronRepresentation.id = sj.id;
    return this.planeConvex(si, sj.convexPolyhedronRepresentation, xi, xj, qi, qj, bi, bj, si, sj, justTest);
  }

  convexConvex(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest, faceListA, faceListB) {
    const sepAxis = convexConvex_sepAxis;

    if (xi.distanceTo(xj) > si.boundingSphereRadius + sj.boundingSphereRadius) {
      return;
    }

    if (si.findSeparatingAxis(sj, xi, qi, xj, qj, sepAxis, faceListA, faceListB)) {
      const res = [];
      const q = convexConvex_q;
      si.clipAgainstHull(xi, qi, sj, xj, qj, sepAxis, -100, 100, res);
      let numContacts = 0;

      for (let j = 0; j !== res.length; j++) {
        if (justTest) {
          return true;
        }

        const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
        const ri = r.ri;
        const rj = r.rj;
        sepAxis.negate(r.ni);
        res[j].normal.negate(q);
        q.scale(res[j].depth, q);
        res[j].point.vadd(q, ri);
        rj.copy(res[j].point); // Contact points are in world coordinates. Transform back to relative

        ri.vsub(xi, ri);
        rj.vsub(xj, rj); // Make relative to bodies

        ri.vadd(xi, ri);
        ri.vsub(bi.position, ri);
        rj.vadd(xj, rj);
        rj.vsub(bj.position, rj);
        this.result.push(r);
        numContacts++;

        if (!this.enableFrictionReduction) {
          this.createFrictionEquationsFromContact(r, this.frictionResult);
        }
      }

      if (this.enableFrictionReduction && numContacts) {
        this.createFrictionFromAverage(numContacts);
      }
    }
  }

  sphereConvex(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    const v3pool = this.v3pool;
    xi.vsub(xj, convex_to_sphere);
    const normals = sj.faceNormals;
    const faces = sj.faces;
    const verts = sj.vertices;
    const R = si.radius;
    //     return;
    // }

    let found = false; // Check corners

    for (let i = 0; i !== verts.length; i++) {
      const v = verts[i]; // World position of corner

      const worldCorner = sphereConvex_worldCorner;
      qj.vmult(v, worldCorner);
      xj.vadd(worldCorner, worldCorner);
      const sphere_to_corner = sphereConvex_sphereToCorner;
      worldCorner.vsub(xi, sphere_to_corner);

      if (sphere_to_corner.lengthSquared() < R * R) {
        if (justTest) {
          return true;
        }

        found = true;
        const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
        r.ri.copy(sphere_to_corner);
        r.ri.normalize();
        r.ni.copy(r.ri);
        r.ri.scale(R, r.ri);
        worldCorner.vsub(xj, r.rj); // Should be relative to the body.

        r.ri.vadd(xi, r.ri);
        r.ri.vsub(bi.position, r.ri); // Should be relative to the body.

        r.rj.vadd(xj, r.rj);
        r.rj.vsub(bj.position, r.rj);
        this.result.push(r);
        this.createFrictionEquationsFromContact(r, this.frictionResult);
        return;
      }
    } // Check side (plane) intersections


    for (let i = 0, nfaces = faces.length; i !== nfaces && found === false; i++) {
      const normal = normals[i];
      const face = faces[i]; // Get world-transformed normal of the face

      const worldNormal = sphereConvex_worldNormal;
      qj.vmult(normal, worldNormal); // Get a world vertex from the face

      const worldPoint = sphereConvex_worldPoint;
      qj.vmult(verts[face[0]], worldPoint);
      worldPoint.vadd(xj, worldPoint); // Get a point on the sphere, closest to the face normal

      const worldSpherePointClosestToPlane = sphereConvex_worldSpherePointClosestToPlane;
      worldNormal.scale(-R, worldSpherePointClosestToPlane);
      xi.vadd(worldSpherePointClosestToPlane, worldSpherePointClosestToPlane); // Vector from a face point to the closest point on the sphere

      const penetrationVec = sphereConvex_penetrationVec;
      worldSpherePointClosestToPlane.vsub(worldPoint, penetrationVec); // The penetration. Negative value means overlap.

      const penetration = penetrationVec.dot(worldNormal);
      const worldPointToSphere = sphereConvex_sphereToWorldPoint;
      xi.vsub(worldPoint, worldPointToSphere);

      if (penetration < 0 && worldPointToSphere.dot(worldNormal) > 0) {
        // Intersects plane. Now check if the sphere is inside the face polygon
        const faceVerts = []; // Face vertices, in world coords

        for (let j = 0, Nverts = face.length; j !== Nverts; j++) {
          const worldVertex = v3pool.get();
          qj.vmult(verts[face[j]], worldVertex);
          xj.vadd(worldVertex, worldVertex);
          faceVerts.push(worldVertex);
        }

        if (pointInPolygon(faceVerts, worldNormal, xi)) {
          // Is the sphere center in the face polygon?
          if (justTest) {
            return true;
          }

          found = true;
          const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
          worldNormal.scale(-R, r.ri); // Contact offset, from sphere center to contact

          worldNormal.negate(r.ni); // Normal pointing out of sphere

          const penetrationVec2 = v3pool.get();
          worldNormal.scale(-penetration, penetrationVec2);
          const penetrationSpherePoint = v3pool.get();
          worldNormal.scale(-R, penetrationSpherePoint); //xi.vsub(xj).vadd(penetrationSpherePoint).vadd(penetrationVec2 , r.rj);

          xi.vsub(xj, r.rj);
          r.rj.vadd(penetrationSpherePoint, r.rj);
          r.rj.vadd(penetrationVec2, r.rj); // Should be relative to the body.

          r.rj.vadd(xj, r.rj);
          r.rj.vsub(bj.position, r.rj); // Should be relative to the body.

          r.ri.vadd(xi, r.ri);
          r.ri.vsub(bi.position, r.ri);
          v3pool.release(penetrationVec2);
          v3pool.release(penetrationSpherePoint);
          this.result.push(r);
          this.createFrictionEquationsFromContact(r, this.frictionResult); // Release world vertices

          for (let j = 0, Nfaceverts = faceVerts.length; j !== Nfaceverts; j++) {
            v3pool.release(faceVerts[j]);
          }

          return; // We only expect *one* face contact
        } else {
          // Edge?
          for (let j = 0; j !== face.length; j++) {
            // Get two world transformed vertices
            const v1 = v3pool.get();
            const v2 = v3pool.get();
            qj.vmult(verts[face[(j + 1) % face.length]], v1);
            qj.vmult(verts[face[(j + 2) % face.length]], v2);
            xj.vadd(v1, v1);
            xj.vadd(v2, v2); // Construct edge vector

            const edge = sphereConvex_edge;
            v2.vsub(v1, edge); // Construct the same vector, but normalized

            const edgeUnit = sphereConvex_edgeUnit;
            edge.unit(edgeUnit); // p is xi projected onto the edge

            const p = v3pool.get();
            const v1_to_xi = v3pool.get();
            xi.vsub(v1, v1_to_xi);
            const dot = v1_to_xi.dot(edgeUnit);
            edgeUnit.scale(dot, p);
            p.vadd(v1, p); // Compute a vector from p to the center of the sphere

            const xi_to_p = v3pool.get();
            p.vsub(xi, xi_to_p); // Collision if the edge-sphere distance is less than the radius
            // AND if p is in between v1 and v2

            if (dot > 0 && dot * dot < edge.lengthSquared() && xi_to_p.lengthSquared() < R * R) {
              // Collision if the edge-sphere distance is less than the radius
              // Edge contact!
              if (justTest) {
                return true;
              }

              const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
              p.vsub(xj, r.rj);
              p.vsub(xi, r.ni);
              r.ni.normalize();
              r.ni.scale(R, r.ri); // Should be relative to the body.

              r.rj.vadd(xj, r.rj);
              r.rj.vsub(bj.position, r.rj); // Should be relative to the body.

              r.ri.vadd(xi, r.ri);
              r.ri.vsub(bi.position, r.ri);
              this.result.push(r);
              this.createFrictionEquationsFromContact(r, this.frictionResult); // Release world vertices

              for (let j = 0, Nfaceverts = faceVerts.length; j !== Nfaceverts; j++) {
                v3pool.release(faceVerts[j]);
              }

              v3pool.release(v1);
              v3pool.release(v2);
              v3pool.release(p);
              v3pool.release(xi_to_p);
              v3pool.release(v1_to_xi);
              return;
            }

            v3pool.release(v1);
            v3pool.release(v2);
            v3pool.release(p);
            v3pool.release(xi_to_p);
            v3pool.release(v1_to_xi);
          }
        } // Release world vertices


        for (let j = 0, Nfaceverts = faceVerts.length; j !== Nfaceverts; j++) {
          v3pool.release(faceVerts[j]);
        }
      }
    }
  }

  planeConvex(planeShape, convexShape, planePosition, convexPosition, planeQuat, convexQuat, planeBody, convexBody, si, sj, justTest) {
    // Simply return the points behind the plane.
    const worldVertex = planeConvex_v;
    const worldNormal = planeConvex_normal;
    worldNormal.set(0, 0, 1);
    planeQuat.vmult(worldNormal, worldNormal); // Turn normal according to plane orientation

    let numContacts = 0;
    const relpos = planeConvex_relpos;

    for (let i = 0; i !== convexShape.vertices.length; i++) {
      // Get world convex vertex
      worldVertex.copy(convexShape.vertices[i]);
      convexQuat.vmult(worldVertex, worldVertex);
      convexPosition.vadd(worldVertex, worldVertex);
      worldVertex.vsub(planePosition, relpos);
      const dot = worldNormal.dot(relpos);

      if (dot <= 0.0) {
        if (justTest) {
          return true;
        }

        const r = this.createContactEquation(planeBody, convexBody, planeShape, convexShape, si, sj); // Get vertex position projected on plane

        const projected = planeConvex_projected;
        worldNormal.scale(worldNormal.dot(relpos), projected);
        worldVertex.vsub(projected, projected);
        projected.vsub(planePosition, r.ri); // From plane to vertex projected on plane

        r.ni.copy(worldNormal); // Contact normal is the plane normal out from plane
        // rj is now just the vector from the convex center to the vertex

        worldVertex.vsub(convexPosition, r.rj); // Make it relative to the body

        r.ri.vadd(planePosition, r.ri);
        r.ri.vsub(planeBody.position, r.ri);
        r.rj.vadd(convexPosition, r.rj);
        r.rj.vsub(convexBody.position, r.rj);
        this.result.push(r);
        numContacts++;

        if (!this.enableFrictionReduction) {
          this.createFrictionEquationsFromContact(r, this.frictionResult);
        }
      }
    }

    if (this.enableFrictionReduction && numContacts) {
      this.createFrictionFromAverage(numContacts);
    }
  }

  boxConvex(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    si.convexPolyhedronRepresentation.material = si.material;
    si.convexPolyhedronRepresentation.collisionResponse = si.collisionResponse;
    return this.convexConvex(si.convexPolyhedronRepresentation, sj, xi, xj, qi, qj, bi, bj, si, sj, justTest);
  }

  sphereHeightfield(sphereShape, hfShape, spherePos, hfPos, sphereQuat, hfQuat, sphereBody, hfBody, rsi, rsj, justTest) {
    const data = hfShape.data;
    const radius = sphereShape.radius;
    const w = hfShape.elementSize;
    const worldPillarOffset = sphereHeightfield_tmp2; // Get sphere position to heightfield local!

    const localSpherePos = sphereHeightfield_tmp1;
    Transform.pointToLocalFrame(hfPos, hfQuat, spherePos, localSpherePos); // Get the index of the data points to test against

    let iMinX = Math.floor((localSpherePos.x - radius) / w) - 1;
    let iMaxX = Math.ceil((localSpherePos.x + radius) / w) + 1;
    let iMinY = Math.floor((localSpherePos.y - radius) / w) - 1;
    let iMaxY = Math.ceil((localSpherePos.y + radius) / w) + 1; // Bail out if we are out of the terrain

    if (iMaxX < 0 || iMaxY < 0 || iMinX > data.length || iMinY > data[0].length) {
      return;
    } // Clamp index to edges


    if (iMinX < 0) {
      iMinX = 0;
    }

    if (iMaxX < 0) {
      iMaxX = 0;
    }

    if (iMinY < 0) {
      iMinY = 0;
    }

    if (iMaxY < 0) {
      iMaxY = 0;
    }

    if (iMinX >= data.length) {
      iMinX = data.length - 1;
    }

    if (iMaxX >= data.length) {
      iMaxX = data.length - 1;
    }

    if (iMaxY >= data[0].length) {
      iMaxY = data[0].length - 1;
    }

    if (iMinY >= data[0].length) {
      iMinY = data[0].length - 1;
    }

    const minMax = [];
    hfShape.getRectMinMax(iMinX, iMinY, iMaxX, iMaxY, minMax);
    const min = minMax[0];
    const max = minMax[1]; // Bail out if we can't touch the bounding height box

    if (localSpherePos.z - radius > max || localSpherePos.z + radius < min) {
      return;
    }

    const result = this.result;

    for (let i = iMinX; i < iMaxX; i++) {
      for (let j = iMinY; j < iMaxY; j++) {
        const numContactsBefore = result.length;
        let intersecting = false; // Lower triangle

        hfShape.getConvexTrianglePillar(i, j, false);
        Transform.pointToWorldFrame(hfPos, hfQuat, hfShape.pillarOffset, worldPillarOffset);

        if (spherePos.distanceTo(worldPillarOffset) < hfShape.pillarConvex.boundingSphereRadius + sphereShape.boundingSphereRadius) {
          intersecting = this.sphereConvex(sphereShape, hfShape.pillarConvex, spherePos, worldPillarOffset, sphereQuat, hfQuat, sphereBody, hfBody, sphereShape, hfShape, justTest);
        }

        if (justTest && intersecting) {
          return true;
        } // Upper triangle


        hfShape.getConvexTrianglePillar(i, j, true);
        Transform.pointToWorldFrame(hfPos, hfQuat, hfShape.pillarOffset, worldPillarOffset);

        if (spherePos.distanceTo(worldPillarOffset) < hfShape.pillarConvex.boundingSphereRadius + sphereShape.boundingSphereRadius) {
          intersecting = this.sphereConvex(sphereShape, hfShape.pillarConvex, spherePos, worldPillarOffset, sphereQuat, hfQuat, sphereBody, hfBody, sphereShape, hfShape, justTest);
        }

        if (justTest && intersecting) {
          return true;
        }

        const numContacts = result.length - numContactsBefore;

        if (numContacts > 2) {
          return;
        }
        /*
          // Skip all but 1
          for (let k = 0; k < numContacts - 1; k++) {
              result.pop();
          }
        */

      }
    }
  }

  boxHeightfield(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    si.convexPolyhedronRepresentation.material = si.material;
    si.convexPolyhedronRepresentation.collisionResponse = si.collisionResponse;
    return this.convexHeightfield(si.convexPolyhedronRepresentation, sj, xi, xj, qi, qj, bi, bj, si, sj, justTest);
  }

  convexHeightfield(convexShape, hfShape, convexPos, hfPos, convexQuat, hfQuat, convexBody, hfBody, rsi, rsj, justTest) {
    const data = hfShape.data;
    const w = hfShape.elementSize;
    const radius = convexShape.boundingSphereRadius;
    const worldPillarOffset = convexHeightfield_tmp2;
    const faceList = convexHeightfield_faceList; // Get sphere position to heightfield local!

    const localConvexPos = convexHeightfield_tmp1;
    Transform.pointToLocalFrame(hfPos, hfQuat, convexPos, localConvexPos); // Get the index of the data points to test against

    let iMinX = Math.floor((localConvexPos.x - radius) / w) - 1;
    let iMaxX = Math.ceil((localConvexPos.x + radius) / w) + 1;
    let iMinY = Math.floor((localConvexPos.y - radius) / w) - 1;
    let iMaxY = Math.ceil((localConvexPos.y + radius) / w) + 1; // Bail out if we are out of the terrain

    if (iMaxX < 0 || iMaxY < 0 || iMinX > data.length || iMinY > data[0].length) {
      return;
    } // Clamp index to edges


    if (iMinX < 0) {
      iMinX = 0;
    }

    if (iMaxX < 0) {
      iMaxX = 0;
    }

    if (iMinY < 0) {
      iMinY = 0;
    }

    if (iMaxY < 0) {
      iMaxY = 0;
    }

    if (iMinX >= data.length) {
      iMinX = data.length - 1;
    }

    if (iMaxX >= data.length) {
      iMaxX = data.length - 1;
    }

    if (iMaxY >= data[0].length) {
      iMaxY = data[0].length - 1;
    }

    if (iMinY >= data[0].length) {
      iMinY = data[0].length - 1;
    }

    const minMax = [];
    hfShape.getRectMinMax(iMinX, iMinY, iMaxX, iMaxY, minMax);
    const min = minMax[0];
    const max = minMax[1]; // Bail out if we're cant touch the bounding height box

    if (localConvexPos.z - radius > max || localConvexPos.z + radius < min) {
      return;
    }

    for (let i = iMinX; i < iMaxX; i++) {
      for (let j = iMinY; j < iMaxY; j++) {
        let intersecting = false; // Lower triangle

        hfShape.getConvexTrianglePillar(i, j, false);
        Transform.pointToWorldFrame(hfPos, hfQuat, hfShape.pillarOffset, worldPillarOffset);

        if (convexPos.distanceTo(worldPillarOffset) < hfShape.pillarConvex.boundingSphereRadius + convexShape.boundingSphereRadius) {
          intersecting = this.convexConvex(convexShape, hfShape.pillarConvex, convexPos, worldPillarOffset, convexQuat, hfQuat, convexBody, hfBody, null, null, justTest, faceList, null);
        }

        if (justTest && intersecting) {
          return true;
        } // Upper triangle


        hfShape.getConvexTrianglePillar(i, j, true);
        Transform.pointToWorldFrame(hfPos, hfQuat, hfShape.pillarOffset, worldPillarOffset);

        if (convexPos.distanceTo(worldPillarOffset) < hfShape.pillarConvex.boundingSphereRadius + convexShape.boundingSphereRadius) {
          intersecting = this.convexConvex(convexShape, hfShape.pillarConvex, convexPos, worldPillarOffset, convexQuat, hfQuat, convexBody, hfBody, null, null, justTest, faceList, null);
        }

        if (justTest && intersecting) {
          return true;
        }
      }
    }
  }

  sphereParticle(sj, si, xj, xi, qj, qi, bj, bi, rsi, rsj, justTest) {
    // The normal is the unit vector from sphere center to particle center
    const normal = particleSphere_normal;
    normal.set(0, 0, 1);
    xi.vsub(xj, normal);
    const lengthSquared = normal.lengthSquared();

    if (lengthSquared <= sj.radius * sj.radius) {
      if (justTest) {
        return true;
      }

      const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
      normal.normalize();
      r.rj.copy(normal);
      r.rj.scale(sj.radius, r.rj);
      r.ni.copy(normal); // Contact normal

      r.ni.negate(r.ni);
      r.ri.set(0, 0, 0); // Center of particle

      this.result.push(r);
      this.createFrictionEquationsFromContact(r, this.frictionResult);
    }
  }

  planeParticle(sj, si, xj, xi, qj, qi, bj, bi, rsi, rsj, justTest) {
    const normal = particlePlane_normal;
    normal.set(0, 0, 1);
    bj.quaternion.vmult(normal, normal); // Turn normal according to plane orientation

    const relpos = particlePlane_relpos;
    xi.vsub(bj.position, relpos);
    const dot = normal.dot(relpos);

    if (dot <= 0.0) {
      if (justTest) {
        return true;
      }

      const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
      r.ni.copy(normal); // Contact normal is the plane normal

      r.ni.negate(r.ni);
      r.ri.set(0, 0, 0); // Center of particle
      // Get particle position projected on plane

      const projected = particlePlane_projected;
      normal.scale(normal.dot(xi), projected);
      xi.vsub(projected, projected); //projected.vadd(bj.position,projected);
      // rj is now the projected world position minus plane position

      r.rj.copy(projected);
      this.result.push(r);
      this.createFrictionEquationsFromContact(r, this.frictionResult);
    }
  }

  boxParticle(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    si.convexPolyhedronRepresentation.material = si.material;
    si.convexPolyhedronRepresentation.collisionResponse = si.collisionResponse;
    return this.convexParticle(si.convexPolyhedronRepresentation, sj, xi, xj, qi, qj, bi, bj, si, sj, justTest);
  }

  convexParticle(sj, si, xj, xi, qj, qi, bj, bi, rsi, rsj, justTest) {
    let penetratedFaceIndex = -1;
    const penetratedFaceNormal = convexParticle_penetratedFaceNormal;
    const worldPenetrationVec = convexParticle_worldPenetrationVec;
    let minPenetration = null;

    const local = convexParticle_local;
    local.copy(xi);
    local.vsub(xj, local); // Convert position to relative the convex origin

    qj.conjugate(cqj);
    cqj.vmult(local, local);

    if (sj.pointIsInside(local)) {
      if (sj.worldVerticesNeedsUpdate) {
        sj.computeWorldVertices(xj, qj);
      }

      if (sj.worldFaceNormalsNeedsUpdate) {
        sj.computeWorldFaceNormals(qj);
      } // For each world polygon in the polyhedra


      for (let i = 0, nfaces = sj.faces.length; i !== nfaces; i++) {
        // Construct world face vertices
        const verts = [sj.worldVertices[sj.faces[i][0]]];
        const normal = sj.worldFaceNormals[i]; // Check how much the particle penetrates the polygon plane.

        xi.vsub(verts[0], convexParticle_vertexToParticle);
        const penetration = -normal.dot(convexParticle_vertexToParticle);

        if (minPenetration === null || Math.abs(penetration) < Math.abs(minPenetration)) {
          if (justTest) {
            return true;
          }

          minPenetration = penetration;
          penetratedFaceIndex = i;
          penetratedFaceNormal.copy(normal);
        }
      }

      if (penetratedFaceIndex !== -1) {
        // Setup contact
        const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
        penetratedFaceNormal.scale(minPenetration, worldPenetrationVec); // rj is the particle position projected to the face

        worldPenetrationVec.vadd(xi, worldPenetrationVec);
        worldPenetrationVec.vsub(xj, worldPenetrationVec);
        r.rj.copy(worldPenetrationVec); //const projectedToFace = xi.vsub(xj).vadd(worldPenetrationVec);
        //projectedToFace.copy(r.rj);
        //qj.vmult(r.rj,r.rj);

        penetratedFaceNormal.negate(r.ni); // Contact normal

        r.ri.set(0, 0, 0); // Center of particle

        const ri = r.ri;
        const rj = r.rj; // Make relative to bodies

        ri.vadd(xi, ri);
        ri.vsub(bi.position, ri);
        rj.vadd(xj, rj);
        rj.vsub(bj.position, rj);
        this.result.push(r);
        this.createFrictionEquationsFromContact(r, this.frictionResult);
      } else {
        console.warn('Point found inside convex, but did not find penetrating face!');
      }
    }
  }

  heightfieldCylinder(hfShape, convexShape, hfPos, convexPos, hfQuat, convexQuat, hfBody, convexBody, rsi, rsj, justTest) {
    return this.convexHeightfield(convexShape, hfShape, convexPos, hfPos, convexQuat, hfQuat, convexBody, hfBody, rsi, rsj, justTest);
  }

  particleCylinder(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    return this.convexParticle(sj, si, xj, xi, qj, qi, bj, bi, rsi, rsj, justTest);
  }

  sphereTrimesh(sphereShape, trimeshShape, spherePos, trimeshPos, sphereQuat, trimeshQuat, sphereBody, trimeshBody, rsi, rsj, justTest) {
    const edgeVertexA = sphereTrimesh_edgeVertexA;
    const edgeVertexB = sphereTrimesh_edgeVertexB;
    const edgeVector = sphereTrimesh_edgeVector;
    const edgeVectorUnit = sphereTrimesh_edgeVectorUnit;
    const localSpherePos = sphereTrimesh_localSpherePos;
    const tmp = sphereTrimesh_tmp;
    const localSphereAABB = sphereTrimesh_localSphereAABB;
    const v2 = sphereTrimesh_v2;
    const relpos = sphereTrimesh_relpos;
    const triangles = sphereTrimesh_triangles; // Convert sphere position to local in the trimesh

    Transform.pointToLocalFrame(trimeshPos, trimeshQuat, spherePos, localSpherePos); // Get the aabb of the sphere locally in the trimesh

    const sphereRadius = sphereShape.radius;
    localSphereAABB.lowerBound.set(localSpherePos.x - sphereRadius, localSpherePos.y - sphereRadius, localSpherePos.z - sphereRadius);
    localSphereAABB.upperBound.set(localSpherePos.x + sphereRadius, localSpherePos.y + sphereRadius, localSpherePos.z + sphereRadius);
    trimeshShape.getTrianglesInAABB(localSphereAABB, triangles); //for (let i = 0; i < trimeshShape.indices.length / 3; i++) triangles.push(i); // All
    // Vertices

    const v = sphereTrimesh_v;
    const radiusSquared = sphereShape.radius * sphereShape.radius;

    for (let i = 0; i < triangles.length; i++) {
      for (let j = 0; j < 3; j++) {
        trimeshShape.getVertex(trimeshShape.indices[triangles[i] * 3 + j], v); // Check vertex overlap in sphere

        v.vsub(localSpherePos, relpos);

        if (relpos.lengthSquared() <= radiusSquared) {
          // Safe up
          v2.copy(v);
          Transform.pointToWorldFrame(trimeshPos, trimeshQuat, v2, v);
          v.vsub(spherePos, relpos);

          if (justTest) {
            return true;
          }

          let r = this.createContactEquation(sphereBody, trimeshBody, sphereShape, trimeshShape, rsi, rsj);
          r.ni.copy(relpos);
          r.ni.normalize(); // ri is the vector from sphere center to the sphere surface

          r.ri.copy(r.ni);
          r.ri.scale(sphereShape.radius, r.ri);
          r.ri.vadd(spherePos, r.ri);
          r.ri.vsub(sphereBody.position, r.ri);
          r.rj.copy(v);
          r.rj.vsub(trimeshBody.position, r.rj); // Store result

          this.result.push(r);
          this.createFrictionEquationsFromContact(r, this.frictionResult);
        }
      }
    } // Check all edges


    for (let i = 0; i < triangles.length; i++) {
      for (let j = 0; j < 3; j++) {
        trimeshShape.getVertex(trimeshShape.indices[triangles[i] * 3 + j], edgeVertexA);
        trimeshShape.getVertex(trimeshShape.indices[triangles[i] * 3 + (j + 1) % 3], edgeVertexB);
        edgeVertexB.vsub(edgeVertexA, edgeVector); // Project sphere position to the edge

        localSpherePos.vsub(edgeVertexB, tmp);
        const positionAlongEdgeB = tmp.dot(edgeVector);
        localSpherePos.vsub(edgeVertexA, tmp);
        let positionAlongEdgeA = tmp.dot(edgeVector);

        if (positionAlongEdgeA > 0 && positionAlongEdgeB < 0) {
          // Now check the orthogonal distance from edge to sphere center
          localSpherePos.vsub(edgeVertexA, tmp);
          edgeVectorUnit.copy(edgeVector);
          edgeVectorUnit.normalize();
          positionAlongEdgeA = tmp.dot(edgeVectorUnit);
          edgeVectorUnit.scale(positionAlongEdgeA, tmp);
          tmp.vadd(edgeVertexA, tmp); // tmp is now the sphere center position projected to the edge, defined locally in the trimesh frame

          const dist = tmp.distanceTo(localSpherePos);

          if (dist < sphereShape.radius) {
            if (justTest) {
              return true;
            }

            const r = this.createContactEquation(sphereBody, trimeshBody, sphereShape, trimeshShape, rsi, rsj);
            tmp.vsub(localSpherePos, r.ni);
            r.ni.normalize();
            r.ni.scale(sphereShape.radius, r.ri);
            r.ri.vadd(spherePos, r.ri);
            r.ri.vsub(sphereBody.position, r.ri);
            Transform.pointToWorldFrame(trimeshPos, trimeshQuat, tmp, tmp);
            tmp.vsub(trimeshBody.position, r.rj);
            Transform.vectorToWorldFrame(trimeshQuat, r.ni, r.ni);
            Transform.vectorToWorldFrame(trimeshQuat, r.ri, r.ri);
            this.result.push(r);
            this.createFrictionEquationsFromContact(r, this.frictionResult);
          }
        }
      }
    } // Triangle faces


    const va = sphereTrimesh_va;
    const vb = sphereTrimesh_vb;
    const vc = sphereTrimesh_vc;
    const normal = sphereTrimesh_normal;

    for (let i = 0, N = triangles.length; i !== N; i++) {
      trimeshShape.getTriangleVertices(triangles[i], va, vb, vc);
      trimeshShape.getNormal(triangles[i], normal);
      localSpherePos.vsub(va, tmp);
      let dist = tmp.dot(normal);
      normal.scale(dist, tmp);
      localSpherePos.vsub(tmp, tmp); // tmp is now the sphere position projected to the triangle plane

      dist = tmp.distanceTo(localSpherePos);

      if (Ray.pointInTriangle(tmp, va, vb, vc) && dist < sphereShape.radius) {
        if (justTest) {
          return true;
        }

        let r = this.createContactEquation(sphereBody, trimeshBody, sphereShape, trimeshShape, rsi, rsj);
        tmp.vsub(localSpherePos, r.ni);
        r.ni.normalize();
        r.ni.scale(sphereShape.radius, r.ri);
        r.ri.vadd(spherePos, r.ri);
        r.ri.vsub(sphereBody.position, r.ri);
        Transform.pointToWorldFrame(trimeshPos, trimeshQuat, tmp, tmp);
        tmp.vsub(trimeshBody.position, r.rj);
        Transform.vectorToWorldFrame(trimeshQuat, r.ni, r.ni);
        Transform.vectorToWorldFrame(trimeshQuat, r.ri, r.ri);
        this.result.push(r);
        this.createFrictionEquationsFromContact(r, this.frictionResult);
      }
    }

    triangles.length = 0;
  }

  planeTrimesh(planeShape, trimeshShape, planePos, trimeshPos, planeQuat, trimeshQuat, planeBody, trimeshBody, rsi, rsj, justTest) {
    // Make contacts!
    const v = new Vec3();
    const normal = planeTrimesh_normal;
    normal.set(0, 0, 1);
    planeQuat.vmult(normal, normal); // Turn normal according to plane

    for (let i = 0; i < trimeshShape.vertices.length / 3; i++) {
      // Get world vertex from trimesh
      trimeshShape.getVertex(i, v); // Safe up

      const v2 = new Vec3();
      v2.copy(v);
      Transform.pointToWorldFrame(trimeshPos, trimeshQuat, v2, v); // Check plane side

      const relpos = planeTrimesh_relpos;
      v.vsub(planePos, relpos);
      const dot = normal.dot(relpos);

      if (dot <= 0.0) {
        if (justTest) {
          return true;
        }

        const r = this.createContactEquation(planeBody, trimeshBody, planeShape, trimeshShape, rsi, rsj);
        r.ni.copy(normal); // Contact normal is the plane normal
        // Get vertex position projected on plane

        const projected = planeTrimesh_projected;
        normal.scale(relpos.dot(normal), projected);
        v.vsub(projected, projected); // ri is the projected world position minus plane position

        r.ri.copy(projected);
        r.ri.vsub(planeBody.position, r.ri);
        r.rj.copy(v);
        r.rj.vsub(trimeshBody.position, r.rj); // Store result

        this.result.push(r);
        this.createFrictionEquationsFromContact(r, this.frictionResult);
      }
    }
  } // convexTrimesh(
  //   si: ConvexPolyhedron, sj: Trimesh, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion,
  //   bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null,
  //   faceListA?: number[] | null, faceListB?: number[] | null,
  // ) {
  //   const sepAxis = convexConvex_sepAxis;
  //   if(xi.distanceTo(xj) > si.boundingSphereRadius + sj.boundingSphereRadius){
  //       return;
  //   }
  //   // Construct a temp hull for each triangle
  //   const hullB = new ConvexPolyhedron();
  //   hullB.faces = [[0,1,2]];
  //   const va = new Vec3();
  //   const vb = new Vec3();
  //   const vc = new Vec3();
  //   hullB.vertices = [
  //       va,
  //       vb,
  //       vc
  //   ];
  //   for (let i = 0; i < sj.indices.length / 3; i++) {
  //       const triangleNormal = new Vec3();
  //       sj.getNormal(i, triangleNormal);
  //       hullB.faceNormals = [triangleNormal];
  //       sj.getTriangleVertices(i, va, vb, vc);
  //       let d = si.testSepAxis(triangleNormal, hullB, xi, qi, xj, qj);
  //       if(!d){
  //           triangleNormal.scale(-1, triangleNormal);
  //           d = si.testSepAxis(triangleNormal, hullB, xi, qi, xj, qj);
  //           if(!d){
  //               continue;
  //           }
  //       }
  //       const res: ConvexPolyhedronContactPoint[] = [];
  //       const q = convexConvex_q;
  //       si.clipAgainstHull(xi,qi,hullB,xj,qj,triangleNormal,-100,100,res);
  //       for(let j = 0; j !== res.length; j++){
  //           const r = this.createContactEquation(bi,bj,si,sj,rsi,rsj),
  //               ri = r.ri,
  //               rj = r.rj;
  //           r.ni.copy(triangleNormal);
  //           r.ni.negate(r.ni);
  //           res[j].normal.negate(q);
  //           q.mult(res[j].depth, q);
  //           res[j].point.vadd(q, ri);
  //           rj.copy(res[j].point);
  //           // Contact points are in world coordinates. Transform back to relative
  //           ri.vsub(xi,ri);
  //           rj.vsub(xj,rj);
  //           // Make relative to bodies
  //           ri.vadd(xi, ri);
  //           ri.vsub(bi.position, ri);
  //           rj.vadd(xj, rj);
  //           rj.vsub(bj.position, rj);
  //           result.push(r);
  //       }
  //   }
  // }


}
const averageNormal = new Vec3();
const averageContactPointA = new Vec3();
const averageContactPointB = new Vec3();
const tmpVec1 = new Vec3();
const tmpVec2 = new Vec3();
const tmpQuat1 = new Quaternion();
const tmpQuat2 = new Quaternion();

const planeTrimesh_normal = new Vec3();
const planeTrimesh_relpos = new Vec3();
const planeTrimesh_projected = new Vec3();
const sphereTrimesh_normal = new Vec3();
const sphereTrimesh_relpos = new Vec3();
new Vec3();
const sphereTrimesh_v = new Vec3();
const sphereTrimesh_v2 = new Vec3();
const sphereTrimesh_edgeVertexA = new Vec3();
const sphereTrimesh_edgeVertexB = new Vec3();
const sphereTrimesh_edgeVector = new Vec3();
const sphereTrimesh_edgeVectorUnit = new Vec3();
const sphereTrimesh_localSpherePos = new Vec3();
const sphereTrimesh_tmp = new Vec3();
const sphereTrimesh_va = new Vec3();
const sphereTrimesh_vb = new Vec3();
const sphereTrimesh_vc = new Vec3();
const sphereTrimesh_localSphereAABB = new AABB();
const sphereTrimesh_triangles = [];
const point_on_plane_to_sphere = new Vec3();
const plane_to_sphere_ortho = new Vec3(); // See http://bulletphysics.com/Bullet/BulletFull/SphereTriangleDetector_8cpp_source.html

const pointInPolygon_edge = new Vec3();
const pointInPolygon_edge_x_normal = new Vec3();
const pointInPolygon_vtp = new Vec3();

function pointInPolygon(verts, normal, p) {
  let positiveResult = null;
  const N = verts.length;

  for (let i = 0; i !== N; i++) {
    const v = verts[i]; // Get edge to the next vertex

    const edge = pointInPolygon_edge;
    verts[(i + 1) % N].vsub(v, edge); // Get cross product between polygon normal and the edge

    const edge_x_normal = pointInPolygon_edge_x_normal; //const edge_x_normal = new Vec3();

    edge.cross(normal, edge_x_normal); // Get vector between point and current vertex

    const vertex_to_p = pointInPolygon_vtp;
    p.vsub(v, vertex_to_p); // This dot product determines which side of the edge the point is

    const r = edge_x_normal.dot(vertex_to_p); // If all such dot products have same sign, we are inside the polygon.

    if (positiveResult === null || r > 0 && positiveResult === true || r <= 0 && positiveResult === false) {
      if (positiveResult === null) {
        positiveResult = r > 0;
      }

      continue;
    } else {
      return false; // Encountered some other sign. Exit.
    }
  } // If we got here, all dot products were of the same sign.


  return true;
}

const box_to_sphere = new Vec3();
const sphereBox_ns = new Vec3();
const sphereBox_ns1 = new Vec3();
const sphereBox_ns2 = new Vec3();
const sphereBox_sides = [new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3()];
const sphereBox_sphere_to_corner = new Vec3();
const sphereBox_side_ns = new Vec3();
const sphereBox_side_ns1 = new Vec3();
const sphereBox_side_ns2 = new Vec3();
const convex_to_sphere = new Vec3();
const sphereConvex_edge = new Vec3();
const sphereConvex_edgeUnit = new Vec3();
const sphereConvex_sphereToCorner = new Vec3();
const sphereConvex_worldCorner = new Vec3();
const sphereConvex_worldNormal = new Vec3();
const sphereConvex_worldPoint = new Vec3();
const sphereConvex_worldSpherePointClosestToPlane = new Vec3();
const sphereConvex_penetrationVec = new Vec3();
const sphereConvex_sphereToWorldPoint = new Vec3();
new Vec3();
new Vec3();
const planeConvex_v = new Vec3();
const planeConvex_normal = new Vec3();
const planeConvex_relpos = new Vec3();
const planeConvex_projected = new Vec3();
const convexConvex_sepAxis = new Vec3();
const convexConvex_q = new Vec3();
const particlePlane_normal = new Vec3();
const particlePlane_relpos = new Vec3();
const particlePlane_projected = new Vec3();
const particleSphere_normal = new Vec3(); // WIP

const cqj = new Quaternion();
const convexParticle_local = new Vec3();
new Vec3();
const convexParticle_penetratedFaceNormal = new Vec3();
const convexParticle_vertexToParticle = new Vec3();
const convexParticle_worldPenetrationVec = new Vec3();
const convexHeightfield_tmp1 = new Vec3();
const convexHeightfield_tmp2 = new Vec3();
const convexHeightfield_faceList = [0];
const sphereHeightfield_tmp1 = new Vec3();
const sphereHeightfield_tmp2 = new Vec3();

class OverlapKeeper {
  /**
   * @todo Remove useless constructor
   */
  constructor() {
    this.current = [];
    this.previous = [];
  }
  /**
   * getKey
   */


  getKey(i, j) {
    if (j < i) {
      const temp = j;
      j = i;
      i = temp;
    }

    return i << 16 | j;
  }
  /**
   * set
   */


  set(i, j) {
    // Insertion sort. This way the diff will have linear complexity.
    const key = this.getKey(i, j);
    const current = this.current;
    let index = 0;

    while (key > current[index]) {
      index++;
    }

    if (key === current[index]) {
      return; // Pair was already added
    }

    for (let j = current.length - 1; j >= index; j--) {
      current[j + 1] = current[j];
    }

    current[index] = key;
  }
  /**
   * tick
   */


  tick() {
    const tmp = this.current;
    this.current = this.previous;
    this.previous = tmp;
    this.current.length = 0;
  }
  /**
   * getDiff
   */


  getDiff(additions, removals) {
    const a = this.current;
    const b = this.previous;
    const al = a.length;
    const bl = b.length;
    let j = 0;

    for (let i = 0; i < al; i++) {
      let found = false;
      const keyA = a[i];

      while (keyA > b[j]) {
        j++;
      }

      found = keyA === b[j];

      if (!found) {
        unpackAndPush(additions, keyA);
      }
    }

    j = 0;

    for (let i = 0; i < bl; i++) {
      let found = false;
      const keyB = b[i];

      while (keyB > a[j]) {
        j++;
      }

      found = a[j] === keyB;

      if (!found) {
        unpackAndPush(removals, keyB);
      }
    }
  }

}

function unpackAndPush(array, key) {
  array.push((key & 0xffff0000) >> 16, key & 0x0000ffff);
}

const getKey = (i, j) => i < j ? `${i}-${j}` : `${j}-${i}`;
/**
 * TupleDictionary
 */


class TupleDictionary {
  constructor() {
    this.data = {
      keys: []
    };
  }

  /** get */
  get(i, j) {
    const key = getKey(i, j);
    return this.data[key];
  }
  /** set */


  set(i, j, value) {
    const key = getKey(i, j); // Check if key already exists

    if (!this.get(i, j)) {
      this.data.keys.push(key);
    }

    this.data[key] = value;
  }
  /** delete */


  delete(i, j) {
    const key = getKey(i, j);
    const index = this.data.keys.indexOf(key);

    if (index !== -1) {
      this.data.keys.splice(index, 1);
    }

    delete this.data[key];
  }
  /** reset */


  reset() {
    const data = this.data;
    const keys = data.keys;

    while (keys.length > 0) {
      const key = keys.pop();
      delete data[key];
    }
  }

}

/**
 * The physics world
 */
class World extends EventTarget {
  /**
   * Currently / last used timestep. Is set to -1 if not available. This value is updated before each internal step, which means that it is "fresh" inside event callbacks.
   */

  /**
   * Makes bodies go to sleep when they've been inactive.
   * @default false
   */

  /**
   * All the current contacts (instances of ContactEquation) in the world.
   */

  /**
   * How often to normalize quaternions. Set to 0 for every step, 1 for every second etc.. A larger value increases performance. If bodies tend to explode, set to a smaller value (zero to be sure nothing can go wrong).
   * @default 0
   */

  /**
   * Set to true to use fast quaternion normalization. It is often enough accurate to use.
   * If bodies tend to explode, set to false.
   * @default false
   */

  /**
   * The wall-clock time since simulation start.
   */

  /**
   * Number of timesteps taken since start.
   */

  /**
   * Default and last timestep sizes.
   */

  /**
   * The gravity of the world.
   */

  /**
   * Gravity to use when approximating the friction max force (mu*mass*gravity).
   * If undefined, global gravity will be used.
   * Use to enable friction in a World with a null gravity vector (no gravity).
   */

  /**
   * The broadphase algorithm to use.
   * @default NaiveBroadphase
   */

  /**
   * All bodies in this world
   */

  /**
   * True if any bodies are not sleeping, false if every body is sleeping.
   */

  /**
   * The solver algorithm to use.
   * @default GSSolver
   */

  /**
   * collisionMatrix
   */

  /**
   * CollisionMatrix from the previous step.
   */

  /**
   * All added contactmaterials.
   */

  /**
   * Used to look up a ContactMaterial given two instances of Material.
   */

  /**
   * The default material of the bodies.
   */

  /**
   * This contact material is used if no suitable contactmaterial is found for a contact.
   */

  /**
   * Time accumulator for interpolation.
   * @see https://gafferongames.com/game-physics/fix-your-timestep/
   */

  /**
   * Dispatched after a body has been added to the world.
   */

  /**
   * Dispatched after a body has been removed from the world.
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    super();
    this.dt = -1;
    this.allowSleep = !!options.allowSleep;
    this.contacts = [];
    this.frictionEquations = [];
    this.quatNormalizeSkip = options.quatNormalizeSkip !== undefined ? options.quatNormalizeSkip : 0;
    this.quatNormalizeFast = options.quatNormalizeFast !== undefined ? options.quatNormalizeFast : false;
    this.time = 0.0;
    this.stepnumber = 0;
    this.default_dt = 1 / 60;
    this.nextId = 0;
    this.gravity = new Vec3();

    if (options.gravity) {
      this.gravity.copy(options.gravity);
    }

    if (options.frictionGravity) {
      this.frictionGravity = new Vec3();
      this.frictionGravity.copy(options.frictionGravity);
    }

    this.broadphase = options.broadphase !== undefined ? options.broadphase : new NaiveBroadphase();
    this.bodies = [];
    this.hasActiveBodies = false;
    this.solver = options.solver !== undefined ? options.solver : new GSSolver();
    this.constraints = [];
    this.narrowphase = new Narrowphase(this);
    this.collisionMatrix = new ArrayCollisionMatrix();
    this.collisionMatrixPrevious = new ArrayCollisionMatrix();
    this.bodyOverlapKeeper = new OverlapKeeper();
    this.shapeOverlapKeeper = new OverlapKeeper();
    this.contactmaterials = [];
    this.contactMaterialTable = new TupleDictionary();
    this.defaultMaterial = new Material('default');
    this.defaultContactMaterial = new ContactMaterial(this.defaultMaterial, this.defaultMaterial, {
      friction: 0.3,
      restitution: 0.0
    });
    this.doProfiling = false;
    this.profile = {
      solve: 0,
      makeContactConstraints: 0,
      broadphase: 0,
      integrate: 0,
      narrowphase: 0
    };
    this.accumulator = 0;
    this.subsystems = [];
    this.addBodyEvent = {
      type: 'addBody',
      body: null
    };
    this.removeBodyEvent = {
      type: 'removeBody',
      body: null
    };
    this.idToBodyMap = {};
    this.broadphase.setWorld(this);
  }
  /**
   * Get the contact material between materials m1 and m2
   * @return The contact material if it was found.
   */


  getContactMaterial(m1, m2) {
    return this.contactMaterialTable.get(m1.id, m2.id);
  }
  /**
   * Store old collision state info
   */


  collisionMatrixTick() {
    const temp = this.collisionMatrixPrevious;
    this.collisionMatrixPrevious = this.collisionMatrix;
    this.collisionMatrix = temp;
    this.collisionMatrix.reset();
    this.bodyOverlapKeeper.tick();
    this.shapeOverlapKeeper.tick();
  }
  /**
   * Add a constraint to the simulation.
   */


  addConstraint(c) {
    this.constraints.push(c);
  }
  /**
   * Removes a constraint
   */


  removeConstraint(c) {
    const idx = this.constraints.indexOf(c);

    if (idx !== -1) {
      this.constraints.splice(idx, 1);
    }
  }
  /**
   * Raycast test
   * @deprecated Use .raycastAll, .raycastClosest or .raycastAny instead.
   */


  rayTest(from, to, result) {
    if (result instanceof RaycastResult) {
      // Do raycastClosest
      this.raycastClosest(from, to, {
        skipBackfaces: true
      }, result);
    } else {
      // Do raycastAll
      this.raycastAll(from, to, {
        skipBackfaces: true
      }, result);
    }
  }
  /**
   * Ray cast against all bodies. The provided callback will be executed for each hit with a RaycastResult as single argument.
   * @return True if any body was hit.
   */


  raycastAll(from, to, options, callback) {
    if (options === void 0) {
      options = {};
    }

    options.mode = Ray.ALL;
    options.from = from;
    options.to = to;
    options.callback = callback;
    return tmpRay.intersectWorld(this, options);
  }
  /**
   * Ray cast, and stop at the first result. Note that the order is random - but the method is fast.
   * @return True if any body was hit.
   */


  raycastAny(from, to, options, result) {
    if (options === void 0) {
      options = {};
    }

    options.mode = Ray.ANY;
    options.from = from;
    options.to = to;
    options.result = result;
    return tmpRay.intersectWorld(this, options);
  }
  /**
   * Ray cast, and return information of the closest hit.
   * @return True if any body was hit.
   */


  raycastClosest(from, to, options, result) {
    if (options === void 0) {
      options = {};
    }

    options.mode = Ray.CLOSEST;
    options.from = from;
    options.to = to;
    options.result = result;
    return tmpRay.intersectWorld(this, options);
  }
  /**
   * Add a rigid body to the simulation.
   * @todo If the simulation has not yet started, why recrete and copy arrays for each body? Accumulate in dynamic arrays in this case.
   * @todo Adding an array of bodies should be possible. This would save some loops too
   */


  addBody(body) {
    if (this.bodies.includes(body)) {
      return;
    }

    body.index = this.bodies.length;
    this.bodies.push(body);
    body.world = this;
    body.initPosition.copy(body.position);
    body.initVelocity.copy(body.velocity);
    body.timeLastSleepy = this.time;

    if (body instanceof Body) {
      body.initAngularVelocity.copy(body.angularVelocity);
      body.initQuaternion.copy(body.quaternion);
    }

    this.collisionMatrix.setNumObjects(this.bodies.length);
    this.addBodyEvent.body = body;
    this.idToBodyMap[body.id] = body;
    this.dispatchEvent(this.addBodyEvent);
  }
  /**
   * Remove a rigid body from the simulation.
   */


  removeBody(body) {
    body.world = null;
    const n = this.bodies.length - 1;
    const bodies = this.bodies;
    const idx = bodies.indexOf(body);

    if (idx !== -1) {
      bodies.splice(idx, 1); // Todo: should use a garbage free method
      // Recompute index

      for (let i = 0; i !== bodies.length; i++) {
        bodies[i].index = i;
      }

      this.collisionMatrix.setNumObjects(n);
      this.removeBodyEvent.body = body;
      delete this.idToBodyMap[body.id];
      this.dispatchEvent(this.removeBodyEvent);
    }
  }

  getBodyById(id) {
    return this.idToBodyMap[id];
  }
  /**
   * @todo Make a faster map
   */


  getShapeById(id) {
    const bodies = this.bodies;

    for (let i = 0; i < bodies.length; i++) {
      const shapes = bodies[i].shapes;

      for (let j = 0; j < shapes.length; j++) {
        const shape = shapes[j];

        if (shape.id === id) {
          return shape;
        }
      }
    }

    return null;
  }
  /**
   * Adds a contact material to the World
   */


  addContactMaterial(cmat) {
    // Add contact material
    this.contactmaterials.push(cmat); // Add current contact material to the material table

    this.contactMaterialTable.set(cmat.materials[0].id, cmat.materials[1].id, cmat);
  }
  /**
   * Removes a contact material from the World.
   */


  removeContactMaterial(cmat) {
    const idx = this.contactmaterials.indexOf(cmat);

    if (idx === -1) {
      return;
    }

    this.contactmaterials.splice(idx, 1);
    this.contactMaterialTable.delete(cmat.materials[0].id, cmat.materials[1].id);
  }
  /**
   * Step the simulation forward keeping track of last called time
   * to be able to step the world at a fixed rate, independently of framerate.
   *
   * @param dt The fixed time step size to use (default: 1 / 60).
   * @param maxSubSteps Maximum number of fixed steps to take per function call (default: 10).
   * @see https://gafferongames.com/post/fix_your_timestep/
   * @example
   *     // Run the simulation independently of framerate every 1 / 60 ms
   *     world.fixedStep()
   */


  fixedStep(dt, maxSubSteps) {
    if (dt === void 0) {
      dt = 1 / 60;
    }

    if (maxSubSteps === void 0) {
      maxSubSteps = 10;
    }

    const time = performance.now() / 1000; // seconds

    if (!this.lastCallTime) {
      this.step(dt, undefined, maxSubSteps);
    } else {
      const timeSinceLastCalled = time - this.lastCallTime;
      this.step(dt, timeSinceLastCalled, maxSubSteps);
    }

    this.lastCallTime = time;
  }
  /**
   * Step the physics world forward in time.
   *
   * There are two modes. The simple mode is fixed timestepping without interpolation. In this case you only use the first argument. The second case uses interpolation. In that you also provide the time since the function was last used, as well as the maximum fixed timesteps to take.
   *
   * @param dt The fixed time step size to use.
   * @param timeSinceLastCalled The time elapsed since the function was last called.
   * @param maxSubSteps Maximum number of fixed steps to take per function call (default: 10).
   * @see https://web.archive.org/web/20180426154531/http://bulletphysics.org/mediawiki-1.5.8/index.php/Stepping_The_World#What_do_the_parameters_to_btDynamicsWorld::stepSimulation_mean.3F
   * @example
   *     // fixed timestepping without interpolation
   *     world.step(1 / 60)
   */


  step(dt, timeSinceLastCalled, maxSubSteps) {
    if (maxSubSteps === void 0) {
      maxSubSteps = 10;
    }

    if (timeSinceLastCalled === undefined) {
      // Fixed, simple stepping
      this.internalStep(dt); // Increment time

      this.time += dt;
    } else {
      this.accumulator += timeSinceLastCalled;
      const t0 = performance.now();
      let substeps = 0;

      while (this.accumulator >= dt && substeps < maxSubSteps) {
        // Do fixed steps to catch up
        this.internalStep(dt);
        this.accumulator -= dt;
        substeps++;

        if (performance.now() - t0 > dt * 1000) {
          // The framerate is not interactive anymore.
          // We are below the target framerate.
          // Better bail out.
          break;
        }
      } // Remove the excess accumulator, since we may not
      // have had enough substeps available to catch up


      this.accumulator = this.accumulator % dt;
      const t = this.accumulator / dt;

      for (let j = 0; j !== this.bodies.length; j++) {
        const b = this.bodies[j];
        b.previousPosition.lerp(b.position, t, b.interpolatedPosition);
        b.previousQuaternion.slerp(b.quaternion, t, b.interpolatedQuaternion);
        b.previousQuaternion.normalize();
      }

      this.time += timeSinceLastCalled;
    }
  }

  internalStep(dt) {
    this.dt = dt;
    const contacts = this.contacts;
    const p1 = World_step_p1;
    const p2 = World_step_p2;
    const N = this.bodies.length;
    const bodies = this.bodies;
    const solver = this.solver;
    const gravity = this.gravity;
    const doProfiling = this.doProfiling;
    const profile = this.profile;
    const DYNAMIC = Body.DYNAMIC;
    let profilingStart = -Infinity;
    const constraints = this.constraints;
    const frictionEquationPool = World_step_frictionEquationPool;
    gravity.length();
    const gx = gravity.x;
    const gy = gravity.y;
    const gz = gravity.z;
    let i = 0;

    if (doProfiling) {
      profilingStart = performance.now();
    } // Add gravity to all objects


    for (i = 0; i !== N; i++) {
      const bi = bodies[i];

      if (bi.type === DYNAMIC) {
        // Only for dynamic bodies
        const f = bi.force;
        const m = bi.mass;
        f.x += m * gx;
        f.y += m * gy;
        f.z += m * gz;
      }
    } // Update subsystems


    for (let i = 0, Nsubsystems = this.subsystems.length; i !== Nsubsystems; i++) {
      this.subsystems[i].update();
    } // Collision detection


    if (doProfiling) {
      profilingStart = performance.now();
    }

    p1.length = 0; // Clean up pair arrays from last step

    p2.length = 0;
    this.broadphase.collisionPairs(this, p1, p2);

    if (doProfiling) {
      profile.broadphase = performance.now() - profilingStart;
    } // Remove constrained pairs with collideConnected == false


    let Nconstraints = constraints.length;

    for (i = 0; i !== Nconstraints; i++) {
      const c = constraints[i];

      if (!c.collideConnected) {
        for (let j = p1.length - 1; j >= 0; j -= 1) {
          if (c.bodyA === p1[j] && c.bodyB === p2[j] || c.bodyB === p1[j] && c.bodyA === p2[j]) {
            p1.splice(j, 1);
            p2.splice(j, 1);
          }
        }
      }
    }

    this.collisionMatrixTick(); // Generate contacts

    if (doProfiling) {
      profilingStart = performance.now();
    }

    const oldcontacts = World_step_oldContacts;
    const NoldContacts = contacts.length;

    for (i = 0; i !== NoldContacts; i++) {
      oldcontacts.push(contacts[i]);
    }

    contacts.length = 0; // Transfer FrictionEquation from current list to the pool for reuse

    const NoldFrictionEquations = this.frictionEquations.length;

    for (i = 0; i !== NoldFrictionEquations; i++) {
      frictionEquationPool.push(this.frictionEquations[i]);
    }

    this.frictionEquations.length = 0;
    this.narrowphase.getContacts(p1, p2, this, contacts, oldcontacts, // To be reused
    this.frictionEquations, frictionEquationPool);

    if (doProfiling) {
      profile.narrowphase = performance.now() - profilingStart;
    } // Loop over all collisions


    if (doProfiling) {
      profilingStart = performance.now();
    } // Add all friction eqs


    for (i = 0; i < this.frictionEquations.length; i++) {
      solver.addEquation(this.frictionEquations[i]);
    }

    const ncontacts = contacts.length;

    for (let k = 0; k !== ncontacts; k++) {
      // Current contact
      const c = contacts[k]; // Get current collision indeces

      const bi = c.bi;
      const bj = c.bj;
      const si = c.si;
      const sj = c.sj; // Get collision properties

      let cm;

      if (bi.material && bj.material) {
        cm = this.getContactMaterial(bi.material, bj.material) || this.defaultContactMaterial;
      } else {
        cm = this.defaultContactMaterial;
      } // c.enabled = bi.collisionResponse && bj.collisionResponse && si.collisionResponse && sj.collisionResponse;


      cm.friction; // c.restitution = cm.restitution;
      // If friction or restitution were specified in the material, use them

      if (bi.material && bj.material) {
        if (bi.material.friction >= 0 && bj.material.friction >= 0) {
          bi.material.friction * bj.material.friction;
        }

        if (bi.material.restitution >= 0 && bj.material.restitution >= 0) {
          c.restitution = bi.material.restitution * bj.material.restitution;
        }
      } // c.setSpookParams(
      //           cm.contactEquationStiffness,
      //           cm.contactEquationRelaxation,
      //           dt
      //       );


      solver.addEquation(c); // // Add friction constraint equation
      // if(mu > 0){
      // 	// Create 2 tangent equations
      // 	const mug = mu * gnorm;
      // 	const reducedMass = (bi.invMass + bj.invMass);
      // 	if(reducedMass > 0){
      // 		reducedMass = 1/reducedMass;
      // 	}
      // 	const pool = frictionEquationPool;
      // 	const c1 = pool.length ? pool.pop() : new FrictionEquation(bi,bj,mug*reducedMass);
      // 	const c2 = pool.length ? pool.pop() : new FrictionEquation(bi,bj,mug*reducedMass);
      // 	this.frictionEquations.push(c1, c2);
      // 	c1.bi = c2.bi = bi;
      // 	c1.bj = c2.bj = bj;
      // 	c1.minForce = c2.minForce = -mug*reducedMass;
      // 	c1.maxForce = c2.maxForce = mug*reducedMass;
      // 	// Copy over the relative vectors
      // 	c1.ri.copy(c.ri);
      // 	c1.rj.copy(c.rj);
      // 	c2.ri.copy(c.ri);
      // 	c2.rj.copy(c.rj);
      // 	// Construct tangents
      // 	c.ni.tangents(c1.t, c2.t);
      //           // Set spook params
      //           c1.setSpookParams(cm.frictionEquationStiffness, cm.frictionEquationRelaxation, dt);
      //           c2.setSpookParams(cm.frictionEquationStiffness, cm.frictionEquationRelaxation, dt);
      //           c1.enabled = c2.enabled = c.enabled;
      // 	// Add equations to solver
      // 	solver.addEquation(c1);
      // 	solver.addEquation(c2);
      // }

      if (bi.allowSleep && bi.type === Body.DYNAMIC && bi.sleepState === Body.SLEEPING && bj.sleepState === Body.AWAKE && bj.type !== Body.STATIC) {
        const speedSquaredB = bj.velocity.lengthSquared() + bj.angularVelocity.lengthSquared();
        const speedLimitSquaredB = bj.sleepSpeedLimit ** 2;

        if (speedSquaredB >= speedLimitSquaredB * 2) {
          bi.wakeUpAfterNarrowphase = true;
        }
      }

      if (bj.allowSleep && bj.type === Body.DYNAMIC && bj.sleepState === Body.SLEEPING && bi.sleepState === Body.AWAKE && bi.type !== Body.STATIC) {
        const speedSquaredA = bi.velocity.lengthSquared() + bi.angularVelocity.lengthSquared();
        const speedLimitSquaredA = bi.sleepSpeedLimit ** 2;

        if (speedSquaredA >= speedLimitSquaredA * 2) {
          bj.wakeUpAfterNarrowphase = true;
        }
      } // Now we know that i and j are in contact. Set collision matrix state


      this.collisionMatrix.set(bi, bj, true);

      if (!this.collisionMatrixPrevious.get(bi, bj)) {
        // First contact!
        // We reuse the collideEvent object, otherwise we will end up creating new objects for each new contact, even if there's no event listener attached.
        World_step_collideEvent.body = bj;
        World_step_collideEvent.contact = c;
        bi.dispatchEvent(World_step_collideEvent);
        World_step_collideEvent.body = bi;
        bj.dispatchEvent(World_step_collideEvent);
      }

      this.bodyOverlapKeeper.set(bi.id, bj.id);
      this.shapeOverlapKeeper.set(si.id, sj.id);
    }

    this.emitContactEvents();

    if (doProfiling) {
      profile.makeContactConstraints = performance.now() - profilingStart;
      profilingStart = performance.now();
    } // Wake up bodies


    for (i = 0; i !== N; i++) {
      const bi = bodies[i];

      if (bi.wakeUpAfterNarrowphase) {
        bi.wakeUp();
        bi.wakeUpAfterNarrowphase = false;
      }
    } // Add user-added constraints


    Nconstraints = constraints.length;

    for (i = 0; i !== Nconstraints; i++) {
      const c = constraints[i];
      c.update();

      for (let j = 0, Neq = c.equations.length; j !== Neq; j++) {
        const eq = c.equations[j];
        solver.addEquation(eq);
      }
    } // Solve the constrained system


    solver.solve(dt, this);

    if (doProfiling) {
      profile.solve = performance.now() - profilingStart;
    } // Remove all contacts from solver


    solver.removeAllEquations(); // Apply damping, see http://code.google.com/p/bullet/issues/detail?id=74 for details

    const pow = Math.pow;

    for (i = 0; i !== N; i++) {
      const bi = bodies[i];

      if (bi.type & DYNAMIC) {
        // Only for dynamic bodies
        const ld = pow(1.0 - bi.linearDamping, dt);
        const v = bi.velocity;
        v.scale(ld, v);
        const av = bi.angularVelocity;

        if (av) {
          const ad = pow(1.0 - bi.angularDamping, dt);
          av.scale(ad, av);
        }
      }
    }

    this.dispatchEvent(World_step_preStepEvent); // Leap frog
    // vnew = v + h*f/m
    // xnew = x + h*vnew

    if (doProfiling) {
      profilingStart = performance.now();
    }

    const stepnumber = this.stepnumber;
    const quatNormalize = stepnumber % (this.quatNormalizeSkip + 1) === 0;
    const quatNormalizeFast = this.quatNormalizeFast;

    for (i = 0; i !== N; i++) {
      bodies[i].integrate(dt, quatNormalize, quatNormalizeFast);
    }

    this.clearForces();
    this.broadphase.dirty = true;

    if (doProfiling) {
      profile.integrate = performance.now() - profilingStart;
    } // Update step number


    this.stepnumber += 1;
    this.dispatchEvent(World_step_postStepEvent); // Sleeping update

    let hasActiveBodies = true;

    if (this.allowSleep) {
      hasActiveBodies = false;

      for (i = 0; i !== N; i++) {
        const bi = bodies[i];
        bi.sleepTick(this.time);

        if (bi.sleepState !== Body.SLEEPING) {
          hasActiveBodies = true;
        }
      }
    }

    this.hasActiveBodies = hasActiveBodies;
  }

  emitContactEvents() {
    const hasBeginContact = this.hasAnyEventListener('beginContact');
    const hasEndContact = this.hasAnyEventListener('endContact');

    if (hasBeginContact || hasEndContact) {
      this.bodyOverlapKeeper.getDiff(additions, removals);
    }

    if (hasBeginContact) {
      for (let i = 0, l = additions.length; i < l; i += 2) {
        beginContactEvent.bodyA = this.getBodyById(additions[i]);
        beginContactEvent.bodyB = this.getBodyById(additions[i + 1]);
        this.dispatchEvent(beginContactEvent);
      }

      beginContactEvent.bodyA = beginContactEvent.bodyB = null;
    }

    if (hasEndContact) {
      for (let i = 0, l = removals.length; i < l; i += 2) {
        endContactEvent.bodyA = this.getBodyById(removals[i]);
        endContactEvent.bodyB = this.getBodyById(removals[i + 1]);
        this.dispatchEvent(endContactEvent);
      }

      endContactEvent.bodyA = endContactEvent.bodyB = null;
    }

    additions.length = removals.length = 0;
    const hasBeginShapeContact = this.hasAnyEventListener('beginShapeContact');
    const hasEndShapeContact = this.hasAnyEventListener('endShapeContact');

    if (hasBeginShapeContact || hasEndShapeContact) {
      this.shapeOverlapKeeper.getDiff(additions, removals);
    }

    if (hasBeginShapeContact) {
      for (let i = 0, l = additions.length; i < l; i += 2) {
        const shapeA = this.getShapeById(additions[i]);
        const shapeB = this.getShapeById(additions[i + 1]);
        beginShapeContactEvent.shapeA = shapeA;
        beginShapeContactEvent.shapeB = shapeB;
        if (shapeA) beginShapeContactEvent.bodyA = shapeA.body;
        if (shapeB) beginShapeContactEvent.bodyB = shapeB.body;
        this.dispatchEvent(beginShapeContactEvent);
      }

      beginShapeContactEvent.bodyA = beginShapeContactEvent.bodyB = beginShapeContactEvent.shapeA = beginShapeContactEvent.shapeB = null;
    }

    if (hasEndShapeContact) {
      for (let i = 0, l = removals.length; i < l; i += 2) {
        const shapeA = this.getShapeById(removals[i]);
        const shapeB = this.getShapeById(removals[i + 1]);
        endShapeContactEvent.shapeA = shapeA;
        endShapeContactEvent.shapeB = shapeB;
        if (shapeA) endShapeContactEvent.bodyA = shapeA.body;
        if (shapeB) endShapeContactEvent.bodyB = shapeB.body;
        this.dispatchEvent(endShapeContactEvent);
      }

      endShapeContactEvent.bodyA = endShapeContactEvent.bodyB = endShapeContactEvent.shapeA = endShapeContactEvent.shapeB = null;
    }
  }
  /**
   * Sets all body forces in the world to zero.
   */


  clearForces() {
    const bodies = this.bodies;
    const N = bodies.length;

    for (let i = 0; i !== N; i++) {
      const b = bodies[i];
      b.force;
      b.torque;
      b.force.set(0, 0, 0);
      b.torque.set(0, 0, 0);
    }
  }

} // Temp stuff

new AABB();
const tmpRay = new Ray(); // performance.now() fallback on Date.now()

const performance = globalThis.performance || {};

if (!performance.now) {
  let nowOffset = Date.now();

  if (performance.timing && performance.timing.navigationStart) {
    nowOffset = performance.timing.navigationStart;
  }

  performance.now = () => Date.now() - nowOffset;
}

new Vec3(); // Dispatched after the world has stepped forward in time.
// Reusable event objects to save memory.

const World_step_postStepEvent = {
  type: 'postStep'
}; // Dispatched before the world steps forward in time.

const World_step_preStepEvent = {
  type: 'preStep'
};
const World_step_collideEvent = {
  type: Body.COLLIDE_EVENT_NAME,
  body: null,
  contact: null
}; // Pools for unused objects

const World_step_oldContacts = [];
const World_step_frictionEquationPool = []; // Reusable arrays for collision pairs

const World_step_p1 = [];
const World_step_p2 = []; // Stuff for emitContactEvents

const additions = [];
const removals = [];
const beginContactEvent = {
  type: 'beginContact',
  bodyA: null,
  bodyB: null
};
const endContactEvent = {
  type: 'endContact',
  bodyA: null,
  bodyB: null
};
const beginShapeContactEvent = {
  type: 'beginShapeContact',
  bodyA: null,
  bodyB: null,
  shapeA: null,
  shapeB: null
};
const endShapeContactEvent = {
  type: 'endShapeContact',
  bodyA: null,
  bodyB: null,
  shapeA: null,
  shapeB: null
};

return { AABB, ArrayCollisionMatrix, BODY_SLEEP_STATES, BODY_TYPES, Body, Box, Broadphase, COLLISION_TYPES, ConeTwistConstraint, Constraint, ContactEquation, ContactMaterial, ConvexPolyhedron, Cylinder, DistanceConstraint, Equation, EventTarget, FrictionEquation, GSSolver, GridBroadphase, Heightfield, HingeConstraint, JacobianElement, LockConstraint, Mat3, Material, NaiveBroadphase, Narrowphase, ObjectCollisionMatrix, Particle, Plane, PointToPointConstraint, Pool, Quaternion, RAY_MODES, Ray, RaycastResult, RaycastVehicle, RigidVehicle, RotationalEquation, RotationalMotorEquation, SAPBroadphase, SHAPE_TYPES, SPHSystem, Shape, Solver, Sphere, SplitSolver, Spring, Transform, Trimesh, Vec3, Vec3Pool, WheelInfo, World };
  })();
  // ----- cannon-es 结束 -----

  // ===================== 第 2 部分：「打开文档」窗口的内容 =====================
  // 困难 3D 说明文档：从扩展自己的积木定义生成，离线可用（点积木区的按钮，用 blob 网址在新标签页打开）

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------------- 各分组的说明 ----------------
  const GROUP_DOCS = {
    "场景": "一切从「初始化 3D 场景」开始：它会清空所有物体、灯光和设置，并把 3D 画面挂到舞台上。背景色默认透明，可以看到 Scratch 背景；不透明度设为 100% 就是纯色天空。「自动渲染」默认开着，每帧自动重画；做大量计算时可以关掉，改用「立即渲染」手动控制。",
    "相机": "相机就是玩家的眼睛。位置用 x/y/z（y 朝上），朝向用偏航（左右转）和俯仰（上下看）。「相机看向」最省事：给一个点或一个物体，相机自动对准。「相机朝前移动」按当前朝向走，适合做第一人称移动。",
    "物体": "每个物体都有一个名字，之后所有积木都用名字找到它。同名再创建会替换旧物体。位置是物体中心；缩放 1 = 1 米（= 1 个方块）。设了父物体之后，子物体会跟着父物体一起移动、旋转、缩放，适合把多个形状拼成一个角色。",
    "材质": "控制物体看起来的样子：颜色、透明度、自发光（不受灯光影响的亮度）、光泽度（高光有多集中、多亮）。开关菜单里还有线框、无光照、背面剔除、投射阴影、接收阴影。贴图可以用任意角色的造型，也可以用网址图片。",
    "真实材质": "让物体看起来像真的：用「材质预设」一键变成黄金、车漆、玻璃、大理石、木头等 21 种材质，或者自己调金属度（0 = 塑料木头这类，100 = 金属）和粗糙度（0 = 镜子一样光滑，100 = 完全哑光）。清漆层是表面再加一层透明亮漆（车漆、钢琴、地板）。程序纹理用代码现画花纹，不用下载图片，配合凹凸强度能做出纹理的立体感。环境反射让物体映出周围的摄影棚或天空，「当作背景」会把它画成舞台背景；电影级色调映射让高光不再死白、颜色更自然。色调映射和环境反射只影响用了真实材质的物体。",
    "灯光": "环境光照亮所有面；方向光像太阳，只有方向没有位置；点光源像灯泡，有位置和照射范围；聚光灯像手电筒，有位置、照向的点和光锥角度；天空光让朝上的面偏天空色、朝下的面偏地面色。点光源和聚光灯都可以跟随物体移动。雾会让远处的东西渐渐融进雾色。",
    "实时阴影（方向光）": "打开后，方向光（太阳）照到的物体会在别的物体和地面上投下影子。阴影只计算相机前方一定范围内（「阴影范围」，单位米），范围越小越清晰。清晰度越高越细腻，但也越吃显卡。无光照、线框、总是面向相机的物体不投影，所以发光小球、天空球不会挡住太阳。",
    "交互": "射线就是从一个点朝一个方向射出的一条看不见的线，返回它碰到的第一个物体。「鼠标指向的物体」就是从相机穿过鼠标位置射出的射线。命中后可以用「上次命中点」拿到碰撞的精确坐标，比如在点击的位置放东西。",
    "判断": "这一组都是六边形的布尔积木，可以直接放进「如果」「等待直到」「重复执行直到」里。能看到？会被中间的物体挡住；在阴影里？只看太阳光；被光源照到？会同时考虑距离、聚光灯的光锥和遮挡。物体的「前方」是它自己的 -z 方向（旋转为 0 时朝屏幕里面，和相机默认朝向一样）。",
    "屏幕文字": "在 3D 画面上方显示文字，有左上、右上、中间（大字）、底部四个位置，会随舞台大小自动缩放。适合显示分数、提示和准星。用「\\n」或「连接」加换行可以显示多行。",
    "显示设置": "「Scratch 图层里」模式下，角色、画笔、对话气泡都显示在 3D 画面上面（推荐）；「最上层」模式会盖住所有角色。抗锯齿让边缘平滑；渲染清晰度调低可以提高帧率。切换显示方式会清空场景。",
    "列表网格": "用 Scratch 列表自己造形状：把所有顶点的 x、y、z 分别放进三个列表，再用三角形编号列表（每 3 个编号组成一个三角形，编号从 1 开始）告诉它怎么连。法线会自动计算。造好的网格可以给任意多个物体使用。",
    "实例化（一次画成千上万个）": "要画几千棵树、几万颗星星时，不要创建几千个物体，而是用一个物体加实例列表：每个实例有自己的位置、大小、颜色，显卡一次就能画完。射线命中实例时还能知道是第几个。",
    "贴图与材质（进阶）": "文字贴图可以把一段文字变成物体表面的图案（做招牌、名牌）。像素化适合方块风格；平铺可以让一张小图在大地面上重复。镂空会把贴图透明的部分挖掉（树叶、栅栏）；加亮混合适合火焰和光晕。总是面向相机的物体适合做粒子、名字标签。",
    "鼠标": "锁定鼠标后，指针会隐藏，移动鼠标只报告移动量，适合转视角（按 Esc 解锁）。「刚按下」只在按下的那一帧为真，适合做点击放方块；「按着」在按住期间一直为真。",
    "物理世界": "内置 3D 刚体物理引擎（cannon-es）。重力默认向下 9.82；物理会在点停止后暂停，点绿旗后继续。",
    "刚体": "给物体启用物理后，它就会受重力、会碰撞。类型：动态（会动、会被撞）、静态（不动的地面和墙）、运动学（由你控制移动，但能推动别的物体）。形状选「自动」时按物体的形状自动选择碰撞体。",
    "运动": "冲量是瞬间的一推（开炮、跳跃），力是持续的推（推进器）。也可以直接设速度。「站在东西上？」可以判断能不能跳。",
    "关节": "把两个物体连起来：铰链（门、轮子，还能加马达）、球铰（链条、钟摆）、弹簧（会伸缩）、固定（焊死在一起）。",
  };

  // ---------------- 快速开始 / 实用示例 ----------------
  // 每一步是一列积木：[opcode, {参数覆盖}]；"#hat:绿旗" 等是 Scratch 自带积木的简写
  const QUICK_START = [
    {
      title: "第 1 步：搭一个会转的方块",
      text: "点绿旗后初始化场景、放一个方块、让相机看着它，然后一直旋转。",
      stack: [
        ["#hat", "当 🏳 被点击"],
        ["init"],
        ["setBackground", { COLOR: "#87ceeb", A: 100 }],
        ["createShape", { SHAPE: "cube", NAME: "方块" }],
        ["setColor", { NAME: "方块", COLOR: "#ff8c1a" }],
        ["camSetPos", { X: 0, Y: 2, Z: 5 }],
        ["camLookAtObj", { NAME: "方块" }],
        ["#c", "重复执行", [["changeRot", { NAME: "方块", X: 0, Y: 3, Z: 0 }]]],
      ],
    },
    {
      title: "第 2 步：加地面、太阳和阴影",
      text: "平面默认是 1×1，放大成 20×20 当地面；打开实时阴影，方块就会在草地上投下影子。",
      stack: [
        ["createShape", { SHAPE: "plane", NAME: "地面" }],
        ["setScale", { NAME: "地面", X: 20, Y: 1, Z: 20 }],
        ["setColor", { NAME: "地面", COLOR: "#7fae5f" }],
        ["setPos", { NAME: "方块", X: 0, Y: 1, Z: 0 }],
        ["setDirLight", { COLOR: "#fff4e0", I: 90, X: -0.6, Y: -1, Z: -0.4 }],
        ["setSky", { SKY: "#9cc7ff", GROUND: "#6b5a3e", I: 35 }],
        ["setShadow", { ONOFF: "on" }],
      ],
    },
    {
      title: "第 3 步：用键盘移动、用判断积木做反应",
      text: "按方向键移动方块；走进阴影时在屏幕上提示。",
      stack: [
        ["#c", "重复执行", [
          ["#if", "如果 <按下 → 键？> 那么", [["changePos", { NAME: "方块", X: 0.1, Y: 0, Z: 0 }]]],
          ["#if", "如果 <按下 ← 键？> 那么", [["changePos", { NAME: "方块", X: -0.1, Y: 0, Z: 0 }]]],
          ["#ifelse", ["inShadow", { A: "方块" }],
            [["hudText", { SLOT: "c", TEXT: "躲进阴影了！" }]],
            [["hudText", { SLOT: "c", TEXT: "" }]]],
        ]],
      ],
    },
    {
      title: "第 4 步：加上物理，让它掉下来",
      text: "地面设为静态刚体，方块设为动态刚体，方块就会受重力落下并停在地面上。按空格给它一个向上的冲量就能跳。",
      stack: [
        ["physEnable", { NAME: "地面", SHAPE: "auto", TYPE: "static" }],
        ["setPos", { NAME: "方块", X: 0, Y: 5, Z: 0 }],
        ["physEnable", { NAME: "方块", SHAPE: "auto", TYPE: "dynamic" }],
      ],
    },
  ];

  const RECIPES = [
    {
      title: "鼠标点哪里就在哪里放一个球",
      stack: [
        ["#hat", "当舞台被点击"],
        ["#if2", "如果 <(鼠标指向的物体) = 地面> 那么", [
          ["createShape", { SHAPE: "sphere", NAME: "球" }],
          ["#raw", "物体 (球) 位置设为 x:(上次命中点的 x) y:(0.5) z:(上次命中点的 z)"],
        ]],
      ],
    },
    {
      title: "敌人看到玩家就追",
      stack: [
        ["#c", "重复执行", [
          ["#ifelse", ["canSee", { A: "敌人", B: "玩家" }],
            [["#raw", "让敌人朝玩家移动（用两者坐标相减算方向）"]],
            [["#raw", "原地巡逻"]]],
        ]],
      ],
    },
    {
      title: "手电筒：聚光灯跟着玩家",
      stack: [
        ["setSpotLight", { NAME: "手电筒", COLOR: "#fff2cc", I: 200, X: 0, Y: 2, Z: 0, TX: 0, TY: 0, TZ: -6, A: 35, R: 15 }],
        ["lightFollow", { L: "手电筒", OBJ: "玩家", X: 0, Y: 1.5, Z: 0 }],
      ],
    },
    {
      title: "开一炮：把球朝前方发射出去",
      stack: [
        ["#hat", "当按下 空格 键"],
        ["createShape", { SHAPE: "sphere", NAME: "炮弹" }],
        ["setPos", { NAME: "炮弹", X: 0, Y: 1, Z: 4 }],
        ["physEnable", { NAME: "炮弹", SHAPE: "sphere", TYPE: "dynamic" }],
        ["physImpulse", { NAME: "炮弹", X: 0, Y: 4, Z: -12 }],
      ],
    },
  ];

  const FAQ = [
    ["加载扩展时提示要「非沙盒环境」？", "困难 3D 需要直接使用 Scratch 的显卡画面，必须勾选「在非沙盒环境下运行」才能加载。"],
    ["画面是黑的或者什么都没有？", "检查三件事：① 是否执行了「初始化 3D 场景」；② 相机是不是朝着物体（用「相机看向物体」最保险）；③ 灯光是不是太暗（环境光和方向光的强度）。"],
    ["物体看起来是平的、没有立体感？", "把方向光调亮一点、环境光调暗一点，明暗对比才明显；再加上光泽度和实时阴影，立体感会强很多。"],
    ["阴影是锯齿状的 / 有条纹？", "调小「阴影范围」（只给相机附近算阴影，同样的贴图分到更小的区域就更清晰），或者把清晰度调到「高」；柔和度调到 1.5~2 可以让边缘更软。"],
    ["阴影突然消失了？", "阴影只在相机前方「阴影范围」以内计算，超出部分会淡出。可以调大范围，或用「阴影中心跟随物体」让阴影始终跟着主角。"],
    ["帧率低？", "降低「渲染清晰度」、关掉抗锯齿、把阴影清晰度调到中或低；大量相同的物体改用「实例化」。"],
    ["物体名字可以重复吗？", "不可以。用同一个名字再创建，会删掉旧的物体换成新的。"],
    ["单位是多少？", "长度单位是米，1 米 = 默认立方体的边长；角度单位是度；y 轴朝上；相机默认看向 -z。"],
    ["角色被 3D 画面挡住了？", "在「显示设置」里把显示方式切换到「Scratch 图层里」，角色就会显示在 3D 画面上面。"],
  ];

  // ---------------- 积木渲染 ----------------
  function menuText(info, menuName, value) {
    const m = info.menus && info.menus[menuName];
    if (!m || !Array.isArray(m.items)) return value;
    for (const it of m.items) {
      if (typeof it === "string") { if (it === String(value)) return it; }
      else if (String(it.value) === String(value)) return it.text;
    }
    return value;
  }

  function argHTML(info, def, value) {
    const v = value !== undefined ? value : def.defaultValue !== undefined ? def.defaultValue : "";
    const t = def.type;
    if (t === "Boolean") return `<span class="a-bool"></span>`;
    if (t === "color") return `<span class="a-color" style="background:${esc(v || "#ff0000")}"></span>`;
    if (def.menu) return `<span class="a-menu">${esc(menuText(info, def.menu, v))} ▾</span>`;
    if (t === "number" || t === "angle") return `<span class="a-num">${esc(v)}</span>`;
    return `<span class="a-str">${esc(v)}</span>`;
  }

  function textHTML(info, text, args, values) {
    return esc(text).replace(/\[([A-Z0-9_]+)\]/g, (m, k) => (args && args[k] ? argHTML(info, args[k], values ? values[k] : undefined) : m));
  }

  const SHAPE_CLASS = { command: "b-cmd", reporter: "b-rep", Boolean: "b-bool", hat: "b-hat", event: "b-hat", loop: "b-cmd", conditional: "b-cmd" };

  function blockHTML(info, b, values) {
    const cls = SHAPE_CLASS[b.blockType] || "b-cmd";
    const lines = Array.isArray(b.text) ? b.text : [b.text];
    const inner = lines.map((l) => textHTML(info, l, b.arguments, values)).join("<br>");
    return `<span class="blk ${cls}">${inner}</span>`;
  }

  // 教程里的积木：扩展积木按 opcode 查定义；以 # 开头的是 Scratch 自带积木的示意
  function stackHTML(info, stack) {
    const byOp = Object.fromEntries(info.blocks.filter((b) => b && b.opcode).map((b) => [b.opcode, b]));
    const one = (item) => {
      const [op, a, b, c] = item;
      if (op === "#hat") return `<div class="row"><span class="blk s-hat">${esc(a)}</span></div>`;
      if (op === "#raw") return `<div class="row"><span class="blk s-ctl">${esc(a)}</span></div>`;
      if (op === "#c" || op === "#if" || op === "#if2") {
        return `<div class="row"><div class="cblk"><span class="blk s-ctl">${esc(a)}</span><div class="mouth">${b.map(one).join("")}</div><span class="blk s-ctl foot"></span></div></div>`;
      }
      if (op === "#ifelse") {
        const cond = byOp[a[0]] ? blockHTML(info, byOp[a[0]], a[1]) : esc(a[0]);
        return `<div class="row"><div class="cblk"><span class="blk s-ctl">如果 ${cond} 那么</span><div class="mouth">${b.map(one).join("")}</div><span class="blk s-ctl">否则</span><div class="mouth">${c.map(one).join("")}</div><span class="blk s-ctl foot"></span></div></div>`;
      }
      const def = byOp[op];
      if (!def) return `<div class="row"><span class="blk s-ctl">${esc(op)}</span></div>`;
      return `<div class="row">${blockHTML(info, def, a)}</div>`;
    };
    return `<div class="stack">${stack.map(one).join("")}</div>`;
  }

  // ---------------- 拼成整页 ----------------
  function buildDocsHtml(info, version) {
    const groups = [];
    let cur = null;
    for (const b of info.blocks) {
      if (!b || b === "---") continue;
      if (b.blockType === "label") { cur = { name: b.text, blocks: [] }; groups.push(cur); continue; }
      if (b.blockType === "button" || !b.opcode || b.hideFromPalette) continue;
      if (!cur) { cur = { name: "其他", blocks: [] }; groups.push(cur); }
      cur.blocks.push(b);
    }
    const total = groups.reduce((n, g) => n + g.blocks.length, 0);
    const bools = groups.reduce((n, g) => n + g.blocks.filter((b) => b.blockType === "Boolean").length, 0);
    const slug = (i) => "g" + i;

    const nav = [
      `<a href="#start">快速开始</a>`, `<a href="#concepts">基本概念</a>`, `<a href="#recipes">实用例子</a>`,
      `<div class="navh">积木（${total} 个）</div>`,
      ...groups.map((g, i) => `<a href="#${slug(i)}">${esc(g.name)} <small>${g.blocks.length}</small></a>`),
      `<a href="#faq">常见问题</a>`,
    ].join("");

    const groupSections = groups.map((g, i) => `
      <section id="${slug(i)}" class="group">
        <h2>${esc(g.name)}</h2>
        ${GROUP_DOCS[g.name] ? `<p class="gdesc">${esc(GROUP_DOCS[g.name])}</p>` : ""}
        <ul class="blist">${g.blocks.map((b) => `<li data-k="${esc((Array.isArray(b.text) ? b.text.join(" ") : b.text) + " " + g.name)}">${blockHTML(info, b)}</li>`).join("")}</ul>
      </section>`).join("");

    const c = info.color1 || "#D9480F", c3 = info.color3 || "#8F2F0A";
    return `<!doctype html>
  <html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>困难 3D 文档</title>
  <style>
  :root{--ext:${c};--ext3:${c3};--bg:#f6f4f1;--panel:#fff;--text:#2b2724;--muted:#6f675f;--line:#e4ded6;--ctl:#e6a12a;--ctl3:#b97d17;--evt:#d9a400;}
  @media (prefers-color-scheme:dark){:root{--bg:#1b1917;--panel:#252220;--text:#ece7e1;--muted:#a69d94;--line:#3a3532;}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font:15px/1.7 system-ui,"PingFang SC","Microsoft YaHei",sans-serif}
  header{background:linear-gradient(135deg,var(--ext),var(--ext3));color:#fff;padding:28px 24px 22px}
  header h1{margin:0;font-size:28px} header p{margin:6px 0 0;opacity:.92}
  .wrap{display:flex;max-width:1200px;margin:0 auto}
  nav{position:sticky;top:0;align-self:flex-start;width:230px;flex:none;max-height:100vh;overflow:auto;padding:16px 10px 40px}
  nav a{display:block;padding:4px 10px;border-radius:6px;color:var(--text);text-decoration:none;font-size:14px}
  nav a:hover{background:var(--line)} nav small{color:var(--muted)}
  .navh{margin:14px 10px 4px;font-size:12px;color:var(--muted);font-weight:700}
  main{flex:1;min-width:0;padding:18px 24px 80px}
  h2{margin:34px 0 8px;font-size:22px;border-bottom:2px solid var(--line);padding-bottom:4px}
  h3{margin:22px 0 6px;font-size:17px}
  .gdesc,.lead{color:var(--muted);max-width:820px}
  .search{position:sticky;top:0;z-index:2;background:var(--bg);padding:10px 0}
  .search input{width:100%;max-width:520px;padding:9px 12px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--text);font-size:15px}
  .card{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:14px 16px;margin:12px 0}
  .blist{list-style:none;padding:0;margin:8px 0}
  .blist li{margin:6px 0}
  .blk{display:inline-block;color:#fff;background:var(--ext);border:1px solid var(--ext3);padding:5px 10px;line-height:1.9;font-size:13.5px;border-radius:5px;max-width:100%}
  .b-rep{border-radius:999px;padding:5px 14px}
  .b-bool{clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,12px 100%,0 50%);padding:5px 20px;border:none}
  .b-hat{border-radius:18px 18px 5px 5px;padding-top:9px}
  .s-hat{background:var(--evt);border-color:#b08600;border-radius:18px 18px 5px 5px;padding-top:9px}
  .s-ctl{background:var(--ctl);border-color:var(--ctl3)}
  .a-str,.a-num,.a-menu{display:inline-block;background:#fff;color:#575e75;border-radius:999px;padding:0 8px;line-height:1.5;font-size:12.5px;margin:0 1px}
  .a-num{min-width:22px;text-align:center}
  .a-menu{background:rgba(0,0,0,.18);color:#fff;border-radius:4px}
  .a-bool{display:inline-block;width:34px;height:16px;vertical-align:middle;background:rgba(0,0,0,.2);clip-path:polygon(8px 0,26px 0,100% 50%,26px 100%,8px 100%,0 50%)}
  .a-color{display:inline-block;width:22px;height:16px;border-radius:999px;border:2px solid #fff;vertical-align:middle}
  .stack .row{margin:2px 0}
  .cblk{display:inline-flex;flex-direction:column;align-items:flex-start}
  .mouth{margin-left:16px;padding:2px 0;border-left:12px solid var(--ctl)}
  .foot{width:110px;height:14px;padding:0}
  code{background:var(--line);padding:1px 5px;border-radius:4px}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
  .faq dt{font-weight:700;margin-top:12px} .faq dd{margin:2px 0 0;color:var(--muted)}
  .hidden{display:none!important}
  @media (max-width:800px){nav{display:none} main{padding:12px 16px 60px}}
  </style></head><body>
  <header><h1>困难 3D 文档</h1><p>完整的 3D 引擎：场景、相机、灯光与实时阴影、实例化、3D 物理 · ${total} 个积木（${bools} 个判断积木）${version ? " · 版本 " + esc(version) : ""}</p></header>
  <div class="wrap"><nav>${nav}</nav><main>
  <div class="search"><input id="q" placeholder="搜索积木，比如：阴影、射线、跳、方块…" autocomplete="off"></div>

  <section id="start"><h2>快速开始</h2>
  <p class="lead">加载扩展时要勾选<b>「在非沙盒环境下运行」</b>。跟着下面四步，几分钟就能做出一个有阴影、能移动、会掉落的 3D 场景。</p>
  ${QUICK_START.map((s) => `<div class="card"><h3>${esc(s.title)}</h3><p class="gdesc">${esc(s.text)}</p>${stackHTML(info, s.stack)}</div>`).join("")}
  </section>

  <section id="concepts"><h2>基本概念</h2>
  <div class="grid">
  <div class="card"><h3>坐标</h3><p class="gdesc">x 朝右、y 朝上、z 朝向屏幕外。单位是米，1 米 = 默认立方体的边长。相机默认看向 -z。</p></div>
  <div class="card"><h3>名字</h3><p class="gdesc">物体、光源、关节、网格都用名字区分。同名再创建会替换旧的。</p></div>
  <div class="card"><h3>旋转</h3><p class="gdesc">单位是度，按 y → x → z 的顺序组合。物体的「前方」是它自己的 -z 方向。</p></div>
  <div class="card"><h3>父子物体</h3><p class="gdesc">子物体的位置、旋转、缩放都相对父物体，父物体一动全身都动。</p></div>
  <div class="card"><h3>显示方式</h3><p class="gdesc">默认画进 Scratch 图层，角色和对话气泡显示在 3D 上面。</p></div>
  <div class="card"><h3>布尔积木</h3><p class="gdesc">六边形积木返回「是 / 否」，可以放进「如果」「等待直到」里。</p></div>
  </div></section>

  <section id="recipes"><h2>实用例子</h2>
  ${RECIPES.map((s) => `<div class="card"><h3>${esc(s.title)}</h3>${stackHTML(info, s.stack)}</div>`).join("")}
  </section>

  ${groupSections}

  <section id="faq"><h2>常见问题</h2><dl class="faq">${FAQ.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join("")}</dl></section>
  </main></div>
  <script>
  const q=document.getElementById('q');
  q.addEventListener('input',()=>{const k=q.value.trim().toLowerCase();
  for(const li of document.querySelectorAll('.blist li'))li.classList.toggle('hidden',!!k&&!li.dataset.k.toLowerCase().includes(k));
  for(const s of document.querySelectorAll('section.group'))s.classList.toggle('hidden',!!k&&!s.querySelector('li:not(.hidden)'));
  for(const id of ['start','concepts','recipes','faq'])document.getElementById(id).classList.toggle('hidden',!!k);});
  </script>
  </body></html>`;
  }


  // ===================== 第 3 部分：困难 3D 主代码 =====================
  const VERSION = "2.3";

  (function (Scratch) {
    "use strict";

    if (!Scratch.extensions.unsandboxed) {
      throw new Error("困难 3D 必须以非沙箱模式运行（unsandboxed）");
    }

    const vm = Scratch.vm;
    const runtime = vm.runtime;
    const Cast = Scratch.Cast;
    const DEG = Math.PI / 180;

    // ========================= 向量 / 矩阵 =========================
    const v3 = {
      sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
      scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
      dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      len: (a) => Math.hypot(a[0], a[1], a[2]),
      norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    };

    const m4 = {
      identity() { const o = new Float32Array(16); o[0] = o[5] = o[10] = o[15] = 1; return o; },
      mul(a, b) {
        const o = new Float32Array(16);
        for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
          o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
        }
        return o;
      },
      ortho(l, r, b, t, n, f) {
        const o = new Float32Array(16);
        o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n);
        o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1;
        return o;
      },
      perspective(fovy, aspect, near, far) {
        const f = 1 / Math.tan(fovy / 2), o = new Float32Array(16);
        o[0] = f / aspect; o[5] = f; o[10] = (far + near) / (near - far); o[11] = -1; o[14] = (2 * far * near) / (near - far);
        return o;
      },
      lookAt(eye, center, up) {
        const z = v3.norm(v3.sub(eye, center));
        const x = v3.norm(v3.cross(up, z));
        const y = v3.cross(z, x);
        return new Float32Array([
          x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0,
          -v3.dot(x, eye), -v3.dot(y, eye), -v3.dot(z, eye), 1,
        ]);
      },
      // T * Ry * Rx * Rz * S（角度为度）
      trs(t, r, s) {
        const [cx, sx] = [Math.cos(r[0] * DEG), Math.sin(r[0] * DEG)];
        const [cy, sy] = [Math.cos(r[1] * DEG), Math.sin(r[1] * DEG)];
        const [cz, sz] = [Math.cos(r[2] * DEG), Math.sin(r[2] * DEG)];
        const Ry = new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]);
        const Rx = new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]);
        const Rz = new Float32Array([cz, sz, 0, 0, -sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
        const R = m4.mul(m4.mul(Ry, Rx), Rz);
        const o = new Float32Array(16);
        for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) o[c * 4 + k] = R[c * 4 + k] * s[c];
        o[12] = t[0]; o[13] = t[1]; o[14] = t[2]; o[15] = 1;
        return o;
      },
      invert(a) {
        const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = a;
        const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10;
        const b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
        const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30;
        const b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
        let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
        if (!det) return m4.identity();
        det = 1 / det;
        return new Float32Array([
          (a11 * b11 - a12 * b10 + a13 * b09) * det, (a02 * b10 - a01 * b11 - a03 * b09) * det,
          (a31 * b05 - a32 * b04 + a33 * b03) * det, (a22 * b04 - a21 * b05 - a23 * b03) * det,
          (a12 * b08 - a10 * b11 - a13 * b07) * det, (a00 * b11 - a02 * b08 + a03 * b07) * det,
          (a32 * b02 - a30 * b05 - a33 * b01) * det, (a20 * b05 - a22 * b02 + a23 * b01) * det,
          (a10 * b10 - a11 * b08 + a13 * b06) * det, (a01 * b08 - a00 * b10 - a03 * b06) * det,
          (a30 * b04 - a31 * b02 + a33 * b00) * det, (a21 * b02 - a20 * b04 - a23 * b00) * det,
          (a11 * b07 - a10 * b09 - a12 * b06) * det, (a00 * b09 - a01 * b07 + a02 * b06) * det,
          (a31 * b01 - a30 * b03 - a32 * b00) * det, (a20 * b03 - a21 * b01 + a22 * b00) * det,
        ]);
      },
      normalMat(m) {
        const i = m4.invert(m);
        return new Float32Array([i[0], i[4], i[8], i[1], i[5], i[9], i[2], i[6], i[10]]);
      },
      point(m, p) {
        const x = p[0], y = p[1], z = p[2];
        const w = m[3] * x + m[7] * y + m[11] * z + m[15] || 1;
        return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w];
      },
      dir(m, d) {
        return [m[0] * d[0] + m[4] * d[1] + m[8] * d[2], m[1] * d[0] + m[5] * d[1] + m[9] * d[2], m[2] * d[0] + m[6] * d[1] + m[10] * d[2]];
      },
    };

    // ========================= 几何体 =========================
    const Geo = {
      cube() {
        const P = [], N = [], U = [], I = [];
        const faces = [
          [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
          [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
          [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
        ];
        for (const [n, u, v] of faces) {
          const b = P.length / 3;
          for (const [su, sv, tu, tv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) {
            for (let k = 0; k < 3; k++) P.push(n[k] * 0.5 + u[k] * 0.5 * su + v[k] * 0.5 * sv);
            N.push(...n); U.push(tu, tv);
          }
          I.push(b, b + 1, b + 2, b, b + 2, b + 3);
        }
        return { P, N, U, I };
      },
      // 竖直面片（朝 +z），适合文字标签、粒子、公告板
      quad() {
        return {
          P: [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0],
          N: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
          U: [0, 0, 1, 0, 1, 1, 0, 1],
          I: [0, 1, 2, 0, 2, 3],
        };
      },
      plane() {
        return {
          P: [-0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5],
          N: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
          U: [0, 0, 1, 0, 1, 1, 0, 1],
          I: [0, 1, 2, 0, 2, 3],
        };
      },
      sphere(S = 24) {
        const P = [], N = [], U = [], I = [], L = S * 2;
        for (let i = 0; i <= S; i++) {
          const th = (i / S) * Math.PI;
          for (let j = 0; j <= L; j++) {
            const ph = (j / L) * Math.PI * 2;
            const n = [Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)];
            P.push(n[0] * 0.5, n[1] * 0.5, n[2] * 0.5); N.push(...n); U.push(j / L, 1 - i / S);
          }
        }
        for (let i = 0; i < S; i++) for (let j = 0; j < L; j++) {
          const a = i * (L + 1) + j, b = a + L + 1;
          I.push(a, b, a + 1, a + 1, b, b + 1);
        }
        return { P, N, U, I };
      },
      frustum(rTop, rBot, capTop, S = 32) {
        const P = [], N = [], U = [], I = [];
        const slope = rBot - rTop;
        for (let j = 0; j <= S; j++) {
          const ph = (j / S) * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph);
          const n = v3.norm([s, slope, c]);
          P.push(s * rTop, 0.5, c * rTop, s * rBot, -0.5, c * rBot);
          N.push(...n, ...n); U.push(j / S, 1, j / S, 0);
        }
        for (let j = 0; j < S; j++) { const t = j * 2, b = t + 1; I.push(t, b, t + 2, t + 2, b, b + 2); }
        const cap = (y, r, ny) => {
          const c = P.length / 3; P.push(0, y, 0); N.push(0, ny, 0); U.push(0.5, 0.5);
          for (let j = 0; j <= S; j++) {
            const ph = (j / S) * Math.PI * 2;
            P.push(Math.sin(ph) * r, y, Math.cos(ph) * r); N.push(0, ny, 0); U.push(0.5 + Math.sin(ph) / 2, 0.5 + Math.cos(ph) / 2);
          }
          for (let j = 0; j < S; j++) ny > 0 ? I.push(c, c + 1 + j, c + 2 + j) : I.push(c, c + 2 + j, c + 1 + j);
        };
        if (capTop) cap(0.5, rTop, 1);
        cap(-0.5, rBot, -1);
        return { P, N, U, I };
      },
      // 环面结（p,q 环面结）：一根管子绕着圆环打结，曲面变化丰富，最适合展示材质
      torusKnot(p = 2, q = 3, S = 320, T = 28) {
        const P = [], N = [], U = [], I = [], k = 0.13, tube = 0.075;
        const c = (t) => { const r = 2 + Math.cos(q * t); return [r * Math.cos(p * t) * k, Math.sin(q * t) * k, r * Math.sin(p * t) * k]; };
        const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
        const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        for (let i = 0; i <= S; i++) {
          const t = (i / S) * Math.PI * 2, e = 1e-3;
          const a = c(t - e), m = c(t), b = c(t + e);
          const Tn = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
          let Nn = nrm([a[0] + b[0] - 2 * m[0], a[1] + b[1] - 2 * m[1], a[2] + b[2] - 2 * m[2]]);
          const Bn = nrm(crs(Tn, Nn)); Nn = crs(Bn, Tn);
          for (let j = 0; j <= T; j++) {
            const v = (j / T) * Math.PI * 2, cs = Math.cos(v), sn = Math.sin(v);
            const n = [Nn[0] * cs + Bn[0] * sn, Nn[1] * cs + Bn[1] * sn, Nn[2] * cs + Bn[2] * sn];
            P.push(m[0] + n[0] * tube, m[1] + n[1] * tube, m[2] + n[2] * tube); N.push(...n); U.push((i / S) * 8, j / T);
          }
        }
        for (let i = 0; i < S; i++) for (let j = 0; j < T; j++) {
          const a = i * (T + 1) + j, b = a + T + 1;
          I.push(a, a + 1, b, a + 1, b + 1, b);
        }
        return { P, N, U, I };
      },
      torus(R = 0.35, r = 0.15, S = 40, T = 20) {
        const P = [], N = [], U = [], I = [];
        for (let i = 0; i <= S; i++) {
          const u = (i / S) * Math.PI * 2;
          for (let j = 0; j <= T; j++) {
            const v = (j / T) * Math.PI * 2;
            const n = [Math.sin(u) * Math.cos(v), Math.sin(v), Math.cos(u) * Math.cos(v)];
            P.push(Math.sin(u) * R + n[0] * r, n[1] * r, Math.cos(u) * R + n[2] * r); N.push(...n); U.push(i / S, j / T);
          }
        }
        for (let i = 0; i < S; i++) for (let j = 0; j < T; j++) {
          const a = i * (T + 1) + j, b = a + T + 1;
          I.push(a, b, a + 1, a + 1, b, b + 1);
        }
        return { P, N, U, I };
      },
      obj(text) {
        const vs = [], vts = [], vns = [], P = [], N = [], U = [], I = [], map = new Map();
        let hasN = true;
        const idx = (s, arr) => { const k = parseInt(s, 10); return k < 0 ? arr.length + k : k - 1; };
        for (const raw of String(text).split(/\r?\n|\\n/)) {
          const t = raw.trim().split(/\s+/);
          if (t[0] === "v") vs.push([+t[1], +t[2], +t[3]]);
          else if (t[0] === "vt") vts.push([+t[1], +(t[2] ?? 0)]);
          else if (t[0] === "vn") vns.push([+t[1], +t[2], +t[3]]);
          else if (t[0] === "f") {
            const corners = t.slice(1).filter(Boolean).map((c) => {
              if (map.has(c)) return map.get(c);
              const [a, b, n] = c.split("/");
              const p = vs[idx(a, vs)] || [0, 0, 0];
              P.push(...p);
              U.push(...(b ? vts[idx(b, vts)] || [0, 0] : [0, 0]));
              if (n) N.push(...(vns[idx(n, vns)] || [0, 1, 0])); else { hasN = false; N.push(0, 0, 0); }
              const id = P.length / 3 - 1; map.set(c, id); return id;
            });
            for (let k = 1; k + 1 < corners.length; k++) I.push(corners[0], corners[k], corners[k + 1]);
          }
        }
        if (!I.length) throw new Error("OBJ 里没有面（f 行）");
        if (!hasN) {
          N.fill(0);
          for (let k = 0; k < I.length; k += 3) {
            const [a, b, c] = [I[k], I[k + 1], I[k + 2]].map((q) => [P[q * 3], P[q * 3 + 1], P[q * 3 + 2]]);
            const fn = v3.cross(v3.sub(b, a), v3.sub(c, a));
            for (const q of [I[k], I[k + 1], I[k + 2]]) for (let d = 0; d < 3; d++) N[q * 3 + d] += fn[d];
          }
          for (let q = 0; q < N.length; q += 3) { const n = v3.norm([N[q], N[q + 1], N[q + 2]]); N[q] = n[0]; N[q + 1] = n[1]; N[q + 2] = n[2]; }
        }
        return { P, N, U, I };
      },
    };

    // ========================= 渲染器（WebGL2，默认画进 Scratch 图层） =========================
    // 固定的顶点属性位置：所有网格的 VAO 都按这个布局，与着色器无关
    const ATTR = { aPos: 0, aNormal: 1, aUV: 2, aColor: 3, aInst: 4, aInstColor: 5 };

    const VS = `#version 300 es
  in vec3 aPos; in vec3 aNormal; in vec2 aUV; in vec4 aColor;
  in vec4 aInst;      // 实例：xyz 偏移（模型空间），w 缩放
  in vec4 aInstColor; // 实例颜色
  uniform mat4 uModel, uView, uInvView, uProj; uniform mat3 uNormalMat;
  uniform bool uBillboard; uniform vec4 uUVTransform;
  out vec3 vWorld; out vec3 vNormal; out vec2 vUV; out vec4 vColor; out float vDepth;
  void main() {
    vec4 w; vec4 v;
    if (uBillboard) {
      vec3 s = vec3(length(uModel[0].xyz), length(uModel[1].xyz), length(uModel[2].xyz));
      v = uView * (uModel * vec4(aInst.xyz, 1.0));
      v.xyz += aPos * s * aInst.w;
      w = uInvView * v;
      vNormal = mat3(uInvView) * vec3(0.0, 0.0, 1.0);
    } else {
      w = uModel * vec4(aPos * aInst.w + aInst.xyz, 1.0);
      v = uView * w;
      vNormal = uNormalMat * aNormal;
    }
    vWorld = w.xyz;
    vUV = aUV * uUVTransform.xy + uUVTransform.zw;
    vColor = aColor * aInstColor;
    vDepth = -v.z;
    gl_Position = uProj * v;
  }`;
    // ========================= 程序纹理（可无缝平铺，用代码画出来，不用下载图片） =========================
    const hash2 = (x, y) => {
      let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const pmod = (a, p) => ((a % p) + p) % p;
    // 周期为 px × py 的值噪声，保证纹理左右、上下接得上
    function vnoise(x, y, px, py) {
      const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const x0 = pmod(ix, px), x1 = pmod(ix + 1, px), y0 = pmod(iy, py), y1 = pmod(iy + 1, py);
      const a = hash2(x0, y0), b = hash2(x1, y0), c = hash2(x0, y1), d = hash2(x1, y1);
      return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    }
    function fbm(u, v, fx, fy, oct = 5) {
      let s = 0, a = 0.5, n = 0;
      for (let o = 0; o < oct; o++) { s += a * vnoise(u * fx, v * fy, fx, fy); n += a; a *= 0.5; fx *= 2; fy *= 2; }
      return s / n;
    }
    // 周期性的 Worley（细胞）噪声：返回最近和第二近的距离
    function worley(u, v, g) {
      const x = u * g, y = v * g, ix = Math.floor(x), iy = Math.floor(y);
      let f1 = 9, f2 = 9;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const cx = ix + dx, cy = iy + dy, hx = pmod(cx, g), hy = pmod(cy, g);
        const px = cx + hash2(hx, hy + 977), py = cy + hash2(hx + 131, hy + 71);
        const d = Math.hypot(px - x, py - y);
        if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
      }
      return [f1, f2];
    }
    const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
    const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const TAU = Math.PI * 2;
    // 每种花纹返回 [t, 明暗]：t 在颜色1 和颜色2 之间混合，明暗再整体乘上去
    const PROC = {
      marble(u, v, S) {
        const ph = TAU * (u * S + v * S) + 7 * fbm(u, v, 4, 4, 6);
        const vein = Math.pow(1 - Math.abs(Math.sin(ph)), 9);
        const fine = Math.pow(1 - Math.abs(Math.sin(ph * 3 + 9 * fbm(u, v, 8, 8, 4))), 16) * 0.5;
        return [clamp01(vein * 0.9 + fine * 0.5 + (fbm(u, v, 16, 16, 4) - 0.5) * 0.15), 1];
      },
      wood(u, v, S) {
        const g = v * S * 3 + 2.2 * fbm(u, v, 2, S * 2, 4);
        const ring = 0.5 + 0.5 * Math.sin(TAU * g);
        const grain = fbm(u, v, 3, 96 * S, 3);
        return [clamp01(Math.pow(ring, 2.2) * 0.65 + grain * 0.45 - 0.05), 0.92 + 0.16 * fbm(u, v, 1, 8, 2)];
      },
      brushed(u, v, S) {
        const t = fbm(u, v, 2 * S, 256 * S, 4);
        return [clamp01(0.5 + (t - 0.5) * 1.8), 1];
      },
      carbon(u, v, S) {
        const n = 10 * S, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), fu = x - i, fv = y - j;
        const horiz = ((i + j) & 3) < 2;
        const sh = Math.pow(Math.sin(Math.PI * (horiz ? fv : fu)), 0.7);
        const fiber = vnoise(horiz ? x * 2 : x * 40, horiz ? y * 40 : y * 2, n * (horiz ? 2 : 40), n * (horiz ? 40 : 2));
        return [clamp01(sh * (horiz ? 1 : 0.78) * (0.85 + fiber * 0.3)), 1];
      },
      leather(u, v, S) {
        const [f1, f2] = worley(u, v, 14 * S);
        const crease = 1 - sstep(0, 0.12, f2 - f1);
        const pore = fbm(u, v, 48 * S, 48 * S, 3);
        return [clamp01(crease * 0.75 + pore * 0.35), 1 - crease * 0.25];
      },
      fabric(u, v, S) {
        const n = 48 * S, x = u * n, y = v * n;
        const over = ((Math.floor(x) + Math.floor(y)) & 1) === 0;
        const wu = Math.sin(Math.PI * (x - Math.floor(x))), wv = Math.sin(Math.PI * (y - Math.floor(y)));
        const fuzz = fbm(u, v, 64 * S, 64 * S, 3);
        return [clamp01((over ? wv : wu) * 0.75 + fuzz * 0.35), 0.75 + 0.25 * (over ? wv : wu)];
      },
      concrete(u, v, S) {
        const t = fbm(u, v, 6 * S, 6 * S, 6);
        const pit = hash2(Math.floor(u * 512), Math.floor(v * 512)) > 0.985 ? 0.35 : 0;
        return [clamp01((t - 0.5) * 1.6 + 0.5 + pit), 1 - pit * 0.6];
      },
      checker(u, v, S) {
        const c = (Math.floor(u * S * 2) + Math.floor(v * S * 2)) & 1;
        return [c, 0.96 + 0.08 * fbm(u, v, 8, 8, 3)];
      },
      // 条纹：一圈一圈的横向色带（球体上就是台球的条纹球）
      stripes(u, v, S) {
        const f = v * S - Math.floor(v * S);
        return [sstep(0.17, 0.19, Math.abs(f - 0.5)), 1];
      },
      tiles(u, v, S) {
        const n = S * 2, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), fu = x - i, fv = y - j;
        const e = Math.min(fu, 1 - fu, fv, 1 - fv);
        const grout = 1 - sstep(0.018, 0.03, e);
        const tone = 0.93 + 0.1 * hash2(pmod(i, n), pmod(j, n)) + 0.06 * (fbm(u, v, 8, 8, 4) - 0.5);
        return [grout, grout > 0.5 ? 1 : tone];
      },
    };
    function makeProcCanvas(kind, c1, c2, S) {
      const size = 512, cv = document.createElement("canvas");
      cv.width = cv.height = size;
      const ctx = cv.getContext("2d"), img = ctx.createImageData(size, size), d = img.data, fn = PROC[kind];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const [t, k] = fn(x / size, y / size, S);
        const i = (y * size + x) * 4;
        d[i] = Math.min(255, (c1[0] + (c2[0] - c1[0]) * t) * k * 255);
        d[i + 1] = Math.min(255, (c1[1] + (c2[1] - c1[1]) * t) * k * 255);
        d[i + 2] = Math.min(255, (c1[2] + (c2[2] - c1[2]) * t) * k * 255);
        d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      return cv;
    }

    // 材质预设：c 颜色、m 金属度、r 粗糙度、cc 清漆、a 不透明度、bump 凹凸（1 = 100%）、tex 程序纹理 [花纹, 颜色1, 颜色2, 密度]
    const PRESETS = {
      gold: { text: "黄金", c: "#f9cc78", m: 1, r: 0.16 },
      silver: { text: "银", c: "#f4f1ea", m: 1, r: 0.12 },
      chrome: { text: "镜面铬", c: "#f2f3f5", m: 1, r: 0.03 },
      copper: { text: "紫铜", c: "#f0a684", m: 1, r: 0.22 },
      brushed: { text: "拉丝不锈钢", c: "#ffffff", m: 1, r: 0.3, bump: 0.25, tex: ["brushed", "#d2d5d9", "#8e9298", 1] },
      aluminum: { text: "磨砂铝", c: "#d9dbdf", m: 1, r: 0.48 },
      carRed: { text: "红色车漆", c: "#a10f1a", m: 0, r: 0.4, cc: 1 },
      carBlue: { text: "蓝色车漆", c: "#0c347f", m: 0.2, r: 0.35, cc: 1 },
      pianoBlack: { text: "钢琴黑", c: "#0b0b0c", m: 0, r: 0.08, cc: 1 },
      ceramic: { text: "白瓷", c: "#f3f0ea", m: 0, r: 0.25, cc: 0.8 },
      jade: { text: "翡翠", c: "#2f9a62", m: 0, r: 0.18, cc: 0.7 },
      plastic: { text: "塑料", c: "#2a7de1", m: 0, r: 0.38 },
      rubber: { text: "橡胶", c: "#1f1f21", m: 0, r: 0.85 },
      glass: { text: "玻璃", c: "#1d2226", m: 0, r: 0.02, a: 0.18 },
      marble: { text: "大理石", c: "#ffffff", m: 0, r: 0.14, cc: 0.4, bump: 0.05, tex: ["marble", "#f3f0ea", "#7d828c", 2] },
      wood: { text: "胡桃木", c: "#ffffff", m: 0, r: 0.5, cc: 0.35, bump: 0.2, tex: ["wood", "#b98350", "#5a331a", 2] },
      carbon: { text: "碳纤维", c: "#ffffff", m: 0, r: 0.35, cc: 1, bump: 0.15, tex: ["carbon", "#0b0b0c", "#3a3c42", 2] },
      leather: { text: "皮革", c: "#ffffff", m: 0, r: 0.6, bump: 0.6, tex: ["leather", "#6e4229", "#2b180d", 2] },
      fabric: { text: "绒布", c: "#ffffff", m: 0, r: 0.95, bump: 0.4, tex: ["fabric", "#3b0f16", "#8a2a38", 2] },
      concrete: { text: "水泥", c: "#ffffff", m: 0, r: 0.9, bump: 0.7, tex: ["concrete", "#a9a69f", "#67645e", 2] },
      tiles: { text: "地砖", c: "#ffffff", m: 0, r: 0.2, cc: 0.3, bump: 0.3, tex: ["tiles", "#ebe8e1", "#77746e", 2] },
    };

    // 环境（用来算反射）：不用贴图，直接用公式算出摄影棚 / 晴天 / 黄昏的天空，粗糙度越高越模糊
    // uEnvMode：0 关，1 摄影棚，2 晴天，3 黄昏
    const ENV_GLSL = `
  uniform int uEnvMode; uniform vec3 uSunDir;
  float envLightK = 1.0; // 摄影棚当背景时不画灯箱，只画墙
  float softBox(vec2 p, vec2 h, float w) {
    vec2 q = abs(p);
    return (1.0 - smoothstep(h.x - w, h.x + w, q.x)) * (1.0 - smoothstep(h.y - w, h.y + w, q.y));
  }
  float boxEnergy(vec2 h, float w) { return (h.x * h.y) / ((h.x + w) * (h.y + w)); }
  vec3 envColor(vec3 d, float r) {
    d = normalize(d);
    float w = 0.012 + 1.25 * r * r;
    float hz = 0.04 + r * 0.9; // 地平线过渡的宽度
    if (uEnvMode == 1) {
      // 摄影棚：深灰的墙和地面，头顶一块大柔光箱，左边一条主光灯条，右边一块补光，背后一条轮廓光
      vec3 c = mix(vec3(0.025), mix(vec3(0.06), vec3(0.13), clamp(d.y, 0.0, 1.0)), smoothstep(-hz, hz, d.y));
      float k = 0.0;
      if (d.y > 0.05) { vec2 h = vec2(0.85, 0.5); k += 5.0 * softBox(d.xz / d.y - vec2(0.0, 0.15), h, w) * boxEnergy(h, w); }
      if (-d.x > 0.05) { vec2 h = vec2(0.22, 0.48); k += 7.0 * softBox(vec2(d.z, d.y) / -d.x - vec2(0.1, 0.6), h, w) * boxEnergy(h, w); }
      if (d.x > 0.05) { vec2 h = vec2(0.7, 0.4); k += 1.6 * softBox(vec2(d.z, d.y) / d.x - vec2(0.2, 0.5), h, w) * boxEnergy(h, w); }
      if (-d.z > 0.05) { vec2 h = vec2(1.4, 0.07); k += 5.0 * softBox(vec2(d.x, d.y) / -d.z - vec2(0.0, 0.55), h, w) * boxEnergy(h, w); }
      return c + vec3(1.0, 0.98, 0.95) * k * envLightK;
    }
    vec3 zen, hor, gnd, sunC;
    if (uEnvMode == 2) { zen = vec3(0.07, 0.2, 0.62); hor = vec3(0.55, 0.68, 0.88); gnd = vec3(0.16, 0.15, 0.13); sunC = vec3(1.0, 0.95, 0.85); }
    else { zen = vec3(0.07, 0.08, 0.25); hor = vec3(1.4, 0.55, 0.22); gnd = vec3(0.1, 0.07, 0.07); sunC = vec3(1.0, 0.6, 0.3); }
    float y = d.y;
    vec3 sky = mix(hor, zen, pow(clamp(y, 0.0, 1.0), 0.45));
    vec3 c = mix(gnd, sky, smoothstep(-hz, hz, y));
    float n = mix(3000.0, 3.0, sqrt(r));
    c += sunC * pow(max(dot(d, normalize(uSunDir)), 0.0), n) * (n + 2.0) * 0.006;
    return c;
  }`;

    // 背景：把环境画成天空（全屏三角形，按每个像素的视线方向取环境颜色）
    const SKY_VS = `#version 300 es
  in vec2 aPos; out vec2 vNdc;
  void main() { vNdc = aPos; gl_Position = vec4(aPos, 0.0, 1.0); }`;
    const SKY_FS = `#version 300 es
  precision highp float;
  in vec2 vNdc;
  uniform mat4 uInvVP; uniform vec3 uCamPos; uniform float uEnvI, uExposure, uEnvBlur; uniform bool uTone;
  out vec4 outColor;
  ${ENV_GLSL}
  vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
  void main() {
    if (uEnvMode == 1) envLightK = 0.0;
    vec4 w = uInvVP * vec4(vNdc, 1.0, 1.0);
    vec3 c = envColor(w.xyz / w.w - uCamPos, uEnvBlur) * uEnvI;
    if (uTone) c = pow(aces(c * uExposure), vec3(1.0 / 2.2));
    outColor = vec4(c, 1.0);
  }`;

    const FS = `#version 300 es
  precision highp float;
  in vec3 vWorld; in vec3 vNormal; in vec2 vUV; in vec4 vColor; in float vDepth;
  uniform vec3 uColor, uEmissive, uAmbient, uDirDir, uDirColor, uCamPos, uFogColor;
  uniform float uOpacity, uShininess, uSpecular, uFogNear, uFogFar, uAlphaCut;
  uniform bool uUseTex, uUnlit, uFog;
  uniform sampler2D uTex;
  uniform int uPointCount;
  uniform vec3 uPointPos[8]; uniform vec3 uPointColor[8]; uniform float uPointRange[8];
  // 聚光灯（最多 4 个）
  uniform int uSpotCount;
  uniform vec3 uSpotPos[4]; uniform vec3 uSpotDir[4]; uniform vec3 uSpotColor[4];
  uniform float uSpotRange[4]; uniform float uSpotCosIn[4]; uniform float uSpotCosOut[4];
  // 天空光：朝上的面偏天空色，朝下的面偏地面色
  uniform bool uSkyOn; uniform vec3 uSky, uGround;
  // 方向光的实时阴影（阴影贴图 + 硬件比较 + 9 点柔化）
  uniform highp sampler2DShadow uShadowMap;
  uniform mat4 uShadowMat;
  uniform bool uShadowOn, uRecvShadow;
  uniform float uShadowStrength, uShadowTexel, uShadowSoft, uShadowBias;
  // 真实材质（PBR）：金属度 / 粗糙度 / 清漆层 / 凹凸；环境反射；电影级色调映射
  uniform bool uPBR; uniform float uMetal, uRough, uClearcoat, uBump;
  uniform float uEnvI;
  uniform bool uTone; uniform float uExposure;
  out vec4 outColor;
  ${ENV_GLSL}
  // 灯光颜色转到线性空间：只转色相，保持强度（强度可能超过 1）
  vec3 linL(vec3 c) {
    if (!uTone) return c;
    float m = max(max(c.r, c.g), c.b);
    return m > 0.0 ? pow(c / m, vec3(2.2)) * m : c;
  }
  const float PI = 3.14159265;
  float D_GGX(float NoH, float a) { float a2 = a * a; float d = NoH * NoH * (a2 - 1.0) + 1.0; return a2 / (PI * d * d); }
  float V_Smith(float NoV, float NoL, float a) {
    float a2 = a * a;
    float gv = NoL * sqrt(NoV * NoV * (1.0 - a2) + a2), gl = NoV * sqrt(NoL * NoL * (1.0 - a2) + a2);
    return 0.5 / max(gv + gl, 1e-5);
  }
  vec3 F_Schlick(vec3 F0, float c) { return F0 + (1.0 - F0) * pow(1.0 - c, 5.0); }
  // 一盏灯对 PBR 表面的贡献（已乘 NoL；乘 PI 让白光照白色漫反射面的亮度和旧材质一致）
  void pbrLight(vec3 N, vec3 V, vec3 L, vec3 lc, vec3 albedo, vec3 F0, float a, inout vec3 dif, inout vec3 spc) {
    float NoL = max(dot(N, L), 0.0); if (NoL <= 0.0) return;
    vec3 H = normalize(L + V);
    float NoV = max(dot(N, V), 1e-4), NoH = max(dot(N, H), 0.0), VoH = max(dot(V, H), 0.0);
    vec3 F = F_Schlick(F0, VoH);
    vec3 s = D_GGX(NoH, a) * V_Smith(NoV, NoL, a) * F;
    float Fc = 0.0;
    if (uClearcoat > 0.0) {
      Fc = (0.04 + 0.96 * pow(1.0 - VoH, 5.0)) * uClearcoat;
      s += D_GGX(NoH, 0.0025) * V_Smith(NoV, NoL, 0.0025) * Fc;
    }
    dif += (1.0 - F) * (1.0 - Fc) * albedo * NoL * lc;
    spc += s * NoL * lc * PI;
  }
  // 环境 BRDF 近似（Karis 2014）
  vec2 envBRDF(float NoV, float r) {
    const vec4 c0 = vec4(-1.0, -0.0275, -0.572, 0.022), c1 = vec4(1.0, 0.0425, 1.04, -0.04);
    vec4 q = r * c0 + c1; float a004 = min(q.x * q.x, exp2(-9.28 * NoV)) * q.x + q.y;
    return vec2(-1.04, 1.04) * a004 + q.zw;
  }
  vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
  float shadowFactor(vec3 N, vec3 L) {
    if (!uShadowOn || !uRecvShadow) return 1.0;
    float nl = max(dot(N, L), 0.0);
    vec3 p = vWorld + N * uShadowBias * (1.0 + 2.0 * (1.0 - nl)); // 沿法线偏移，防止"阴影痤疮"
    vec4 sc = uShadowMat * vec4(p, 1.0);
    vec3 c = sc.xyz / sc.w * 0.5 + 0.5;
    if (c.x <= 0.0 || c.x >= 1.0 || c.y <= 0.0 || c.y >= 1.0 || c.z >= 1.0) return 1.0;
    float sum = 0.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++)
      sum += texture(uShadowMap, vec3(c.xy + vec2(float(x), float(y)) * uShadowTexel * uShadowSoft, c.z - 0.0004));
    float s = sum / 9.0;
    vec2 e = min(c.xy, 1.0 - c.xy);
    s = mix(1.0, s, clamp(min(e.x, e.y) * 25.0, 0.0, 1.0)); // 阴影范围边缘淡出
    return mix(1.0, s, uShadowStrength);
  }
  void main() {
    vec4 base = vec4(uColor, 1.0) * vColor;
    vec4 texel = vec4(1.0);
    if (uUseTex) { texel = texture(uTex, vUV); base *= texel; }
    float alpha = base.a * uOpacity;
    if (alpha < max(uAlphaCut, 0.004)) discard;
    vec3 col;
    if (uUnlit) { col = base.rgb; }
    else if (uPBR) {
      vec3 N = normalize(vNormal); if (!gl_FrontFacing) N = -N;
      // 凹凸：用贴图亮度的屏幕空间导数扰动法线（Mikkelsen 2010）
      if (uUseTex && uBump > 0.0) {
        float h = dot(texel.rgb, vec3(0.299, 0.587, 0.114));
        vec3 dpx = dFdx(vWorld), dpy = dFdy(vWorld);
        vec3 r1 = cross(dpy, N), r2 = cross(N, dpx);
        float det = dot(dpx, r1);
        vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
        N = normalize(abs(det) * N - uBump * grad);
      }
      vec3 V = normalize(uCamPos - vWorld);
      vec3 albedo = uTone ? pow(base.rgb, vec3(2.2)) : base.rgb;
      float rough = clamp(uRough, 0.03, 1.0), a = rough * rough;
      vec3 F0 = mix(vec3(0.04), albedo, uMetal);
      vec3 dAlb = albedo * (1.0 - uMetal);
      vec3 dif = vec3(0.0), spc = vec3(0.0);
      vec3 amb = linL(uAmbient);
      if (uSkyOn) amb += mix(linL(uGround), linL(uSky), N.y * 0.5 + 0.5);
      vec3 L = normalize(-uDirDir);
      float sh = dot(N, L) > 0.0 ? shadowFactor(N, L) : 1.0;
      pbrLight(N, V, L, linL(uDirColor) * sh, dAlb, F0, a, dif, spc);
      for (int i = 0; i < 4; i++) {
        if (i >= uSpotCount) break;
        vec3 Lv = uSpotPos[i] - vWorld; float dist = length(Lv); vec3 Lp = Lv / max(dist, 0.0001);
        float att = clamp(1.0 - dist / uSpotRange[i], 0.0, 1.0); att *= att;
        att *= smoothstep(uSpotCosOut[i], uSpotCosIn[i], dot(-Lp, uSpotDir[i]));
        pbrLight(N, V, Lp, linL(uSpotColor[i]) * att, dAlb, F0, a, dif, spc);
      }
      for (int i = 0; i < 8; i++) {
        if (i >= uPointCount) break;
        vec3 Lv = uPointPos[i] - vWorld; float dist = length(Lv); vec3 Lp = Lv / max(dist, 0.0001);
        float att = clamp(1.0 - dist / uPointRange[i], 0.0, 1.0); att *= att;
        pbrLight(N, V, Lp, linL(uPointColor[i]) * att, dAlb, F0, a, dif, spc);
      }
      float NoV = max(dot(N, V), 1e-4);
      vec3 Fr = F_Schlick(F0, NoV);
      dif += dAlb * amb * (1.0 - Fr);
      // 环境反射：漫反射取环境的大范围平均，镜面反射沿反射方向、按粗糙度变模糊
      if (uEnvMode > 0) {
        vec3 R = reflect(-V, N);
        R = normalize(mix(R, N, rough * rough * 0.6)); // 粗糙表面的反射偏向法线
        vec2 ab = envBRDF(NoV, rough);
        float occ = mix(0.35, 1.0, sh); // 太阳阴影里的环境反射也暗一些
        dif += dAlb * envColor(N, 1.0) * uEnvI * (1.0 - Fr) * mix(0.6, 1.0, sh);
        spc += envColor(R, rough) * (F0 * ab.x + ab.y) * uEnvI * occ;
        if (uClearcoat > 0.0) {
          float Fc = (0.04 + 0.96 * pow(1.0 - NoV, 5.0)) * uClearcoat;
          dif *= 1.0 - Fc;
          spc = spc * (1.0 - Fc) + envColor(reflect(-V, normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0)), 0.04) * Fc * uEnvI * occ;
        }
      }
      vec3 em = uTone ? linL(uEmissive) : uEmissive;
      // 透明物体（玻璃）：反射不随透明度变淡
      vec3 c = (dif + em) * alpha + spc;
      if (uFog) {
        float f = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.0001), 0.0, 1.0);
        c = mix(c, linL(uFogColor) * alpha, f);
      }
      float aOut = clamp(alpha + dot(spc, vec3(0.333)), alpha, 1.0);
      if (uTone) {
        c = aces(c * uExposure);
        c = pow(c, vec3(1.0 / 2.2));
      }
      outColor = vec4(min(c, vec3(aOut)), aOut);
      return;
    }
    else {
      vec3 N = normalize(vNormal); if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCamPos - vWorld);
      vec3 light = uAmbient, spec = vec3(0.0);
      if (uSkyOn) light += mix(uGround, uSky, N.y * 0.5 + 0.5);
      vec3 L = normalize(-uDirDir); float d = max(dot(N, L), 0.0);
      float sh = d > 0.0 ? shadowFactor(N, L) : 1.0;
      light += uDirColor * d * sh;
      if (d > 0.0 && uSpecular > 0.0) spec += uDirColor * pow(max(dot(N, normalize(L + V)), 0.0), uShininess) * uSpecular * sh;
      for (int i = 0; i < 4; i++) {
        if (i >= uSpotCount) break;
        vec3 Lv = uSpotPos[i] - vWorld; float dist = length(Lv); vec3 Lp = Lv / max(dist, 0.0001);
        float att = clamp(1.0 - dist / uSpotRange[i], 0.0, 1.0); att *= att;
        att *= smoothstep(uSpotCosOut[i], uSpotCosIn[i], dot(-Lp, uSpotDir[i])); // 光锥边缘柔和过渡
        float dp = max(dot(N, Lp), 0.0);
        light += uSpotColor[i] * dp * att;
        if (dp > 0.0 && uSpecular > 0.0) spec += uSpotColor[i] * pow(max(dot(N, normalize(Lp + V)), 0.0), uShininess) * uSpecular * att;
      }
      for (int i = 0; i < 8; i++) {
        if (i >= uPointCount) break;
        vec3 Lv = uPointPos[i] - vWorld; float dist = length(Lv); vec3 Lp = Lv / max(dist, 0.0001);
        float att = clamp(1.0 - dist / uPointRange[i], 0.0, 1.0); att *= att;
        float dp = max(dot(N, Lp), 0.0);
        light += uPointColor[i] * dp * att;
        if (dp > 0.0 && uSpecular > 0.0) spec += uPointColor[i] * pow(max(dot(N, normalize(Lp + V)), 0.0), uShininess) * uSpecular * att;
      }
      col = base.rgb * light + spec;
    }
    col += uEmissive;
    if (uFog) col = mix(col, uFogColor, clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.0001), 0.0, 1.0));
    outColor = vec4(col * alpha, alpha); // 预乘 alpha，与 Scratch 渲染器一致
  }`;

    // 阴影深度图用的片元着色器：只写深度；带透明裁剪的贴图（树叶、草）按透明度镂空
    const DEPTH_FS = `#version 300 es
  precision highp float;
  in vec2 vUV; in vec4 vColor;
  uniform bool uUseTex; uniform sampler2D uTex; uniform float uAlphaCut;
  void main() {
    if (uUseTex && uAlphaCut > 0.0 && texture(uTex, vUV).a * vColor.a < uAlphaCut) discard;
  }`;

    const rgb = (c) => Cast.toRgbColorList(c).map((x) => x / 255);
    const pct = (x) => Math.max(0, Math.min(100, Cast.toNumber(x))) / 100;
    const num = Cast.toNumber;
    const str = (x) => Cast.toString(x);

    // 默认材质（物体、方块区块共用这套字段）
    const defaultMat = () => ({
      color: [1, 1, 1], opacity: 1, emissive: [0, 0, 0], shininess: 32, specular: 0.4,
      wireframe: false, unlit: false, cull: false, texture: null, alphaCut: 0,
      uv: [1, 1, 0, 0], billboard: false, blend: "normal", onTop: false,
      castShadow: true, recvShadow: true,
      pbr: false, metal: 0, rough: 0.5, clearcoat: 0, bump: 0,
    });

    class Engine {
      constructor() {
        this.gl = null; this.mode = null; this.wantMode = "layer";
        this.visible = true; this.autoRender = true; this.dirty = true;
        this.aa = true; this.resScale = 1;
        this.meshCache = {}; this.userMeshes = new Map();
        this.regionDepth = 0;
        this.reset();
      }

      reset() {
        this.objects = new Map();
        this.bg = [0, 0, 0, 0];
        this.cam = { pos: [0, 1, 6], yaw: 0, pitch: -8, fov: 60, near: 0.05, far: 2000 };
        this.ambient = [0.35, 0.35, 0.35];
        this.dirLight = { dir: [-0.5, -1, -0.4], color: [0.85, 0.85, 0.85] };
        this.points = new Map();
        this.spots = new Map();
        this.sky = { on: false, sky: [0.5, 0.65, 0.9], ground: [0.25, 0.2, 0.15] };
        // 实时阴影：range = 阴影覆盖的半径（世界单位），follow = 阴影中心跟随的物体（空 = 跟随相机）
        this.shadow = { on: false, range: 15, size: 2048, strength: 0.75, soft: 1, follow: "" };
        this.moveSnap = null; // 「正在移动？」用的位置快照
        this.fog = { on: false, color: [0.6, 0.7, 0.8], near: 10, far: 60 };
        // 环境反射（mode 0 关 1 摄影棚 2 晴天 3 黄昏）和色调映射
        this.env = { mode: 0, i: 1, bg: false };
        this.tone = { on: false, exp: 1 };
        this.hudScale = 1;
        this.lastHit = [0, 0, 0]; this.lastInstance = 0;
        this.dirty = true;
        if (this.hudSlots) for (const d of Object.values(this.hudSlots)) { d.textContent = ""; d.style.color = ""; }
      }

      // ---------- 初始化 ----------
      ensure() {
        if (!this.gl) this.initGL();
        if (!this.hud) this.makeHud();
        const rc = Scratch.renderer && Scratch.renderer.canvas;
        if (rc && rc.parentElement) {
          const parent = rc.parentElement;
          const els = this.mode === "overlay" ? [this.canvas, this.hud] : [this.hud];
          for (const el of els) {
            if (el.parentElement === parent) continue;
            if (getComputedStyle(parent).position === "static") parent.style.position = "relative";
            parent.appendChild(el);
          }
        }
        return this.gl;
      }

      canUseLayer() {
        const r = Scratch.renderer;
        return !!(r && r.exports && r.exports.Skin && typeof WebGL2RenderingContext !== "undefined" && r.gl instanceof WebGL2RenderingContext);
      }

      initGL() {
        this.procCache = new Map(); // 纹理属于旧的 WebGL 环境，换环境后要重新生成
        if (this.wantMode === "layer" && this.canUseLayer()) {
          this.mode = "layer";
          this.gl = Scratch.renderer.gl;
          this.setupLayer();
        } else {
          this.mode = "overlay";
          const c = document.createElement("canvas");
          c.className = "hard3d-layer";
          c.style.cssText = "position:absolute;pointer-events:none;z-index:1;";
          const gl = c.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true });
          if (!gl) throw new Error("浏览器不支持 WebGL2");
          c.addEventListener("webglcontextlost", (e) => e.preventDefault());
          this.canvas = c; this.gl = gl;
        }
        this.begin();
        try {
          this.prog = this.makeProgram(VS, FS);
          this.loc = {};
          const uniforms = ["uModel", "uView", "uInvView", "uProj", "uNormalMat", "uBillboard", "uUVTransform",
            "uColor", "uEmissive", "uAmbient", "uDirDir", "uDirColor", "uCamPos", "uFogColor", "uOpacity", "uShininess",
            "uSpecular", "uFogNear", "uFogFar", "uAlphaCut", "uUseTex", "uUnlit", "uFog", "uTex",
            "uPointCount", "uPointPos", "uPointColor", "uPointRange",
            "uSpotCount", "uSpotPos", "uSpotDir", "uSpotColor", "uSpotRange", "uSpotCosIn", "uSpotCosOut",
            "uSkyOn", "uSky", "uGround",
            "uShadowMap", "uShadowMat", "uShadowOn", "uRecvShadow", "uShadowStrength", "uShadowTexel", "uShadowSoft", "uShadowBias",
            "uPBR", "uMetal", "uRough", "uClearcoat", "uBump", "uEnvI", "uTone", "uExposure", "uEnvMode", "uSunDir"];
          for (const u of uniforms) this.loc[u] = this.gl.getUniformLocation(this.prog, u);
          // 阴影深度图程序：顶点着色器和主程序共用，保证物体位置完全一致
          this.depthProg = this.makeProgram(VS, DEPTH_FS);
          this.dloc = {};
          for (const u of ["uModel", "uView", "uInvView", "uProj", "uNormalMat", "uBillboard", "uUVTransform", "uUseTex", "uTex", "uAlphaCut"]) {
            this.dloc[u] = this.gl.getUniformLocation(this.depthProg, u);
          }
          // 环境背景程序 + 全屏三角形
          this.skyProg = this.makeProgram(SKY_VS, SKY_FS);
          this.sloc = {};
          for (const u of ["uInvVP", "uCamPos", "uEnvI", "uExposure", "uEnvBlur", "uTone", "uEnvMode", "uSunDir"]) this.sloc[u] = this.gl.getUniformLocation(this.skyProg, u);
          {
            const g = this.gl;
            this.skyVao = g.createVertexArray(); g.bindVertexArray(this.skyVao);
            const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b);
            g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
            g.enableVertexAttribArray(ATTR.aPos); g.vertexAttribPointer(ATTR.aPos, 2, g.FLOAT, false, 0, 0);
            g.bindVertexArray(null);
          }
          // 没开阴影时也要给 sampler2DShadow 绑一张深度贴图，否则 WebGL 会报错
          this.dummyShadow = this.makeDepthTexture(1);
        } finally { this.end(); }
      }

      // 画进 Scratch 图层：自定义皮肤 + 视频层的一个绘制对象
      setupLayer() {
        const r = Scratch.renderer;
        const Base = r.exports.Skin;
        class Hard3DSkin extends Base {
          constructor(id, renderer) {
            super(id, renderer);
            this._h3size = [480, 360];
            this._rotationCenter = [240, 180];
            this._h3tex = null;
          }
          get size() { return this._h3size; }
          getTexture() { return this._h3tex; }
          useNearest() { return false; }
        }
        const id = r._nextSkinId++;
        const skin = new Hard3DSkin(id, r);
        r._allSkins[id] = skin;
        this.skin = skin;
        this.drawableId = r.createDrawable("video");
        r.updateDrawableSkinId(this.drawableId, id);
        if (typeof r.markDrawableAsNoninteractive === "function") r.markDrawableAsNoninteractive(this.drawableId);
        this.region = { enter: () => {}, exit: () => this.restoreGL() };
        // 先建一张透明贴图，避免第一帧前显示成黑块
        this.begin();
        try { this.ensureTarget(Math.max(1, r.canvas.width), Math.max(1, r.canvas.height)); } finally { this.end(); }
      }

      // 进入 / 退出"绘制区域"：借用 Scratch 的 GL，用完把状态还原
      begin() {
        if (this.mode === "layer" && this.regionDepth++ === 0) Scratch.renderer.enterDrawRegion(this.region);
      }
      end() {
        if (this.mode === "layer" && --this.regionDepth === 0) Scratch.renderer._doExitDrawRegion();
      }
      restoreGL() {
        const gl = this.gl;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.bindVertexArray(null);
        gl.bindBuffer(gl.ARRAY_BUFFER, null);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
        gl.depthMask(true); gl.colorMask(true, true, true, true);
        gl.frontFace(gl.CCW);
        gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); // 阴影贴图占用的第 1 号纹理单元
        gl.activeTexture(gl.TEXTURE0);
      }

      // 深度贴图（带比较模式，给 sampler2DShadow 用；LINEAR 过滤 = 硬件 2×2 柔化）
      makeDepthTexture(size) {
        const gl = this.gl;
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, size === 1 ? new Uint32Array([0xffffffff]) : null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
        gl.bindTexture(gl.TEXTURE_2D, null);
        return tex;
      }
      ensureShadowMap(size) {
        const gl = this.gl, s = this.shadowMap;
        if (s && s.size === size) return s;
        if (s) { gl.deleteTexture(s.tex); gl.deleteFramebuffer(s.fbo); }
        const tex = this.makeDepthTexture(size);
        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
        gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
        this.shadowMap = { size, tex, fbo };
        return this.shadowMap;
      }

      // 光源跟随物体：返回光源当前的世界位置
      lightPos(l) {
        if (l.follow) {
          const o = this.objects.get(l.follow);
          if (o) return v3.add(this.worldPos(o), l.offset || [0, 0, 0]);
        }
        return l.pos;
      }

      // 阴影用的"光的相机"：正交投影，中心跟着相机（或指定物体），按贴图像素对齐防止阴影边缘闪烁
      shadowCamera() {
        const S = this.shadow, L = v3.norm(this.dirLight.dir);
        let center;
        const fo = S.follow && this.objects.get(S.follow);
        if (fo) center = this.worldPos(fo);
        else center = v3.add(this.cam.pos, v3.scale(this.forward(), S.range * 0.6));
        const up = Math.abs(L[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0];
        const view = m4.lookAt([0, 0, 0], L, up);
        const c = m4.point(view, center);
        const r = S.range, texel = (2 * r) / S.size;
        c[0] = Math.round(c[0] / texel) * texel; c[1] = Math.round(c[1] / texel) * texel;
        const depth = r * 4 + 30; // 让高处的物体（在阴影范围外）也能把影子投进来
        const proj = m4.ortho(c[0] - r, c[0] + r, c[1] - r, c[1] + r, -c[2] - depth, -c[2] + depth);
        return { view, proj, center, texel };
      }

      // 离屏渲染目标（可选 MSAA 多重采样抗锯齿）
      ensureTarget(w, h) {
        const gl = this.gl, t = this.target;
        if (t && t.w === w && t.h === h && t.aa === this.aa) return t;
        if (t) {
          gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo);
          if (t.msFbo) gl.deleteFramebuffer(t.msFbo);
          for (const rb of [t.colorRb, t.depthRb]) if (rb) gl.deleteRenderbuffer(rb);
        }
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        const nt = { w, h, tex, fbo, aa: this.aa, msFbo: null, colorRb: null, depthRb: null };
        if (this.aa) {
          const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) || 0);
          nt.msFbo = gl.createFramebuffer();
          gl.bindFramebuffer(gl.FRAMEBUFFER, nt.msFbo);
          nt.colorRb = gl.createRenderbuffer();
          gl.bindRenderbuffer(gl.RENDERBUFFER, nt.colorRb);
          gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, w, h);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, nt.colorRb);
          nt.depthRb = gl.createRenderbuffer();
          gl.bindRenderbuffer(gl.RENDERBUFFER, nt.depthRb);
          gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, nt.depthRb);
        } else {
          nt.depthRb = gl.createRenderbuffer();
          gl.bindRenderbuffer(gl.RENDERBUFFER, nt.depthRb);
          gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, nt.depthRb);
        }
        gl.bindRenderbuffer(gl.RENDERBUFFER, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, nt.aa ? nt.msFbo : nt.fbo);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.bindFramebuffer(gl.FRAMEBUFFER, nt.fbo);
        gl.clear(gl.COLOR_BUFFER_BIT);
        this.target = nt;
        if (this.skin) this.skin._h3tex = tex;
        return nt;
      }

      // 切换显示方式（会重建所有 GPU 资源，场景清空）
      switchMode(mode) {
        if (mode === this.wantMode && this.gl) return;
        this.destroyGL();
        this.wantMode = mode;
      }
      destroyGL() {
        if (!this.gl) return;
        if (this.mode === "layer") {
          const r = Scratch.renderer;
          try { r.destroyDrawable(this.drawableId, "video"); } catch (e) { /* ignore */ }
          try { delete r._allSkins[this.skin.id]; } catch (e) { /* ignore */ }
          r.dirty = true;
        } else if (this.canvas) {
          this.canvas.remove();
        }
        this.gl = null; this.canvas = null; this.skin = null; this.target = null; this.regionDepth = 0;
        this.shadowMap = null; this.dummyShadow = null;
        this.meshCache = {};
        for (const m of this.userMeshes.values()) m.gpuDirty = true;
        this.reset();
      }

      // 屏幕文字层（盖在舞台最上方，随舞台缩放）
      makeHud() {
        const hud = document.createElement("div");
        hud.className = "hard3d-hud";
        hud.style.cssText = "position:absolute;pointer-events:none;z-index:2;overflow:hidden;color:#fff;" +
          "font-family:system-ui,'PingFang SC','Microsoft YaHei',sans-serif;line-height:1.25;" +
          "text-shadow:0 2px 6px rgba(0,0,0,.55),0 0 2px rgba(0,0,0,.9);";
        const slot = (css) => { const d = document.createElement("div"); d.style.cssText = "position:absolute;white-space:pre-line;" + css; hud.appendChild(d); return d; };
        this.hudSlots = {
          tl: slot("left:3%;top:3%;font-weight:700;"),
          tr: slot("right:3%;top:3%;text-align:right;font-weight:700;"),
          c: slot("left:0;right:0;top:36%;text-align:center;font-size:2.3em;font-weight:800;"),
          b: slot("left:0;right:0;bottom:3.5%;text-align:center;font-size:.8em;opacity:.95;"),
          x: slot("left:50%;top:50%;transform:translate(-50%,-50%);font-weight:400;font-size:1.3em;"), // 准星
        };
        this.hud = hud;
      }

      makeProgram(vs, fs) {
        const gl = this.gl;
        const sh = (type, src) => {
          const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("着色器编译失败：" + gl.getShaderInfoLog(s));
          return s;
        };
        const p = gl.createProgram();
        gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
        for (const [n, l] of Object.entries(ATTR)) gl.bindAttribLocation(p, l, n);
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("着色器链接失败：" + gl.getProgramInfoLog(p));
        return p;
      }

      // ---------- 网格 ----------
      // g: { P, N, U, I, C? }（C 为 0..1 的 RGBA，每顶点 4 个）
      buildMesh(g, target) {
        const gl = this.ensure();
        this.begin();
        try {
          const P = g.P instanceof Float32Array ? g.P : new Float32Array(g.P);
          const I = g.I instanceof Uint32Array ? g.I : new Uint32Array(g.I);
          const vao = gl.createVertexArray();
          gl.bindVertexArray(vao);
          const buffers = [];
          const attr = (loc, data, size) => {
            const b = gl.createBuffer(); buffers.push(b);
            gl.bindBuffer(gl.ARRAY_BUFFER, b);
            gl.bufferData(gl.ARRAY_BUFFER, data instanceof Float32Array ? data : new Float32Array(data), gl.STATIC_DRAW);
            gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
          };
          attr(ATTR.aPos, P, 3);
          attr(ATTR.aNormal, g.N, 3);
          attr(ATTR.aUV, g.U && g.U.length ? g.U : new Float32Array((P.length / 3) * 2), 2);
          const hasColor = !!(g.C && g.C.length);
          if (hasColor) attr(ATTR.aColor, g.C, 4);
          gl.vertexAttribDivisor(ATTR.aInst, 1);
          gl.vertexAttribDivisor(ATTR.aInstColor, 1);
          const idx = gl.createBuffer(); buffers.push(idx);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
          gl.bindVertexArray(null);
          // 线框用的边索引
          const edges = new Set(), L = [];
          for (let k = 0; k + 2 < I.length; k += 3) for (const [a, b] of [[I[k], I[k + 1]], [I[k + 1], I[k + 2]], [I[k + 2], I[k]]]) {
            const key = a < b ? a * 4294967296 + b : b * 4294967296 + a;
            if (!edges.has(key)) { edges.add(key); L.push(a, b); }
          }
          const lines = gl.createBuffer(); buffers.push(lines);
          gl.bindBuffer(gl.ARRAY_BUFFER, lines); // 先当普通缓冲上传，绘制时再挂到 VAO
          gl.bufferData(gl.ARRAY_BUFFER, new Uint32Array(L), gl.STATIC_DRAW);
          gl.bindBuffer(gl.ARRAY_BUFFER, null);
          const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
          for (let k = 0; k < P.length; k += 3) for (let d = 0; d < 3; d++) { min[d] = Math.min(min[d], P[k + d]); max[d] = Math.max(max[d], P[k + d]); }
          if (!P.length) { min.fill(0); max.fill(0); }
          const m = target || {};
          if (target) this.freeGpu(target);
          Object.assign(m, { vao, idx, lines, buffers, count: I.length, lineCount: L.length, hasColor, P, I, min, max });
          if (m.shared === undefined) m.shared = false;
          return m;
        } finally { this.end(); }
      }

      freeGpu(m) {
        if (!m || !m.vao || !this.gl) return;
        this.begin();
        try { const gl = this.gl; gl.deleteVertexArray(m.vao); for (const b of m.buffers) gl.deleteBuffer(b); }
        finally { this.end(); }
        m.vao = null; m.buffers = [];
      }

      shapeMesh(shape) {
        if (!this.meshCache[shape]) {
          const g = {
            cube: () => Geo.cube(), sphere: () => Geo.sphere(), plane: () => Geo.plane(), quad: () => Geo.quad(),
            cylinder: () => Geo.frustum(0.5, 0.5, true), cone: () => Geo.frustum(0, 0.5, false), torus: () => Geo.torus(),
            sphereHi: () => Geo.sphere(72), torusHi: () => Geo.torus(0.35, 0.15, 120, 56), torusKnot: () => Geo.torusKnot(),
          }[shape];
          if (!g) throw new Error("未知形状 " + shape);
          this.meshCache[shape] = this.buildMesh(g());
          this.meshCache[shape].shared = true;
        }
        return this.meshCache[shape];
      }

      freeMesh(mesh) {
        if (!mesh || mesh.shared) return;
        for (const o of this.objects.values()) if (o.mesh === mesh) return;
        this.freeGpu(mesh);
      }

      // 列表网格：CPU 数据 + 稳定的网格对象（重建时原地替换 GPU 部分）
      userMesh(name) {
        let m = this.userMeshes.get(name);
        if (!m) { m = { name, shared: true, data: { P: [], I: null, C: null, U: null }, gpuDirty: true, P: new Float32Array(0), I: new Uint32Array(0), min: [0, 0, 0], max: [0, 0, 0] }; this.userMeshes.set(name, m); }
        return m;
      }
      syncUserMesh(m) {
        if (!m.gpuDirty) return;
        const d = m.data, vcount = Math.floor(d.P.length / 3);
        let I = d.I && d.I.length ? d.I.filter((i) => i >= 0 && i < vcount) : Array.from({ length: vcount - (vcount % 3) }, (_, i) => i);
        I = I.slice(0, I.length - (I.length % 3));
        // 自动法线（按面平均）
        const N = new Float32Array(vcount * 3);
        for (let k = 0; k < I.length; k += 3) {
          const [a, b, c] = [I[k], I[k + 1], I[k + 2]].map((q) => [d.P[q * 3], d.P[q * 3 + 1], d.P[q * 3 + 2]]);
          const fn = v3.cross(v3.sub(b, a), v3.sub(c, a));
          for (const q of [I[k], I[k + 1], I[k + 2]]) for (let j = 0; j < 3; j++) N[q * 3 + j] += fn[j];
        }
        for (let q = 0; q < N.length; q += 3) { const n = v3.norm([N[q], N[q + 1], N[q + 2]]); N[q] = n[0]; N[q + 1] = n[1]; N[q + 2] = n[2]; }
        const C = d.C && d.C.length >= vcount * 4 ? d.C.slice(0, vcount * 4) : null;
        const U = d.U && d.U.length >= vcount * 2 ? d.U.slice(0, vcount * 2) : null;
        this.buildMesh({ P: new Float32Array(d.P.slice(0, vcount * 3)), N, U, C, I: new Uint32Array(I) }, m);
        m.gpuDirty = false;
      }

      // ---------- 物体 ----------
      newObject(name, mesh) {
        const old = this.objects.get(name);
        const o = Object.assign(defaultMat(), {
          name, mesh, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], visible: true, parent: "", inst: null,
        });
        this.objects.set(name, o);
        if (old) { this.freeMesh(old.mesh); this.freeInstances(old); }
        this.dirty = true;
        return o;
      }

      get(name) { return this.objects.get(str(name)); }

      worldMatrix(o, depth = 0) {
        const local = m4.trs(o.pos, o.rot, o.scale);
        if (!o.parent || depth > 32) return local;
        const p = this.objects.get(o.parent);
        return p ? m4.mul(this.worldMatrix(p, depth + 1), local) : local;
      }

      // ---------- 实例化 ----------
      setInstances(o, pos /* Float32Array 4n */, col /* Float32Array 4n | null */) {
        const gl = this.ensure();
        this.begin();
        try {
          if (!o.inst) o.inst = { posBuf: gl.createBuffer(), colBuf: null, count: 0, pos: null, col: null };
          o.inst.pos = pos; o.inst.count = pos.length / 4;
          gl.bindBuffer(gl.ARRAY_BUFFER, o.inst.posBuf);
          gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
          if (col !== undefined) {
            if (col && !o.inst.colBuf) o.inst.colBuf = gl.createBuffer();
            o.inst.col = col;
            if (col) { gl.bindBuffer(gl.ARRAY_BUFFER, o.inst.colBuf); gl.bufferData(gl.ARRAY_BUFFER, col, gl.DYNAMIC_DRAW); }
          }
          if (o.inst.col && o.inst.col.length / 4 !== o.inst.count) o.inst.col = null; // 数量不匹配则不用颜色
          gl.bindBuffer(gl.ARRAY_BUFFER, null);
        } finally { this.end(); }
        this.dirty = true;
      }
      freeInstances(o) {
        if (!o.inst || !this.gl) { if (o) o.inst = null; return; }
        this.begin();
        try { this.gl.deleteBuffer(o.inst.posBuf); if (o.inst.colBuf) this.gl.deleteBuffer(o.inst.colBuf); } finally { this.end(); }
        o.inst = null;
      }

      // ---------- 相机 ----------
      forward() {
        const y = this.cam.yaw * DEG, p = this.cam.pitch * DEG;
        return [Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)];
      }
      right() { const y = this.cam.yaw * DEG; return [Math.cos(y), 0, Math.sin(y)]; }
      aspect() { return stageW() / stageH(); }
      viewMatrix() { return m4.lookAt(this.cam.pos, v3.add(this.cam.pos, this.forward()), [0, 1, 0]); }
      projMatrix() { return m4.perspective(this.cam.fov * DEG, this.aspect(), this.cam.near, this.cam.far); }
      lookAt(t) {
        const d = v3.sub(t, this.cam.pos), l = v3.len(d);
        if (l < 1e-9) return;
        this.cam.yaw = Math.atan2(d[0], -d[2]) / DEG;
        this.cam.pitch = Math.max(-89.9, Math.min(89.9, Math.asin(d[1] / l) / DEG));
        this.dirty = true;
      }

      // ---------- 尺寸同步 ----------
      syncSize() {
        const rc = Scratch.renderer.canvas;
        const w = rc.clientWidth, h = rc.clientHeight;
        if (!w || !h) return false;
        const place = (el) => {
          const s = el.style;
          s.left = rc.offsetLeft + "px"; s.top = rc.offsetTop + "px"; s.width = w + "px"; s.height = h + "px";
        };
        if (this.hud) { place(this.hud); this.hud.style.fontSize = Math.max(7, (h / 17) * (this.hudScale || 1)) + "px"; }
        if (this.mode === "overlay" && this.canvas) {
          place(this.canvas);
          this.canvas.style.display = this.visible ? "block" : "none";
          const dpr = window.devicePixelRatio || 1;
          const pw = Math.max(1, Math.round(w * dpr * this.resScale)), ph = Math.max(1, Math.round(h * dpr * this.resScale));
          if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph; }
        }
        return true;
      }

      // ---------- 绘制 ----------
      render() {
        const gl = this.ensure();
        if (!this.syncSize()) return;
        const r = Scratch.renderer;
        if (this.mode === "layer") {
          r.updateDrawableVisible(this.drawableId, this.visible);
          if (!this.visible) { r.dirty = true; return; }
          const sz = this.skin._h3size;
          if (sz[0] !== stageW() || sz[1] !== stageH()) {
            this.skin._h3size = [stageW(), stageH()];
            this.skin._rotationCenter = [stageW() / 2, stageH() / 2];
            this.skin.emitWasAltered();
          }
        } else if (!this.visible) return;
        this.begin();
        try {
          let w, h;
          if (this.mode === "layer") {
            w = Math.max(1, Math.round(r.canvas.width * this.resScale));
            h = Math.max(1, Math.round(r.canvas.height * this.resScale));
            const t = this.ensureTarget(w, h);
            gl.bindFramebuffer(gl.FRAMEBUFFER, t.aa ? t.msFbo : t.fbo);
          } else {
            w = this.canvas.width; h = this.canvas.height;
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          }
          this.drawScene(w, h);
          if (this.mode === "layer" && this.target.aa) {
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.target.msFbo);
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.target.fbo);
            gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
          }
        } finally { this.end(); }
        if (this.mode === "layer") r.dirty = true;
        this.dirty = false;
      }

      drawScene(w, h) {
        const gl = this.gl, L = this.loc;
        const flip = this.mode === "layer"; // 离屏贴图在 Scratch 里是上下颠倒采样的
        const view = this.viewMatrix(), proj = this.projMatrix();
        if (flip) for (const i of [1, 5, 9, 13]) proj[i] = -proj[i];

        // 先把要画的物体分好类（阴影和正式绘制共用）
        const opaque = [], transparent = [], onTop = [];
        for (const o of this.objects.values()) {
          if (!this.isVisible(o)) continue;
          if (o.mesh && o.mesh.gpuDirty) this.syncUserMesh(o.mesh);
          if (!o.mesh || !o.mesh.vao || !o.mesh.count) continue;
          const world = this.worldMatrix(o);
          const item = { o, mesh: o.mesh, world };
          if (o.onTop) onTop.push(item);
          else if (o.opacity < 1 || o.blend !== "normal" || (o.texture && o.texture.hasAlpha && o.alphaCut <= 0)) {
            item.depth = m4.point(view, [world[12], world[13], world[14]])[2]; transparent.push(item);
          } else opaque.push(item);
        }

        // 第一步：从方向光的角度画一张深度图（阴影贴图）
        let shadowCam = null;
        const dirOn = this.dirLight.color[0] + this.dirLight.color[1] + this.dirLight.color[2] > 0;
        if (this.shadow.on && dirOn) {
          const mainFbo = gl.getParameter(gl.FRAMEBUFFER_BINDING);
          shadowCam = this.renderShadowMap(opaque, transparent);
          gl.bindFramebuffer(gl.FRAMEBUFFER, mainFbo);
        }

        // 第二步：正式绘制
        gl.viewport(0, 0, w, h);
        gl.disable(gl.SCISSOR_TEST);
        gl.colorMask(true, true, true, true);
        const a = this.bg[3];
        gl.clearColor(this.bg[0] * a, this.bg[1] * a, this.bg[2] * a, a);
        gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const sunDir = v3.scale(v3.norm(this.dirLight.dir), -1);
        if (this.env.bg && this.env.mode > 0) {
          const SL = this.sloc;
          gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(false);
          gl.useProgram(this.skyProg);
          gl.uniformMatrix4fv(SL.uInvVP, false, m4.invert(m4.mul(proj, view)));
          gl.uniform3fv(SL.uCamPos, this.cam.pos);
          gl.uniform1f(SL.uEnvI, this.env.i); gl.uniform1f(SL.uExposure, this.tone.exp); gl.uniform1f(SL.uEnvBlur, 0);
          gl.uniform1i(SL.uTone, this.tone.on ? 1 : 0); gl.uniform1i(SL.uEnvMode, this.env.mode); gl.uniform3fv(SL.uSunDir, sunDir);
          gl.bindVertexArray(this.skyVao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
          gl.depthMask(true);
        }
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD);
        gl.frontFace(flip ? gl.CW : gl.CCW);
        gl.useProgram(this.prog);
        gl.uniform1i(L.uEnvMode, this.env.mode); gl.uniform1f(L.uEnvI, this.env.i); gl.uniform3fv(L.uSunDir, sunDir);
        gl.uniform1i(L.uTone, this.tone.on ? 1 : 0); gl.uniform1f(L.uExposure, this.tone.exp);
        gl.uniformMatrix4fv(L.uView, false, view); gl.uniformMatrix4fv(L.uInvView, false, m4.invert(view));
        gl.uniformMatrix4fv(L.uProj, false, proj);
        gl.uniform3fv(L.uCamPos, this.cam.pos);
        gl.uniform3fv(L.uAmbient, this.ambient);
        gl.uniform3fv(L.uDirDir, v3.norm(this.dirLight.dir)); gl.uniform3fv(L.uDirColor, this.dirLight.color);
        const pts = [...this.points.values()].slice(0, 8);
        gl.uniform1i(L.uPointCount, pts.length);
        if (pts.length) {
          gl.uniform3fv(L.uPointPos, new Float32Array(pts.flatMap((p) => this.lightPos(p))));
          gl.uniform3fv(L.uPointColor, new Float32Array(pts.flatMap((p) => p.color)));
          gl.uniform1fv(L.uPointRange, new Float32Array(pts.map((p) => Math.max(p.range, 0.0001))));
        }
        const spots = [...this.spots.values()].slice(0, 4);
        gl.uniform1i(L.uSpotCount, spots.length);
        if (spots.length) {
          gl.uniform3fv(L.uSpotPos, new Float32Array(spots.flatMap((s) => this.lightPos(s))));
          gl.uniform3fv(L.uSpotDir, new Float32Array(spots.flatMap((s) => v3.norm(s.dir))));
          gl.uniform3fv(L.uSpotColor, new Float32Array(spots.flatMap((s) => s.color)));
          gl.uniform1fv(L.uSpotRange, new Float32Array(spots.map((s) => Math.max(s.range, 0.0001))));
          gl.uniform1fv(L.uSpotCosIn, new Float32Array(spots.map((s) => s.cosIn)));
          gl.uniform1fv(L.uSpotCosOut, new Float32Array(spots.map((s) => s.cosOut)));
        }
        gl.uniform1i(L.uSkyOn, this.sky.on ? 1 : 0);
        gl.uniform3fv(L.uSky, this.sky.sky); gl.uniform3fv(L.uGround, this.sky.ground);
        gl.uniform1i(L.uFog, this.fog.on ? 1 : 0); gl.uniform3fv(L.uFogColor, this.fog.color);
        gl.uniform1f(L.uFogNear, this.fog.near); gl.uniform1f(L.uFogFar, this.fog.far);
        gl.uniform1i(L.uTex, 0);
        // 阴影贴图放在 1 号纹理单元
        gl.uniform1i(L.uShadowMap, 1);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, shadowCam ? this.shadowMap.tex : this.dummyShadow);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(L.uShadowOn, shadowCam ? 1 : 0);
        if (shadowCam) {
          gl.uniformMatrix4fv(L.uShadowMat, false, m4.mul(shadowCam.proj, shadowCam.view));
          gl.uniform1f(L.uShadowStrength, this.shadow.strength);
          gl.uniform1f(L.uShadowTexel, 1 / this.shadow.size);
          gl.uniform1f(L.uShadowSoft, this.shadow.soft);
          gl.uniform1f(L.uShadowBias, shadowCam.texel * 1.2);
        }

        gl.depthMask(true);
        for (const it of opaque) this.drawItem(it);
        gl.depthMask(false);
        transparent.sort((p, q) => p.depth - q.depth);
        for (const it of transparent) this.drawItem(it);
        gl.depthMask(true);
        if (onTop.length) {
          gl.clear(gl.DEPTH_BUFFER_BIT);
          for (const it of onTop) this.drawItem(it);
        }
        gl.disable(gl.CULL_FACE);
      }

      isVisible(o) {
        let cur = o, n = 0;
        while (cur && n++ < 33) { if (!cur.visible) return false; cur = cur.parent ? this.objects.get(cur.parent) : null; }
        return true;
      }

      // 画阴影深度图：只画会投影的物体（无光照、线框、总是面向相机的物体不投影）
      renderShadowMap(opaque, transparent) {
        const gl = this.gl, D = this.dloc, S = this.shadow;
        const sm = this.ensureShadowMap(S.size);
        const cam = this.shadowCamera();
        gl.bindFramebuffer(gl.FRAMEBUFFER, sm.fbo);
        gl.viewport(0, 0, sm.size, sm.size);
        gl.disable(gl.SCISSOR_TEST);
        gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
        gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
        gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3.0);
        gl.useProgram(this.depthProg);
        gl.uniformMatrix4fv(D.uView, false, cam.view);
        gl.uniformMatrix4fv(D.uInvView, false, m4.invert(cam.view));
        gl.uniformMatrix4fv(D.uProj, false, cam.proj);
        gl.uniform1i(D.uTex, 0);
        const casts = (it) => it.o.castShadow !== false && !it.o.unlit && !it.o.wireframe && !it.o.billboard;
        for (const it of opaque) if (casts(it)) this.drawDepthItem(it);
        for (const it of transparent) if (casts(it) && it.o.opacity >= 0.5 && it.o.blend === "normal") this.drawDepthItem(it);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.enable(gl.BLEND);
        return cam;
      }
      drawDepthItem({ o, mesh, world }) {
        const gl = this.gl, D = this.dloc;
        gl.uniformMatrix4fv(D.uModel, false, world);
        gl.uniform1i(D.uBillboard, 0);
        gl.uniform4fv(D.uUVTransform, o.uv || [1, 1, 0, 0]);
        const tex = o.texture && o.texture.tex;
        gl.uniform1i(D.uUseTex, tex ? 1 : 0);
        gl.uniform1f(D.uAlphaCut, o.alphaCut || 0);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex || null);
        this.drawGeom(o, mesh, false);
      }

      // 画一个网格：it = { o: 材质（物体或区块）, mesh, world }
      drawItem({ o, mesh, world }) {
        const gl = this.gl, L = this.loc;
        gl.uniform1i(L.uRecvShadow, o.recvShadow !== false ? 1 : 0);
        gl.uniformMatrix4fv(L.uModel, false, world);
        gl.uniformMatrix3fv(L.uNormalMat, false, m4.normalMat(world));
        gl.uniform3fv(L.uColor, o.color); gl.uniform3fv(L.uEmissive, o.emissive);
        gl.uniform1f(L.uOpacity, o.opacity); gl.uniform1f(L.uShininess, Math.max(1, o.shininess)); gl.uniform1f(L.uSpecular, o.specular);
        gl.uniform1i(L.uUnlit, o.unlit || o.wireframe ? 1 : 0);
        gl.uniform1i(L.uPBR, o.pbr ? 1 : 0);
        gl.uniform1f(L.uMetal, o.metal || 0); gl.uniform1f(L.uRough, o.rough === undefined ? 0.5 : o.rough);
        gl.uniform1f(L.uClearcoat, o.clearcoat || 0); gl.uniform1f(L.uBump, o.bump || 0);
        gl.uniform1f(L.uAlphaCut, o.alphaCut || 0);
        gl.uniform1i(L.uBillboard, o.billboard ? 1 : 0);
        gl.uniform4fv(L.uUVTransform, o.uv || [1, 1, 0, 0]);
        const tex = o.texture && o.texture.tex;
        gl.uniform1i(L.uUseTex, tex ? 1 : 0);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex || null);
        if (o.cull && !o.billboard) gl.enable(gl.CULL_FACE); else gl.disable(gl.CULL_FACE);
        switch (o.blend) {
          case "add": gl.blendFunc(gl.ONE, gl.ONE); break;
          case "multiply": gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA); break;
          default: gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        }
        this.drawGeom(o, mesh, o.wireframe);
      }

      // 绑定网格和实例数据并发出绘制命令（正式绘制和阴影深度图共用）
      drawGeom(o, mesh, wireframe) {
        const gl = this.gl;
        gl.bindVertexArray(mesh.vao);
        if (!mesh.hasColor) gl.vertexAttrib4f(ATTR.aColor, 1, 1, 1, 1);
        const inst = o.inst && o.inst.count > 0 ? o.inst : null;
        if (inst) {
          gl.bindBuffer(gl.ARRAY_BUFFER, inst.posBuf);
          gl.enableVertexAttribArray(ATTR.aInst); gl.vertexAttribPointer(ATTR.aInst, 4, gl.FLOAT, false, 0, 0);
          if (inst.col) {
            gl.bindBuffer(gl.ARRAY_BUFFER, inst.colBuf);
            gl.enableVertexAttribArray(ATTR.aInstColor); gl.vertexAttribPointer(ATTR.aInstColor, 4, gl.FLOAT, false, 0, 0);
          } else { gl.disableVertexAttribArray(ATTR.aInstColor); gl.vertexAttrib4f(ATTR.aInstColor, 1, 1, 1, 1); }
        } else {
          gl.disableVertexAttribArray(ATTR.aInst); gl.vertexAttrib4f(ATTR.aInst, 0, 0, 0, 1);
          gl.disableVertexAttribArray(ATTR.aInstColor); gl.vertexAttrib4f(ATTR.aInstColor, 1, 1, 1, 1);
        }
        if (wireframe) {
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.lines);
          if (inst) gl.drawElementsInstanced(gl.LINES, mesh.lineCount, gl.UNSIGNED_INT, 0, inst.count);
          else gl.drawElements(gl.LINES, mesh.lineCount, gl.UNSIGNED_INT, 0);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idx);
        } else if (inst) gl.drawElementsInstanced(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, 0, inst.count);
        else gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, 0);
        gl.bindVertexArray(null);
      }

      // ---------- 贴图 ----------
      // source: Image / Canvas；opts: { nearest, repeat }
      makeTexture(source, opts = {}) {
        const gl = this.ensure();
        this.begin();
        try {
          const tex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
          const t = { tex, w: source.width, h: source.height, hasAlpha: opts.hasAlpha !== false, nearest: !!opts.nearest, repeat: opts.repeat !== false, mip: !opts.noMip };
          this.applyTexParams(t);
          return t;
        } finally { this.end(); }
      }
      applyTexParams(t) {
        const gl = this.gl;
        this.begin();
        try {
          gl.bindTexture(gl.TEXTURE_2D, t.tex);
          const wrap = t.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, t.nearest ? gl.NEAREST : gl.LINEAR);
          if (t.mip) {
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, t.nearest ? gl.NEAREST_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_LINEAR);
            if (this.aniso === undefined) this.aniso = gl.getExtension("EXT_texture_filter_anisotropic");
            if (this.aniso && !t.nearest) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
          } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, t.nearest ? gl.NEAREST : gl.LINEAR);
        } finally { this.end(); }
      }
      procTexture(kind, c1, c2, scale) {
        const key = [kind, ...c1, ...c2, scale].map((x) => (typeof x === "number" ? x.toFixed(3) : x)).join(",");
        this.procCache = this.procCache || new Map();
        const hit = this.procCache.get(key);
        if (hit && hit.tex) return hit;
        const t = this.makeTexture(makeProcCanvas(kind, c1, c2, scale), { hasAlpha: false, repeat: true });
        t.keep = true; // 缓存里的纹理不随物体删除而释放
        this.procCache.set(key, t);
        return t;
      }
      loadTexture(src, crossOrigin) {
        return new Promise((resolve, reject) => {
          const img = new Image();
          if (crossOrigin) img.crossOrigin = "anonymous";
          img.onload = () => {
            let source = img;
            if (/\.svg|image\/svg/i.test(src) || !img.naturalWidth) {
              const cv = document.createElement("canvas");
              cv.width = img.naturalWidth || img.width || 256; cv.height = img.naturalHeight || img.height || 256;
              cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); source = cv;
            }
            try { resolve(this.makeTexture(source, { hasAlpha: /png|svg|gif|webp/i.test(src.slice(0, 40)) })); } catch (e) { reject(e); }
          };
          img.onerror = () => reject(new Error("图片加载失败"));
          img.src = src;
        });
      }
      freeTexture(t) {
        if (!t || !t.tex || !this.gl || t.keep) return;
        for (const o of this.objects.values()) if (o.texture === t) return;
        this.begin(); try { this.gl.deleteTexture(t.tex); } finally { this.end(); }
      }

      // ---------- 射线 ----------
      // opts.skip(o) 返回 true 的物体不参与检测；opts.keep = true 时不改「上次命中点」
      raycast(origin, dir, opts = {}) {
        let best = null;
        for (const o of this.objects.values()) {
          if (!this.isVisible(o) || !o.mesh || o.noPick) continue;
          if (opts.skip && opts.skip(o)) continue;
          const world = this.worldMatrix(o), inv = m4.invert(world);
          const lo = m4.point(inv, origin), ld = m4.dir(inv, dir);
          if (!o.mesh.P || !o.mesh.P.length) continue;
          const { P, I, min, max } = o.mesh;
          if (o.inst && o.inst.count > 0) {
            // 实例：按每个实例的包围盒检测
            const ip = o.inst.pos;
            for (let k = 0; k < o.inst.count; k++) {
              const s = ip[k * 4 + 3], off = [ip[k * 4], ip[k * 4 + 1], ip[k * 4 + 2]];
              const bmin = [0, 1, 2].map((d) => min[d] * s + off[d]), bmax = [0, 1, 2].map((d) => max[d] * s + off[d]);
              const t = rayBoxT(lo, ld, bmin, bmax);
              if (t === null) continue;
              const hit = m4.point(world, v3.add(lo, v3.scale(ld, t)));
              const dist = v3.len(v3.sub(hit, origin));
              if (!best || dist < best.dist) best = { name: o.name, dist, hit, instance: k + 1 };
            }
            continue;
          }
          if (!rayBox(lo, ld, min, max)) continue;
          for (let k = 0; k + 2 < I.length; k += 3) {
            const t = rayTri(lo, ld, P, I[k], I[k + 1], I[k + 2]);
            if (t !== null && t > 0) {
              const hit = m4.point(world, v3.add(lo, v3.scale(ld, t)));
              const dist = v3.len(v3.sub(hit, origin));
              if (!best || dist < best.dist) best = { name: o.name, dist, hit, instance: 0 };
            }
          }
        }
        if (best && !opts.keep) { this.lastHit = best.hit; this.lastInstance = best.instance; }
        return best;
      }

      // name 是不是 root 自己或它的子孙物体
      inFamily(o, root) {
        let cur = o, n = 0;
        while (cur && n++ < 64) { if (cur.name === root) return true; cur = cur.parent ? this.objects.get(cur.parent) : null; }
        return false;
      }
      // 物体包围盒中心（世界坐标）
      centerOf(o) {
        if (!o.mesh || !o.mesh.min) return this.worldPos(o);
        const { lo, hi } = this.worldAABB(o);
        return [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      }
      // 从 a 到 b 的直线有没有被物体挡住（skip 里的物体不算）
      blocked(a, b, skip) {
        const d = v3.sub(b, a), dist = v3.len(d);
        if (dist < 1e-6) return false;
        const dir = v3.scale(d, 1 / dist);
        const hit = this.raycast(a, dir, { skip, keep: true });
        return !!(hit && hit.dist < dist - 1e-3);
      }

      mouseRay() {
        const mouse = runtime.ioDevices.mouse;
        const locked = Mouse.isLocked();
        const nx = locked ? 0 : mouse.getScratchX() / (stageW() / 2);
        const ny = locked ? 0 : mouse.getScratchY() / (stageH() / 2);
        const inv = m4.invert(m4.mul(this.projMatrix(), this.viewMatrix()));
        const a = m4.point(inv, [nx, ny, -1]), b = m4.point(inv, [nx, ny, 1]);
        return { origin: a, dir: v3.norm(v3.sub(b, a)) };
      }

      worldAABB(o) {
        const w = this.worldMatrix(o), { min, max } = o.mesh;
        const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (let k = 0; k < 8; k++) {
          const p = m4.point(w, [k & 1 ? max[0] : min[0], k & 2 ? max[1] : min[1], k & 4 ? max[2] : min[2]]);
          for (let d = 0; d < 3; d++) { lo[d] = Math.min(lo[d], p[d]); hi[d] = Math.max(hi[d], p[d]); }
        }
        return { lo, hi };
      }

      worldPos(o) { const w = this.worldMatrix(o); return [w[12], w[13], w[14]]; }
    }

    function rayBoxT(o, d, min, max) {
      let t0 = -Infinity, t1 = Infinity;
      for (let k = 0; k < 3; k++) {
        if (Math.abs(d[k]) < 1e-12) { if (o[k] < min[k] - 1e-6 || o[k] > max[k] + 1e-6) return null; continue; }
        let a = (min[k] - o[k]) / d[k], b = (max[k] - o[k]) / d[k];
        if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b);
        if (t0 > t1 + 1e-9) return null;
      }
      if (t1 < 0) return null;
      return t0 >= 0 ? t0 : t1;
    }
    function rayBox(o, d, min, max) { return rayBoxT(o, d, min, max) !== null; }

    function rayTri(o, d, P, i0, i1, i2) {
      const a = [P[i0 * 3], P[i0 * 3 + 1], P[i0 * 3 + 2]];
      const e1 = [P[i1 * 3] - a[0], P[i1 * 3 + 1] - a[1], P[i1 * 3 + 2] - a[2]];
      const e2 = [P[i2 * 3] - a[0], P[i2 * 3 + 1] - a[1], P[i2 * 3 + 2] - a[2]];
      const p = v3.cross(d, e2), det = v3.dot(e1, p);
      if (Math.abs(det) < 1e-12) return null;
      const inv = 1 / det, s = v3.sub(o, a), u = v3.dot(s, p) * inv;
      if (u < 0 || u > 1) return null;
      const q = v3.cross(s, e1), v = v3.dot(d, q) * inv;
      if (v < 0 || u + v > 1) return null;
      return v3.dot(e2, q) * inv;
    }

    // ========================= 鼠标锁定 / 移动量 / 按键 =========================
    const Mouse = {
      dx: 0, dy: 0, frameDX: 0, frameDY: 0,
      down: [false, false, false], pressed: [0, 0, 0], framePressed: [false, false, false],
      installed: false,
      canvas() { return Scratch.renderer && Scratch.renderer.canvas; },
      isLocked() { const c = this.canvas(); return !!c && document.pointerLockElement === c; },
      install() {
        if (this.installed || typeof document === "undefined" || !document.addEventListener) return;
        this.installed = true;
        document.addEventListener("mousemove", (e) => { if (this.isLocked()) { this.dx += e.movementX || 0; this.dy += e.movementY || 0; } });
        const onStage = (e) => this.isLocked() || (this.canvas() && e.target === this.canvas());
        document.addEventListener("mousedown", (e) => { if (e.button < 3 && onStage(e)) { this.down[e.button] = true; this.pressed[e.button]++; } }, true);
        document.addEventListener("mouseup", (e) => { if (e.button < 3) this.down[e.button] = false; }, true);
        document.addEventListener("contextmenu", (e) => { if (onStage(e)) e.preventDefault(); }, true);
        document.addEventListener("pointerlockchange", () => { if (!this.isLocked()) this.down = [false, false, false]; });
      },
      frame() {
        this.frameDX = this.dx; this.frameDY = this.dy; this.dx = 0; this.dy = 0;
        for (let i = 0; i < 3; i++) { this.framePressed[i] = this.pressed[i] > 0; this.pressed[i] = 0; }
      },
      lock() { this.install(); const c = this.canvas(); if (c && c.requestPointerLock && !this.isLocked()) { try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* 需要用户点击后才能锁定 */ } } },
      unlock() { if (this.isLocked() && document.exitPointerLock) document.exitPointerLock(); },
    };
    Mouse.install();
    runtime.on("BEFORE_EXECUTE", () => Mouse.frame());

    const E = new Engine();
    runtime.on("AFTER_EXECUTE", () => {
      if (E.autoRender && E.gl) {
        try { E.render(); } catch (e) { console.error("[困难3D]", e); }
      }
    });

    // ========================= 物理（cannon-es） =========================
    // 旋转约定与渲染一致：R = Ry * Rx * Rz（YXZ），角度为度
    const quatMul = (a, b) => [
      a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
      a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
      a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
      a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
    ];
    function eulerToQuat(r) {
      const h = (d) => (d * DEG) / 2;
      const qx = [Math.sin(h(r[0])), 0, 0, Math.cos(h(r[0]))];
      const qy = [0, Math.sin(h(r[1])), 0, Math.cos(h(r[1]))];
      const qz = [0, 0, Math.sin(h(r[2])), Math.cos(h(r[2]))];
      return quatMul(quatMul(qy, qx), qz);
    }
    // m11..m33：行列下标（行主序）
    function rotToEuler(m11, m12, m13, m21, m22, m23, m31, m33) {
      const x = Math.asin(-Math.max(-1, Math.min(1, m23)));
      let y, z;
      if (Math.abs(m23) < 0.9999999) { y = Math.atan2(m13, m33); z = Math.atan2(m21, m22); }
      else { y = Math.atan2(-m31, m11); z = 0; }
      return [x / DEG, y / DEG, z / DEG].map((v) => Math.round(v * 1e4) / 1e4 + 0);
    }
    function quatToEuler(q) {
      const [x, y, z, w] = q;
      return rotToEuler(
        1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
        2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
        2 * (x * z - y * w), 1 - 2 * (x * x + y * y)
      );
    }
    function matToEuler(m) {
      const sx = Math.hypot(m[0], m[1], m[2]) || 1, sy = Math.hypot(m[4], m[5], m[6]) || 1, sz = Math.hypot(m[8], m[9], m[10]) || 1;
      return rotToEuler(m[0] / sx, m[4] / sy, m[8] / sz, m[1] / sx, m[5] / sy, m[9] / sz, m[2] / sx, m[10] / sz);
    }

    const BODY_TYPE = { dynamic: CANNON.Body.DYNAMIC, static: CANNON.Body.STATIC, kinematic: CANNON.Body.KINEMATIC };

    const Phys = {
      world: null, joints: new Map(), springs: new Map(),
      auto: true, paused: false, timeScale: 1, last: 0,
      touching: new Map(), grounded: new Set(),

      reset() {
        for (const o of E.objects.values()) o.body = null;
        // 允许休眠：静止约 1 秒后冻结，防止高堆叠缓慢蠕动散架；被撞到会自动唤醒
        const w = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0), allowSleep: true });
        w.broadphase = new CANNON.SAPBroadphase(w);
        // 同一对物体的多个接触点只算一份摩擦，否则盒子贴地时摩擦会成倍放大
        w.narrowphase.enableFrictionReduction = true;
        // 求解迭代加倍：高堆叠更稳，不会自己慢慢晃散
        w.solver.iterations = 20;
        this.world = w;
        this.setGravity(0, -9.82, 0);
        w.defaultContactMaterial.friction = 0.3;
        w.defaultContactMaterial.restitution = 0.1;
        w.addEventListener("postStep", () => { for (const s of this.springs.values()) s.applyForce(); });
        this.world = w;
        this.joints.clear(); this.springs.clear(); this.touching.clear(); this.grounded.clear();
        this.last = 0; this.paused = false;
      },

      ensureWorld() { if (!this.world) this.reset(); this.paused = false; return this.world; },

      // cannon-es 的求解器把摩擦上限当作每步冲量使用（没乘步长），
      // 这里让摩擦用的"重力"乘上固定步长，使摩擦力符合 库仑摩擦 μ·N
      setGravity(x, y, z) {
        this.world.gravity.set(x, y, z);
        this.world.frictionGravity = new CANNON.Vec3(x / 60, y / 60, z / 60);
      },

      makeShape(o, kind) {
        const s = o.scale.map(Math.abs), { min, max } = o.mesh;
        const half = [0, 1, 2].map((d) => Math.max(0.005, ((max[d] - min[d]) / 2) * s[d]));
        const center = new CANNON.Vec3(...[0, 1, 2].map((d) => ((max[d] + min[d]) / 2) * s[d]));
        if (kind === "auto") kind = { sphere: "sphere", sphereHi: "sphere", cylinder: "cylinder", cone: "cone" }[o.kind] || "box";
        const r = Math.max(half[0], half[2]), h = half[1] * 2;
        switch (kind) {
          case "sphere": { const R = Math.max(...half); return { shape: new CANNON.Sphere(R), center, volume: (4 / 3) * Math.PI * R ** 3 }; }
          case "cylinder": return { shape: new CANNON.Cylinder(r, r, h, 16), center, volume: Math.PI * r * r * h };
          // 碰撞体用截顶圆锥（顶半径 15%）：尖顶几乎退化的面会让 cannon 的接触计算抖动
          case "cone": return { shape: new CANNON.Cylinder(r * 0.15, r, h, 16), center, volume: (Math.PI * r * r * h) / 3 };
          default: return { shape: new CANNON.Box(new CANNON.Vec3(...half)), center, volume: 8 * half[0] * half[1] * half[2] };
        }
      },

      enable(o, kind, type) {
        const w = this.ensureWorld();
        const keepVel = o.body ? { v: o.body.velocity.clone(), av: o.body.angularVelocity.clone() } : null;
        this.disable(o, true);
        // 物理物体使用世界坐标：如果有父物体，先脱离并保留当前世界姿态
        if (o.parent) {
          const m = E.worldMatrix(o);
          o.pos = [m[12], m[13], m[14]]; o.rot = matToEuler(m); o.parent = "";
        }
        const def = o.physDef || (o.physDef = { density: 1, friction: 0.5, bounce: 0.2, linDamp: 0.01, angDamp: 0.05, lockRot: false });
        const { shape, center, volume } = this.makeShape(o, kind);
        const mat = new CANNON.Material();
        mat.friction = def.friction; mat.restitution = def.bounce;
        const body = new CANNON.Body({
          mass: type === "dynamic" ? Math.max(1e-4, def.density * volume) : 0,
          type: BODY_TYPE[type] ?? CANNON.Body.DYNAMIC,
          material: mat, linearDamping: def.linDamp, angularDamping: def.angDamp, fixedRotation: def.lockRot,
        });
        body.addShape(shape, center);
        // 休眠门槛放宽一点：堆叠里的轻微抖动（<0.2 m/s）也能进入休眠
        body.sleepSpeedLimit = 0.2;
        body.sleepTimeLimit = 0.6;
        body.position.set(...o.pos);
        body.quaternion.set(...eulerToQuat(o.rot));
        body.hName = o.name;
        if (keepVel) { body.velocity.copy(keepVel.v); body.angularVelocity.copy(keepVel.av); }
        w.addBody(body);
        o.body = body; o.physKind = kind; o.physType = type;
      },

      disable(o, keepJoints) {
        if (!o.body) return;
        if (!keepJoints) this.removeJointsOf(o.name);
        this.world.removeBody(o.body);
        o.body = null;
      },

      rebuild(o) { if (o.body) this.enable(o, o.physKind, o.physType); },

      pushPose(o) {
        const b = o.body; if (!b) return;
        b.position.set(...o.pos);
        b.quaternion.set(...eulerToQuat(o.rot));
        b.aabbNeedsUpdate = true;
        b.wakeUp();
      },

      removeJointsOf(name) {
        for (const [id, j] of this.joints) if (j.a === name || j.b === name) { this.world.removeConstraint(j.c); this.joints.delete(id); }
        for (const [id, s] of this.springs) if (s.a === name || s.b === name) this.springs.delete(id);
      },

      step(dt) {
        const w = this.world; if (!w) return;
        w.step(1 / 60, dt, 8);
        for (const o of E.objects.values()) {
          const b = o.body;
          if (!b || b.type === CANNON.Body.STATIC) continue;
          o.pos = [b.position.x, b.position.y, b.position.z];
          o.rot = quatToEuler([b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w]);
        }
        const prevT = this.touching, prevG = this.grounded;
        this.touching = new Map(); this.grounded = new Set();
        const link = (a, b) => { if (!this.touching.has(a)) this.touching.set(a, new Set()); this.touching.get(a).add(b); };
        for (const c of w.contacts) {
          const a = c.bi.hName, b = c.bj.hName;
          if (a === undefined || b === undefined) continue;
          link(a, b); link(b, a);
          // ni 从 bi 指向 bj：bi 在上方时 ni 朝下
          if (c.ni.y < -0.5) this.grounded.add(a);
          if (c.ni.y > 0.5) this.grounded.add(b);
        }
        // 休眠的物体不再产生接触：沿用它休眠前的接触/站立状态
        for (const b of w.bodies) {
          const n = b.hName;
          if (n === undefined || b.sleepState !== CANNON.Body.SLEEPING) continue;
          if (prevG.has(n)) this.grounded.add(n);
          for (const o of prevT.get(n) || []) { link(n, o); link(o, n); }
        }
        E.dirty = true;
      },
    };
    Phys.reset();

    runtime.on("BEFORE_EXECUTE", () => {
      const now = performance.now();
      const dt = Phys.last ? Math.min(0.1, (now - Phys.last) / 1000) : 1 / 60;
      Phys.last = now;
      if (!Phys.auto || Phys.paused || !Phys.world || Phys.world.bodies.length === 0) return;
      try { Phys.step(dt * Phys.timeScale); } catch (e) { console.error("[困难3D] 物理", e); }
    });
    runtime.on("PROJECT_STOP_ALL", () => { Phys.paused = true; });
    runtime.on("PROJECT_START", () => { Phys.paused = false; });

    // ========================= 积木 =========================
    const XYZ_ARGS = (x = 0, y = 0, z = 0) => ({
      X: { type: Scratch.ArgumentType.NUMBER, defaultValue: x },
      Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: y },
      Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: z },
    });
    // 「物体正在移动？」：用到这个积木后，每帧开始时记一次所有物体的位置
    runtime.on("BEFORE_EXECUTE", () => {
      if (!E.moveTrack) return;
      const now = new Map();
      for (const o of E.objects.values()) now.set(o.name, E.worldPos(o));
      E.movePrev = E.moveCur || now; E.moveCur = now;
    });

    const NAME = (d = "方块") => ({ type: Scratch.ArgumentType.STRING, defaultValue: d });
    const COLOR = (d = "#ffffff") => ({ type: Scratch.ArgumentType.COLOR, defaultValue: d });
    const NUMA = (d) => ({ type: Scratch.ArgumentType.NUMBER, defaultValue: d });
    const MENU = (menu, d) => ({ type: Scratch.ArgumentType.STRING, menu, defaultValue: d });
    const B = Scratch.BlockType;

    class Hard3D {
      constructor() {
        // 命令积木执行后请求重绘：Scratch 只有在"请求过重绘"时才会让循环每帧停一次，
        // 否则"重复执行"会在一帧内空转成千上万次（视角飞转、CPU 占满）
        for (const b of this.getInfo().blocks) {
          if (!b || b.blockType !== Scratch.BlockType.COMMAND) continue;
          const fn = this[b.opcode];
          this[b.opcode] = function (...args) { const r = fn.apply(this, args); runtime.requestRedraw(); return r; };
        }
      }

      getInfo() {
        return {
          id: "hard3d",
          name: "困难 3D",
          color1: "#D9480F",
          color2: "#B83D0D",
          color3: "#8F2F0A",
          blocks: [
            { blockType: B.BUTTON, text: "打开文档", func: "openDocs" },
            { blockType: B.LABEL, text: "场景" },
            { opcode: "init", blockType: B.COMMAND, text: "初始化 3D 场景" },
            { opcode: "setBackground", blockType: B.COMMAND, text: "背景色设为 [COLOR] 不透明度 [A] %", arguments: { COLOR: COLOR("#87ceeb"), A: NUMA(0) } },
            { opcode: "setAutoRender", blockType: B.COMMAND, text: "自动渲染 [ONOFF]", arguments: { ONOFF: MENU("ONOFF", "on") } },
            { opcode: "renderNow", blockType: B.COMMAND, text: "立即渲染一帧" },
            { opcode: "setLayerVisible", blockType: B.COMMAND, text: "[SHOWHIDE] 3D 图层", arguments: { SHOWHIDE: MENU("SHOWHIDE", "show") } },
            "---",
            { blockType: B.LABEL, text: "相机" },
            { opcode: "camSetPos", blockType: B.COMMAND, text: "相机位置设为 x:[X] y:[Y] z:[Z]", arguments: XYZ_ARGS(0, 1, 6) },
            { opcode: "camChangePos", blockType: B.COMMAND, text: "相机位置增加 x:[X] y:[Y] z:[Z]", arguments: XYZ_ARGS(0, 0, 0) },
            { opcode: "camMove", blockType: B.COMMAND, text: "相机向 [DIR] 移动 [N]", arguments: { DIR: MENU("CAMDIR", "forward"), N: NUMA(0.1) } },
            { opcode: "camSetRot", blockType: B.COMMAND, text: "相机朝向设为 偏航:[YAW] 俯仰:[PITCH]", arguments: { YAW: NUMA(0), PITCH: NUMA(0) } },
            { opcode: "camTurn", blockType: B.COMMAND, text: "相机转动 偏航:[YAW] 俯仰:[PITCH]", arguments: { YAW: NUMA(5), PITCH: NUMA(0) } },
            { opcode: "camLookAt", blockType: B.COMMAND, text: "相机看向 x:[X] y:[Y] z:[Z]", arguments: XYZ_ARGS(0, 0, 0) },
            { opcode: "camLookAtObj", blockType: B.COMMAND, text: "相机看向物体 [NAME]", arguments: { NAME: NAME() } },
            { opcode: "camSetFov", blockType: B.COMMAND, text: "相机视野设为 [FOV] 度", arguments: { FOV: NUMA(60) } },
            { opcode: "camGet", blockType: B.REPORTER, text: "相机 [PROP]", arguments: { PROP: MENU("CAMPROP", "x") } },
            "---",
            { blockType: B.LABEL, text: "物体" },
            { opcode: "createShape", blockType: B.COMMAND, text: "创建 [SHAPE] 命名为 [NAME]", arguments: { SHAPE: MENU("SHAPE", "cube"), NAME: NAME() } },
            { opcode: "createObj", blockType: B.COMMAND, text: "用 OBJ 模型 [OBJ] 创建物体 [NAME]", arguments: { OBJ: { type: Scratch.ArgumentType.STRING, defaultValue: "v 0 0 0\\nv 1 0 0\\nv 0 1 0\\nf 1 2 3" }, NAME: NAME("模型") } },
            { opcode: "cloneObj", blockType: B.COMMAND, text: "复制物体 [NAME] 为 [NEW]", arguments: { NAME: NAME(), NEW: NAME("方块2") } },
            { opcode: "deleteObj", blockType: B.COMMAND, text: "删除物体 [NAME]", arguments: { NAME: NAME() } },
            { opcode: "deleteAll", blockType: B.COMMAND, text: "删除所有物体" },
            { opcode: "setPos", blockType: B.COMMAND, text: "物体 [NAME] 位置设为 x:[X] y:[Y] z:[Z]", arguments: { NAME: NAME(), ...XYZ_ARGS() } },
            { opcode: "changePos", blockType: B.COMMAND, text: "物体 [NAME] 位置增加 x:[X] y:[Y] z:[Z]", arguments: { NAME: NAME(), ...XYZ_ARGS(0.1, 0, 0) } },
            { opcode: "setRot", blockType: B.COMMAND, text: "物体 [NAME] 旋转设为 x:[X] y:[Y] z:[Z]", arguments: { NAME: NAME(), ...XYZ_ARGS() } },
            { opcode: "changeRot", blockType: B.COMMAND, text: "物体 [NAME] 旋转增加 x:[X] y:[Y] z:[Z]", arguments: { NAME: NAME(), ...XYZ_ARGS(0, 3, 0) } },
            { opcode: "setScale", blockType: B.COMMAND, text: "物体 [NAME] 缩放设为 x:[X] y:[Y] z:[Z]", arguments: { NAME: NAME(), ...XYZ_ARGS(1, 1, 1) } },
            { opcode: "setParent", blockType: B.COMMAND, text: "物体 [NAME] 的父物体设为 [PARENT]", arguments: { NAME: NAME("方块2"), PARENT: NAME() } },
            { opcode: "setVisible", blockType: B.COMMAND, text: "[SHOWHIDE] 物体 [NAME]", arguments: { SHOWHIDE: MENU("SHOWHIDE", "hide"), NAME: NAME() } },
            { opcode: "getProp", blockType: B.REPORTER, text: "物体 [NAME] 的 [PROP]", arguments: { NAME: NAME(), PROP: MENU("OBJPROP", "x") } },
            { opcode: "exists", blockType: B.BOOLEAN, text: "物体 [NAME] 存在？", arguments: { NAME: NAME() } },
            { opcode: "listObjects", blockType: B.REPORTER, text: "所有物体名称" },
            "---",
            { blockType: B.LABEL, text: "材质" },
            { opcode: "setColor", blockType: B.COMMAND, text: "物体 [NAME] 颜色设为 [COLOR]", arguments: { NAME: NAME(), COLOR: COLOR("#ff8c1a") } },
            { opcode: "setOpacity", blockType: B.COMMAND, text: "物体 [NAME] 不透明度设为 [A] %", arguments: { NAME: NAME(), A: NUMA(50) } },
            { opcode: "setEmissive", blockType: B.COMMAND, text: "物体 [NAME] 自发光设为 [COLOR]", arguments: { NAME: NAME(), COLOR: COLOR("#000000") } },
            { opcode: "setShine", blockType: B.COMMAND, text: "物体 [NAME] 光泽度 [S] 高光强度 [P] %", arguments: { NAME: NAME(), S: NUMA(32), P: NUMA(40) } },
            { opcode: "setFlag", blockType: B.COMMAND, text: "物体 [NAME] [FLAG] [ONOFF]", arguments: { NAME: NAME(), FLAG: MENU("FLAG", "wireframe"), ONOFF: MENU("ONOFF", "on") } },
            { opcode: "texCostume", blockType: B.COMMAND, text: "物体 [NAME] 贴图设为角色 [SPRITE] 的造型 [COSTUME]", arguments: { NAME: NAME(), SPRITE: MENU("SPRITES", "_myself_"), COSTUME: { type: Scratch.ArgumentType.STRING, defaultValue: "1" } } },
            { opcode: "texURL", blockType: B.COMMAND, text: "物体 [NAME] 贴图设为网址 [URL]", arguments: { NAME: NAME(), URL: { type: Scratch.ArgumentType.STRING, defaultValue: "https://extensions.turbowarp.org/dango.png" } } },
            { opcode: "texClear", blockType: B.COMMAND, text: "清除物体 [NAME] 的贴图", arguments: { NAME: NAME() } },
            "---",
            { blockType: B.LABEL, text: "真实材质" },
            { opcode: "matPreset", blockType: B.COMMAND, text: "物体 [NAME] 材质预设 [PRESET]", arguments: { NAME: NAME(), PRESET: MENU("PRESET", "gold") } },
            { opcode: "setPBR", blockType: B.COMMAND, text: "物体 [NAME] 真实材质 金属度 [M] % 粗糙度 [R] %", arguments: { NAME: NAME(), M: NUMA(0), R: NUMA(40) } },
            { opcode: "setClearcoat", blockType: B.COMMAND, text: "物体 [NAME] 清漆层 [C] %", arguments: { NAME: NAME(), C: NUMA(100) } },
            { opcode: "setBump", blockType: B.COMMAND, text: "物体 [NAME] 凹凸强度 [B] %", arguments: { NAME: NAME(), B: NUMA(40) } },
            { opcode: "texProc", blockType: B.COMMAND, text: "物体 [NAME] 贴图设为程序纹理 [TEX] 颜色1 [C1] 颜色2 [C2] 花纹密度 [S]", arguments: { NAME: NAME(), TEX: MENU("PROCTEX", "marble"), C1: COLOR("#f2efe9"), C2: COLOR("#5b5f66"), S: NUMA(2) } },
            { opcode: "setPBROff", blockType: B.COMMAND, text: "物体 [NAME] 换回普通材质", arguments: { NAME: NAME() } },
            { opcode: "setEnv", blockType: B.COMMAND, text: "环境反射 [ENV] 强度 [I] % 当作背景 [ONOFF]", arguments: { ENV: MENU("ENV", "studio"), I: NUMA(100), ONOFF: MENU("ONOFF", "on") } },
            { opcode: "setTone", blockType: B.COMMAND, text: "电影级色调映射 [ONOFF] 曝光 [E] %", arguments: { ONOFF: MENU("ONOFF", "on"), E: NUMA(100) } },
            { opcode: "matGet", blockType: B.REPORTER, text: "物体 [NAME] 的 [MPROP]", arguments: { NAME: NAME(), MPROP: MENU("MPROP", "rough") } },
            { opcode: "isPBR", blockType: B.BOOLEAN, text: "物体 [A] 是真实材质？", arguments: { A: NAME() } },
            { opcode: "isMetal", blockType: B.BOOLEAN, text: "物体 [A] 是金属？", arguments: { A: NAME() } },
            { opcode: "isGlossy", blockType: B.BOOLEAN, text: "物体 [A] 表面光滑？（粗糙度低于 [R] %）", arguments: { A: NAME(), R: NUMA(30) } },
            { opcode: "toneOn", blockType: B.BOOLEAN, text: "色调映射开着？" },
            "---",
            { blockType: B.LABEL, text: "灯光" },
            { opcode: "setAmbient", blockType: B.COMMAND, text: "环境光设为 [COLOR] 强度 [I] %", arguments: { COLOR: COLOR(), I: NUMA(35) } },
            { opcode: "setDirLight", blockType: B.COMMAND, text: "方向光设为 [COLOR] 强度 [I] % 照射方向 x:[X] y:[Y] z:[Z]", arguments: { COLOR: COLOR(), I: NUMA(85), ...XYZ_ARGS(-0.5, -1, -0.4) } },
            { opcode: "setPointLight", blockType: B.COMMAND, text: "点光源 [NAME] 设为 [COLOR] 强度 [I] % 位置 x:[X] y:[Y] z:[Z] 范围 [R]", arguments: { NAME: NAME("灯1"), COLOR: COLOR("#ffcc66"), I: NUMA(100), ...XYZ_ARGS(0, 2, 0), R: NUMA(8) } },
            { opcode: "setSpotLight", blockType: B.COMMAND, text: "聚光灯 [NAME] 设为 [COLOR] 强度 [I] % 位置 x:[X] y:[Y] z:[Z] 照向 x:[TX] y:[TY] z:[TZ] 角度 [A] 范围 [R]", arguments: { NAME: NAME("聚光灯1"), COLOR: COLOR("#fff2cc"), I: NUMA(150), ...XYZ_ARGS(0, 5, 0), TX: NUMA(0), TY: NUMA(0), TZ: NUMA(0), A: NUMA(35), R: NUMA(12) } },
            { opcode: "setSky", blockType: B.COMMAND, text: "天空光 天空 [SKY] 地面 [GROUND] 强度 [I] %", arguments: { SKY: COLOR("#8fb8ff"), GROUND: COLOR("#5a4632"), I: NUMA(40) } },
            { opcode: "lightFollow", blockType: B.COMMAND, text: "光源 [L] 跟随物体 [OBJ] 偏移 x:[X] y:[Y] z:[Z]", arguments: { L: NAME("灯1"), OBJ: NAME(), ...XYZ_ARGS(0, 1, 0) } },
            { opcode: "lightUnfollow", blockType: B.COMMAND, text: "光源 [L] 停止跟随", arguments: { L: NAME("灯1") } },
            { opcode: "deletePointLight", blockType: B.COMMAND, text: "删除光源 [NAME]", arguments: { NAME: NAME("灯1") } },
            { opcode: "lightExists", blockType: B.BOOLEAN, text: "光源 [NAME] 存在？", arguments: { NAME: NAME("灯1") } },
            { opcode: "setFog", blockType: B.COMMAND, text: "雾 [ONOFF] 颜色 [COLOR] 从 [NEAR] 到 [FAR]", arguments: { ONOFF: MENU("ONOFF", "on"), COLOR: COLOR("#b0c4de"), NEAR: NUMA(10), FAR: NUMA(60) } },
            "---",
            { blockType: B.LABEL, text: "实时阴影（方向光）" },
            { opcode: "setShadow", blockType: B.COMMAND, text: "实时阴影 [ONOFF]", arguments: { ONOFF: MENU("ONOFF", "on") } },
            { opcode: "setShadowOpts", blockType: B.COMMAND, text: "阴影范围 [R] 浓度 [D] % 柔和度 [S]", arguments: { R: NUMA(15), D: NUMA(75), S: NUMA(1) } },
            { opcode: "setShadowQuality", blockType: B.COMMAND, text: "阴影清晰度 [Q]", arguments: { Q: MENU("SHQ", "2048") } },
            { opcode: "setShadowFollow", blockType: B.COMMAND, text: "阴影中心跟随物体 [NAME]（留空 = 跟随相机）", arguments: { NAME: { type: Scratch.ArgumentType.STRING, defaultValue: "" } } },
            { opcode: "shadowOn", blockType: B.BOOLEAN, text: "实时阴影开着？" },
            "---",
            { blockType: B.LABEL, text: "交互" },
            { opcode: "mousePick", blockType: B.REPORTER, text: "鼠标指向的物体" },
            { opcode: "raycast", blockType: B.REPORTER, text: "从 x:[X] y:[Y] z:[Z] 朝 x:[DX] y:[DY] z:[DZ] 射线命中的物体", arguments: { ...XYZ_ARGS(0, 5, 0), DX: NUMA(0), DY: NUMA(-1), DZ: NUMA(0) } },
            { opcode: "hitPoint", blockType: B.REPORTER, text: "上次命中点的 [XYZ]", arguments: { XYZ: MENU("XYZ", "x") } },
            { opcode: "touching", blockType: B.BOOLEAN, text: "物体 [A] 碰到 [B]？", arguments: { A: NAME(), B: NAME("方块2") } },
            { opcode: "distance", blockType: B.REPORTER, text: "物体 [A] 到 [B] 的距离", arguments: { A: NAME(), B: NAME("方块2") } },
            { opcode: "screenPos", blockType: B.REPORTER, text: "物体 [NAME] 在舞台上的 [XY]", arguments: { NAME: NAME(), XY: MENU("XY", "x") } },
            { opcode: "mouseDir", blockType: B.REPORTER, text: "鼠标射线方向 [XYZ]", arguments: { XYZ: MENU("XYZ", "x") } },
            "---",
            { blockType: B.LABEL, text: "判断" },
            { opcode: "inView", blockType: B.BOOLEAN, text: "物体 [A] 在镜头画面里？", arguments: { A: NAME() } },
            { opcode: "mouseOn", blockType: B.BOOLEAN, text: "鼠标指着物体 [A]？", arguments: { A: NAME() } },
            { opcode: "canSee", blockType: B.BOOLEAN, text: "从物体 [A] 能看到 [B]？（中间没被挡住）", arguments: { A: NAME(), B: NAME("方块2") } },
            { opcode: "inShadow", blockType: B.BOOLEAN, text: "物体 [A] 在阴影里？", arguments: { A: NAME() } },
            { opcode: "litBy", blockType: B.BOOLEAN, text: "物体 [A] 被光源 [L] 照到？", arguments: { A: NAME(), L: NAME("灯1") } },
            { opcode: "nearer", blockType: B.BOOLEAN, text: "物体 [A] 离 [B] 不到 [D]？", arguments: { A: NAME(), B: NAME("方块2"), D: NUMA(3) } },
            { opcode: "inFront", blockType: B.BOOLEAN, text: "物体 [B] 在 [A] 的前方？", arguments: { A: NAME(), B: NAME("方块2") } },
            { opcode: "onTopOf", blockType: B.BOOLEAN, text: "物体 [A] 在 [B] 上面？", arguments: { A: NAME("方块2"), B: NAME() } },
            { opcode: "pointIn", blockType: B.BOOLEAN, text: "点 x:[X] y:[Y] z:[Z] 在物体 [A] 里面？", arguments: { ...XYZ_ARGS(0, 0, 0), A: NAME() } },
            { opcode: "shown", blockType: B.BOOLEAN, text: "物体 [A] 显示着？", arguments: { A: NAME() } },
            { opcode: "moving", blockType: B.BOOLEAN, text: "物体 [A] 正在移动？", arguments: { A: NAME() } },
            "---",
            { blockType: B.LABEL, text: "屏幕文字" },
            { opcode: "hudText", blockType: B.COMMAND, text: "屏幕文字 [SLOT] 显示 [TEXT]", arguments: { SLOT: MENU("HUDSLOT", "c"), TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: "你好！" } } },
            { opcode: "hudColor", blockType: B.COMMAND, text: "屏幕文字 [SLOT] 颜色设为 [COLOR]", arguments: { SLOT: MENU("HUDSLOT", "c"), COLOR: COLOR("#ffd966") } },
            { opcode: "hudSize", blockType: B.COMMAND, text: "屏幕文字大小设为 [P] %", arguments: { P: NUMA(70) } },
            { opcode: "hudClear", blockType: B.COMMAND, text: "清除所有屏幕文字" },
            { opcode: "crosshair", blockType: B.COMMAND, text: "屏幕中心准星 [ONOFF]", arguments: { ONOFF: MENU("ONOFF", "on") } },
            "---",
            { blockType: B.LABEL, text: "显示设置" },
            { opcode: "layerMode", blockType: B.COMMAND, text: "3D 画面放在 [MODE]（切换会清空场景）", arguments: { MODE: MENU("LAYERMODE", "layer") } },
            { opcode: "setAA", blockType: B.COMMAND, text: "抗锯齿 [ONOFF]", arguments: { ONOFF: MENU("ONOFF", "on") } },
            { opcode: "setResScale", blockType: B.COMMAND, text: "渲染清晰度 [P] %", arguments: { P: NUMA(100) } },
            "---",
            { blockType: B.LABEL, text: "列表网格" },
            { opcode: "meshPositions", blockType: B.COMMAND, text: "网格 [MESH] 顶点坐标取自列表 x:[LX] y:[LY] z:[LZ]", arguments: { MESH: NAME("我的网格"), LX: NAME("x"), LY: NAME("y"), LZ: NAME("z") } },
            { opcode: "meshIndices", blockType: B.COMMAND, text: "网格 [MESH] 三角形顶点编号取自列表 [LI]", arguments: { MESH: NAME("我的网格"), LI: NAME("编号") } },
            { opcode: "meshColors", blockType: B.COMMAND, text: "网格 [MESH] 顶点颜色取自列表 红:[LR] 绿:[LG] 蓝:[LB]（0~255）", arguments: { MESH: NAME("我的网格"), LR: NAME("红"), LG: NAME("绿"), LB: NAME("蓝") } },
            { opcode: "meshUVs", blockType: B.COMMAND, text: "网格 [MESH] 贴图坐标取自列表 u:[LU] v:[LV]", arguments: { MESH: NAME("我的网格"), LU: NAME("u"), LV: NAME("v") } },
            { opcode: "objUseMesh", blockType: B.COMMAND, text: "创建物体 [NAME] 使用网格 [MESH]", arguments: { NAME: NAME("自定义"), MESH: NAME("我的网格") } },
            { opcode: "meshClear", blockType: B.COMMAND, text: "清空网格 [MESH]", arguments: { MESH: NAME("我的网格") } },
            { opcode: "meshInfo", blockType: B.REPORTER, text: "网格 [MESH] 的 [PROP]", arguments: { MESH: NAME("我的网格"), PROP: MENU("MESHPROP", "vertices") } },
            "---",
            { blockType: B.LABEL, text: "实例化（一次画成千上万个）" },
            { opcode: "instPositions", blockType: B.COMMAND, text: "物体 [NAME] 实例位置取自列表 x:[LX] y:[LY] z:[LZ]", arguments: { NAME: NAME(), LX: NAME("x"), LY: NAME("y"), LZ: NAME("z") } },
            { opcode: "instSizes", blockType: B.COMMAND, text: "物体 [NAME] 实例大小取自列表 [LS]", arguments: { NAME: NAME(), LS: NAME("大小") } },
            { opcode: "instColors", blockType: B.COMMAND, text: "物体 [NAME] 实例颜色取自列表 红:[LR] 绿:[LG] 蓝:[LB]（0~255）", arguments: { NAME: NAME(), LR: NAME("红"), LG: NAME("绿"), LB: NAME("蓝") } },
            { opcode: "instClear", blockType: B.COMMAND, text: "清除物体 [NAME] 的实例", arguments: { NAME: NAME() } },
            { opcode: "instCount", blockType: B.REPORTER, text: "物体 [NAME] 的实例数量", arguments: { NAME: NAME() } },
            { opcode: "lastInstance", blockType: B.REPORTER, text: "射线上次命中的实例编号" },
            "---",
            { blockType: B.LABEL, text: "贴图与材质（进阶）" },
            { opcode: "texText", blockType: B.COMMAND, text: "物体 [NAME] 贴图设为文字 [TEXT] 字号 [S] 颜色 [C] 背景 [BG] 背景不透明度 [A] %", arguments: { NAME: NAME(), TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: "你好" }, S: NUMA(64), C: COLOR("#ffffff"), BG: COLOR("#000000"), A: NUMA(0) } },
            { opcode: "texFilter", blockType: B.COMMAND, text: "物体 [NAME] 贴图 [FILTER] [WRAP]", arguments: { NAME: NAME(), FILTER: MENU("FILTER", "nearest"), WRAP: MENU("WRAP", "repeat") } },
            { opcode: "texTiling", blockType: B.COMMAND, text: "物体 [NAME] 贴图平铺 u:[U] v:[V] 偏移 u:[OU] v:[OV]", arguments: { NAME: NAME(), U: NUMA(2), V: NUMA(2), OU: NUMA(0), OV: NUMA(0) } },
            { opcode: "alphaCut", blockType: B.COMMAND, text: "物体 [NAME] 镂空：不透明度低于 [P] % 的像素不画", arguments: { NAME: NAME(), P: NUMA(50) } },
            { opcode: "blendMode", blockType: B.COMMAND, text: "物体 [NAME] 混合模式 [BLEND]", arguments: { NAME: NAME(), BLEND: MENU("BLEND", "add") } },
            { opcode: "billboard", blockType: B.COMMAND, text: "物体 [NAME] 总是面向相机 [ONOFF]", arguments: { NAME: NAME(), ONOFF: MENU("ONOFF", "on") } },
            { opcode: "rayIgnore", blockType: B.COMMAND, text: "物体 [NAME] 不被射线和鼠标选中 [ONOFF]", arguments: { NAME: NAME(), ONOFF: MENU("ONOFF", "on") } },
            { opcode: "onTop", blockType: B.COMMAND, text: "物体 [NAME] 显示在最前面（不被挡住）[ONOFF]", arguments: { NAME: NAME(), ONOFF: MENU("ONOFF", "on") } },
            "---",
            { blockType: B.LABEL, text: "鼠标" },
            { opcode: "mouseLock", blockType: B.COMMAND, text: "锁定鼠标指针（点击舞台后生效）" },
            { opcode: "mouseUnlock", blockType: B.COMMAND, text: "解锁鼠标指针" },
            { opcode: "mouseLocked", blockType: B.BOOLEAN, text: "鼠标已锁定？" },
            { opcode: "mouseMove", blockType: B.REPORTER, text: "这一帧鼠标移动量 [XY]", arguments: { XY: MENU("XY", "x") } },
            { opcode: "mouseLook", blockType: B.COMMAND, text: "用鼠标转动相机 灵敏度 [S]", arguments: { S: NUMA(0.15) } },
            { opcode: "mouseBtn", blockType: B.BOOLEAN, text: "鼠标 [BTN] 按着？", arguments: { BTN: MENU("BTN", "0") } },
            { opcode: "mouseClick", blockType: B.BOOLEAN, text: "鼠标 [BTN] 刚按下？", arguments: { BTN: MENU("BTN", "0") } },
            "---",
            { blockType: B.LABEL, text: "物理世界" },
            { opcode: "physGravity", blockType: B.COMMAND, text: "重力设为 x:[X] y:[Y] z:[Z]", arguments: XYZ_ARGS(0, -9.8, 0) },
            { opcode: "physAuto", blockType: B.COMMAND, text: "物理自动模拟 [ONOFF]", arguments: { ONOFF: MENU("ONOFF", "on") } },
            { opcode: "physStep", blockType: B.COMMAND, text: "物理模拟 [T] 秒", arguments: { T: NUMA(1 / 60) } },
            { opcode: "physTimeScale", blockType: B.COMMAND, text: "物理速度设为 [S] %", arguments: { S: NUMA(100) } },
            { opcode: "physReset", blockType: B.COMMAND, text: "重置物理世界" },
            { blockType: B.LABEL, text: "刚体" },
            { opcode: "physEnable", blockType: B.COMMAND, text: "为物体 [NAME] 启用物理 形状 [SHAPE] 类型 [TYPE]", arguments: { NAME: NAME(), SHAPE: MENU("PSHAPE", "auto"), TYPE: MENU("PTYPE", "dynamic") } },
            { opcode: "physDisable", blockType: B.COMMAND, text: "关闭物体 [NAME] 的物理", arguments: { NAME: NAME() } },
            { opcode: "physDefine", blockType: B.COMMAND, text: "物体 [NAME] 物理属性 密度 [D] 摩擦 [F] 弹性 [R]", arguments: { NAME: NAME(), D: NUMA(1), F: NUMA(0.5), R: NUMA(0.2) } },
            { opcode: "physDamping", blockType: B.COMMAND, text: "物体 [NAME] 阻力 移动 [L] 旋转 [A]", arguments: { NAME: NAME(), L: NUMA(0.01), A: NUMA(0.05) } },
            { opcode: "physLockRot", blockType: B.COMMAND, text: "物体 [NAME] 锁定旋转 [ONOFF]", arguments: { NAME: NAME(), ONOFF: MENU("ONOFF", "on") } },
            { opcode: "physEnabled", blockType: B.BOOLEAN, text: "物体 [NAME] 启用了物理？", arguments: { NAME: NAME() } },
            { blockType: B.LABEL, text: "运动" },
            { opcode: "physSetVel", blockType: B.COMMAND, text: "物体 [NAME] 速度设为 x:[X] y:[Y] z:[Z]", arguments: { NAME: NAME(), ...XYZ_ARGS(0, 5, 0) } },
            { opcode: "physSetVelAxis", blockType: B.COMMAND, text: "物体 [NAME] 的 [AXIS] 方向速度设为 [V]", arguments: { NAME: NAME(), AXIS: MENU("XYZ", "y"), V: NUMA(5) } },
            { opcode: "physSetAngVel", blockType: B.COMMAND, text: "物体 [NAME] 旋转速度设为 x:[X] y:[Y] z:[Z] 度/秒", arguments: { NAME: NAME(), ...XYZ_ARGS(0, 90, 0) } },
            { opcode: "physImpulse", blockType: B.COMMAND, text: "推物体 [NAME] 冲量 x:[X] y:[Y] z:[Z]", arguments: { NAME: NAME(), ...XYZ_ARGS(0, 5, 0) } },
            { opcode: "physImpulseAt", blockType: B.COMMAND, text: "在点 x:[PX] y:[PY] z:[PZ] 推物体 [NAME] 冲量 x:[X] y:[Y] z:[Z]", arguments: { PX: NUMA(0), PY: NUMA(1), PZ: NUMA(0), NAME: NAME(), ...XYZ_ARGS(2, 0, 0) } },
            { opcode: "physForce", blockType: B.COMMAND, text: "对物体 [NAME] 施加力 x:[X] y:[Y] z:[Z]", arguments: { NAME: NAME(), ...XYZ_ARGS(0, 20, 0) } },
            { opcode: "physSpin", blockType: B.COMMAND, text: "旋转推物体 [NAME] x:[X] y:[Y] z:[Z]", arguments: { NAME: NAME(), ...XYZ_ARGS(0, 1, 0) } },
            { opcode: "physGet", blockType: B.REPORTER, text: "物体 [NAME] 的 [PROP]", arguments: { NAME: NAME(), PROP: MENU("PPROP", "vy") } },
            { opcode: "physTouching", blockType: B.BOOLEAN, text: "物体 [A] 物理接触 [B]？", arguments: { A: NAME(), B: { type: Scratch.ArgumentType.STRING, defaultValue: "任意物体" } } },
            { opcode: "physGrounded", blockType: B.BOOLEAN, text: "物体 [NAME] 站在东西上？", arguments: { NAME: NAME() } },
            { opcode: "physTouchList", blockType: B.REPORTER, text: "物体 [NAME] 接触的所有物体", arguments: { NAME: NAME() } },
            { blockType: B.LABEL, text: "关节" },
            { opcode: "physJoint", blockType: B.COMMAND, text: "用 [TYPE] 关节连接 [A] 和 [B] 支点 x:[X] y:[Y] z:[Z] 轴 x:[AX] y:[AY] z:[AZ] 命名为 [J]", arguments: { TYPE: MENU("JTYPE", "hinge"), A: NAME(), B: NAME("方块2"), ...XYZ_ARGS(0, 1, 0), AX: NUMA(0), AY: NUMA(0), AZ: NUMA(1), J: NAME("关节1") } },
            { opcode: "physSpring", blockType: B.COMMAND, text: "用弹簧连接 [A] 和 [B] 劲度 [K] 阻尼 [D] 命名为 [J]", arguments: { A: NAME(), B: NAME("方块2"), K: NUMA(50), D: NUMA(1), J: NAME("弹簧1") } },
            { opcode: "physMotor", blockType: B.COMMAND, text: "铰链关节 [J] 马达 [ONOFF] 速度 [S] 度/秒", arguments: { J: NAME("关节1"), ONOFF: MENU("ONOFF", "on"), S: NUMA(180) } },
            { opcode: "physRemoveJoint", blockType: B.COMMAND, text: "删除关节 [J]", arguments: { J: NAME("关节1") } },
          ],
          menus: {
            PRESET: {
              acceptReporters: true,
              items: Object.entries(PRESETS).map(([value, p]) => ({ text: p.text, value })),
            },
            PROCTEX: {
              acceptReporters: true,
              items: [{ text: "大理石", value: "marble" }, { text: "木纹", value: "wood" }, { text: "拉丝金属", value: "brushed" },
                { text: "碳纤维", value: "carbon" }, { text: "皮革", value: "leather" }, { text: "布料", value: "fabric" },
                { text: "水泥", value: "concrete" }, { text: "棋盘格", value: "checker" }, { text: "地砖", value: "tiles" }, { text: "条纹", value: "stripes" }],
            },
            ENV: {
              acceptReporters: true,
              items: [{ text: "摄影棚", value: "studio" }, { text: "晴天", value: "sky" }, { text: "黄昏", value: "sunset" }, { text: "关", value: "off" }],
            },
            MPROP: {
              acceptReporters: true,
              items: [{ text: "金属度", value: "metal" }, { text: "粗糙度", value: "rough" }, { text: "清漆层", value: "clearcoat" }, { text: "凹凸强度", value: "bump" }],
            },
            ONOFF: { acceptReporters: true, items: [{ text: "开", value: "on" }, { text: "关", value: "off" }] },
            SHOWHIDE: { acceptReporters: true, items: [{ text: "显示", value: "show" }, { text: "隐藏", value: "hide" }] },
            SHAPE: {
              acceptReporters: true,
              items: [{ text: "立方体", value: "cube" }, { text: "球体", value: "sphere" }, { text: "平面", value: "plane" },
                { text: "圆柱", value: "cylinder" }, { text: "圆锥", value: "cone" }, { text: "圆环", value: "torus" },
                { text: "竖直面片（文字/粒子）", value: "quad" },
                { text: "高精度球体", value: "sphereHi" }, { text: "高精度圆环", value: "torusHi" }, { text: "环面结", value: "torusKnot" }],
            },
            CAMDIR: {
              acceptReporters: true,
              items: [{ text: "前（水平）", value: "forward" }, { text: "后（水平）", value: "back" }, { text: "左", value: "left" },
                { text: "右", value: "right" }, { text: "上", value: "up" }, { text: "下", value: "down" }, { text: "视线方向", value: "look" }],
            },
            CAMPROP: {
              acceptReporters: true,
              items: [{ text: "x", value: "x" }, { text: "y", value: "y" }, { text: "z", value: "z" },
                { text: "偏航", value: "yaw" }, { text: "俯仰", value: "pitch" }, { text: "视野", value: "fov" }],
            },
            OBJPROP: {
              acceptReporters: true,
              items: [{ text: "x", value: "x" }, { text: "y", value: "y" }, { text: "z", value: "z" },
                { text: "旋转 x", value: "rx" }, { text: "旋转 y", value: "ry" }, { text: "旋转 z", value: "rz" },
                { text: "缩放 x", value: "sx" }, { text: "缩放 y", value: "sy" }, { text: "缩放 z", value: "sz" },
                { text: "世界 x", value: "wx" }, { text: "世界 y", value: "wy" }, { text: "世界 z", value: "wz" },
                { text: "父物体", value: "parent" }, { text: "颜色", value: "color" }],
            },
            FLAG: {
              acceptReporters: true,
              items: [{ text: "线框模式", value: "wireframe" }, { text: "无光照", value: "unlit" }, { text: "背面剔除", value: "cull" },
                { text: "投射阴影", value: "castShadow" }, { text: "接收阴影", value: "recvShadow" }],
            },
            SHQ: { acceptReporters: true, items: [{ text: "低（1024）", value: "1024" }, { text: "中（2048）", value: "2048" }, { text: "高（4096）", value: "4096" }] },
            XYZ: { acceptReporters: true, items: ["x", "y", "z"] },
            XY: { acceptReporters: true, items: ["x", "y"] },
            SPRITES: { acceptReporters: true, items: "spriteMenu" },
            LAYERMODE: { acceptReporters: true, items: [{ text: "Scratch 图层里（角色显示在上面）", value: "layer" }, { text: "最上层（盖住角色）", value: "overlay" }] },
            MESHPROP: { acceptReporters: true, items: [{ text: "顶点数", value: "vertices" }, { text: "三角形数", value: "tris" }] },
            FILTER: { acceptReporters: true, items: [{ text: "像素化", value: "nearest" }, { text: "平滑", value: "linear" }] },
            WRAP: { acceptReporters: true, items: [{ text: "重复", value: "repeat" }, { text: "拉伸边缘", value: "clamp" }] },
            BLEND: { acceptReporters: true, items: [{ text: "普通", value: "normal" }, { text: "加亮（发光/火焰）", value: "add" }, { text: "相乘（阴影/染色）", value: "multiply" }] },
            BTN: { acceptReporters: true, items: [{ text: "左键", value: "0" }, { text: "右键", value: "2" }, { text: "中键", value: "1" }] },
            HUDSLOT: {
              acceptReporters: true,
              items: [{ text: "左上", value: "tl" }, { text: "右上", value: "tr" }, { text: "中间（大字）", value: "c" }, { text: "底部", value: "b" }],
            },
            PSHAPE: {
              acceptReporters: true,
              items: [{ text: "自动", value: "auto" }, { text: "盒子", value: "box" }, { text: "球", value: "sphere" },
                { text: "圆柱", value: "cylinder" }, { text: "圆锥", value: "cone" }],
            },
            PTYPE: {
              acceptReporters: true,
              items: [{ text: "动态（受力会动）", value: "dynamic" }, { text: "静态（固定不动）", value: "static" }, { text: "运动学（只按速度动）", value: "kinematic" }],
            },
            PPROP: {
              acceptReporters: true,
              items: [{ text: "速度 x", value: "vx" }, { text: "速度 y", value: "vy" }, { text: "速度 z", value: "vz" }, { text: "速度大小", value: "speed" },
                { text: "旋转速度 x", value: "ax" }, { text: "旋转速度 y", value: "ay" }, { text: "旋转速度 z", value: "az" },
                { text: "质量", value: "mass" }, { text: "物理类型", value: "type" }],
            },
            JTYPE: {
              acceptReporters: true,
              items: [{ text: "铰链（绕轴转）", value: "hinge" }, { text: "球铰（任意转）", value: "point" }, { text: "固定（焊死）", value: "lock" }, { text: "距离（绳/杆）", value: "distance" }],
            },
          },
        };
      }

      // 说明文档：从积木定义现场生成网页，用 blob 网址在新标签页打开（离线可用，不访问任何网站）
      docsHtml() { return buildDocsHtml(this.getInfo(), VERSION); }
      // 在编辑器上方弹出全屏文档窗口（不依赖弹窗权限，桌面版、网页版都能用）
      openDocs() {
        if (typeof document === "undefined") return;
        const old = document.getElementById("hard3d-docs");
        if (old) { old.remove(); return; }
        const html = this.docsHtml();
        const box = document.createElement("div");
        box.id = "hard3d-docs";
        box.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;";
        const panel = document.createElement("div");
        panel.style.cssText = "position:relative;width:min(1200px,96vw);height:92vh;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.4);display:flex;flex-direction:column;";
        const bar = document.createElement("div");
        bar.style.cssText = "display:flex;gap:8px;align-items:center;padding:8px 12px;background:#8F2F0A;color:#fff;font:14px system-ui,'Microsoft YaHei',sans-serif;";
        bar.innerHTML = "<b style='flex:1'>困难 3D 文档</b>";
        const btn = (label, fn) => {
          const b = document.createElement("button");
          b.textContent = label;
          b.style.cssText = "border:0;border-radius:6px;padding:5px 10px;background:rgba(255,255,255,.18);color:#fff;cursor:pointer;font:inherit;";
          b.onclick = fn; bar.appendChild(b); return b;
        };
        const blobUrl = () => URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
        btn("在新标签页打开", () => { window.open(blobUrl(), "_blank"); });
        btn("下载成网页", () => { const a = document.createElement("a"); a.href = blobUrl(); a.download = "困难3D说明文档.html"; a.click(); });
        const close = () => { box.remove(); document.removeEventListener("keydown", onKey, true); };
        const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
        btn("✕ 关闭", close);
        const frame = document.createElement("iframe");
        frame.style.cssText = "flex:1;border:0;width:100%;background:#fff;";
        frame.setAttribute("sandbox", "allow-scripts allow-same-origin"); // 文档里只有搜索框的小脚本
        frame.srcdoc = html;
        frame.addEventListener("load", () => { // 焦点在文档里时按 Esc 也能关
          try { frame.contentWindow.addEventListener("keydown", onKey, true); } catch (e) { /* ignore */ }
        });
        panel.append(bar, frame); box.appendChild(panel);
        box.addEventListener("mousedown", (e) => { if (e.target === box) close(); }); // 点窗口外面关闭
        document.addEventListener("keydown", onKey, true);
        document.body.appendChild(box);
      }

      spriteMenu() {
        const items = [{ text: "自己", value: "_myself_" }, { text: "舞台", value: "_stage_" }];
        for (const t of runtime.targets) if (t.isOriginal && !t.isStage) items.push({ text: t.getName(), value: t.getName() });
        return items;
      }

      obj(name) {
        const o = E.get(name);
        if (!o) throw new Error(`没有名为 "${str(name)}" 的物体`);
        return o;
      }
      // 找不到物体时静默跳过，避免脚本报错中断
      with(name, fn) { const o = E.get(name); if (o) { fn(o); E.dirty = true; } }
      // 修改姿态的积木：同步到刚体
      withPose(name, fn) { this.with(name, (o) => { fn(o); Phys.pushPose(o); }); }

      // ---- 场景 ----
      init() {
        E.ensure();
        for (const o of E.objects.values()) E.freeInstances(o);
        E.reset(); Phys.reset();
        E.visible = true; E.autoRender = true; E.render();
      }
      setBackground({ COLOR, A }) { E.ensure(); E.bg = [...rgb(COLOR), pct(A)]; }
      setAutoRender({ ONOFF }) { E.ensure(); E.autoRender = str(ONOFF) !== "off"; }
      renderNow() { E.render(); }
      setLayerVisible({ SHOWHIDE }) { E.ensure(); E.visible = str(SHOWHIDE) !== "hide"; E.syncSize(); }

      // ---- 相机 ----
      camSetPos({ X, Y, Z }) { E.ensure(); E.cam.pos = [num(X), num(Y), num(Z)]; }
      camChangePos({ X, Y, Z }) { E.ensure(); E.cam.pos = v3.add(E.cam.pos, [num(X), num(Y), num(Z)]); }
      camMove({ DIR, N }) {
        E.ensure();
        const n = num(N), y = E.cam.yaw * DEG;
        const flat = [Math.sin(y), 0, -Math.cos(y)];
        const d = { forward: flat, back: v3.scale(flat, -1), right: E.right(), left: v3.scale(E.right(), -1), up: [0, 1, 0], down: [0, -1, 0], look: E.forward() }[str(DIR)];
        if (d) E.cam.pos = v3.add(E.cam.pos, v3.scale(d, n));
      }
      camSetRot({ YAW, PITCH }) { E.ensure(); E.cam.yaw = num(YAW); E.cam.pitch = Math.max(-89.9, Math.min(89.9, num(PITCH))); }
      camTurn({ YAW, PITCH }) { E.ensure(); E.cam.yaw += num(YAW); E.cam.pitch = Math.max(-89.9, Math.min(89.9, E.cam.pitch + num(PITCH))); }
      camLookAt({ X, Y, Z }) { E.ensure(); E.lookAt([num(X), num(Y), num(Z)]); }
      camLookAtObj({ NAME }) { E.ensure(); const o = E.get(NAME); if (o) E.lookAt(E.worldPos(o)); }
      camSetFov({ FOV }) { E.ensure(); E.cam.fov = Math.max(1, Math.min(179, num(FOV))); }
      camGet({ PROP }) {
        const c = E.cam;
        const v = { x: c.pos[0], y: c.pos[1], z: c.pos[2], yaw: c.yaw, pitch: c.pitch, fov: c.fov }[str(PROP)];
        return v === undefined ? "" : round(v);
      }

      // ---- 物体 ----
      createShape({ SHAPE, NAME }) {
        E.ensure();
        const old = E.get(NAME); if (old) Phys.disable(old);
        E.newObject(str(NAME), E.shapeMesh(str(SHAPE))).kind = str(SHAPE);
      }
      createObj({ OBJ, NAME }) {
        E.ensure();
        const old = E.get(NAME); if (old) Phys.disable(old);
        E.newObject(str(NAME), E.buildMesh(Geo.obj(OBJ))).kind = "obj";
      }
      cloneObj({ NAME, NEW }) {
        const src = E.get(NAME); if (!src) return;
        const old = E.get(NEW); if (old) Phys.disable(old);
        const o = E.newObject(str(NEW), src.mesh);
        Object.assign(o, structuredCloneObj(src), { name: str(NEW), kind: src.kind, physDef: src.physDef && { ...src.physDef } });
        // 原物体有物理则复制体也启用同样的物理
        if (src.body) Phys.enable(o, src.physKind, src.physType);
      }
      deleteObj({ NAME }) {
        const name = str(NAME), o = E.objects.get(name); if (!o) return;
        Phys.disable(o);
        E.objects.delete(name);
        for (const c of E.objects.values()) if (c.parent === name) c.parent = "";
        E.freeMesh(o.mesh); E.freeInstances(o); E.dirty = true;
      }
      deleteAll() {
        for (const o of E.objects.values()) { Phys.disable(o); E.freeInstances(o); }
        const meshes = [...E.objects.values()].map((o) => o.mesh); E.objects.clear(); meshes.forEach((m) => E.freeMesh(m));
      }
      setPos({ NAME, X, Y, Z }) { this.withPose(NAME, (o) => (o.pos = [num(X), num(Y), num(Z)])); }
      changePos({ NAME, X, Y, Z }) { this.withPose(NAME, (o) => (o.pos = v3.add(o.pos, [num(X), num(Y), num(Z)]))); }
      setRot({ NAME, X, Y, Z }) { this.withPose(NAME, (o) => (o.rot = [num(X), num(Y), num(Z)])); }
      changeRot({ NAME, X, Y, Z }) { this.withPose(NAME, (o) => (o.rot = v3.add(o.rot, [num(X), num(Y), num(Z)]))); }
      setScale({ NAME, X, Y, Z }) { this.with(NAME, (o) => { o.scale = [num(X), num(Y), num(Z)]; Phys.rebuild(o); }); }
      setParent({ NAME, PARENT }) {
        const p = str(PARENT);
        this.with(NAME, (o) => {
          if (o.body) return; // 物理物体由物理世界控制，不能挂到父物体上
          // 防止循环父子关系
          let cur = p, n = 0;
          while (cur && n++ < 64) { if (cur === o.name) return; cur = E.objects.get(cur)?.parent; }
          o.parent = E.objects.has(p) ? p : "";
        });
      }
      setVisible({ SHOWHIDE, NAME }) { this.with(NAME, (o) => (o.visible = str(SHOWHIDE) !== "hide")); }
      getProp({ NAME, PROP }) {
        const o = E.get(NAME); if (!o) return "";
        const p = str(PROP);
        if (p === "parent") return o.parent;
        if (p === "color") return "#" + o.color.map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("");
        if (p[0] === "w") { const w = E.worldPos(o); return round(w["xyz".indexOf(p[1])]); }
        const src = { x: o.pos, y: o.pos, z: o.pos, rx: o.rot, ry: o.rot, rz: o.rot, sx: o.scale, sy: o.scale, sz: o.scale }[p];
        return src ? round(src["xyz".indexOf(p[p.length - 1])]) : "";
      }
      exists({ NAME }) { return E.objects.has(str(NAME)); }
      listObjects() { return JSON.stringify([...E.objects.keys()]); }

      // ---- 材质 ----
      setColor({ NAME, COLOR }) { this.with(NAME, (o) => (o.color = rgb(COLOR))); }
      setOpacity({ NAME, A }) { this.with(NAME, (o) => (o.opacity = pct(A))); }
      setEmissive({ NAME, COLOR }) { this.with(NAME, (o) => (o.emissive = rgb(COLOR))); }
      setShine({ NAME, S, P }) { this.with(NAME, (o) => { o.shininess = Math.max(1, num(S)); o.specular = pct(P); }); }
      setFlag({ NAME, FLAG, ONOFF }) {
        const f = str(FLAG); if (!["wireframe", "unlit", "cull", "castShadow", "recvShadow"].includes(f)) return;
        this.with(NAME, (o) => (o[f] = str(ONOFF) !== "off"));
      }
      async texCostume({ NAME, SPRITE, COSTUME }, util) {
        if (!E.get(NAME)) return;
        const s = str(SPRITE);
        const target = s === "_myself_" ? util.target : s === "_stage_" ? runtime.getTargetForStage() : runtime.getSpriteTargetByName(s);
        if (!target) return;
        const costumes = target.getCostumes();
        let c = costumes.find((k) => k.name === str(COSTUME));
        if (!c) { const i = Math.round(num(COSTUME)) - 1; c = costumes[i]; }
        if (!c || !c.asset) return;
        const tex = await E.loadTexture(c.asset.encodeDataURI(), false);
        this.with(NAME, (o) => (o.texture = tex));
      }
      async texURL({ NAME, URL }) {
        if (!E.get(NAME)) return;
        const url = str(URL);
        if (!url.startsWith("data:") && !(await Scratch.canFetch(url))) return;
        try { const tex = await E.loadTexture(url, true); this.with(NAME, (o) => (o.texture = tex)); }
        catch (e) { console.warn("[困难3D]", e); }
      }
      texClear({ NAME }) { this.with(NAME, (o) => (o.texture = null)); }

      // ---- 真实材质 ----
      setPBR({ NAME, M, R }) { this.with(NAME, (o) => { o.pbr = true; o.metal = pct(M); o.rough = pct(R); }); }
      setPBROff({ NAME }) { this.with(NAME, (o) => (o.pbr = false)); }
      setClearcoat({ NAME, C }) { this.with(NAME, (o) => { o.pbr = true; o.clearcoat = pct(C); }); }
      setBump({ NAME, B }) { this.with(NAME, (o) => (o.bump = (Math.max(0, Math.min(300, num(B))) / 100) * 0.04)); }
      matPreset({ NAME, PRESET }) {
        const o = E.get(NAME), p = PRESETS[str(PRESET)]; if (!o || !p) return;
        Object.assign(o, { pbr: true, metal: p.m, rough: p.r, clearcoat: p.cc || 0, bump: (p.bump || 0) * 0.04, opacity: p.a === undefined ? 1 : p.a, color: rgb(p.c) });
        const old = o.texture;
        o.texture = p.tex ? E.procTexture(p.tex[0], rgb(p.tex[1]), rgb(p.tex[2]), p.tex[3] || 2) : null;
        if (old && old !== o.texture) E.freeTexture(old);
        E.dirty = true;
      }
      texProc({ NAME, TEX, C1, C2, S }) {
        const o = E.get(NAME); if (!o) return;
        const kind = str(TEX); if (!PROC[kind]) return;
        const old = o.texture;
        o.texture = E.procTexture(kind, rgb(C1), rgb(C2), Math.max(1, Math.min(16, Math.round(num(S)))));
        if (old && old !== o.texture) E.freeTexture(old);
        E.dirty = true;
      }
      setEnv({ ENV, I, ONOFF }) {
        E.env = { mode: { studio: 1, sky: 2, sunset: 3 }[str(ENV)] || 0, i: Math.max(0, num(I)) / 100, bg: str(ONOFF) !== "off" };
        E.dirty = true;
      }
      setTone({ ONOFF, E: EXP }) { E.tone = { on: str(ONOFF) !== "off", exp: Math.max(0, num(EXP)) / 100 }; E.dirty = true; }
      matGet({ NAME, MPROP }) {
        const o = E.get(NAME); if (!o) return "";
        const p = str(MPROP);
        if (p === "bump") return Math.round(((o.bump || 0) / 0.04) * 100);
        return o[p] === undefined ? "" : Math.round(o[p] * 100);
      }
      isPBR({ A }) { const o = E.get(A); return !!(o && o.pbr); }
      isMetal({ A }) { const o = E.get(A); return !!(o && o.pbr && o.metal >= 0.5); }
      isGlossy({ A, R }) { const o = E.get(A); return !!(o && (o.pbr ? o.rough : 1 - Math.min(1, o.shininess / 128)) < pct(R)); }
      toneOn() { return !!E.tone.on; }

      // ---- 灯光 ----
      setAmbient({ COLOR, I }) { E.ambient = v3.scale(rgb(COLOR), pct(I)); E.dirty = true; }
      setDirLight({ COLOR, I, X, Y, Z }) { E.dirLight = { color: v3.scale(rgb(COLOR), pct(I)), dir: [num(X), num(Y), num(Z)] }; E.dirty = true; }
      setPointLight({ NAME, COLOR, I, X, Y, Z, R }) {
        const n = str(NAME), old = E.points.get(n);
        E.points.set(n, {
          color: v3.scale(rgb(COLOR), Math.max(0, num(I)) / 100), pos: [num(X), num(Y), num(Z)], range: Math.max(0.01, num(R)),
          follow: old ? old.follow : "", offset: old ? old.offset : null, // 重新设置颜色强度时保留「跟随物体」
        });
        E.spots.delete(n);
        E.dirty = true;
      }
      deletePointLight({ NAME }) { const n = str(NAME); E.points.delete(n); E.spots.delete(n); E.dirty = true; }
      setFog({ ONOFF, COLOR, NEAR, FAR }) { E.fog = { on: str(ONOFF) !== "off", color: rgb(COLOR), near: num(NEAR), far: num(FAR) }; E.dirty = true; }
      setSpotLight({ NAME, COLOR, I, X, Y, Z, TX, TY, TZ, A, R }) {
        const n = str(NAME), pos = [num(X), num(Y), num(Z)];
        let dir = v3.sub([num(TX), num(TY), num(TZ)], pos);
        if (v3.len(dir) < 1e-6) dir = [0, -1, 0];
        const half = Math.max(1, Math.min(89, num(A) / 2)) * DEG; // 角度 = 整个光锥的张角
        const old = E.spots.get(n);
        E.spots.set(n, {
          color: v3.scale(rgb(COLOR), Math.max(0, num(I)) / 100), pos, dir: v3.norm(dir), range: Math.max(0.01, num(R)),
          cosOut: Math.cos(half), cosIn: Math.cos(half * 0.75), follow: old ? old.follow : "", offset: old ? old.offset : null,
        });
        E.points.delete(n);
        E.dirty = true;
      }
      setSky({ SKY, GROUND, I }) {
        const k = Math.max(0, num(I)) / 100;
        E.sky = { on: k > 0, sky: v3.scale(rgb(SKY), k), ground: v3.scale(rgb(GROUND), k) };
        E.dirty = true;
      }
      findLight(name) { const n = str(name); return E.points.get(n) || E.spots.get(n) || null; }
      lightFollow({ L, OBJ, X, Y, Z }) {
        const l = this.findLight(L); if (!l) return;
        l.follow = str(OBJ); l.offset = [num(X), num(Y), num(Z)]; E.dirty = true;
      }
      lightUnfollow({ L }) {
        const l = this.findLight(L); if (!l) return;
        if (l.follow) l.pos = E.lightPos(l); // 停在当前位置
        l.follow = ""; E.dirty = true;
      }
      lightExists({ NAME }) { return !!this.findLight(NAME); }

      // ---- 实时阴影 ----
      setShadow({ ONOFF }) { E.shadow.on = str(ONOFF) !== "off"; E.dirty = true; }
      setShadowOpts({ R, D, S }) {
        E.shadow.range = Math.max(1, Math.min(500, num(R)));
        E.shadow.strength = pct(D);
        E.shadow.soft = Math.max(0, Math.min(5, num(S)));
        E.dirty = true;
      }
      setShadowQuality({ Q }) {
        const q = Math.round(num(Q));
        E.shadow.size = q >= 4096 ? 4096 : q >= 2048 ? 2048 : 1024;
        E.dirty = true;
      }
      setShadowFollow({ NAME }) { E.shadow.follow = str(NAME); E.dirty = true; }
      shadowOn() { return E.shadow.on; }

      // ---- 判断 ----
      // 物体包围盒的 8 个角有没有落在镜头的视锥里
      inView({ A }) {
        const o = E.get(A); if (!o || !E.isVisible(o) || !o.mesh || !o.mesh.min) return false;
        const vp = m4.mul(E.projMatrix(), E.viewMatrix());
        const w = E.worldMatrix(o), { min, max } = o.mesh;
        const out = [0, 0, 0, 0, 0, 0];
        for (let k = 0; k < 8; k++) {
          const p = m4.point(w, [k & 1 ? max[0] : min[0], k & 2 ? max[1] : min[1], k & 4 ? max[2] : min[2]]);
          const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
          const y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
          const z = vp[2] * p[0] + vp[6] * p[1] + vp[10] * p[2] + vp[14];
          const ww = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
          if (x < -ww) out[0]++; if (x > ww) out[1]++;
          if (y < -ww) out[2]++; if (y > ww) out[3]++;
          if (z < -ww) out[4]++; if (z > ww) out[5]++;
        }
        return out.every((c) => c < 8); // 8 个角全在某一面外侧 = 看不见
      }
      mouseOn({ A }) {
        const r = E.mouseRay(); const h = E.raycast(r.origin, r.dir, { keep: true });
        return !!h && E.inFamily(E.objects.get(h.name), str(A));
      }
      canSee({ A, B }) {
        const a = E.get(A), b = E.get(B); if (!a || !b || a === b) return false;
        const na = a.name, nb = b.name;
        return !E.blocked(E.centerOf(a), E.centerOf(b), (o) => E.inFamily(o, na) || E.inFamily(o, nb));
      }
      // 从物体中心朝方向光的来向看，有没有东西挡着
      inShadow({ A }) {
        const a = E.get(A); if (!a) return false;
        const c = E.dirLight.color;
        if (c[0] + c[1] + c[2] <= 0) return true; // 没有方向光 = 全在阴影里
        const p = E.centerOf(a), toLight = v3.scale(v3.norm(E.dirLight.dir), -1);
        return E.blocked(p, v3.add(p, v3.scale(toLight, 500)), (o) => E.inFamily(o, a.name));
      }
      litBy({ A, L }) {
        const a = E.get(A), l = this.findLight(L); if (!a || !l) return false;
        const lp = E.lightPos(l), p = E.centerOf(a);
        const d = v3.sub(p, lp), dist = v3.len(d);
        if (dist > l.range) return false;
        if (l.cosOut !== undefined && dist > 1e-6 && v3.dot(v3.scale(d, 1 / dist), v3.norm(l.dir)) < l.cosOut) return false; // 在聚光灯光锥外
        return !E.blocked(lp, p, (o) => E.inFamily(o, a.name) || (l.follow && E.inFamily(o, l.follow)));
      }
      nearer({ A, B, D }) {
        const a = E.get(A), b = E.get(B); if (!a || !b) return false;
        return v3.len(v3.sub(E.worldPos(a), E.worldPos(b))) < num(D);
      }
      // 物体的"前方" = 它自己的 -z 方向（旋转都为 0 时朝 -z，和相机默认朝向一致）
      inFront({ A, B }) {
        const a = E.get(A), b = E.get(B); if (!a || !b || a === b) return false;
        const fwd = m4.dir(E.worldMatrix(a), [0, 0, -1]);
        return v3.dot(fwd, v3.sub(E.worldPos(b), E.worldPos(a))) > 0;
      }
      // A 的中心比 B 的顶面高，并且水平方向上有重叠（比如站在上面、放在上面）
      onTopOf({ A, B }) {
        const a = E.get(A), b = E.get(B); if (!a || !b || a === b || !a.mesh || !b.mesh) return false;
        const p = E.worldAABB(a), q = E.worldAABB(b);
        if (p.hi[0] < q.lo[0] || q.hi[0] < p.lo[0] || p.hi[2] < q.lo[2] || q.hi[2] < p.lo[2]) return false;
        return (p.lo[1] + p.hi[1]) / 2 >= q.hi[1];
      }
      pointIn({ X, Y, Z, A }) {
        const a = E.get(A); if (!a || !a.mesh || !a.mesh.min) return false;
        const lp = m4.point(m4.invert(E.worldMatrix(a)), [num(X), num(Y), num(Z)]); // 换到物体自己的坐标系，旋转后也准
        const { min, max } = a.mesh;
        return lp.every((v, d) => v >= min[d] && v <= max[d]);
      }
      shown({ A }) { const a = E.get(A); return !!a && E.isVisible(a); }
      moving({ A }) {
        const a = E.get(A); if (!a) return false;
        if (a.body) return a.body.velocity.length() > 0.05 || a.body.angularVelocity.length() > 0.05;
        if (!E.moveTrack) { E.moveTrack = true; return false; } // 第一次用：从下一帧开始记录
        const now = E.worldPos(a), cur = E.moveCur && E.moveCur.get(a.name), prev = E.movePrev && E.movePrev.get(a.name);
        const moved = (p, q) => p && q && v3.len(v3.sub(p, q)) > 1e-4;
        return !!(moved(now, cur) || moved(cur, prev));
      }

      // ---- 交互 ----
      mousePick() { const r = E.mouseRay(); const h = E.raycast(r.origin, r.dir); return h ? h.name : ""; }
      raycast({ X, Y, Z, DX, DY, DZ }) {
        const d = [num(DX), num(DY), num(DZ)];
        if (!v3.len(d)) return "";
        const h = E.raycast([num(X), num(Y), num(Z)], v3.norm(d));
        return h ? h.name : "";
      }
      hitPoint({ XYZ }) { const i = "xyz".indexOf(str(XYZ)); return i < 0 ? "" : round(E.lastHit[i]); }
      touching({ A, B }) {
        const a = E.get(A), b = E.get(B); if (!a || !b || a === b) return false;
        const p = E.worldAABB(a), q = E.worldAABB(b);
        for (let d = 0; d < 3; d++) if (p.hi[d] < q.lo[d] || q.hi[d] < p.lo[d]) return false;
        return true;
      }
      distance({ A, B }) {
        const a = E.get(A), b = E.get(B); if (!a || !b) return "";
        return round(v3.len(v3.sub(E.worldPos(a), E.worldPos(b))));
      }
      screenPos({ NAME, XY }) {
        const o = E.get(NAME); if (!o) return "";
        const vp = m4.point(E.viewMatrix(), E.worldPos(o));
        if (vp[2] >= 0) return ""; // 在相机后面
        const c = m4.point(E.projMatrix(), vp);
        return str(XY) === "y" ? round(c[1] * stageH() / 2) : round(c[0] * stageW() / 2);
      }

      mouseDir({ XYZ }) { const i = "xyz".indexOf(str(XYZ)); return i < 0 ? "" : round(E.mouseRay().dir[i]); }

      // ---- 屏幕文字 ----
      hudText({ SLOT, TEXT }) {
        E.ensure(); const d = E.hudSlots[str(SLOT)]; if (!d) return;
        d.textContent = str(TEXT).replace(/\\n/g, "\n"); E.syncSize();
      }
      hudColor({ SLOT, COLOR }) { E.ensure(); const d = E.hudSlots[str(SLOT)]; if (d) d.style.color = str(COLOR); }
      hudSize({ P }) { E.hudScale = Math.max(0.2, Math.min(4, num(P) / 100)); if (Scratch.renderer) E.syncSize(); }
      hudClear() { E.ensure(); for (const [k, d] of Object.entries(E.hudSlots)) if (k !== "x") d.textContent = ""; }
      crosshair({ ONOFF }) { E.ensure(); E.hudSlots.x.textContent = str(ONOFF) === "off" ? "" : "+"; E.syncSize(); }

      // ---- 显示设置 ----
      layerMode({ MODE }) {
        const m = str(MODE) === "overlay" ? "overlay" : "layer";
        if (E.gl && E.mode === m) return;
        for (const o of E.objects.values()) Phys.disable(o);
        E.switchMode(m); Phys.reset(); E.ensure(); E.render();
      }
      setAA({ ONOFF }) { E.aa = str(ONOFF) !== "off"; }
      setResScale({ P }) { E.resScale = Math.max(0.1, Math.min(2, num(P) / 100)); }

      // ---- 列表网格 ----
      listOf(name, util) {
        const n = str(name), t = util && util.target;
        let v = t && t.lookupVariableByNameAndType ? t.lookupVariableByNameAndType(n, "list") : null;
        if (!v) { const st = runtime.getTargetForStage(); v = st && st.lookupVariableByNameAndType ? st.lookupVariableByNameAndType(n, "list") : null; }
        return v ? v.value.map((x) => num(x)) : [];
      }
      meshPositions({ MESH, LX, LY, LZ }, util) {
        const xs = this.listOf(LX, util), ys = this.listOf(LY, util), zs = this.listOf(LZ, util);
        const n = Math.min(xs.length, ys.length, zs.length), P = new Array(n * 3);
        for (let i = 0; i < n; i++) { P[i * 3] = xs[i]; P[i * 3 + 1] = ys[i]; P[i * 3 + 2] = zs[i]; }
        const m = E.userMesh(str(MESH)); m.data.P = P; m.gpuDirty = true; E.syncUserMesh(m); E.dirty = true;
      }
      meshIndices({ MESH, LI }, util) {
        const m = E.userMesh(str(MESH)); m.data.I = this.listOf(LI, util).map((v) => Math.round(v) - 1); m.gpuDirty = true; E.syncUserMesh(m);
      }
      meshColors({ MESH, LR, LG, LB }, util) {
        const r = this.listOf(LR, util), g = this.listOf(LG, util), b = this.listOf(LB, util);
        const n = Math.min(r.length, g.length, b.length), C = new Array(n * 4);
        for (let i = 0; i < n; i++) { C[i * 4] = r[i] / 255; C[i * 4 + 1] = g[i] / 255; C[i * 4 + 2] = b[i] / 255; C[i * 4 + 3] = 1; }
        const m = E.userMesh(str(MESH)); m.data.C = C; m.gpuDirty = true; E.syncUserMesh(m);
      }
      meshUVs({ MESH, LU, LV }, util) {
        const u = this.listOf(LU, util), v = this.listOf(LV, util), n = Math.min(u.length, v.length), U = new Array(n * 2);
        for (let i = 0; i < n; i++) { U[i * 2] = u[i]; U[i * 2 + 1] = v[i]; }
        const m = E.userMesh(str(MESH)); m.data.U = U; m.gpuDirty = true; E.syncUserMesh(m);
      }
      objUseMesh({ NAME, MESH }) {
        E.ensure();
        const m = E.userMesh(str(MESH)); if (m.gpuDirty) E.syncUserMesh(m);
        const old = E.get(NAME); if (old) Phys.disable(old);
        E.newObject(str(NAME), m).kind = "mesh";
      }
      meshClear({ MESH }) { const m = E.userMeshes.get(str(MESH)); if (!m) return; m.data = { P: [], I: null, C: null, U: null }; m.gpuDirty = true; E.syncUserMesh(m); E.dirty = true; }
      meshInfo({ MESH, PROP }) {
        const m = E.userMeshes.get(str(MESH)); if (!m) return 0;
        return str(PROP) === "tris" ? Math.floor((m.I ? m.I.length : 0) / 3) : Math.floor((m.P ? m.P.length : 0) / 3);
      }

      // ---- 实例化 ----
      instPositions({ NAME, LX, LY, LZ }, util) {
        const o = E.get(NAME); if (!o) return;
        const xs = this.listOf(LX, util), ys = this.listOf(LY, util), zs = this.listOf(LZ, util);
        const n = Math.min(xs.length, ys.length, zs.length), pos = new Float32Array(n * 4);
        const old = o.inst && o.inst.count === n ? o.inst.pos : null;
        for (let i = 0; i < n; i++) { pos[i * 4] = xs[i]; pos[i * 4 + 1] = ys[i]; pos[i * 4 + 2] = zs[i]; pos[i * 4 + 3] = old ? old[i * 4 + 3] : 1; }
        if (!n) { E.freeInstances(o); return; }
        E.setInstances(o, pos, undefined);
      }
      instSizes({ NAME, LS }, util) {
        const o = E.get(NAME); if (!o || !o.inst) return;
        const s = this.listOf(LS, util), pos = o.inst.pos;
        for (let i = 0; i < o.inst.count && i < s.length; i++) pos[i * 4 + 3] = s[i];
        E.setInstances(o, pos, undefined);
      }
      instColors({ NAME, LR, LG, LB }, util) {
        const o = E.get(NAME); if (!o || !o.inst) return;
        const r = this.listOf(LR, util), g = this.listOf(LG, util), b = this.listOf(LB, util), n = o.inst.count;
        const col = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) {
          col[i * 4] = (i < r.length ? r[i] : 255) / 255; col[i * 4 + 1] = (i < g.length ? g[i] : 255) / 255;
          col[i * 4 + 2] = (i < b.length ? b[i] : 255) / 255; col[i * 4 + 3] = 1;
        }
        E.setInstances(o, o.inst.pos, col);
      }
      instClear({ NAME }) { const o = E.get(NAME); if (o) { E.freeInstances(o); E.dirty = true; } }
      instCount({ NAME }) { const o = E.get(NAME); return o && o.inst ? o.inst.count : 0; }
      lastInstance() { return E.lastInstance || 0; }

      // ---- 贴图与材质（进阶） ----
      texText({ NAME, TEXT, S, C, BG, A }) {
        const o = E.get(NAME); if (!o) return;
        const size = Math.max(4, Math.min(256, num(S))), text = str(TEXT).replace(/\\n/g, "\n");
        const lines = text.split("\n");
        const cv = document.createElement("canvas"), ctx = cv.getContext("2d");
        const font = `bold ${size}px system-ui, 'PingFang SC', 'Microsoft YaHei', sans-serif`;
        ctx.font = font;
        const w = Math.ceil(Math.max(1, ...lines.map((l) => ctx.measureText(l).width)) + size * 0.5);
        const h = Math.ceil(lines.length * size * 1.25 + size * 0.3);
        cv.width = Math.min(4096, w); cv.height = Math.min(4096, h);
        const [br, bg, bb] = rgb(BG);
        ctx.fillStyle = `rgba(${br * 255},${bg * 255},${bb * 255},${pct(A)})`; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.font = font; ctx.fillStyle = str(C); ctx.textAlign = "center"; ctx.textBaseline = "middle";
        lines.forEach((l, i) => ctx.fillText(l, cv.width / 2, size * 0.15 + size * 1.25 * (i + 0.5)));
        const old = o.texture;
        o.texture = E.makeTexture(cv, { hasAlpha: true, repeat: false });
        if (old) E.freeTexture(old);
        E.dirty = true;
      }
      texFilter({ NAME, FILTER, WRAP }) {
        const o = E.get(NAME); if (!o || !o.texture) return;
        o.texture.nearest = str(FILTER) === "nearest"; o.texture.repeat = str(WRAP) !== "clamp";
        E.applyTexParams(o.texture); E.dirty = true;
      }
      texTiling({ NAME, U, V, OU, OV }) { this.with(NAME, (o) => (o.uv = [num(U), num(V), num(OU), num(OV)])); }
      alphaCut({ NAME, P }) { this.with(NAME, (o) => (o.alphaCut = pct(P))); }
      blendMode({ NAME, BLEND }) { const b = str(BLEND); this.with(NAME, (o) => (o.blend = ["add", "multiply"].includes(b) ? b : "normal")); }
      billboard({ NAME, ONOFF }) { this.with(NAME, (o) => (o.billboard = str(ONOFF) !== "off")); }
      rayIgnore({ NAME, ONOFF }) { this.with(NAME, (o) => (o.noPick = str(ONOFF) !== "off")); }
      onTop({ NAME, ONOFF }) { this.with(NAME, (o) => (o.onTop = str(ONOFF) !== "off")); }

      // ---- 鼠标 ----
      mouseLock() { Mouse.lock(); }
      mouseUnlock() { Mouse.unlock(); }
      mouseLocked() { return Mouse.isLocked(); }
      mouseMove({ XY }) { return str(XY) === "y" ? -Mouse.frameDY : Mouse.frameDX; }
      mouseLook({ S }) {
        const s = num(S);
        E.cam.yaw += Mouse.frameDX * s;
        E.cam.pitch = Math.max(-89.9, Math.min(89.9, E.cam.pitch - Mouse.frameDY * s));
        E.dirty = true;
      }
      mouseBtn({ BTN }) { return !!Mouse.down[Math.round(num(BTN))]; }
      mouseClick({ BTN }) { return !!Mouse.framePressed[Math.round(num(BTN))]; }

      // ---- 物理世界 ----
      physGravity({ X, Y, Z }) {
        Phys.ensureWorld(); Phys.setGravity(num(X), num(Y), num(Z));
        for (const b of Phys.world.bodies) b.wakeUp(); // 改重力后休眠的物体也要动起来
      }
      physAuto({ ONOFF }) { Phys.ensureWorld(); Phys.auto = str(ONOFF) !== "off"; }
      physStep({ T }) { Phys.ensureWorld(); Phys.step(Math.max(0, Math.min(1, num(T))) * Phys.timeScale); }
      physTimeScale({ S }) { Phys.timeScale = Math.max(0, num(S)) / 100; }
      physReset() {
        const was = [...E.objects.values()].filter((o) => o.body).map((o) => [o, o.physKind, o.physType]);
        Phys.reset();
        // 重置后保留各物体的物理设置，但清空速度和关节
        for (const [o, k, t] of was) Phys.enable(o, k, t);
      }

      // ---- 刚体 ----
      physBody(name) { const o = E.get(name); return o && o.body ? o : null; }
      physEnable({ NAME, SHAPE, TYPE }) {
        const o = E.get(NAME); if (!o) return;
        const kind = ["auto", "box", "sphere", "cylinder", "cone"].includes(str(SHAPE)) ? str(SHAPE) : "auto";
        const type = BODY_TYPE[str(TYPE)] !== undefined ? str(TYPE) : "dynamic";
        Phys.enable(o, kind, type);
      }
      physDisable({ NAME }) { const o = E.get(NAME); if (o) Phys.disable(o); }
      physDefine({ NAME, D, F, R }) {
        const o = E.get(NAME); if (!o) return;
        const d = o.physDef || (o.physDef = { density: 1, friction: 0.5, bounce: 0.2, linDamp: 0.01, angDamp: 0.05, lockRot: false });
        d.density = Math.max(0.0001, num(D)); d.friction = Math.max(0, num(F)); d.bounce = Math.max(0, Math.min(1, num(R)));
        Phys.rebuild(o);
      }
      physDamping({ NAME, L, A }) {
        const o = E.get(NAME); if (!o) return;
        const d = o.physDef || (o.physDef = { density: 1, friction: 0.5, bounce: 0.2, linDamp: 0.01, angDamp: 0.05, lockRot: false });
        d.linDamp = Math.max(0, Math.min(1, num(L))); d.angDamp = Math.max(0, Math.min(1, num(A)));
        if (o.body) { o.body.linearDamping = d.linDamp; o.body.angularDamping = d.angDamp; }
      }
      physLockRot({ NAME, ONOFF }) {
        const o = E.get(NAME); if (!o) return;
        const d = o.physDef || (o.physDef = { density: 1, friction: 0.5, bounce: 0.2, linDamp: 0.01, angDamp: 0.05, lockRot: false });
        d.lockRot = str(ONOFF) !== "off";
        if (o.body) {
          o.body.fixedRotation = d.lockRot; o.body.updateMassProperties();
          if (d.lockRot) o.body.angularVelocity.set(0, 0, 0);
        }
      }
      physEnabled({ NAME }) { return !!this.physBody(NAME); }

      // ---- 运动 ----
      physSetVel({ NAME, X, Y, Z }) { const o = this.physBody(NAME); if (o) { o.body.velocity.set(num(X), num(Y), num(Z)); o.body.wakeUp(); } }
      physSetVelAxis({ NAME, AXIS, V }) {
        const o = this.physBody(NAME), a = str(AXIS);
        if (o && "xyz".includes(a) && a.length === 1) { o.body.velocity[a] = num(V); o.body.wakeUp(); }
      }
      physSetAngVel({ NAME, X, Y, Z }) { const o = this.physBody(NAME); if (o) { o.body.angularVelocity.set(num(X) * DEG, num(Y) * DEG, num(Z) * DEG); o.body.wakeUp(); } }
      physImpulse({ NAME, X, Y, Z }) { const o = this.physBody(NAME); if (o) o.body.applyImpulse(new CANNON.Vec3(num(X), num(Y), num(Z))); }
      physImpulseAt({ PX, PY, PZ, NAME, X, Y, Z }) {
        const o = this.physBody(NAME); if (!o) return;
        const rel = new CANNON.Vec3(num(PX), num(PY), num(PZ)).vsub(o.body.position);
        o.body.applyImpulse(new CANNON.Vec3(num(X), num(Y), num(Z)), rel);
      }
      physForce({ NAME, X, Y, Z }) { const o = this.physBody(NAME); if (o) { o.body.wakeUp(); o.body.applyForce(new CANNON.Vec3(num(X), num(Y), num(Z))); } }
      physSpin({ NAME, X, Y, Z }) {
        const o = this.physBody(NAME); if (!o || o.body.type !== CANNON.Body.DYNAMIC) return;
        const dw = o.body.invInertiaWorld.vmult(new CANNON.Vec3(num(X), num(Y), num(Z)));
        o.body.angularVelocity.vadd(dw, o.body.angularVelocity); o.body.wakeUp();
      }
      physGet({ NAME, PROP }) {
        const o = this.physBody(NAME); if (!o) return "";
        const b = o.body, p = str(PROP);
        switch (p) {
          case "vx": case "vy": case "vz": return round(b.velocity[p[1]]);
          case "ax": case "ay": case "az": return round(b.angularVelocity[p[1]] / DEG);
          case "speed": return round(b.velocity.length());
          case "mass": return round(b.mass);
          case "type": return o.physType;
          default: return "";
        }
      }
      physTouching({ A, B }) {
        const set = Phys.touching.get(str(A)); if (!set) return false;
        const b = str(B);
        return b === "任意物体" || b === "_any_" || b === "" ? set.size > 0 : set.has(b);
      }
      physGrounded({ NAME }) { return Phys.grounded.has(str(NAME)); }
      physTouchList({ NAME }) { return JSON.stringify([...(Phys.touching.get(str(NAME)) || [])]); }

      // ---- 关节 ----
      physJoint({ TYPE, A, B, X, Y, Z, AX, AY, AZ, J }) {
        const a = this.physBody(A), b = this.physBody(B); if (!a || !b || a === b) return;
        const id = str(J); this.physRemoveJoint({ J: id });
        const pivot = new CANNON.Vec3(num(X), num(Y), num(Z));
        const pa = a.body.pointToLocalFrame(pivot), pb = b.body.pointToLocalFrame(pivot);
        let axis = new CANNON.Vec3(num(AX), num(AY), num(AZ));
        if (axis.length() < 1e-9) axis = new CANNON.Vec3(0, 0, 1);
        axis.normalize();
        let c;
        switch (str(TYPE)) {
          case "point": c = new CANNON.PointToPointConstraint(a.body, pa, b.body, pb); break;
          case "lock": c = new CANNON.LockConstraint(a.body, b.body); break;
          case "distance": c = new CANNON.DistanceConstraint(a.body, b.body, a.body.position.distanceTo(b.body.position)); break;
          default: c = new CANNON.HingeConstraint(a.body, b.body, {
            pivotA: pa, pivotB: pb, axisA: a.body.vectorToLocalFrame(axis), axisB: b.body.vectorToLocalFrame(axis),
          });
        }
        Phys.world.addConstraint(c);
        Phys.joints.set(id, { c, a: a.name, b: b.name });
      }
      physSpring({ A, B, K, D, J }) {
        const a = this.physBody(A), b = this.physBody(B); if (!a || !b || a === b) return;
        const id = str(J); this.physRemoveJoint({ J: id });
        const s = new CANNON.Spring(a.body, b.body, {
          restLength: a.body.position.distanceTo(b.body.position), stiffness: Math.max(0, num(K)), damping: Math.max(0, num(D)),
        });
        s.a = a.name; s.b = b.name;
        Phys.springs.set(id, s);
      }
      physMotor({ J, ONOFF, S }) {
        const j = Phys.joints.get(str(J)); if (!j || !(j.c instanceof CANNON.HingeConstraint)) return;
        if (str(ONOFF) === "off") j.c.disableMotor();
        else { j.c.enableMotor(); j.c.setMotorSpeed(num(S) * DEG); }
      }
      physRemoveJoint({ J }) {
        const id = str(J);
        const j = Phys.joints.get(id);
        if (j) { Phys.world.removeConstraint(j.c); Phys.joints.delete(id); }
        Phys.springs.delete(id);
      }
    }

    function stageW() { return Number(runtime.stageWidth) || 480; }
    function stageH() { return Number(runtime.stageHeight) || 360; }
    function round(v) { return Math.round(v * 1e6) / 1e6; }
    function structuredCloneObj(o) {
      return {
        pos: [...o.pos], rot: [...o.rot], scale: [...o.scale], color: [...o.color], opacity: o.opacity, emissive: [...o.emissive],
        shininess: o.shininess, specular: o.specular, wireframe: o.wireframe, unlit: o.unlit, cull: o.cull, visible: o.visible,
        texture: o.texture, parent: o.parent, alphaCut: o.alphaCut, uv: [...o.uv], billboard: o.billboard, blend: o.blend, onTop: o.onTop,
        pbr: o.pbr, metal: o.metal, rough: o.rough, clearcoat: o.clearcoat, bump: o.bump,
      };
    }

    Scratch.extensions.register(new Hard3D());
  })(Scratch);
})(Scratch);
