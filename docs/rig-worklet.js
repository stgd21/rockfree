(() => {
  // src/dsp/core.js
  var clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  var db = (x) => 10 ** (x / 20);
  var nt = (value, def = 50) => clamp((value ?? def) / 100, 0, 1);
  var pass = (x) => x;
  var sat = (x) => x / Math.sqrt(1 + x * x);
  var timeFactor = (ms, sr) => 1 - Math.exp(-1e3 / (Math.max(0.02, ms) * sr));
  function envelope(attack, release, sr) {
    const rise = timeFactor(attack, sr), fall = timeFactor(release, sr);
    let value = 0;
    return (x) => {
      const abs = Math.abs(x);
      value += (abs - value) * (abs > value ? rise : fall);
      return value;
    };
  }
  function lowpass(hz, sr) {
    const k = 1 - Math.exp(-2 * Math.PI * clamp(hz, 8, 0.47 * sr) / sr);
    let z = 0;
    return (x) => z += k * (x - z);
  }
  function highpass(hz, sr) {
    const lp = lowpass(hz, sr);
    return (x) => x - lp(x);
  }
  function filter(type, hz, q, gain, sr) {
    const f = clamp(hz, 12, 0.47 * sr), w = 2 * Math.PI * f / sr, s = Math.sin(w), c = Math.cos(w);
    const A = db(gain * 0.5), alpha = s / (2 * q), k = 2 * Math.sqrt(A) * alpha;
    let b0, b1, b2, a0 = 1 + alpha, a1 = -2 * c, a2 = 1 - alpha;
    switch (type) {
      case "low":
        b0 = b2 = (1 - c) * 0.5;
        b1 = 1 - c;
        break;
      case "high":
        b0 = b2 = (1 + c) * 0.5;
        b1 = -1 - c;
        break;
      case "band":
        b0 = alpha;
        b1 = 0;
        b2 = -alpha;
        break;
      case "notch":
        b0 = b2 = 1;
        b1 = -2 * c;
        break;
      case "shelf":
        b0 = A * (A + 1 - (A - 1) * c + k);
        b1 = 2 * A * (A - 1 - (A + 1) * c);
        b2 = A * (A + 1 - (A - 1) * c - k);
        a0 = A + 1 + (A - 1) * c + k;
        a1 = -2 * (A - 1 + (A + 1) * c);
        a2 = A + 1 + (A - 1) * c - k;
        break;
      case "air":
        b0 = A * (A + 1 + (A - 1) * c + k);
        b1 = -2 * A * (A - 1 + (A + 1) * c);
        b2 = A * (A + 1 + (A - 1) * c - k);
        a0 = A + 1 - (A - 1) * c + k;
        a1 = 2 * (A - 1 - (A + 1) * c);
        a2 = A + 1 - (A - 1) * c - k;
        break;
      default:
        b0 = 1 + alpha * A;
        b1 = -2 * c;
        b2 = 1 - alpha * A;
        a0 = 1 + alpha / A;
        a2 = 1 - alpha / A;
    }
    b0 /= a0;
    b1 /= a0;
    b2 /= a0;
    a1 /= a0;
    a2 /= a0;
    let z1 = 0, z2 = 0;
    return (x) => {
      const y = b0 * x + z1;
      z1 = b1 * x - a1 * y + z2;
      z2 = b2 * x - a2 * y;
      return y;
    };
  }
  function eq(sr, bands) {
    const filters = bands.filter((b) => b && b[2] !== 0).map(([type, hz, gain = 0, q = 0.707]) => filter(type, hz, q, gain, sr));
    return (x) => {
      for (let i = 0; i < filters.length; i++) x = filters[i](x);
      return x;
    };
  }
  function delay(sr, seconds) {
    const size = Math.ceil(sr * seconds) + 4, buffer = new Float32Array(size);
    let index = 0;
    return {
      write(x) {
        buffer[index] = x;
        if (++index >= size) index = 0;
      },
      read(samples) {
        let p = index - clamp(samples, 1, size - 2);
        if (p < 0) p += size;
        if (p >= size) p = 0;
        const i = Math.floor(p);
        return buffer[i] + (buffer[i + 1 === size ? 0 : i + 1] - buffer[i]) * (p - i);
      }
    };
  }
  function compressor(sr, threshold, ratio, attack, release, makeup = 0) {
    const detector = envelope(attack, release, sr);
    const limit = db(threshold), power = 1 / ratio - 1, level = db(makeup);
    return (x) => {
      const z = detector(x);
      return x * level * (z > limit ? (z / limit) ** power : 1);
    };
  }
  function clipper(drive, bias = 0, hard = 0) {
    let previous = 0, priorOut = 0;
    const offset = sat(bias);
    const shape = (x) => {
      const z = drive * x + bias;
      const smooth = sat(z) - offset;
      return smooth + hard * (clamp(z, -1, 1) - bias - smooth);
    };
    return (x) => {
      const y = shape(x), mid = shape((x + previous) * 0.5);
      const out = 0.25 * (priorOut + y) + 0.5 * mid;
      previous = x;
      priorOut = y;
      return out;
    };
  }

  // src/dsp/cabinet-models.json
  var cabinet_models_default = { index: {
    Bass_Cab_AT1150BC_57_Cone: 0,
    Bass_Cab_AT1150BC_57_Edge: 1,
    Bass_Cab_AT1150BC_57_OffAxis: 2,
    Bass_Cab_AT1150BC_Condenser_Cone: 3,
    Bass_Cab_AT1150BC_Condenser_Edge: 4,
    Bass_Cab_AT1150BC_Condenser_OffAxis: 5,
    Bass_Cab_AT1150BC_Tube_Cone: 6,
    Bass_Cab_AT1150BC_Tube_Edge: 7,
    Bass_Cab_AT1150BC_Tube_OffAxis: 8,
    Bass_Cab_AT810BC_57_Cone: 9,
    Bass_Cab_AT810BC_57_Edge: 10,
    Bass_Cab_AT810BC_57_OffAxis: 11,
    Bass_Cab_AT810BC_Condenser_Cone: 12,
    Bass_Cab_AT810BC_Condenser_Edge: 13,
    Bass_Cab_AT810BC_Condenser_OffAxis: 14,
    Bass_Cab_AT810BC_Tube_Cone: 15,
    Bass_Cab_AT810BC_Tube_Edge: 16,
    Bass_Cab_AT810BC_Tube_OffAxis: 17,
    Bass_Cab_BT115BC_57_Cone: 18,
    Bass_Cab_BT115BC_57_Edge: 19,
    Bass_Cab_BT115BC_57_OffAxis: 20,
    Bass_Cab_BT115BC_Condenser_Cone: 21,
    Bass_Cab_BT115BC_Condenser_Edge: 22,
    Bass_Cab_BT115BC_Condenser_OffAxis: 23,
    Bass_Cab_BT115BC_Tube_Cone: 24,
    Bass_Cab_BT115BC_Tube_Edge: 25,
    Bass_Cab_BT115BC_Tube_OffAxis: 26,
    Bass_Cab_BT212BC_57_Cone: 27,
    Bass_Cab_BT212BC_57_Edge: 28,
    Bass_Cab_BT212BC_57_OffAxis: 29,
    Bass_Cab_BT212BC_Condenser_Cone: 30,
    Bass_Cab_BT212BC_Condenser_Edge: 31,
    Bass_Cab_BT212BC_Condenser_OffAxis: 32,
    Bass_Cab_BT212BC_Tube_Cone: 33,
    Bass_Cab_BT212BC_Tube_Edge: 34,
    Bass_Cab_BT212BC_Tube_OffAxis: 35,
    Bass_Cab_BT410BC_57_Cone: 36,
    Bass_Cab_BT410BC_57_Edge: 37,
    Bass_Cab_BT410BC_57_OffAxis: 38,
    Bass_Cab_BT410BC_Condenser_Cone: 39,
    Bass_Cab_BT410BC_Condenser_Edge: 40,
    Bass_Cab_BT410BC_Condenser_OffAxis: 41,
    Bass_Cab_BT410BC_Tube_Cone: 42,
    Bass_Cab_BT410BC_Tube_Edge: 43,
    Bass_Cab_BT410BC_Tube_OffAxis: 44,
    Bass_Cab_CA1510BC_57_Cone: 45,
    Bass_Cab_CA1510BC_57_Edge: 46,
    Bass_Cab_CA1510BC_57_OffAxis: 47,
    Bass_Cab_CA1510BC_Condenser_Cone: 48,
    Bass_Cab_CA1510BC_Condenser_Edge: 49,
    Bass_Cab_CA1510BC_Condenser_OffAxis: 50,
    Bass_Cab_CA1510BC_Tube_Cone: 51,
    Bass_Cab_CA1510BC_Tube_Edge: 52,
    Bass_Cab_CA1510BC_Tube_OffAxis: 53,
    Bass_Cab_CH210BC_57_Cone: 54,
    Bass_Cab_CH210BC_57_Edge: 55,
    Bass_Cab_CH210BC_57_OffAxis: 56,
    Bass_Cab_CH210BC_Condenser_Cone: 57,
    Bass_Cab_CH210BC_Condenser_Edge: 58,
    Bass_Cab_CH210BC_Condenser_OffAxis: 59,
    Bass_Cab_CH210BC_Tube_Cone: 60,
    Bass_Cab_CH210BC_Tube_Edge: 61,
    Bass_Cab_CH210BC_Tube_OffAxis: 62,
    Bass_Cab_CH310BC_57_Cone: 63,
    Bass_Cab_CH310BC_57_Edge: 64,
    Bass_Cab_CH310BC_57_OffAxis: 65,
    Bass_Cab_CH310BC_Condenser_Cone: 66,
    Bass_Cab_CH310BC_Condenser_Edge: 67,
    Bass_Cab_CH310BC_Condenser_OffAxis: 68,
    Bass_Cab_CH310BC_Tube_Cone: 69,
    Bass_Cab_CH310BC_Tube_Edge: 70,
    Bass_Cab_CH310BC_Tube_OffAxis: 71,
    Bass_Cab_CH410BC_57_Cone: 36,
    Bass_Cab_CH410BC_57_Edge: 37,
    Bass_Cab_CH410BC_57_OffAxis: 72,
    Bass_Cab_CH410BC_Condenser_Cone: 73,
    Bass_Cab_CH410BC_Condenser_Edge: 40,
    Bass_Cab_CH410BC_Condenser_OffAxis: 41,
    Bass_Cab_CH410BC_Tube_Cone: 42,
    Bass_Cab_CH410BC_Tube_Edge: 74,
    Bass_Cab_CH410BC_Tube_OffAxis: 75,
    Bass_Cab_CS112BC_57_Cone: 76,
    Bass_Cab_CS112BC_57_Edge: 77,
    Bass_Cab_CS112BC_57_OffAxis: 78,
    Bass_Cab_CS112BC_Condenser_Cone: 79,
    Bass_Cab_CS112BC_Condenser_Edge: 80,
    Bass_Cab_CS112BC_Condenser_OffAxis: 81,
    Bass_Cab_CS112BC_Tube_Cone: 82,
    Bass_Cab_CS112BC_Tube_Edge: 83,
    Bass_Cab_CS112BC_Tube_OffAxis: 84,
    Bass_Cab_CS15BC_57_Cone: 85,
    Bass_Cab_CS15BC_57_Edge: 86,
    Bass_Cab_CS15BC_57_OffAxis: 87,
    Bass_Cab_CS15BC_Condenser_Cone: 88,
    Bass_Cab_CS15BC_Condenser_Edge: 89,
    Bass_Cab_CS15BC_Condenser_OffAxis: 90,
    Bass_Cab_CS15BC_Tube_Cone: 91,
    Bass_Cab_CS15BC_Tube_Edge: 92,
    Bass_Cab_CS15BC_Tube_OffAxis: 93,
    Bass_Cab_CS410BC_57_Cone: 94,
    Bass_Cab_CS410BC_57_Edge: 95,
    Bass_Cab_CS410BC_57_OffAxis: 96,
    Bass_Cab_CS410BC_Condenser_Cone: 97,
    Bass_Cab_CS410BC_Condenser_Edge: 98,
    Bass_Cab_CS410BC_Condenser_OffAxis: 99,
    Bass_Cab_CS410BC_Tube_Cone: 100,
    Bass_Cab_CS410BC_Tube_Edge: 101,
    Bass_Cab_CS410BC_Tube_OffAxis: 102,
    Bass_Cab_EdenD115XLT_57_Cone: 85,
    Bass_Cab_EdenD115XLT_57_Edge: 86,
    Bass_Cab_EdenD115XLT_57_OffAxis: 87,
    Bass_Cab_EdenD115XLT_Condenser_Cone: 88,
    Bass_Cab_EdenD115XLT_Condenser_Edge: 89,
    Bass_Cab_EdenD115XLT_Condenser_OffAxis: 90,
    Bass_Cab_EdenD115XLT_Tube_Cone: 91,
    Bass_Cab_EdenD115XLT_Tube_Edge: 92,
    Bass_Cab_EdenD115XLT_Tube_OffAxis: 93,
    Bass_Cab_EdenD212XLT_57_Cone: 27,
    Bass_Cab_EdenD212XLT_57_Edge: 28,
    Bass_Cab_EdenD212XLT_57_OffAxis: 29,
    Bass_Cab_EdenD212XLT_Condenser_Cone: 30,
    Bass_Cab_EdenD212XLT_Condenser_Edge: 31,
    Bass_Cab_EdenD212XLT_Condenser_OffAxis: 32,
    Bass_Cab_EdenD212XLT_Tube_Cone: 33,
    Bass_Cab_EdenD212XLT_Tube_Edge: 34,
    Bass_Cab_EdenD212XLT_Tube_OffAxis: 35,
    Bass_Cab_EdenD410XST_57_Cone: 36,
    Bass_Cab_EdenD410XST_57_Edge: 37,
    Bass_Cab_EdenD410XST_57_OffAxis: 38,
    Bass_Cab_EdenD410XST_Condenser_Cone: 39,
    Bass_Cab_EdenD410XST_Condenser_Edge: 40,
    Bass_Cab_EdenD410XST_Condenser_OffAxis: 41,
    Bass_Cab_EdenD410XST_Tube_Cone: 42,
    Bass_Cab_EdenD410XST_Tube_Edge: 43,
    Bass_Cab_EdenD410XST_Tube_OffAxis: 44,
    Bass_Cab_EdenD610XST_57_Cone: 103,
    Bass_Cab_EdenD610XST_57_Edge: 104,
    Bass_Cab_EdenD610XST_57_OffAxis: 105,
    Bass_Cab_EdenD610XST_Condenser_Cone: 106,
    Bass_Cab_EdenD610XST_Condenser_Edge: 107,
    Bass_Cab_EdenD610XST_Condenser_OffAxis: 108,
    Bass_Cab_EdenD610XST_Tube_Cone: 109,
    Bass_Cab_EdenD610XST_Tube_Edge: 110,
    Bass_Cab_EdenD610XST_Tube_OffAxis: 111,
    Bass_Cab_GB415BC_57_Cone: 112,
    Bass_Cab_GB415BC_57_Edge: 113,
    Bass_Cab_GB415BC_57_OffAxis: 114,
    Bass_Cab_GB415BC_Condenser_Cone: 115,
    Bass_Cab_GB415BC_Condenser_Edge: 116,
    Bass_Cab_GB415BC_Condenser_OffAxis: 117,
    Bass_Cab_GB415BC_Tube_Cone: 118,
    Bass_Cab_GB415BC_Tube_Edge: 119,
    Bass_Cab_GB415BC_Tube_OffAxis: 120,
    Bass_Cab_OrangeOBC115_57_Cone: 121,
    Bass_Cab_OrangeOBC115_57_Edge: 122,
    Bass_Cab_OrangeOBC115_57_OffAxis: 123,
    Bass_Cab_OrangeOBC115_Condenser_Cone: 124,
    Bass_Cab_OrangeOBC115_Condenser_Edge: 125,
    Bass_Cab_OrangeOBC115_Condenser_OffAxis: 126,
    Bass_Cab_OrangeOBC115_Tube_Cone: 127,
    Bass_Cab_OrangeOBC115_Tube_Edge: 128,
    Bass_Cab_OrangeOBC115_Tube_OffAxis: 129,
    Bass_Cab_OrangeOBC810_57_Cone: 9,
    Bass_Cab_OrangeOBC810_57_Edge: 130,
    Bass_Cab_OrangeOBC810_57_OffAxis: 131,
    Bass_Cab_OrangeOBC810_Condenser_Cone: 132,
    Bass_Cab_OrangeOBC810_Condenser_Edge: 133,
    Bass_Cab_OrangeOBC810_Condenser_OffAxis: 134,
    Bass_Cab_OrangeOBC810_Tube_Cone: 15,
    Bass_Cab_OrangeOBC810_Tube_Edge: 16,
    Bass_Cab_OrangeOBC810_Tube_OffAxis: 17,
    Bass_Cab_TW215BC_57_Cone: 135,
    Bass_Cab_TW215BC_57_Edge: 136,
    Bass_Cab_TW215BC_57_OffAxis: 137,
    Bass_Cab_TW215BC_Condenser_Cone: 138,
    Bass_Cab_TW215BC_Condenser_Edge: 139,
    Bass_Cab_TW215BC_Condenser_OffAxis: 140,
    Bass_Cab_TW215BC_Tube_Cone: 141,
    Bass_Cab_TW215BC_Tube_Edge: 142,
    Bass_Cab_TW215BC_Tube_OffAxis: 143,
    Cab_AT0112C_57_Cone: 144,
    Cab_AT0112C_57_Edge: 145,
    Cab_AT0112C_57_OffAxis: 146,
    Cab_AT0112C_Condenser_Cone: 147,
    Cab_AT0112C_Condenser_Edge: 148,
    Cab_AT0112C_Condenser_OffAxis: 149,
    Cab_AT0112C_Ribbon_Cone: 150,
    Cab_AT0112C_Ribbon_Edge: 151,
    Cab_AT0112C_Ribbon_OffAxis: 152,
    Cab_AT1121C_57_Cone: 153,
    Cab_AT1121C_57_Edge: 154,
    Cab_AT1121C_57_OffAxis: 155,
    Cab_AT1121C_Condenser_Cone: 156,
    Cab_AT1121C_Condenser_Edge: 157,
    Cab_AT1121C_Condenser_OffAxis: 158,
    Cab_AT1121C_Ribbon_Cone: 159,
    Cab_AT1121C_Ribbon_Edge: 160,
    Cab_AT1121C_Ribbon_OffAxis: 161,
    Cab_BT1120C_57_Cone: 162,
    Cab_BT1120C_57_Edge: 163,
    Cab_BT1120C_57_OffAxis: 164,
    Cab_BT1120C_Condenser_Cone: 165,
    Cab_BT1120C_Condenser_Edge: 166,
    Cab_BT1120C_Condenser_OffAxis: 167,
    Cab_BT1120C_Ribbon_Cone: 168,
    Cab_BT1120C_Ribbon_Edge: 169,
    Cab_BT1120C_Ribbon_OffAxis: 170,
    Cab_BT1121C_57_Cone: 171,
    Cab_BT1121C_57_Edge: 172,
    Cab_BT1121C_57_OffAxis: 173,
    Cab_BT1121C_Condenser_Cone: 174,
    Cab_BT1121C_Condenser_Edge: 175,
    Cab_BT1121C_Condenser_OffAxis: 176,
    Cab_BT1121C_Ribbon_Cone: 177,
    Cab_BT1121C_Ribbon_Edge: 178,
    Cab_BT1121C_Ribbon_OffAxis: 179,
    Cab_BT410C_57_Cone: 180,
    Cab_BT410C_57_Edge: 181,
    Cab_BT410C_57_OffAxis: 182,
    Cab_BT410C_Condenser_Cone: 183,
    Cab_BT410C_Condenser_Edge: 184,
    Cab_BT410C_Condenser_OffAxis: 185,
    Cab_BT410C_Ribbon_Cone: 186,
    Cab_BT410C_Ribbon_Edge: 187,
    Cab_BT410C_Ribbon_OffAxis: 188,
    Cab_CA112C_57_Cone: 189,
    Cab_CA112C_57_Edge: 190,
    Cab_CA112C_57_OffAxis: 191,
    Cab_CA112C_Condenser_Cone: 192,
    Cab_CA112C_Condenser_Edge: 193,
    Cab_CA112C_Condenser_OffAxis: 194,
    Cab_CA112C_Ribbon_Cone: 195,
    Cab_CA112C_Ribbon_Edge: 196,
    Cab_CA112C_Ribbon_OffAxis: 197,
    Cab_CA215C_57_Cone: 198,
    Cab_CA215C_57_Edge: 199,
    Cab_CA215C_57_OffAxis: 200,
    Cab_CA215C_Condenser_Cone: 201,
    Cab_CA215C_Condenser_Edge: 202,
    Cab_CA215C_Condenser_OffAxis: 203,
    Cab_CA215C_Ribbon_Cone: 204,
    Cab_CA215C_Ribbon_Edge: 205,
    Cab_CA215C_Ribbon_OffAxis: 206,
    Cab_CA412C_57_Cone: 207,
    Cab_CA412C_57_Edge: 208,
    Cab_CA412C_57_OffAxis: 209,
    Cab_CA412C_Condenser_Cone: 210,
    Cab_CA412C_Condenser_Edge: 211,
    Cab_CA412C_Condenser_OffAxis: 212,
    Cab_CA412C_Ribbon_Cone: 213,
    Cab_CA412C_Ribbon_Edge: 214,
    Cab_CA412C_Ribbon_OffAxis: 215,
    Cab_CS1120C_57_Cone: 216,
    Cab_CS1120C_57_Edge: 217,
    Cab_CS1120C_57_OffAxis: 218,
    Cab_CS1120C_Condenser_Cone: 219,
    Cab_CS1120C_Condenser_Edge: 220,
    Cab_CS1120C_Condenser_OffAxis: 221,
    Cab_CS1120C_Ribbon_Cone: 222,
    Cab_CS1120C_Ribbon_Edge: 223,
    Cab_CS1120C_Ribbon_OffAxis: 224,
    Cab_CS1515C_57_Cone: 198,
    Cab_CS1515C_57_Edge: 225,
    Cab_CS1515C_57_OffAxis: 226,
    Cab_CS1515C_Condenser_Cone: 201,
    Cab_CS1515C_Condenser_Edge: 202,
    Cab_CS1515C_Condenser_OffAxis: 227,
    Cab_CS1515C_Ribbon_Cone: 228,
    Cab_CS1515C_Ribbon_Edge: 229,
    Cab_CS1515C_Ribbon_OffAxis: 230,
    Cab_CS212C_57_Cone: 231,
    Cab_CS212C_57_Edge: 232,
    Cab_CS212C_57_OffAxis: 233,
    Cab_CS212C_Condenser_Cone: 234,
    Cab_CS212C_Condenser_Edge: 235,
    Cab_CS212C_Condenser_OffAxis: 236,
    Cab_CS212C_Ribbon_Cone: 237,
    Cab_CS212C_Ribbon_Edge: 238,
    Cab_CS212C_Ribbon_OffAxis: 239,
    Cab_EN212C_57_Cone: 240,
    Cab_EN212C_57_Edge: 241,
    Cab_EN212C_57_OffAxis: 242,
    Cab_EN212C_Condenser_Cone: 243,
    Cab_EN212C_Condenser_Edge: 244,
    Cab_EN212C_Condenser_OffAxis: 245,
    Cab_EN212C_Ribbon_Cone: 246,
    Cab_EN212C_Ribbon_Edge: 247,
    Cab_EN212C_Ribbon_OffAxis: 248,
    Cab_EN4120C_57_Cone: 249,
    Cab_EN4120C_57_Edge: 250,
    Cab_EN4120C_57_OffAxis: 251,
    Cab_EN4120C_Condenser_Cone: 252,
    Cab_EN4120C_Condenser_Edge: 253,
    Cab_EN4120C_Condenser_OffAxis: 254,
    Cab_EN4120C_Ribbon_Cone: 255,
    Cab_EN4120C_Ribbon_Edge: 256,
    Cab_EN4120C_Ribbon_OffAxis: 257,
    Cab_GB412CMKIII_57_Cone: 258,
    Cab_GB412CMKIII_57_Edge: 259,
    Cab_GB412CMKIII_57_OffAxis: 260,
    Cab_GB412CMKIII_Condenser_Cone: 261,
    Cab_GB412CMKIII_Condenser_Edge: 262,
    Cab_GB412CMKIII_Condenser_OffAxis: 263,
    Cab_GB412CMKIII_Ribbon_Cone: 264,
    Cab_GB412CMKIII_Ribbon_Edge: 265,
    Cab_GB412CMKIII_Ribbon_OffAxis: 266,
    Cab_GB412CMKII_57_Cone: 267,
    Cab_GB412CMKII_57_Edge: 268,
    Cab_GB412CMKII_57_OffAxis: 269,
    Cab_GB412CMKII_Condenser_Cone: 270,
    Cab_GB412CMKII_Condenser_Edge: 271,
    Cab_GB412CMKII_Condenser_OffAxis: 272,
    Cab_GB412CMKII_Ribbon_Cone: 273,
    Cab_GB412CMKII_Ribbon_Edge: 274,
    Cab_GB412CMKII_Ribbon_OffAxis: 275,
    Cab_GB412CMKI_57_Cone: 276,
    Cab_GB412CMKI_57_Edge: 277,
    Cab_GB412CMKI_57_OffAxis: 278,
    Cab_GB412CMKI_Condenser_Cone: 279,
    Cab_GB412CMKI_Condenser_Edge: 280,
    Cab_GB412CMKI_Condenser_OffAxis: 281,
    Cab_GB412CMKI_Ribbon_Cone: 282,
    Cab_GB412CMKI_Ribbon_Edge: 283,
    Cab_GB412CMKI_Ribbon_OffAxis: 284,
    Cab_HG2120C_57_Cone: 285,
    Cab_HG2120C_57_Edge: 286,
    Cab_HG2120C_57_OffAxis: 287,
    Cab_HG2120C_Condenser_Cone: 288,
    Cab_HG2120C_Condenser_Edge: 289,
    Cab_HG2120C_Condenser_OffAxis: 290,
    Cab_HG2120C_Ribbon_Cone: 291,
    Cab_HG2120C_Ribbon_Edge: 292,
    Cab_HG2120C_Ribbon_OffAxis: 293,
    Cab_HG212C_57_Cone: 294,
    Cab_HG212C_57_Edge: 295,
    Cab_HG212C_57_OffAxis: 296,
    Cab_HG212C_Condenser_Cone: 297,
    Cab_HG212C_Condenser_Edge: 298,
    Cab_HG212C_Condenser_OffAxis: 299,
    Cab_HG212C_Ribbon_Cone: 300,
    Cab_HG212C_Ribbon_Edge: 301,
    Cab_HG212C_Ribbon_OffAxis: 302,
    Cab_HG215C_57_Cone: 303,
    Cab_HG215C_57_Edge: 304,
    Cab_HG215C_57_OffAxis: 305,
    Cab_HG215C_Condenser_Cone: 306,
    Cab_HG215C_Condenser_Edge: 307,
    Cab_HG215C_Condenser_OffAxis: 308,
    Cab_HG215C_Ribbon_Cone: 309,
    Cab_HG215C_Ribbon_Edge: 310,
    Cab_HG215C_Ribbon_OffAxis: 311,
    Cab_Marshall1936_57_Cone: 312,
    Cab_Marshall1936_57_Edge: 313,
    Cab_Marshall1936_57_OffAxis: 314,
    Cab_Marshall1936_Condenser_Cone: 315,
    Cab_Marshall1936_Condenser_Edge: 316,
    Cab_Marshall1936_Condenser_OffAxis: 317,
    Cab_Marshall1936_Ribbon_Cone: 318,
    Cab_Marshall1936_Ribbon_Edge: 319,
    Cab_Marshall1936_Ribbon_OffAxis: 320,
    Cab_Marshall1960AX_57_Cone: 276,
    Cab_Marshall1960AX_57_Edge: 277,
    Cab_Marshall1960AX_57_OffAxis: 278,
    Cab_Marshall1960AX_Condenser_Cone: 279,
    Cab_Marshall1960AX_Condenser_Edge: 280,
    Cab_Marshall1960AX_Condenser_OffAxis: 281,
    Cab_Marshall1960AX_Ribbon_Cone: 282,
    Cab_Marshall1960AX_Ribbon_Edge: 283,
    Cab_Marshall1960AX_Ribbon_OffAxis: 284,
    Cab_Marshall1960a_57_Cone: 267,
    Cab_Marshall1960a_57_Edge: 268,
    Cab_Marshall1960a_57_OffAxis: 269,
    Cab_Marshall1960a_Condenser_Cone: 270,
    Cab_Marshall1960a_Condenser_Edge: 271,
    Cab_Marshall1960a_Condenser_OffAxis: 272,
    Cab_Marshall1960a_Ribbon_Cone: 321,
    Cab_Marshall1960a_Ribbon_Edge: 322,
    Cab_Marshall1960a_Ribbon_OffAxis: 323,
    Cab_Marshall1960TV_57_Cone: 258,
    Cab_Marshall1960TV_57_Edge: 259,
    Cab_Marshall1960TV_57_OffAxis: 260,
    Cab_Marshall1960TV_Condenser_Cone: 261,
    Cab_Marshall1960TV_Condenser_Edge: 262,
    Cab_Marshall1960TV_Condenser_OffAxis: 263,
    Cab_Marshall1960TV_Ribbon_Cone: 264,
    Cab_Marshall1960TV_Ribbon_Edge: 265,
    Cab_Marshall1960TV_Ribbon_OffAxis: 266,
    Cab_OrangeJimmyBean_57_Cone: 249,
    Cab_OrangeJimmyBean_57_Edge: 250,
    Cab_OrangeJimmyBean_57_OffAxis: 251,
    Cab_OrangeJimmyBean_Condenser_Cone: 252,
    Cab_OrangeJimmyBean_Condenser_Edge: 253,
    Cab_OrangeJimmyBean_Condenser_OffAxis: 254,
    Cab_OrangeJimmyBean_Ribbon_Cone: 255,
    Cab_OrangeJimmyBean_Ribbon_Edge: 256,
    Cab_OrangeJimmyBean_Ribbon_OffAxis: 257,
    Cab_OrangePPC212OB_57_Cone: 285,
    Cab_OrangePPC212OB_57_Edge: 286,
    Cab_OrangePPC212OB_57_OffAxis: 287,
    Cab_OrangePPC212OB_Condenser_Cone: 288,
    Cab_OrangePPC212OB_Condenser_Edge: 289,
    Cab_OrangePPC212OB_Condenser_OffAxis: 290,
    Cab_OrangePPC212OB_Ribbon_Cone: 291,
    Cab_OrangePPC212OB_Ribbon_Edge: 292,
    Cab_OrangePPC212OB_Ribbon_OffAxis: 293,
    Cab_OrangePPC412_57_Cone: 324,
    Cab_OrangePPC412_57_Edge: 325,
    Cab_OrangePPC412_57_OffAxis: 326,
    Cab_OrangePPC412_Condenser_Cone: 327,
    Cab_OrangePPC412_Condenser_Edge: 328,
    Cab_OrangePPC412_Condenser_OffAxis: 329,
    Cab_OrangePPC412_Ribbon_Cone: 330,
    Cab_OrangePPC412_Ribbon_Edge: 331,
    Cab_OrangePPC412_Ribbon_OffAxis: 332,
    Cab_PA1152C: 333,
    Cab_PA600C: 334,
    Cab_PA999C: 335,
    Cab_TW110C_57_Cone: 336,
    Cab_TW110C_57_Edge: 337,
    Cab_TW110C_57_OffAxis: 338,
    Cab_TW110C_Condenser_Cone: 339,
    Cab_TW110C_Condenser_Edge: 340,
    Cab_TW110C_Condenser_OffAxis: 341,
    Cab_TW110C_Ribbon_Cone: 342,
    Cab_TW110C_Ribbon_Edge: 343,
    Cab_TW110C_Ribbon_OffAxis: 344,
    Cab_TW112C_57_Cone: 345,
    Cab_TW112C_57_Edge: 346,
    Cab_TW112C_57_OffAxis: 347,
    Cab_TW112C_Condenser_Cone: 348,
    Cab_TW112C_Condenser_Edge: 349,
    Cab_TW112C_Condenser_OffAxis: 350,
    Cab_TW112C_Ribbon_Cone: 351,
    Cab_TW112C_Ribbon_Edge: 352,
    Cab_TW112C_Ribbon_OffAxis: 353,
    Cab_TW410C_57_Cone: 354,
    Cab_TW410C_57_Edge: 355,
    Cab_TW410C_57_OffAxis: 356,
    Cab_TW410C_Condenser_Cone: 357,
    Cab_TW410C_Condenser_Edge: 358,
    Cab_TW410C_Condenser_OffAxis: 359,
    Cab_TW410C_Ribbon_Cone: 360,
    Cab_TW410C_Ribbon_Edge: 361,
    Cab_TW410C_Ribbon_OffAxis: 362
  }, models: [
    [136.52, 8102.9, -0.16, 7837.6, -19.45, 1.77, 5395.4, -18.7, 6.664, 11467.6, -13.09, 6.599, 4636.5, -11.14, 11.107, 2377.6, -9.34, 8.663, 6592.1, -6.36, 7.504, 442.9, -3.16, 5.793, 1031.1, -3.02, 5.597, 376, 2.66, 5.019, 12629.9, 3.97, 3.099, 497.7, 4.5, 12.045, 7007, 4.62, 8.547, 9141.3, 6.15, 12.902, 2041.1, 6.97, 3.151, 2551.3, 8.71, 2.591, 4182.9, 8.74, 2.027, 8430.2, 11.86, 8.228, 81.2, 15.71, 0.69],
    [140.77, 6773.8, 3.51, 5043.7, -21.97, 1.584, 10082.9, -11.82, 12.762, 4643.8, -11.16, 0.613, 11396.6, -7.25, 10.877, 7158.5, -6.48, 13, 1211.9, -5.31, 1.94, 2586.5, -4.93, 13, 442.5, -2.71, 10.094, 2418.3, 3.09, 13, 498.2, 3.76, 8.673, 2397.7, 4.12, 2.543, 1708.2, 5.94, 5.99, 7529, 7.45, 9.404, 15121.5, 7.59, 1.276, 6025.7, 8.97, 13, 9079.8, 9.08, 7.951, 4060.7, 13.11, 4.992, 81, 14.85, 0.755],
    [77.28, 9663.7, -1.79, 2415.6, -14.46, 12.21, 2209.2, -13.94, 7.91, 29.9, -11.77, 1.225, 3536.9, -11.59, 5.311, 4108.6, -9.43, 2.105, 16278.3, -9.42, 2.469, 141.8, -4.66, 1.717, 7699.5, -3.87, 4.264, 724.4, -2.47, 5.49, 261.3, -2.16, 4.596, 190.4, 2.54, 4, 389.7, 2.55, 8.032, 524.2, 2.91, 13, 6267, 5.42, 8.378, 1964.8, 7.36, 4.256, 3872.1, 7.4, 10.34, 124.8, 14.01, 0.382, 12895.1, 15.7, 5.008],
    [76.25, 4900.2, 4.19, 6339, -17.04, 1.017, 5195.1, -15.7, 9.849, 29.5, -10.91, 1.894, 1298.8, -9.78, 0.853, 2365.8, -9.51, 5.308, 4727.2, -8.48, 12.808, 8483.8, -5.82, 12.893, 450.7, -4.3, 8.446, 271.1, -2.1, 3.325, 503, 3.05, 13, 87.9, 6.41, 1.043, 5813.7, 6.76, 6.653, 12265, 8.17, 12.012, 8942.9, 9.52, 6.803, 4247.6, 9.81, 6.658, 7497.1, 12.36, 8.93, 14632.4, 14.12, 0.928, 2048.9, 16.02, 1.253],
    [95.96, 8719.9, 1.21, 5511.1, -22, 1.255, 11551.2, -11.19, 2.491, 3695.6, -10.13, 10.693, 30.1, -8.63, 2.292, 2014.4, -7.64, 13, 2447.3, -7.63, 0.884, 1081.3, -6.42, 4.062, 13599, -4.23, 12.997, 452.4, -4.01, 7.217, 881.4, 3.19, 12.167, 4218.1, 3.19, 10.822, 391.3, 3.26, 5.378, 510.2, 5.32, 7.192, 1754.1, 6.84, 2.806, 3931.1, 7, 9.997, 12792.9, 11.07, 8.178, 7233, 12.19, 2.149, 82.5, 12.54, 0.627],
    [87.71, 8650.3, 1.29, 2355.7, -22, 2.439, 3428.9, -18.34, 2.329, 29.6, -14.73, 1.828, 7239.8, -11.85, 8.643, 5313.4, -6.51, 8.113, 137.4, -5.89, 1.345, 709.1, -5.08, 9.209, 465.7, -4.07, 7.274, 270.3, -3.69, 3.764, 192.6, 2.21, 3.964, 400.6, 2.77, 12.48, 517, 2.82, 8.532, 4058.3, 8.06, 6.524, 6280.3, 8.1, 9.223, 2769.4, 12.37, 5.989, 104.9, 12.51, 0.354, 1913.6, 13.83, 3.654, 12628.5, 17.47, 2.856],
    [79.6, 5925.7, 0.6, 8147.4, -17.82, 2.313, 4717.1, -16.76, 7.024, 5061.1, -15.27, 5.517, 5849.2, -7.17, 12.319, 2396.1, -5.81, 11.23, 11406.9, -3.74, 5.87, 1016.5, -2.77, 3.07, 424.8, -2.38, 10.271, 316.9, -2.24, 3.782, 339.3, 3.15, 4.165, 2654.9, 5.16, 4.507, 1981.5, 7.64, 2.049, 84.8, 8.95, 0.613, 7463.3, 9.63, 12.742, 4263.8, 10.89, 4.536, 15334.2, 11.47, 1.694, 8911, 13.21, 4.395, 12437.4, 14.43, 4.65],
    [77.03, 7327.6, 0.13, 4882.8, -22, 3.258, 10163.2, -12.9, 1.683, 3148.4, -10.9, 1.868, 6671.1, -10.81, 13, 2508.7, -10.58, 12.987, 1503.4, -6.94, 1.141, 422.8, -3.89, 7.307, 5999.6, -3.69, 12.717, 5804.5, -3.31, 12.999, 873.7, 3.47, 6.388, 485.1, 3.64, 1.339, 2375.8, 3.96, 13, 2699, 6.2, 5.413, 6276, 6.28, 13, 8709.4, 7.08, 7.937, 1708.7, 8.65, 5.413, 87, 10.44, 0.515, 13881.2, 14.16, 2.203],
    [47.11, 10651, -4.84, 2369.8, -22, 11.775, 4475.5, -11.34, 7.236, 3694.6, -9.45, 5.02, 757.1, -6.33, 10.215, 29.6, -5.66, 2.655, 629.2, -3.48, 12.661, 1434, -3.15, 13, 68.3, -2.61, 5.625, 57, 2.78, 5.777, 307, 3.16, 1.822, 6115.8, 3.47, 13, 538.5, 4.84, 5.938, 784.3, 5.05, 1.301, 1835.8, 5.93, 2.613, 10682.7, 6.04, 1.083, 375.3, 6.07, 3.601, 188.6, 8.77, 2.354, 95.7, 11.51, 0.782],
    [64.91, 9527.2, -2.1, 11550.2, -17.62, 6.299, 4844.7, -15.21, 0.28, 927.7, -11.14, 2.28, 31.7, -10.64, 1.24, 477.8, -9.63, 9.559, 397.5, -5.61, 4.923, 9574.6, -5.38, 10.275, 219.4, -3.54, 6.691, 5251.4, -2.97, 8.735, 338.5, 2.43, 7.298, 2180.7, 7.08, 9.603, 3655.9, 7.08, 11.517, 16155.5, 7.86, 5.211, 1235.8, 8.54, 2.228, 114.7, 12.86, 0.28, 4562.7, 13.2, 6.07, 6149.9, 15.16, 3.707, 2944.6, 19.48, 4.041],
    [111.87, 5991.1, -2.92, 11579.4, -22, 4.12, 6674.8, -21.94, 2.112, 1861.4, -10.46, 4.755, 481, -9.61, 9.542, 3414.3, -8.69, 1.753, 918.5, -8.64, 2.614, 215, -6.95, 4.281, 392.5, -5.65, 5.721, 9296.1, -5.37, 11.235, 340.5, 4.9, 3.696, 2146.2, 6.06, 11.036, 202.6, 8.29, 1.623, 10614.4, 9.1, 9.492, 2783.6, 9.38, 7.133, 3443.2, 9.55, 6.407, 5783.9, 15.03, 3.406, 76.4, 15.81, 0.525, 14774, 19.72, 1.393],
    [58.52, 3734.5, -7.89, 4594.9, -22, 10.599, 1847.2, -21.41, 4.153, 877.6, -13.33, 5.263, 7761.2, -10.36, 12.122, 471.5, -9.4, 6.123, 10912.5, -7.44, 3.901, 705, -7.09, 13, 32, -6.5, 1.974, 3536.9, -5.6, 13, 59.3, 5, 4.5, 182, 7.11, 4.09, 339.7, 8.68, 2.284, 4128, 9.78, 8.962, 850.3, 10.64, 5.862, 5940.8, 11.81, 6.184, 16044.4, 15.67, 1.439, 121.5, 15.92, 0.481, 15388.7, 19.99, 0.363],
    [149.48, 6984.5, -1.94, 7217.5, -19.33, 0.799, 3350.1, -13.29, 10.066, 1254.2, -12.93, 0.714, 483.4, -7.24, 10.043, 387.8, -4.86, 5.767, 2512.8, -4.77, 9.5, 203.6, -4.04, 2.119, 955.2, -3.24, 13, 2199.6, 2.47, 9.958, 338.7, 2.62, 9.649, 769.6, 3.33, 13, 184.2, 3.8, 5.877, 4697.7, 4.9, 10.493, 1300.2, 11.98, 3.184, 3146.3, 15.24, 1.688, 6306.5, 17.85, 3.683, 65, 20, 0.373, 16477.6, 20, 1.457],
    [122.98, 6511.6, -1.67, 1111.9, -21.99, 2.438, 7296.6, -12.79, 3.615, 9156.8, -11.58, 0.539, 8997.3, -10.54, 6.826, 6070.3, -9.41, 12.956, 490.7, -8.63, 7.239, 1811.9, -8.52, 3.62, 3979.8, -6.34, 10.594, 389.9, -5.03, 7.94, 205.9, -3.95, 3.674, 338.5, 3.44, 8.016, 189.1, 4.82, 3.267, 8192.9, 5.9, 11.541, 5545.3, 6.67, 4.568, 6493.5, 7.92, 8.273, 15947.7, 16.16, 1.351, 1207.5, 17.64, 2.539, 61.3, 20, 0.389],
    [101.22, 7256.8, -3.12, 8360.7, -22, 1.85, 2383.6, -18.37, 13, 1035.3, -14.3, 1.309, 444.6, -12.99, 2.1, 11018.7, -12.07, 4.497, 3794, -11.24, 3.69, 1859.7, -11.19, 6.144, 4963, -8.91, 12.269, 246.6, -6.17, 2.4, 711.7, -4.6, 13, 1166.7, -3.12, 13, 1009.8, 5.65, 6.285, 367, 6.19, 4.677, 1304.3, 7.43, 8.929, 4123.2, 8.13, 5.522, 13399.7, 8.7, 7.162, 55.6, 12.67, 1.771, 198.2, 17.2, 0.483],
    [63.62, 8395.8, -2.5, 7477.7, -21.88, 1.248, 957, -13.49, 2.06, 9346.6, -11.17, 2.957, 445.4, -9.71, 2.353, 3274.2, -8.12, 12.957, 1948.4, -6.76, 3.46, 5359, -5.82, 7.945, 2443.3, -5.16, 9.167, 217, -4.37, 6.538, 334.7, 2.95, 9.447, 4472, 5.4, 9.909, 1248.5, 5.96, 2.553, 2160.8, 7.46, 6.688, 8518.2, 8.06, 6.847, 2976.8, 10.09, 3.639, 15423.1, 10.23, 3.375, 118, 12.64, 0.28, 6284.9, 15.61, 3.224],
    [60.04, 5787.8, -3.31, 7183.8, -22, 1.502, 3168, -12.78, 10.874, 896, -11.65, 1.586, 482.4, -10.02, 9.473, 1859, -8.52, 7.078, 396.9, -7.97, 4.645, 3852.4, -7.45, 13, 219.1, -4.81, 5.698, 729.3, -1.1, 12.708, 341.2, 2.97, 7.407, 1343.8, 3.58, 3.903, 2944.1, 4.86, 12.407, 2782.7, 5.45, 8.344, 3533.8, 5.59, 7.186, 806.1, 6.26, 12.985, 123.1, 13.88, 0.28, 5877.1, 14.06, 7.813, 14871.5, 20, 1.182],
    [112.99, 2883.6, -3.87, 1812.2, -16.33, 12.869, 1750.6, -11.84, 6.103, 8873.4, -9.29, 13, 467.2, -9.01, 7.397, 707, -8.88, 13, 7612, -8.09, 11.756, 2538.5, -6.96, 0.28, 1187, -6.56, 8.055, 3523.2, -5.13, 13, 1375.9, 3.27, 12.878, 2853.4, 5.79, 10.351, 347.1, 7.56, 2.87, 168.1, 10.45, 1.335, 6194.3, 11.24, 7.055, 4112.3, 13.51, 6.576, 52.5, 19.84, 0.642, 13825.7, 19.93, 0.706, 14216.7, 20, 0.732],
    [74.11, 3844.3, 3.05, 35, -22, 3.006, 4264.2, -21.15, 3.962, 11514.7, -12.95, 8.314, 5097.6, -10.1, 1.649, 2350.6, -8.7, 7.315, 830.4, -8.36, 7.913, 696.2, -5.28, 11.486, 6840.7, -4.74, 12.902, 1393.8, -4.04, 1.676, 413.5, -3.21, 1.917, 179.6, 2.26, 8.809, 768.3, 4.51, 13, 6095.4, 5.02, 10.361, 910.5, 6.49, 4.569, 83.2, 7.83, 0.739, 8728, 13.45, 6.911, 4090.6, 19.91, 1.475, 15257.9, 20, 1.817],
    [81.38, 3716.7, 1.65, 35.1, -21.39, 3.241, 2955.4, -11.23, 0.406, 827.2, -10.67, 10.293, 698.9, -7.07, 9.318, 1821.7, -6.15, 13, 5314.4, -5.64, 4.23, 461, -3.28, 13, 13818.2, -2.63, 12.999, 595.5, 1.35, 13, 2067.7, 2.03, 9.382, 179.8, 2.53, 8.82, 5985.3, 4.18, 12.996, 8514.3, 5.34, 4.529, 12748.2, 5.67, 7.486, 3082.3, 6.96, 2.927, 80, 10.33, 0.543, 848.7, 10.93, 2.373, 16333.8, 12.06, 6.641],
    [77.36, 4290.9, -5.28, 4593.8, -18.51, 4.41, 10997.6, -18.17, 4.081, 33.7, -17.31, 4.344, 1904.3, -15.88, 12.511, 2401.9, -9.2, 2.955, 5854.5, -6.6, 9.299, 8509.1, -5.19, 7.6, 238.7, -2.13, 12.043, 610.3, 3.23, 9.099, 182.5, 4.72, 8.179, 58.9, 6.31, 4.157, 3586.2, 8.73, 2.081, 912, 10.79, 3.484, 11924.5, 12.52, 13, 128.6, 13.64, 0.385, 10404.1, 14.21, 5.526, 14689.3, 16.68, 4.184, 16246.8, 19.97, 3.191],
    [79.57, 6390.9, -0.39, 36, -22, 4.398, 6770.5, -19.97, 1.676, 12137.5, -16.75, 7.46, 9180.5, -14.44, 2.501, 4203.4, -10.4, 13, 7849.8, -8.38, 10.34, 2442.7, -7.96, 6.221, 433.5, -4.93, 11.146, 5092.7, -3.57, 13, 691.6, -1.54, 13, 583, 3.51, 12.476, 1965.5, 6.4, 3.482, 3069.9, 6.41, 3.999, 948.3, 7.85, 6.483, 6109.8, 8.43, 13, 16166.3, 10.04, 4.242, 72.8, 12.39, 0.468, 8642.4, 17.26, 7.634],
    [72.71, 3373.3, -0.97, 36.2, -22, 4.097, 4484.3, -11.18, 11.885, 7668.9, -9.77, 0.649, 1797.6, -9.63, 11.847, 2353.6, -5.96, 4.804, 1472.8, -3.5, 9.61, 445.7, -2.95, 12.343, 688.5, -2.35, 11.033, 531.5, -2.13, 11.042, 1729.3, -0.99, 8.934, 358.7, 1.65, 11.01, 487, 1.99, 11.024, 586.1, 3.16, 12.07, 5922.6, 6.39, 5.808, 932.6, 7.11, 8.222, 65.8, 12.93, 0.367, 12236, 15.16, 1.63, 16119.8, 20, 3.072],
    [99.59, 4644.8, 2.22, 34.4, -21.54, 1.684, 8510.8, -21.45, 1.225, 4569.2, -16.65, 6.703, 1843.6, -12.11, 6.818, 2252.5, -12.03, 1.076, 5836.9, -8.36, 9.663, 447.6, -6.71, 12.226, 9237.1, -3.53, 11.047, 251.7, -2.83, 10.259, 7223.4, 1.6, 12.831, 372.1, 2.27, 11.018, 10000.7, 3.69, 11.002, 3710.5, 4.13, 3.786, 185.7, 6.14, 5.228, 1706.4, 8.41, 5.5, 917.5, 9.44, 4.69, 16064, 17.74, 1.312, 50.3, 17.79, 0.656],
    [36.93, 7172, 0.96, 35.9, -20.12, 3.417, 8320.7, -11.24, 0.486, 4244.5, -9.77, 3.992, 6293, -9.55, 2.494, 2425.3, -7.84, 5.898, 433.2, -6.19, 9.452, 10160.5, -5.86, 6.561, 691.1, -2.19, 13, 180.3, 2.76, 5.884, 585.7, 2.93, 13, 1883.9, 5.56, 3.039, 8779.7, 6.51, 9.718, 947.3, 6.89, 6.906, 89.5, 8.41, 0.796, 2947.3, 9.14, 2.474, 3893.1, 9.18, 7.978, 6207.5, 10.61, 10.635, 16439.6, 15.96, 1.725],
    [38.21, 3715.9, 1.68, 35.9, -19.72, 3.53, 5759.1, -18.65, 0.852, 1805.7, -9.73, 9.943, 457, -6.5, 6.124, 532.5, -5.26, 10.591, 9693.3, -5.2, 13, 688.2, -4.16, 10.958, 1453.6, -3.55, 9.377, 2321.1, -3.3, 3.882, 3936.9, 0.59, 3.408, 180.2, 3.01, 6.64, 578.5, 3.96, 8.919, 11371.9, 5.75, 13, 938.5, 5.95, 10.107, 484.3, 7.62, 12.997, 90.9, 7.89, 0.786, 6031.1, 8.45, 4.69, 16995.9, 20, 0.604],
    [77.03, 5989.6, 2.43, 6081.2, -21.58, 0.608, 1829.4, -20.94, 4.279, 35.5, -14.96, 4.882, 8826.4, -14.49, 4.995, 4519.2, -12.11, 5.207, 13429.8, -9.56, 4.228, 450.2, -7.07, 12.561, 2530.1, -5.92, 13, 71.4, -4.46, 5.87, 254.5, -3.19, 4.365, 58.6, 4.53, 5.873, 11947.3, 6.8, 13, 188.3, 7.26, 4.188, 36.2, 7.86, 0.29, 917.3, 8.7, 4.129, 3718.8, 9.37, 3.137, 1727.9, 11.9, 4.54, 15421.5, 15.66, 1.71],
    [99.93, 5248.4, 0.7, 31, -20.91, 3.155, 818.4, -10.62, 4.533, 486, -4.49, 9.691, 3545.6, -4.3, 11.277, 1541.9, -3.28, 6.017, 6534.1, -3.26, 10.957, 4172.2, -2.78, 11.017, 3537.7, -2.62, 11.021, 4928, -2.03, 11.01, 3850.2, 2.21, 11.018, 3850.2, 2.45, 11.013, 3286, 3.1, 11.038, 5536.7, 3.28, 10.797, 10753.4, 3.82, 11.004, 2742.9, 5.23, 5.126, 15741.2, 9.56, 4.974, 100.7, 12.54, 0.754, 8525.1, 14.38, 8.636],
    [127.17, 6090.4, -1.92, 3886.9, -19.43, 4.903, 9708.9, -17.98, 5.172, 32.8, -17.49, 4.27, 817.1, -13.44, 5.796, 7224.3, -12.34, 10.254, 12960.6, -8.66, 7.391, 2393.6, -7.96, 8.262, 1852.2, -5.34, 10.947, 5212.1, -3.47, 7.141, 485.4, -3.15, 13, 1013.3, 2.99, 13, 1325, 3.25, 12.196, 6675.6, 4.24, 11.171, 8396.1, 5.2, 9.542, 3638.2, 9.28, 3.155, 766.3, 9.64, 7.248, 10525.8, 14.23, 7.946, 95, 18.03, 0.567],
    [124.65, 6397, 0.37, 9477.9, -22, 2.663, 876.5, -19.52, 4.076, 4863.8, -10.39, 1.268, 2492.2, -8.2, 13, 1234.1, -7.67, 8.142, 12352.6, -5.35, 10.941, 712.9, -5.21, 11.043, 32.8, -4, 2.688, 469.8, -2.9, 10.855, 838.4, -2.77, 11.018, 144.8, -2.64, 10.92, 713.7, -2.29, 11.013, 186.1, 2.31, 10.999, 362.4, 2.58, 10.975, 774.8, 5.45, 10.985, 6705.9, 8.88, 6.781, 103.1, 12.96, 0.481, 8819.4, 20, 6.221],
    [129.33, 10251.6, 2.8, 31.4, -22, 4.835, 10621.9, -11.2, 9.04, 821.3, -7.98, 8.904, 829.9, -7.63, 0.791, 8004.6, -7.36, 0.879, 3552.3, -3.11, 9.385, 1541.6, -3.03, 9.519, 3535.7, -2.74, 9.563, 8336.5, -1.79, 11.021, 495.6, -1.29, 11.003, 562.2, 1.16, 10.988, 2238.3, 1.35, 11.002, 707.6, 3.88, 2.333, 2768, 4.52, 5.795, 3884.8, 4.58, 11.056, 3311.3, 6.12, 12.343, 11727, 8.33, 9.021, 94.2, 13.05, 0.787],
    [128.58, 12706.7, -7.59, 32.8, -22, 5.091, 826.7, -11.01, 8.591, 2450.7, -10.26, 5.949, 2988.5, -8.06, 13, 6455.7, -8.01, 6.849, 14779.1, -7.62, 7.394, 952.3, -6.15, 4.151, 4449.2, -5.61, 2.675, 1841.3, -4.4, 12.422, 2759.3, 1.15, 13, 1643.8, 2.44, 13, 98.7, 3.75, 2.341, 1314.7, 3.77, 10.061, 6611.5, 6.25, 2.756, 1010.2, 6.47, 8.411, 791.2, 9.01, 3.705, 2897.4, 10.28, 1.47, 90.8, 20, 0.28],
    [62.75, 9398.6, -5.47, 29.1, -17.01, 1.69, 9182.7, -7.61, 12.959, 6516.6, -6.95, 3.978, 868.5, -6.92, 4.874, 3339.5, -5.96, 12.992, 1244.1, -5.1, 9.466, 2367, -4.36, 7.517, 700.9, -4.32, 13, 74.3, -2.55, 5.734, 307.6, -2.11, 13, 550.8, 2.58, 8.722, 109.4, 3.46, 3.349, 3830.3, 3.6, 4.987, 186.5, 4.28, 4.864, 1688.7, 6.12, 5.933, 2193.8, 6.68, 7.693, 16152.6, 10.55, 3.81, 149.8, 12.89, 0.28],
    [70.77, 10498.8, 2.28, 10412.3, -20.42, 3.076, 833.7, -11.63, 9.17, 29.1, -8.47, 2.37, 944.5, -6.4, 10.941, 3552.7, -5.89, 13, 1402.3, -5.87, 1.614, 4181.3, -4.72, 12.989, 8715.1, -4.43, 5.269, 6040.1, -3.21, 5.297, 484.7, -2.81, 2.882, 2276.7, 2.03, 2.327, 5423.6, 2.12, 9.151, 7884.8, 2.63, 11.719, 180.5, 3.12, 2.612, 3926.1, 4.5, 2.815, 102.1, 8.55, 1.434, 9796.1, 10.27, 6.603, 11624.6, 11.52, 6.155],
    [73.66, 11389.1, 0.66, 3013.6, -10.96, 12.991, 836.1, -10.16, 4.858, 6415.5, -10.16, 6.76, 30.8, -9.55, 2.623, 2485.8, -9.29, 7.333, 6692.4, -8.86, 0.403, 1878.4, -4.36, 12.053, 497.4, -2.52, 11.243, 69.4, -2.4, 3.981, 404.3, -2.25, 10.842, 137.3, -1.57, 3.182, 182.7, 2.01, 5.483, 2257.6, 2.14, 5.206, 3812.2, 3.2, 13, 764.3, 6, 10.368, 2844, 8.5, 2.734, 6594.4, 9.06, 1.882, 104.6, 11.47, 0.774],
    [64.03, 7341.1, -2.55, 866.5, -17.84, 5.646, 9637.9, -15.35, 12.996, 6223.4, -14.97, 1.221, 2507.6, -8.13, 9.543, 1215.5, -6.27, 10.158, 712.9, -4.03, 11.168, 70.3, -3.77, 9.532, 470.2, -2.9, 9.875, 838.1, -2.88, 11.145, 143, -2.88, 10.067, 104.7, 2.16, 5.625, 559, 2.34, 10.895, 369.9, 2.49, 10.554, 2077.1, 4.25, 1.819, 775.2, 4.73, 11.079, 16675.6, 7.14, 2.443, 139.9, 12.52, 0.506, 6668.5, 13.22, 5.65],
    [84.68, 9658.2, 7.29, 31.7, -16.22, 3.027, 3271.4, -15.74, 10.555, 29.9, -15.39, 1.796, 1794.3, -12.17, 0.722, 11999, -11.39, 3.102, 303.7, -11.08, 9.003, 1878.3, -6.92, 13, 9714.8, -6.47, 12.996, 1342.6, -5.19, 13, 651.7, -4.78, 5.065, 381.7, -3.56, 7.254, 72.5, -3.11, 4.905, 58.9, 2.7, 7.406, 460.2, 3.44, 9.033, 8077.3, 3.81, 3.757, 1749.7, 4.7, 9.555, 183.8, 4.7, 6.373, 2160.6, 5.56, 6.325],
    [77.5, 4406.4, -0.29, 4245.2, -17.24, 4.363, 36.3, -10.73, 4.559, 9002.9, -10.52, 13, 2593.9, -9.12, 4.586, 6563.3, -7.29, 13, 1969.1, -6.5, 10.772, 631.2, -6.04, 3.829, 295, -4.96, 13, 3547.4, -3.89, 7.832, 467.6, 5.56, 9.173, 1761.6, 5.64, 6.353, 5485.7, 6.87, 12.939, 9873.5, 6.99, 7.89, 7345.9, 7.24, 13, 3071.4, 7.27, 7.355, 3964.1, 9.32, 10.595, 155.4, 10.43, 0.628, 15421.8, 19.37, 0.92],
    [94.23, 9615.4, 0.17, 29.8, -19.98, 2.475, 305.7, -13.59, 11.786, 775.1, -12.5, 1.618, 10184.6, -9.87, 2.282, 376.3, -7.86, 2.816, 2496.6, -6.82, 9.112, 6081.8, -5.36, 7.112, 75.9, -5.31, 2.177, 3770.9, -4.95, 13, 627.8, -4.8, 13, 1951.3, -4.71, 10.498, 2811.3, 3.44, 13, 1570.2, 3.56, 2.174, 59.8, 4.46, 4.57, 183.6, 6.26, 4.41, 8391.7, 10.13, 4.519, 75, 10.21, 0.543, 440.7, 10.67, 0.79],
    [111.68, 10696.2, 2.31, 10354.1, -15.99, 7.19, 36.4, -10.76, 4.995, 1966.1, -9.86, 6.723, 1258.5, -9.57, 1.79, 3609.1, -8.83, 1.495, 517.1, -7.6, 0.858, 8788.2, -7.51, 8.706, 297, -4.47, 13, 620.6, -1.93, 12.981, 217.1, -1.66, 4.702, 9758.8, 2.51, 12.999, 183.6, 2.72, 7.468, 3186.9, 6.97, 9.465, 469.2, 7.06, 6.187, 11696.4, 7.58, 8.902, 153.1, 7.73, 0.301, 4098, 8.94, 4.628, 1763.5, 10.82, 1.483],
    [96.88, 11088.5, -1.37, 3735.8, -12.72, 5.687, 36.1, -11.98, 4.314, 2600.1, -10.99, 4.2, 2578.4, -10.79, 0.28, 1955.3, -7.24, 9.08, 14435.8, -5.8, 10.107, 295, -4.77, 13, 71, -3.24, 3.17, 632.4, -3.12, 4.456, 141, -0.75, 8.084, 60.5, 1.49, 7.974, 181.7, 3.26, 6.827, 12880, 3.6, 11.599, 915.8, 4.44, 2.931, 469.3, 6.36, 7.293, 1759.4, 7.71, 3.831, 118.6, 11.22, 0.305, 3181, 18.1, 0.888],
    [125.44, 6202.9, -0.19, 4614.9, -17.51, 10.288, 3509.3, -13.96, 8.315, 2643.8, -11.75, 7.913, 35.7, -9.41, 4.833, 674.6, -9.32, 2.545, 5431.6, -8.84, 6.291, 6425, -8.49, 10.927, 8514.3, -7.82, 7.6, 296.4, -6.06, 13, 1286.4, -4.3, 1.919, 3914.3, 1.6, 13, 7635.5, 3.16, 12.999, 182, 3.84, 5.451, 1722, 5.44, 11.288, 473.7, 5.89, 6.831, 5056.9, 7.02, 8.105, 83.2, 11.88, 0.281, 16389.3, 18.46, 1.05],
    [80.36, 9321.6, 1.69, 10426.6, -15.33, 9.668, 8683.6, -11.87, 8.525, 509.1, -10.07, 1.08, 6130.1, -9.8, 9.117, 3602.6, -8.09, 12.873, 1959.7, -5.78, 10.858, 297.1, -5.7, 12.278, 1284.9, -5.14, 2.642, 35.6, -3.31, 9.164, 217.5, -2.58, 4.55, 1785.6, 1.25, 12.982, 181.8, 2.66, 7.738, 49.2, 4.9, 2.687, 16808.5, 5.03, 0.338, 11728.6, 6.16, 10.3, 1667.6, 6.65, 2.704, 193.8, 8.21, 0.459, 474.2, 10.05, 4.849],
    [54.5, 11408.6, -1.31, 293.9, -10.09, 9.6, 34.7, -9.9, 3.075, 1120.2, -8.17, 0.388, 2648.3, -7.41, 3.082, 70.9, -6.08, 3.075, 1949.2, -5.65, 12.692, 4106, -3.02, 4.954, 624.3, -2.4, 12.855, 229.8, -2.03, 3.525, 180.5, 5.1, 3.891, 4974.9, 5.52, 2.284, 2222.7, 6.85, 7.95, 283.8, 6.89, 2.581, 3083.3, 8.24, 4.609, 471.6, 8.41, 5.713, 971.2, 8.85, 1.632, 92.9, 9.43, 0.336, 1734.6, 11.11, 4.001],
    [46.75, 13615.4, -3.47, 3323.6, -14.91, 7.875, 13520.4, -13.66, 0.789, 764.9, -12.7, 4.137, 34, -8.54, 4.392, 2716.5, -7.64, 8.419, 1387, -7.45, 8.59, 297.7, -7.24, 13, 624.6, -5.64, 13, 9140.8, -4.07, 7.052, 1124.3, -3.51, 5.701, 55.8, 2.36, 6.85, 7638.5, 3.05, 9.954, 182.3, 3.54, 7.469, 5464.4, 4.67, 4.793, 476.8, 6.09, 5.476, 1714.7, 7.23, 9.315, 2213.1, 7.64, 8.635, 159, 11.97, 0.478],
    [119.05, 4048.6, 4.49, 2903.1, -21.3, 7.655, 8677.8, -16.02, 13, 29.1, -12.35, 2.707, 6959.2, -10.87, 13, 550.6, -7.22, 1.416, 329.9, -7.12, 7.955, 5001.8, -7.06, 1.116, 1908.1, -5.4, 8.126, 2525.7, -2.63, 12.728, 1202.1, 1.97, 4.013, 1501.2, 4, 5.9, 374.4, 4.28, 13, 3424.3, 6.57, 2.86, 2092.9, 10.61, 3.82, 61.7, 10.63, 0.601, 8972.5, 13.97, 2.076, 6440.5, 16.03, 9.521, 15954.8, 19.18, 2.34],
    [160.39, 5962.6, 3.88, 29.7, -17.8, 5.024, 1893.9, -16.26, 4.748, 12670.2, -15.67, 5.979, 599.9, -9.93, 2.74, 10222.3, -6.66, 9.986, 323.4, -6.33, 10.071, 3621.1, -6.01, 8.996, 5156.4, -4.83, 13, 2388.3, -4.47, 9.192, 1335.7, -2.39, 9.514, 186, -2.07, 2.061, 143.8, 2.32, 4.868, 3402.5, 3.9, 1.714, 9319.2, 6.89, 11.772, 2048.8, 8.22, 4.314, 6823.1, 8.85, 3.588, 15420.3, 12.42, 2.195, 61.7, 17.25, 0.481],
    [65.61, 7161.1, 4.92, 12560.7, -22, 4.811, 806.5, -22, 2.038, 11362, -17.95, 5.144, 615.2, -17.51, 5.429, 1856.7, -16.08, 7.161, 1012.8, -11.62, 9.187, 28.9, -9.32, 1.658, 329.2, -8.75, 9.35, 478.2, -6.82, 5.649, 4662.6, -5.81, 9.51, 1199.8, 2.4, 13, 7847.4, 4.76, 13, 293.8, 4.81, 9.788, 143.1, 5.35, 4.189, 4214.3, 5.59, 7.972, 3260.6, 5.71, 3.789, 15758.4, 12.18, 0.837, 646.5, 16.36, 1.868],
    [49.25, 5093.4, 4.07, 4108, -20.08, 1.972, 2962.7, -16.99, 7.94, 2635, -15.8, 5.446, 8960, -15.6, 9.144, 30.3, -14.65, 3.104, 6604.5, -11.37, 3.215, 1928, -8.04, 8.627, 322.5, -5.43, 9.585, 552.9, -4.07, 2.145, 4811.8, -3.01, 11.021, 4812.4, -2.85, 10.995, 4341.8, 2.4, 11.031, 5329.8, 3.27, 10.522, 90.2, 3.96, 0.668, 2135.9, 4.08, 7.582, 8331.3, 8.65, 5.644, 3050.2, 15.25, 0.708, 15680.3, 17.99, 2.943],
    [52.29, 4605.2, 4.62, 3573.1, -14.66, 2.028, 2249.9, -11.9, 2.591, 337.2, -6.52, 8.436, 617.2, -6.22, 8.186, 905.5, -4.9, 12.975, 480.3, -3.89, 3.043, 2840.6, -2.79, 11.023, 6446.1, -2.18, 11.056, 3305.4, -1.87, 11.098, 3081.1, 2.43, 11.141, 674.8, 3.4, 2.912, 1115.5, 4.42, 6.443, 377.7, 4.85, 11.253, 99.9, 5.04, 0.409, 3999, 7.37, 5.007, 2415.8, 10.69, 6.815, 8802.3, 11.78, 3.934, 16249.9, 20, 2.529],
    [40.53, 7325.4, 5.27, 1031.4, -19.51, 3.718, 8256.2, -19.07, 13, 12501.1, -14.29, 4.553, 1774.1, -13.58, 11.713, 342.6, -9.51, 7.934, 3972.5, -6.19, 0.28, 5438.1, -5.46, 13, 543.4, -5.42, 1.873, 1332.3, -4.81, 13, 293.4, 4.19, 8.583, 138.4, 5.19, 5.99, 4141.9, 5.98, 13, 1176.8, 6.33, 12.217, 377.6, 7.13, 8.626, 1629.3, 8.08, 10.94, 9154.1, 8.31, 8.833, 910.1, 12.98, 2.564, 15831, 14.86, 1.87],
    [114.05, 6172.5, -0.02, 5772.2, -19.14, 2.347, 2589.5, -17.21, 10.169, 3931.7, -14.07, 13, 2982.5, -11.83, 8.462, 11763.3, -8.38, 8.779, 6740.1, -7.14, 13, 1909.1, -7.01, 9.745, 329, -5.58, 5.939, 603.9, -4.18, 11.695, 440.1, -3.63, 3.177, 2124.5, 3.83, 10.13, 8403.3, 5.76, 13, 379.1, 6.42, 7.919, 15858.4, 8.56, 3.095, 4408.6, 8.81, 13, 1995.4, 11.34, 0.852, 6338.5, 13.44, 4.932, 54.8, 15.26, 0.519],
    [51.5, 4828.1, -2.56, 3317.4, -17, 4.828, 4652.3, -11.21, 13, 818.5, -9.48, 1.095, 6972.7, -8.56, 5.689, 335.5, -5.4, 10.522, 5648.9, -3.03, 11.102, 2327.4, -2.83, 11.088, 1496.3, 2.23, 10.947, 6073, 3.16, 11.084, 377.9, 5.75, 11.803, 3619, 7.35, 2.494, 732.3, 9.32, 3.953, 93, 10.26, 0.284, 1112.3, 11.86, 1.57, 9587.7, 12.28, 4.207, 7955.7, 15.7, 3.695, 15412.2, 16.05, 2.497, 16183.2, 19.89, 2.995],
    [50.29, 7177.2, 5.7, 12426.6, -19.48, 1.742, 1007.3, -14.3, 9.3, 5165, -12.21, 7.633, 340.9, -9.94, 10.759, 1795.4, -9.85, 8.228, 543.6, -7.98, 1.934, 2610.8, -6.85, 5.837, 7388.4, -5.56, 8.322, 1324, -5.45, 8.463, 3273.2, -4.76, 2.415, 184.4, -2.86, 2.998, 884.2, 3.84, 13, 1598.2, 4.49, 13, 4068.7, 4.61, 12.987, 139.1, 5, 5.741, 380, 5.43, 11.285, 9877.8, 11.91, 2.838, 15738.6, 18.89, 3.705],
    [96.75, 7172.6, -0.13, 40.1, -20.84, 4.448, 4904.7, -19.48, 0.338, 434.5, -10.99, 4.698, 3840.2, -10.94, 9.37, 806.3, -5.47, 10.195, 10273, -4.83, 1.652, 2551, -4.44, 6.912, 595.3, -3.87, 1.45, 194.6, 2.67, 3.463, 14639, 5.39, 6.048, 506.8, 6.55, 10.706, 89.8, 6.86, 0.607, 403.3, 7.4, 3.341, 10710.5, 8.23, 9.657, 4770, 8.52, 5.262, 2018.5, 10.03, 1.254, 2869.3, 12.07, 4.269, 8686.1, 13.27, 2.656],
    [68.43, 9041, -6.06, 41, -21.9, 4.3, 2534.8, -13.21, 6.981, 2027.5, -10.7, 0.453, 3207.9, -10.37, 4.881, 13661.4, -9.98, 10.026, 809, -7.51, 9.645, 426.2, -6.54, 5.631, 4952.7, -4.34, 12.672, 11462.5, -4.33, 13, 145.1, -3.47, 2.012, 243.3, -1.81, 4.752, 190.9, 1.14, 7.5, 510.6, 5.43, 11.96, 394.7, 5.44, 7.366, 1400.2, 7.57, 1.586, 9005.9, 10.74, 4.398, 2982.4, 15.3, 1.504, 148.7, 15.37, 0.414],
    [61.59, 7271.3, -8.72, 31.5, -22, 2.515, 436.4, -20.21, 2.661, 15721.5, -16.66, 2.359, 1084.8, -16.23, 2.408, 2517.4, -16.01, 8.4, 1365.9, -9.74, 11.37, 832.4, -8.02, 12.979, 6640.4, -6.9, 7.825, 3259.8, -2.61, 3.923, 144.2, -1.56, 3.74, 4350.2, 2.13, 12.995, 1625.8, 3.95, 11.42, 194.3, 4.94, 3.809, 516.2, 8.9, 7.125, 947.5, 9.46, 2.567, 132.6, 12.18, 0.344, 12684.3, 18.96, 0.438, 404.4, 19.99, 2.91],
    [40.68, 4581.7, -1.57, 3534.9, -15.71, 5.361, 40.3, -14.22, 2.373, 4031.9, -12.1, 4.932, 2613.4, -10.38, 7.973, 9651.8, -8.65, 13, 5588.1, -8.39, 5.103, 843.3, -5.93, 4.425, 438.5, -5.53, 4.519, 593, -2.73, 3.333, 1621.8, 1.97, 13, 189.9, 1.99, 5.024, 389.2, 2.77, 9.52, 895, 4.1, 8.236, 8676.7, 4.44, 3.748, 507.6, 5.54, 9.237, 107.7, 6.42, 0.602, 2859.5, 7.65, 3.213, 14414.1, 20, 1.193],
    [61.48, 6605.7, 1.74, 4593.1, -21.97, 0.658, 5047.3, -17.46, 9.373, 925.5, -8.21, 0.976, 3707.1, -7.79, 12.243, 6491.6, -7.63, 13, 2841.4, -7.49, 6.465, 452.6, -6, 7.409, 8114.2, -2.31, 9.922, 187.8, 1.74, 10.081, 392.4, 2.07, 10.964, 6084.2, 2.22, 11.049, 116.7, 4.49, 0.526, 3324.9, 4.77, 6.22, 509.5, 5.45, 11.571, 1502.1, 7.07, 4.624, 982.8, 8.67, 3.569, 12001.6, 8.73, 6.525, 5180.4, 18.75, 6.461],
    [50.76, 5491.9, 4.21, 3026.2, -18.89, 0.325, 459.3, -13.98, 9.107, 1388.4, -13.13, 7.522, 2387.1, -9.41, 9.557, 682, -6.78, 1.512, 7450.3, -4.43, 13, 3169.9, -3.74, 12.991, 3161.8, -3.71, 12.973, 252.1, -2.15, 1.954, 3504.8, 4.21, 8.007, 2883.3, 4.28, 6.265, 189.4, 5.08, 5.227, 5738.1, 8.1, 7.067, 486.2, 8.88, 2.166, 2190.8, 9.73, 10.444, 1201.6, 9.73, 1.982, 8962.6, 12.12, 3.47, 13784, 14.55, 1.132],
    [67.51, 3904, 3.57, 3498.2, -18.06, 9.922, 4133.8, -11.97, 2.753, 39.4, -10, 3.059, 734.6, -9.12, 0.6, 5514.3, -7.15, 6.915, 2581.3, -6.34, 11.158, 7193.3, -6.21, 2.026, 440.6, -4.78, 7.383, 830.9, -3.21, 12.992, 1823.4, -1.95, 12.443, 183.2, 2.35, 5.056, 103.2, 2.39, 1.433, 915.4, 2.9, 6.099, 2882.4, 4.7, 8.457, 510.2, 6, 11.309, 8392, 7.36, 7.265, 6065, 7.52, 13, 12559.7, 19.93, 0.777],
    [114.08, 6680.6, -1.38, 6764.6, -17.91, 7.687, 4297.4, -14.26, 12.977, 3629.7, -11.24, 0.664, 31.1, -10.11, 2.931, 836.4, -7.01, 8.61, 454.1, -6.67, 8.211, 1222.9, -5.55, 13, 624.7, -4.8, 2.858, 9769.5, -3.18, 10.704, 7823.7, -2.15, 11.043, 185.4, 1.72, 10.691, 8328.5, 2.19, 11.028, 2012.7, 3.73, 10.668, 906.6, 3.86, 3.469, 1522.4, 4.83, 4.826, 509.8, 5.71, 8.828, 12613.6, 13.36, 2.712, 47.6, 16.24, 0.328],
    [46.15, 6945.7, -4.8, 1361.1, -20.18, 8.513, 2429.3, -11.16, 7.004, 4333.1, -10.47, 5.703, 461.3, -9.3, 8.023, 6698.2, -8.37, 10.393, 784.7, -7.42, 1.502, 3405.5, -6.98, 4.316, 1781.5, -6.8, 7.5, 9763, -5.11, 9.166, 244.3, -2.12, 6.222, 392.5, 4.14, 8.735, 2150.4, 4.35, 13, 187.3, 4.93, 5.845, 8646.3, 6.54, 7.275, 511.1, 7.8, 7.359, 107, 9.12, 0.28, 1249.9, 9.22, 1.197, 12304.3, 19.37, 1.599],
    [94.04, 9293.7, 2.18, 2945.6, -19.23, 13, 11416.5, -10.63, 2.365, 1711.6, -10.28, 13, 273.2, -10.18, 9.7, 30, -10.13, 4.642, 1246.4, -7.33, 5.219, 585.2, -3.91, 8.476, 352, -2.5, 9.815, 932.6, -1.56, 11.36, 1978, 2.3, 13, 247, 3.13, 7.077, 4781.6, 4.43, 2.577, 95.6, 4.48, 1.5, 416.6, 5.06, 3.878, 52.5, 5.67, 4.587, 168.3, 6.32, 3.782, 12546.6, 8.07, 3.33, 7267.2, 8.18, 2.416],
    [111.55, 4538.3, 2.78, 2938, -14.55, 1.541, 4729.2, -10.5, 6.409, 572.6, -7.99, 2.984, 33.2, -7.94, 6.466, 267.6, -6.28, 9.464, 7495.1, -6.02, 12.081, 2359.3, -5.22, 7.518, 9507.8, -4.52, 11.042, 357.7, -4.17, 8.01, 1783.6, -2.6, 11.022, 3853, -2.33, 11.09, 6649.3, 2.72, 4.764, 4150.7, 2.87, 11.032, 421.3, 4.66, 7.303, 1575.6, 6.35, 6.974, 82.2, 8.45, 0.338, 13825.9, 11.63, 0.759, 2818.5, 16.68, 5.466],
    [81.56, 7517.3, -0, 276.7, -13.56, 9.493, 696.6, -12.97, 1.571, 341.2, -7.75, 2.853, 1772.1, -7.06, 8.426, 30.2, -5.2, 6.123, 569.9, -4.61, 13, 2223.7, -4.58, 8.522, 10078.4, -4.14, 5.854, 5521.1, -3.78, 13, 220.9, -2.84, 10.122, 3897.7, 3.29, 13, 166.1, 4.08, 7.173, 52.9, 6.11, 4.858, 1588.1, 6.15, 1.255, 171.4, 6.98, 0.395, 424.2, 7.52, 0.886, 12128.2, 7.66, 2.854, 7561.7, 10.53, 4.579],
    [90.93, 9509.9, 4.26, 31, -13.07, 4.342, 9469.2, -11.86, 9.607, 1789.6, -9.77, 6.138, 1139.3, -9.37, 1.869, 7990, -6.57, 5.135, 515.7, -6.29, 1.187, 3139.8, -5.78, 1.508, 192.8, -5.71, 3.991, 269, -3.98, 13, 2029.5, 1.98, 13, 7174.4, 2.46, 13, 95.4, 3.03, 2.071, 3740.5, 6.48, 5.754, 2896.1, 6.57, 11.011, 427.1, 6.88, 6.017, 10708.6, 7.8, 10.777, 180.8, 7.95, 2.037, 1587.3, 10.27, 1.692],
    [55.81, 10701.4, -2.22, 2391.7, -17.69, 2.688, 31.1, -14.77, 3.64, 3385.7, -12.54, 4.804, 1768.8, -9.25, 8.713, 268.4, -7.77, 8.958, 13341.6, -6.05, 7.247, 575.5, -3.4, 2.608, 65.5, -2.8, 5.011, 359.7, -2.74, 8.408, 1212.7, -2.59, 3.096, 11566.1, 3.3, 9.213, 801.6, 3.6, 3.334, 165.5, 5.25, 4.094, 271.7, 7.05, 1.915, 422.9, 7.42, 4.514, 1635.5, 7.88, 3.294, 105.9, 9.11, 0.793, 2790, 18.49, 1.399],
    [110.69, 6891.3, 2.57, 4591.2, -11.2, 1.556, 31.4, -10.59, 4.816, 606.7, -10.22, 2.384, 2421.4, -10.09, 6.925, 5678.4, -9.54, 12.708, 3185.4, -9.05, 11.982, 268.5, -5.87, 12.966, 1756, -5.78, 10.073, 8145.4, -5.01, 7.566, 1155.4, -4.92, 2.155, 3702.6, 2.36, 12.987, 165.3, 3.6, 5.779, 1988.7, 3.87, 12.263, 430.2, 5.9, 6.775, 1603.7, 6.63, 6.647, 5244.7, 7.29, 7.539, 69.4, 8.54, 0.326, 16347.6, 14.06, 2.898],
    [69.43, 10152.7, -0.93, 9489.5, -15.2, 9.83, 5545.3, -14.13, 10.346, 3288.8, -11.18, 8.668, 7878.8, -10.71, 7.837, 4367.4, -7, 6.443, 1788.3, -6.2, 9.399, 269.7, -4.67, 13, 2631.6, -4.46, 13, 31.8, -4.37, 7.104, 558.5, -3.76, 3.951, 1150.2, -3.65, 3.531, 2018.1, 1.97, 13, 426.7, 5.67, 8.605, 44.6, 6.42, 2.148, 10680.9, 6.92, 10.701, 1547.5, 7.82, 3.182, 134.3, 8.66, 0.642, 4247.6, 10.46, 0.727],
    [54.83, 10793.8, -0.09, 2346.1, -13.26, 3.735, 1776.8, -12.5, 8.421, 1272, -10.02, 2.631, 31.5, -9.23, 3.714, 64.2, -6.73, 3.167, 13224.8, -6.42, 5.821, 195.8, -6.22, 4.166, 267.1, -6.14, 13, 577.3, -5.11, 3.098, 3673.7, -3.36, 4.189, 6123.3, 3.41, 13, 11646.1, 3.53, 7.224, 4659.5, 4.19, 3.421, 2787.5, 4.29, 7.322, 427.4, 6.4, 8.016, 60.6, 8.2, 0.562, 183.2, 9.45, 1.673, 1645.4, 14.59, 1.204],
    [40.91, 8607.6, -1.89, 682.6, -12.3, 2.967, 2970, -11.85, 3.703, 31, -9.42, 4.833, 8349.6, -7.22, 12.992, 1250.1, -6.68, 4.969, 270.3, -6.48, 13, 2417.6, -2.96, 11.05, 566, -2.74, 10.83, 4562.4, -2.18, 10.939, 3681.5, 2.22, 9.422, 51.3, 2.38, 8.068, 165.8, 3.4, 7.723, 5112.4, 5.85, 12.668, 434.2, 6.94, 4.859, 1548, 8.3, 7.505, 2017.7, 8.84, 8.032, 141.1, 9.8, 0.524, 16133.4, 14.93, 4.747],
    [94.23, 9615.4, -0.33, 29.8, -19.98, 2.475, 305.7, -13.59, 11.786, 775.1, -12.5, 1.618, 10184.6, -9.87, 2.282, 376.3, -7.86, 2.816, 2496.6, -6.82, 9.112, 6081.8, -5.36, 7.112, 75.9, -5.31, 2.177, 3770.9, -4.95, 13, 627.8, -4.8, 13, 1951.3, -4.71, 10.498, 2811.3, 3.44, 13, 1570.2, 3.56, 2.174, 59.8, 4.46, 4.57, 183.6, 6.26, 4.41, 8391.7, 10.13, 4.519, 75, 10.21, 0.543, 440.7, 10.67, 0.79],
    [111.68, 10696.2, 2.81, 10354.1, -15.99, 7.19, 36.4, -10.76, 4.995, 1966.1, -9.86, 6.723, 1258.5, -9.57, 1.79, 3609.1, -8.83, 1.495, 517.1, -7.6, 0.858, 8788.2, -7.51, 8.706, 297, -4.47, 13, 620.6, -1.93, 12.981, 217.1, -1.66, 4.702, 9758.8, 2.51, 12.999, 183.6, 2.72, 7.468, 3186.9, 6.97, 9.465, 469.2, 7.06, 6.187, 11696.4, 7.58, 8.902, 153.1, 7.73, 0.301, 4098, 8.94, 4.628, 1763.5, 10.82, 1.483],
    [54.5, 11408.6, -0.81, 293.9, -10.09, 9.6, 34.7, -9.9, 3.075, 1120.2, -8.17, 0.388, 2648.3, -7.41, 3.082, 70.9, -6.08, 3.075, 1949.2, -5.65, 12.692, 4106, -3.02, 4.954, 624.3, -2.4, 12.855, 229.8, -2.03, 3.525, 180.5, 5.1, 3.891, 4974.9, 5.52, 2.284, 2222.7, 6.85, 7.95, 283.8, 6.89, 2.581, 3083.3, 8.24, 4.609, 471.6, 8.41, 5.713, 971.2, 8.85, 1.632, 92.9, 9.43, 0.336, 1734.6, 11.11, 4.001],
    [46.75, 13615.4, -2.97, 3323.6, -14.91, 7.875, 13520.4, -13.66, 0.789, 764.9, -12.7, 4.137, 34, -8.54, 4.392, 2716.5, -7.64, 8.419, 1387, -7.45, 8.59, 297.7, -7.24, 13, 624.6, -5.64, 13, 9140.8, -4.07, 7.052, 1124.3, -3.51, 5.701, 55.8, 2.36, 6.85, 7638.5, 3.05, 9.954, 182.3, 3.54, 7.469, 5464.4, 4.67, 4.793, 476.8, 6.09, 5.476, 1714.7, 7.23, 9.315, 2213.1, 7.64, 8.635, 159, 11.97, 0.478],
    [141.74, 6955.4, 5.99, 38, -22, 2.369, 7772.5, -22, 2.957, 5705.3, -15.16, 3.235, 5960.9, -11.8, 5.584, 3599.3, -11.56, 1.469, 13217.5, -9.34, 4.746, 10337.5, -8.58, 9.27, 299.9, -7.46, 0.675, 9030.4, -5.12, 9.779, 705.5, 2.09, 13, 270.1, 3.02, 4.994, 9690.2, 5.38, 10.867, 9925.2, 5.92, 12.926, 1876.4, 6.45, 3.378, 221.8, 7.6, 0.729, 4971.6, 9.98, 2.245, 14223.9, 11.41, 5.212, 16083.6, 19.75, 2.3],
    [265, 5297.5, 5.99, 40.9, -22, 4.239, 6217, -19.68, 0.817, 3825.2, -11.68, 0.692, 2209.2, -6.05, 13, 5957, -4.92, 13, 443.2, -4.74, 2.543, 596.3, -3.06, 4.392, 319.9, -3.06, 9.738, 7916.5, -2.02, 13, 274.5, 1.16, 6.6, 704.7, 2.23, 12.878, 10711, 5.89, 9.435, 6392, 6.03, 12.802, 1858.2, 9.24, 3.487, 5381, 10.12, 9.576, 98.4, 11.21, 0.387, 4169.1, 11.25, 3.836, 15647.9, 15.44, 1.589],
    [197.09, 4698.7, 8.38, 6740.2, -22, 1.685, 3175.6, -21.15, 1.196, 33.3, -9.95, 1.475, 465.2, -7.61, 1.128, 332.4, -7.44, 5.704, 12380.2, -6.2, 5.003, 8698.1, -4.38, 13, 2554.1, -3.85, 13, 4261, -2.86, 13, 811.9, -2.08, 9.109, 722.9, 1.82, 12.746, 87, 2.02, 5.302, 3829, 3.44, 8.643, 10461.3, 4.72, 12.8, 10245.6, 5.59, 9.267, 292.8, 6.83, 2.841, 1900.3, 8.08, 4.951, 14414.8, 20, 2.261],
    [193.61, 4856.5, 8.15, 5435.7, -21.13, 5.98, 44.7, -17, 3.921, 44.6, -14.8, 12.308, 8064.5, -12.77, 3.39, 6066.3, -12.67, 8.115, 3449, -12.31, 0.856, 13293.2, -9.86, 3.832, 323, -5.91, 1.203, 670.4, -5.89, 2.044, 3486.8, -2.88, 13, 268.8, 3.34, 3.38, 9541.7, 4.35, 6.021, 692, 5.46, 7.115, 1912.5, 8.13, 2.76, 4991.3, 9.74, 8.493, 35.1, 11.77, 0.408, 14743.2, 18.43, 2.735, 16041.2, 18.97, 1.846],
    [66.69, 4366.9, 3.79, 44.9, -22, 4.819, 5892.1, -22, 1.533, 7763.1, -16.11, 7.988, 2642.7, -8.76, 1.446, 12915.9, -8.21, 11.505, 2195.4, -6.93, 12.998, 11325.3, -6.64, 9.154, 3458.9, -4.96, 8.316, 496.5, -3.97, 1.921, 2026, 2.47, 1.349, 708.7, 3.55, 11.276, 250.1, 4.99, 0.79, 6502.6, 6.26, 9.028, 14751.5, 6.32, 3.783, 1845.1, 6.72, 4.204, 5277.2, 9.92, 7.505, 9911.2, 10.99, 4.55, 16196.3, 19.95, 1.286],
    [70.5, 10536.3, 0.8, 5698.5, -22, 0.542, 12993.5, -21.7, 3.76, 40.2, -17.9, 2.607, 321.2, -14.97, 1.636, 9045.6, -14.89, 4.578, 7512.4, -11.41, 6.301, 4637, -5.97, 8.251, 2910, -2.64, 13, 596.6, -1.37, 9.611, 6833.5, 2.88, 12.998, 707.5, 3.65, 12.928, 3746.2, 6, 12.989, 10073.1, 6.65, 7.604, 5194.4, 7.93, 12.995, 1272.9, 8.31, 0.848, 14533.7, 9.01, 4.579, 1903.5, 13.77, 3.885, 285.1, 19.99, 1.52],
    [84.03, 5448.4, 6.97, 5910.4, -19.47, 4.406, 41.7, -17.14, 2.991, 7606.4, -16.98, 0.745, 3886, -9.3, 1.439, 199.2, -7.18, 0.481, 637.9, -3.97, 2.239, 316.3, -3.41, 6.552, 2582.5, -3.05, 12.986, 2947.1, 2.39, 3.778, 690.7, 4.18, 7.951, 169.4, 5.22, 1.441, 262.9, 5.54, 2.16, 1885.4, 6.93, 3.19, 6755.2, 9.74, 9.883, 4786.5, 11.69, 2.97, 9655, 15.53, 11.094, 15161.3, 19.97, 2.116, 16205.3, 20, 2.606],
    [190.91, 5415.2, 5.79, 9147.1, -22, 2.251, 3826.7, -19.74, 0.791, 41.9, -15.92, 3.042, 5973.7, -13.55, 11.554, 4846.8, -13.49, 11.815, 7024.6, -10.8, 12.577, 522.9, -7.16, 1.103, 2223.7, -5.85, 8.693, 313.6, -3.95, 9.735, 269.8, 2.02, 4.062, 5404.9, 2.36, 9.778, 589.5, 3.21, 0.43, 704.3, 3.98, 11.369, 4129.4, 8.43, 3.993, 1879.9, 10.03, 2.979, 10456.7, 14.08, 6.535, 46.2, 14.52, 0.459, 15813.3, 20, 2.318],
    [217.08, 5952.2, 10.45, 6966.8, -22, 1.119, 2849.5, -21.25, 0.52, 12171.5, -17.88, 3.212, 38, -10.16, 5.341, 330.5, -7.96, 7.282, 7982, -7.72, 13, 441.1, -5.63, 2.282, 582.6, -2.85, 5.067, 2964.9, -2.46, 11.93, 2964.9, -2.46, 11.93, 3736, 1.82, 11.95, 1043.3, 2.97, 2.216, 2784.7, 3.48, 11.732, 279.9, 4.27, 4.378, 64, 9.05, 1.135, 10431.5, 9.12, 9.532, 1910.8, 17.43, 2.22, 15438.6, 20, 1.253],
    [105.51, 3392, 7.76, 2462.5, -22, 0.785, 29, -17.23, 3.949, 5127.8, -15.62, 4.054, 3919.8, -14.34, 8.701, 3711.1, -12.81, 6.497, 11281.1, -11.81, 13, 211.5, -5.27, 0.722, 5989.2, -3.78, 12.132, 8521.1, -3.4, 11.332, 54.1, 1.46, 1.981, 177.5, 3.46, 4.281, 125.2, 5.13, 0.823, 6422.5, 6.87, 13, 1242.7, 7.04, 2.988, 3153.9, 10.2, 1.897, 10360.7, 10.64, 5.53, 9339.9, 11.68, 8.522, 15797.7, 20, 1.838],
    [162.56, 3448.2, 6.02, 11306.8, -18.91, 5.456, 3908.2, -18.39, 4.167, 1791.4, -17.24, 0.876, 5168.6, -17.14, 1.588, 29, -15.18, 3.981, 6699.7, -8.53, 13, 7980.6, -7.76, 5.828, 3223.3, -7.07, 10.897, 2315.6, -6.44, 6.824, 301.3, -5.77, 1.401, 1456.8, -4.78, 13, 7063.1, 4.13, 13, 4190.2, 6.41, 12.706, 15126, 7.46, 2.71, 3541.4, 7.97, 10.506, 1232.1, 8.84, 3.883, 10344, 9.11, 4.2, 64.6, 12.02, 0.28],
    [98.11, 3126.4, 6.13, 4320.1, -20.58, 0.851, 222.3, -17.72, 1.148, 2078.4, -16.71, 1.552, 8000.8, -10.43, 10.408, 11404.3, -7.05, 9.726, 1687.9, -6.19, 12.999, 31, -5.6, 5.467, 6486.3, -3.45, 11.149, 2812.9, -2.27, 11.02, 2834.2, -2.09, 11.018, 58, 2.15, 5.928, 2582.5, 2.25, 10.933, 3147.9, 2.83, 10.974, 6903, 3.37, 11.129, 1249.3, 6.98, 6.143, 9410.3, 16.58, 4.621, 14858.4, 18.63, 2.289, 189.1, 19.88, 1.235],
    [74.5, 3829.7, 3.53, 29.3, -21.78, 7.938, 5299.3, -21.09, 1.422, 3586.2, -16.95, 9.053, 3936.7, -12.65, 4.468, 2248.2, -12.55, 1.203, 8560.2, -6.21, 4.809, 209.7, -1.89, 5.513, 461.5, 2.46, 13, 112.9, 3.4, 1.352, 177.3, 3.63, 2.855, 45.2, 5.17, 1.075, 6221, 6.8, 6.068, 1237.6, 7.5, 2.093, 4524, 7.72, 5.502, 3281.7, 8.9, 8.231, 14930.7, 12.3, 2.715, 9789.5, 17.27, 4.719, 16184.5, 19.98, 3.778],
    [62.06, 2768, 0.91, 2180.3, -18.04, 0.814, 5180.6, -15.32, 5.748, 29.4, -13.24, 6.597, 8434.3, -11.12, 4.345, 3866.3, -11.03, 7.108, 313.5, -10.63, 1.084, 1450.7, -7.6, 12.9, 210.3, -2.95, 10.717, 2862.7, -1.21, 13, 238, 1.43, 9.227, 467.4, 3.39, 11.909, 3473.4, 4.77, 11.195, 45, 4.89, 1.243, 6549.2, 7.57, 9.254, 1208.7, 8.53, 3.618, 9652.5, 12.91, 4.328, 233.9, 13.44, 0.455, 15697.3, 20, 1.735],
    [115.33, 4586.3, -1.81, 3326.3, -22, 0.414, 5088.3, -16.43, 11.703, 210.7, -14.61, 1.679, 3237.6, -11.2, 5.205, 5915.3, -9.48, 9.826, 8267.6, -8.11, 7.278, 2236, -7.27, 13, 28.9, -6.98, 5.052, 11799.5, 4.9, 0.775, 2458.1, 6.61, 9.503, 6660.1, 6.84, 12.759, 9672.3, 7.82, 7.873, 743.5, 11.01, 0.659, 1246.4, 13.97, 3.594, 3442.2, 14.95, 9.661, 42.6, 16.78, 0.515, 15602.3, 17.03, 2.724, 188.5, 20, 1.59],
    [52.62, 4973.7, 5.39, 3875.2, -20.73, 4.355, 4781.8, -17.42, 1.378, 2689.5, -15.34, 1.187, 7464.2, -14.59, 0.872, 29.2, -9.68, 4.02, 208.1, -4.23, 4.382, 402.7, -3.25, 2.098, 5690.1, -3.13, 13, 112.3, 2.68, 1.791, 457.4, 3.42, 9.428, 178.4, 4.65, 2.595, 1241, 6.39, 3.85, 6554.9, 6.79, 12.996, 6305.2, 7.19, 8.314, 16423.3, 13.7, 2.158, 4472.5, 14.02, 8.341, 3117.5, 15.1, 2.879, 10024.6, 16.33, 4.678],
    [57.17, 2662.2, 6.57, 2437.6, -22, 0.824, 5891.6, -17.04, 6.508, 4652.7, -13.93, 12.939, 3957, -12.21, 7.571, 3201.4, -10.73, 12.115, 29.4, -8.57, 4.675, 8037.1, -7.76, 9.183, 1480, -7.32, 3.111, 341.6, -3.65, 1.311, 466.1, 4.03, 10.717, 151, 4.11, 1.316, 3549.5, 4.76, 12.96, 4242.1, 5.38, 11.011, 6950.1, 6.41, 10.447, 2726.8, 6.47, 5.959, 1258.1, 10.67, 3.227, 9786.5, 10.8, 5.781, 14516.9, 20, 1.836],
    [63.37, 2495.7, 7.38, 2231.9, -21.99, 1.019, 7244.6, -18.43, 12.995, 215.7, -12.63, 4.351, 5217.4, -12.46, 1.199, 8172.9, -12.34, 9.276, 2823.7, -5.58, 12.999, 318.7, -5.14, 1.683, 1636.9, -4.26, 3.821, 72, -3.04, 3.826, 661.7, 1.74, 7.277, 8875.1, 3.95, 13, 2485.7, 4.84, 5.42, 1264.1, 9.85, 3.979, 196, 11.42, 2.338, 6871.4, 13.42, 7.528, 13940.1, 13.94, 2.765, 9622.7, 15.1, 2.516, 15819.3, 18.9, 1.327],
    [110.29, 13665.5, 7.56, 33.1, -22, 1.687, 13477.8, -19.07, 1.531, 3649.4, -17.01, 10.174, 337.1, -11.31, 8.313, 1669.2, -10.99, 0.898, 2085.5, -7.94, 13, 721.9, -5.04, 5.064, 1484.3, -4.17, 13, 424.1, -3.77, 7.065, 3128.3, -3.33, 13, 79.6, -2.39, 6.86, 1310.5, 2.3, 7.392, 511.2, 3.21, 10.238, 2408.1, 3.68, 12.957, 64.9, 3.9, 4.574, 1950.5, 4.33, 7.2, 204.1, 4.36, 7.321, 8917.6, 6.07, 2.737],
    [116.59, 5447.3, 6.89, 2625.9, -16.8, 0.939, 39.3, -14.37, 3.623, 14592.8, -14.13, 11.281, 4914.3, -10.1, 4.132, 702.1, -8.82, 2.703, 7328, -5.83, 10.888, 328.6, -5.54, 12.963, 2181.9, -4.43, 9.602, 438.2, -4.1, 8.563, 124.6, 3.45, 1.765, 200.5, 4.46, 4.336, 515.6, 4.51, 7.427, 8430.2, 4.72, 13, 2461.3, 7.37, 7.778, 3387.8, 10.17, 8.097, 13419.5, 10.81, 6.489, 1961.1, 10.91, 3.905, 16087.1, 18.18, 3.915],
    [92.07, 11755.5, 3.41, 11149.2, -15.71, 1.254, 32.1, -15.17, 1.576, 855.7, -14.14, 1.418, 338, -13.5, 8.005, 2764, -7.58, 10.903, 4194.4, -5.52, 13, 2176.3, -5.37, 8.277, 6710.4, -5.36, 6.09, 697.1, -4.87, 13, 425.7, -4.06, 5.127, 80.5, -2.23, 3.783, 1771.5, 2.85, 2.135, 127, 2.95, 2.326, 310.1, 4.4, 8.702, 66.7, 5.58, 3.69, 575.4, 7.12, 1.048, 204.7, 7.94, 3.158, 9362.6, 12.57, 2.977],
    [138.92, 12289.3, 3.39, 37.7, -18.23, 4.423, 11544.7, -15.3, 7.414, 2183.2, -9.71, 6.834, 1392.1, -9.01, 1.851, 3758, -7.64, 2.167, 9784.1, -5.98, 6.932, 630.2, -5.02, 0.988, 6203.1, -4.99, 3.623, 330.1, -3.72, 13, 687.6, -1.94, 13, 201.5, 2.96, 8.005, 6313.1, 5.83, 9.678, 520.3, 6.32, 6.901, 121.1, 6.45, 0.477, 13011.2, 6.73, 10.245, 4586.8, 6.75, 4.458, 3549.6, 7.97, 8.343, 1953.1, 9.97, 1.579],
    [98.49, 12168.1, -0.88, 39.3, -19.88, 2.482, 2167.6, -8.46, 6.262, 4179.7, -8.41, 13, 776.8, -7, 1.243, 2863.3, -6.42, 3.618, 327.7, -4.77, 13, 81.2, -3.31, 4.338, 8380.5, -3.2, 8.808, 1488.2, -2.21, 4.57, 7433.5, 1.71, 9.22, 2446.4, 2.84, 12.987, 201.8, 3.55, 6.351, 47.7, 3.91, 4.13, 953.1, 5.66, 2.801, 523.6, 6.84, 6.623, 3411.8, 6.89, 6.618, 1986.9, 8.84, 3.851, 127, 9.65, 0.292],
    [64.78, 7182.6, -4.52, 37.6, -17.22, 2.635, 7016.1, -17.08, 9.129, 3880, -11.21, 10.073, 5122.3, -10.04, 12.993, 2938.6, -8.11, 9.405, 739.5, -7.38, 3.162, 328.7, -6.44, 13, 9427.1, -6.3, 8.067, 6120.5, -5.55, 12.302, 81.6, -2.81, 5.752, 8535.6, 3.37, 13, 3439.7, 3.72, 13, 2447.6, 5.88, 11.677, 6489.5, 6.13, 7.861, 525.9, 6.35, 6.236, 1919.8, 7.82, 8.163, 181.9, 14.71, 0.418, 16995.2, 19.99, 0.456],
    [64.38, 12169.5, 4.55, 11617.5, -21.75, 11.261, 9596.3, -12.69, 6.787, 38.4, -10.95, 2.74, 6782.3, -10.18, 9.036, 781.5, -8.53, 0.509, 4027.1, -6.52, 13, 330.7, -4.83, 13, 78.1, -4.73, 3.473, 686.3, -2.52, 13, 1397.2, -1.92, 5.976, 965.1, 2.63, 3.682, 2514.4, 3, 13, 4672.1, 3.03, 12.032, 197.8, 3.67, 6.264, 195.3, 3.87, 0.395, 16101.1, 4.82, 10.063, 523.1, 6.8, 7.329, 1841.6, 7.35, 5.27],
    [71.92, 12808.6, 0.33, 2854.4, -13.24, 2.489, 2172, -11.28, 8.292, 1564.4, -10.57, 2.592, 38.6, -9.16, 3.961, 328.2, -5.5, 13, 711.5, -5.46, 2.809, 75.4, -3.42, 6.168, 4539.9, -2.79, 4.964, 82.9, -2.75, 3.234, 155, -0.96, 7.05, 199.9, 3.46, 6.778, 2492.3, 3.53, 12.108, 5695.6, 3.89, 5.293, 61.8, 4.3, 0.998, 3443.9, 5.81, 6.949, 523.9, 6.32, 8.34, 164.6, 7.11, 0.667, 1975.6, 15.24, 1.319],
    [63.88, 10328.8, -4.24, 3714.1, -13.55, 8.969, 827.6, -11.53, 2.916, 38.1, -9.88, 4.097, 330.6, -7.2, 13, 7074.1, -7.17, 5.043, 3041.4, -6.37, 7.053, 1536, -6.21, 7.865, 78.8, -4.3, 3.391, 9732.7, -2.98, 5.987, 158.1, -1.09, 6.917, 201.6, 3.32, 7.217, 65.1, 4.63, 1.102, 531.5, 7.16, 4.868, 6808.8, 7.27, 1.871, 1898.5, 8.65, 7.459, 2464.6, 9.15, 6.976, 16708.2, 11.81, 2.293, 183.6, 12.62, 0.457],
    [81.33, 8665.5, 7.93, 3097.6, -18.24, 9.414, 29.6, -16.59, 1.79, 29.9, -14.49, 3.431, 11633.3, -11.36, 3.922, 287, -11.3, 7.429, 1794.2, -10.86, 13, 1548.7, -7.05, 0.391, 1301.7, -6.97, 5.306, 592.3, -5.74, 4.467, 9180.1, -5.67, 8.719, 69.1, -3.08, 4.894, 364.9, -2.96, 10.205, 56.1, 2.75, 7.303, 261.9, 2.97, 11.205, 7946.8, 3.8, 2.579, 552.7, 4.08, 8.671, 439.8, 4.14, 7.892, 175.4, 4.82, 6.082],
    [84.15, 6811.9, -0.54, 6949.2, -22, 9.274, 34.8, -9.49, 5.822, 3834.7, -9.24, 0.714, 10670.4, -8.72, 13, 652.5, -8.44, 1.659, 2482.2, -5.4, 8.28, 280.7, -4.61, 13, 6084.1, -3.33, 10.974, 4047.1, -3.08, 11.093, 3711, 2.4, 11.095, 4371.8, 2.69, 11.092, 174, 3.07, 7.469, 7308.5, 4.83, 9.748, 447.9, 6.66, 6.85, 810.5, 6.8, 2.115, 1612.1, 7.24, 4.977, 2922, 10.28, 7.527, 136.1, 10.4, 0.447],
    [85.72, 6054, 9.37, 29.9, -21.83, 2.254, 720, -15.02, 1.073, 290.5, -13.14, 12.945, 3451, -9.3, 0.541, 9409.3, -7.63, 12.99, 5866.7, -7.45, 13, 2387.8, -5.52, 7.921, 1858.4, -5.24, 10.068, 16181, -5.2, 2.098, 353.9, -4.23, 3.283, 71.8, -2.96, 3.404, 1509.6, 3.21, 2.085, 56.8, 4.53, 4.687, 2667.4, 4.86, 11.004, 468.2, 5.48, 2.525, 175.1, 5.69, 4.689, 13791, 10.52, 2.482, 8086.6, 11.52, 4.3],
    [100.12, 10264.4, 2.64, 10180.1, -14.85, 2.636, 34.7, -10.79, 4.991, 1197.1, -7.7, 1.903, 486.4, -7.61, 0.879, 1876.8, -7.33, 7.035, 3317.4, -6.1, 2.694, 282.7, -4.51, 12.991, 4664.4, -2.74, 11.045, 591.1, -1.95, 12.876, 207, -1.73, 4.564, 2128, 2.2, 12.976, 174.9, 2.71, 7.527, 3898.9, 5.57, 4.996, 3039.6, 6.73, 10.257, 446.8, 7.17, 6.083, 162.3, 7.67, 0.332, 1605.6, 8.01, 2.324, 11072.9, 13.99, 5.5],
    [74.71, 10311.3, -1.78, 34.3, -12.92, 3.873, 3575.5, -12.49, 6.764, 1857.7, -10.23, 6.576, 1730.5, -9.03, 0.28, 2298.2, -8.2, 3.823, 2553.1, -7.98, 6.689, 281.4, -4.35, 13, 68.8, -3.21, 4.232, 593.6, -2.66, 9.178, 1305, -1.05, 9.579, 326, 2.15, 11.248, 2099.9, 2.84, 12.997, 173.8, 3.46, 6.412, 876.6, 5.38, 2.726, 446.5, 7.15, 6.53, 1713.5, 10.07, 3.137, 138.7, 11.38, 0.349, 2806.9, 15.57, 0.892],
    [128.88, 5383.1, 1.73, 3325.4, -22, 9.734, 4251.8, -21.9, 13, 1857.5, -16.6, 1.23, 34.1, -9.93, 3.912, 6073.4, -9.44, 5.491, 639.3, -8.7, 2.73, 2534.6, -6.65, 10.23, 282, -5.81, 13, 68.7, -3.49, 3.117, 57.6, 1.78, 7.213, 174.2, 3.84, 5.921, 450.6, 5.88, 6.732, 3767.2, 6.06, 5.909, 2982.1, 6.59, 8.598, 2077.6, 10.91, 6.281, 69.9, 13.13, 0.349, 1661.7, 15.33, 4.34, 16480.5, 20, 0.75],
    [90.3, 8924, 4.61, 9934, -19.95, 12.15, 5844.8, -12.86, 10.792, 495.8, -11.37, 0.921, 3432.7, -10.18, 10.837, 8215.7, -8.37, 6.51, 1875.5, -6.22, 9.523, 282.9, -5.57, 12.855, 1203.4, -5.34, 2.524, 4567.4, -4.62, 12.577, 2757.9, -3.9, 12.291, 33.9, -3.06, 9.2, 206.7, -2.25, 4.959, 172.9, 2.78, 7.521, 46.9, 5.53, 2.505, 1611.9, 5.94, 3.711, 188.1, 6.21, 0.425, 11282.2, 7.72, 10.081, 451.6, 9.53, 4.947],
    [72.67, 10187.8, 0.92, 2466.6, -13.38, 3.628, 1859.1, -13.07, 8.279, 1336.8, -8.73, 2.712, 33.3, -8.69, 3.381, 67.7, -7.12, 2.571, 278.8, -6.72, 13, 615.7, -5.37, 2.182, 3685.7, -4.83, 6.893, 9218.7, -4.34, 11.533, 5796.6, -3.49, 13, 848.1, 1.28, 3.464, 5169.6, 2.75, 11.141, 256.6, 2.93, 6.655, 2907.4, 3.72, 10.224, 170.4, 5.26, 4.141, 449.6, 6.71, 7.251, 58.6, 10.71, 0.411, 1748.9, 12.18, 1.664],
    [45.16, 9807.1, -4.09, 3156.8, -21.87, 11.332, 732.2, -13.04, 3.731, 32.7, -10.46, 3.259, 9061, -7.78, 3.81, 1321.1, -7.33, 8.526, 283.8, -7.05, 13, 2571.5, -6.95, 8.142, 594.9, -5.63, 13, 4394, -5.37, 13, 68.9, -3.62, 3.603, 1073, -3.33, 6.959, 821.3, 1.11, 10.877, 173.2, 4.46, 5.089, 5097.2, 4.76, 6.603, 454.4, 5.73, 6.058, 1632.2, 7.48, 8.978, 2108.9, 7.97, 8.112, 125.1, 12.37, 0.287],
    [114.79, 4148.3, 3.13, 6296.5, -21.73, 2.159, 28.4, -18.18, 3.301, 4534.2, -16.65, 5.491, 11591, -10.52, 4.654, 1209.6, -8.49, 0.915, 5907.6, -6.24, 13, 361.1, -4.75, 8.999, 778.3, -3.87, 13, 216.5, -2.83, 1.76, 929.7, 1.52, 13, 2454.9, 2.91, 13, 167.3, 3.15, 6.636, 1994, 7.84, 0.718, 9455.1, 7.99, 11.066, 7271.4, 10.86, 8.008, 3887.8, 11.31, 10.166, 66.1, 13.77, 0.737, 16991.7, 14.66, 0.306],
    [98.24, 4320.9, -1.07, 6510.3, -22, 5.753, 4786.2, -22, 1.708, 28.3, -18.95, 2.728, 2587.6, -17.84, 8.932, 1084.8, -13.83, 7.72, 366.7, -9.93, 8.166, 3459, -8.23, 10.879, 879.6, -4.11, 13, 201.5, -2.18, 3.929, 168.1, 4.2, 3.712, 388.2, 5.62, 2.352, 1171.4, 6.91, 11.473, 2144.1, 7.09, 5.349, 2801.5, 9.09, 5.054, 13431.5, 10.43, 8.826, 3906.2, 10.54, 5.253, 7251.5, 11.58, 5.12, 64.6, 15.83, 0.495],
    [116.56, 4142.3, 0.91, 6798, -21.39, 7.099, 5912.9, -12.94, 8.001, 27.4, -12.85, 1.358, 4525.5, -10.35, 0.745, 1105.9, -8.55, 12.259, 371.1, -8.18, 10.995, 3471.3, -7.51, 13, 539, -6.22, 5.793, 4613, -4.14, 11.636, 214.5, -3.51, 6.414, 326.8, 2.69, 13, 5373.8, 3.07, 10.834, 165.8, 5.3, 4.07, 3763, 6.28, 13, 1978.9, 6.77, 9.105, 16061.1, 15.03, 0.927, 7238.7, 15.35, 3.496, 57.1, 16.88, 0.52],
    [134.32, 3097, 8.34, 5886.4, -20.44, 1.132, 369.1, -8.83, 0.429, 4301.8, -7.92, 9.537, 5949.3, -7.49, 11.85, 3355.4, -5.64, 12.444, 1165.2, -5.14, 3.161, 4291, -4.46, 7.981, 361.4, -4.46, 9.352, 782, -4.01, 9.871, 396.7, 2.43, 1.514, 2771, 3.04, 4.266, 3923.4, 6.39, 12.589, 7224.2, 6.73, 13, 3775.6, 6.91, 11.57, 4757.7, 7.87, 12.337, 15490.6, 9.91, 2.923, 61.2, 13.63, 0.753, 13787.5, 19.84, 0.58],
    [98.86, 4225.7, -3.61, 4694.4, -20.16, 10.979, 6365.3, -19.17, 0.803, 12611.9, -16.22, 10.898, 2314.5, -12.3, 9.986, 6064.9, -8.1, 13, 1079.8, -7.26, 13, 7228.7, -7.1, 8.479, 3746.9, -6.45, 13, 1490.6, -6.43, 12.998, 367.3, -6.41, 5.879, 204.1, -2.25, 2.412, 165.8, 3.48, 5.762, 421.1, 6.19, 1.512, 4921.2, 6.93, 13, 8123.7, 7.59, 12.757, 1873.8, 8.28, 2.208, 14410.9, 19, 0.576, 58.7, 19.49, 0.437],
    [84.09, 3949.8, -0.23, 6884.8, -22, 7.383, 2982.9, -21.81, 13, 4998.8, -18.25, 2.149, 2308.9, -12.62, 13, 3657, -11.6, 13, 2893.5, -6.97, 6.03, 1109.7, -6.68, 12.993, 363.5, -5.16, 9.801, 1479.9, -5.06, 12.941, 317.7, 3.65, 7.879, 1313.9, 3.81, 8.682, 2019.1, 4.97, 7.972, 9417.7, 5.35, 11.521, 162.9, 5.91, 4.883, 2452.2, 6.35, 4.535, 7400.5, 10.58, 11.551, 54.6, 14.05, 0.512, 15136.9, 20, 1.969],
    [114.47, 4825, -0.65, 5499.8, -17.38, 9.394, 7244.9, -16.96, 7.648, 4590.2, -14.39, 2.075, 6628.8, -9.89, 7.044, 14843.5, -5.55, 6.444, 779.6, -4.81, 12.999, 190.5, -3.54, 8.065, 1134.2, -3.15, 3.105, 11938.6, -3.14, 12.922, 355.6, -3.06, 8.638, 5850.7, 1.12, 12.056, 1638.6, 5.74, 1.324, 2385.4, 6.3, 5.148, 9969.7, 6.72, 5.785, 7870.3, 12.02, 7.965, 3841.6, 15.4, 3.072, 60, 18.12, 0.606, 16453.1, 18.51, 1.135],
    [119.1, 4376.7, -0.31, 5811.3, -20.47, 0.715, 4475.4, -12.87, 7.286, 2951.7, -7.19, 7.669, 8162.8, -7.11, 9.903, 1078.8, -6.5, 12.999, 5424.8, -5.32, 11.048, 1459.1, -4.7, 13, 189.9, -3.93, 9.802, 782.9, -1.23, 4.769, 6075.5, 1.5, 7.206, 526.5, 2.79, 3.965, 3696.4, 3.82, 9.807, 1306, 5.25, 13, 4970, 6.24, 11.561, 9088.1, 6.86, 3.43, 1989.4, 8.86, 3.675, 12828.4, 18.19, 1.542, 58.1, 19.75, 0.483],
    [130.63, 4478.2, -0.17, 6495.6, -22, 1.53, 4345.8, -22, 6.741, 3366, -18.4, 10.094, 2928.5, -13.04, 13, 1090.4, -10.7, 10.126, 1483, -8.45, 7.947, 9373.1, -8.19, 13, 190.7, -6.98, 6.614, 766.2, -5.45, 13, 89.7, -3.99, 13, 366.5, -3.73, 11.93, 1784.5, 3.3, 1.039, 165.8, 4.68, 8.21, 1384.8, 5.11, 3.923, 8400.2, 9.33, 8.033, 3946.9, 11.32, 5.237, 58, 20, 0.493, 15867.5, 20, 0.749],
    [102.5, 3666.6, 7.89, 51.5, -21.99, 5.219, 931.4, -21.99, 0.723, 7443.5, -11.13, 1.614, 2381.7, -9.14, 6.22, 465.4, -8.12, 6.616, 4899.1, -6.18, 4.632, 51.2, -1.93, 11.004, 255.5, -1.24, 6.006, 525.1, 1.6, 11.037, 190.9, 2.18, 10.353, 91.1, 6.36, 1.579, 611.5, 7.52, 1.531, 2244.7, 8.17, 10.023, 3109.6, 8.31, 1.84, 6718.3, 10.45, 4.685, 8681.8, 11.36, 4.315, 1055.6, 15.21, 2.596, 15166.6, 19.86, 2.009],
    [114.18, 3221.6, 2.51, 5628.2, -22, 3.353, 42.9, -22, 4.87, 2122.3, -16.46, 5.258, 1541.3, -13.17, 13, 7530.6, -13.12, 12.847, 7648.8, -13.09, 11.986, 14213.8, -10.87, 11.511, 878.8, -10.33, 5.309, 472.1, -8.07, 6.538, 1201.8, -7.33, 11.614, 699.9, -6.18, 8.367, 635.5, 2.66, 7.04, 3288.3, 5.21, 3.407, 985.3, 7.43, 7.379, 8483.4, 7.95, 6.946, 6533.3, 9.95, 7.307, 83.1, 13.19, 0.813, 15980.5, 20, 1.176],
    [87.14, 3723.4, -0.39, 34.4, -17.24, 1.78, 5515.5, -14.43, 8.634, 8900.6, -12.1, 12.993, 437.2, -9.9, 5.421, 497.5, -9.59, 13, 11626.9, -9.32, 9.387, 882.2, -8.85, 8.745, 2430.7, -8, 2.723, 750.4, -5.84, 7.98, 6135.4, 4.57, 12.895, 183.8, 5.39, 5.171, 1036.4, 6.82, 8.047, 10794.4, 7.64, 12.638, 459.1, 8.05, 1.646, 8500.9, 8.47, 4.481, 84.1, 13.85, 0.737, 15323.8, 13.99, 2.038, 16172.4, 17.84, 2.336],
    [28.88, 4960.8, 2.39, 54.6, -22, 3.456, 4520.1, -22, 6.873, 7362.6, -11.3, 4.105, 847.3, -11.15, 6.93, 9121.6, -8.46, 12.744, 474.7, -7.79, 5.044, 5513.9, -7.36, 12.155, 2431, -5.57, 4.263, 1532.2, -5.14, 1.036, 706.5, -4.71, 7.157, 187.9, 2.44, 6.549, 1937.7, 4.34, 4.688, 7974.8, 4.91, 4.769, 2696.7, 6.19, 2.199, 911.2, 8.9, 1.459, 93.2, 8.93, 1.15, 16130.9, 11.1, 3.388, 16119.3, 12.88, 2.165],
    [20, 6360.6, -0.05, 7763.7, -22, 0.646, 58.7, -14.99, 2.23, 504.3, -11.83, 4.871, 5079.8, -10.38, 3.688, 3852.4, -9.87, 7.819, 1885.9, -9.2, 10.253, 1526.8, -8.75, 13, 848.8, -7.68, 3.597, 6590.1, -7.51, 13, 2684.1, -5.83, 13, 9485.8, -5.66, 13, 7295.3, 6.14, 13, 83.8, 6.61, 1.457, 100.7, 7.19, 0.28, 535.2, 8.78, 5.904, 4176.3, 9.62, 8.29, 963.2, 10.09, 3.31, 15865.1, 14.38, 4.176],
    [46.33, 5278.8, 5.34, 3590.1, -18.91, 1.27, 7324.3, -17.36, 0.829, 843.4, -12.45, 2.524, 45, -11.56, 1.296, 5526.2, -8.68, 9.519, 11268.4, -8.61, 13, 486.8, -7.72, 9.436, 2022.1, -4.39, 8.852, 2564.2, -3.17, 9.954, 2364.6, 2.89, 12.999, 188.1, 4.11, 10.445, 36.1, 4.22, 1.747, 88.1, 6.06, 1.362, 6258.8, 6.58, 13, 2937.1, 9.69, 13, 1010.3, 10.19, 2.323, 3906.5, 11.17, 8.1, 16146.2, 19.43, 2.273],
    [96.21, 4300.5, 1.64, 4890.4, -19.22, 12.336, 2455.6, -17.13, 2.006, 8344.4, -8.23, 8.882, 454.6, -7.99, 8.148, 930.6, -7.77, 4.563, 49.4, -5.91, 5.937, 5887.1, -3.4, 13, 334.7, -3.04, 7.731, 183.2, 3.16, 5.276, 1033.4, 7.04, 4.238, 6653.1, 9.35, 13, 4475.3, 9.42, 9.141, 91.8, 9.47, 1.165, 2198.9, 12.6, 3.679, 30.9, 13.12, 1.938, 11439.1, 13.7, 3.337, 2948.8, 14.98, 2.643, 15992.2, 20, 1.845],
    [64.68, 4113, -1.2, 2237.9, -19.51, 2.019, 5107.7, -18.56, 2.503, 1537, -14.06, 12.896, 7673.6, -14.04, 6.877, 1200.7, -11.87, 9.731, 870.3, -9.63, 4.039, 467.3, -9.15, 5.673, 44.3, -7.42, 3.076, 704.7, -7.31, 10.618, 350.8, -3.65, 10.236, 184.7, 3.69, 4.462, 2867.5, 4.67, 13, 998, 5.11, 12.131, 30, 6.66, 2.794, 91.8, 11.59, 0.811, 11703.6, 11.68, 5.382, 1722.4, 11.97, 0.34, 16077.5, 18.69, 5.565],
    [75.06, 5516.4, 4.71, 3469.5, -22, 2.332, 6697.2, -22, 0.994, 5523.5, -10.67, 5.313, 8246.7, -10.6, 12.513, 496.1, -9.61, 13, 39.1, -9.47, 3.276, 825, -8.88, 2.444, 2060.2, -6.8, 7.508, 11342.9, -6.79, 12.121, 433.4, -3.14, 7.919, 211.5, -2.91, 6.094, 187.9, 4.83, 7.148, 88.4, 5.82, 1.146, 1025.9, 7.85, 4.444, 2948.8, 10.3, 13, 15935.5, 10.82, 3.399, 6226.4, 12.64, 8.797, 3908.8, 14.9, 7.701],
    [135, 5697, -0.98, 11559.1, -22, 4.978, 6648.9, -22, 2.062, 398.5, -18.78, 1.671, 3383.1, -11.09, 1.442, 1863.6, -11.02, 4.134, 480.6, -10.47, 9.856, 932.8, -8.9, 2.613, 9298.9, -5.86, 11.094, 178.6, 3.48, 6.894, 2144.4, 6.46, 10.306, 448.7, 7.76, 2.453, 10621.6, 8.85, 11.028, 3439.5, 9.62, 6.336, 2783.5, 9.84, 6.819, 340.9, 12.25, 2.277, 5796.7, 15.55, 3.326, 14820.9, 18.66, 1.667, 77.1, 19.05, 0.42],
    [54.26, 3605.9, -11.7, 4596.6, -22, 10.986, 1845, -20.55, 4.276, 7755.7, -10.18, 12.646, 471, -9.05, 6.29, 10899.9, -8.28, 3.86, 30.6, -7.54, 1.887, 705.1, -6.46, 13, 3536.1, -5.5, 13, 902.9, -5.29, 10.556, 827.8, 2.5, 13, 59.2, 5.15, 4.203, 181.9, 7.25, 3.999, 340, 8.84, 2.219, 4124.7, 9.77, 9.454, 5942.3, 12.16, 5.916, 16006.5, 18.49, 1.195, 119.2, 19.26, 0.404, 15487.4, 20, 0.28],
    [54.82, 6893.9, 1.3, 7377.9, -17.94, 0.679, 3367.1, -13.49, 8.391, 1265.7, -13.11, 0.732, 30.2, -11.64, 1.744, 483.9, -8.27, 7.2, 201.1, -5.68, 1.712, 391.4, -5.41, 7.8, 2516.9, -4.78, 12.358, 4201.2, -3.97, 10.4, 955.6, -3.83, 13, 2978.5, 2.95, 9.239, 4661.2, 3.62, 10.613, 183.7, 4.64, 4.915, 1300.5, 11.17, 3.533, 118.2, 12.14, 0.28, 3368.8, 14.63, 1.157, 6301.2, 14.77, 4.786, 16452.8, 20, 1.378],
    [105.24, 6293.5, -4.2, 1111.1, -17.68, 3.058, 8451.6, -12.26, 0.618, 7291.9, -10.61, 4.114, 8989.7, -10.28, 6.902, 6071.4, -9.35, 12.998, 1812.7, -8.35, 3.632, 491.1, -8.11, 8.139, 218.4, -6.82, 2.582, 3977.9, -6.33, 10.872, 390.3, -4.55, 8.305, 339.1, 3.53, 8.627, 8196.3, 6.21, 11.027, 5541, 7.2, 4.328, 6492.1, 7.95, 8.237, 204.9, 8.99, 1.309, 1210.5, 14.49, 3.017, 16058.8, 16.9, 1.286, 60.2, 20, 0.446],
    [45.01, 7392.4, -3.68, 8335.2, -19.87, 1.771, 2383.9, -18.3, 13, 10816.1, -15.84, 2.114, 31.2, -13.05, 2.534, 3784.7, -11.44, 3.476, 1099.3, -10.28, 0.808, 1866.2, -10.27, 7.197, 437, -9.89, 2.97, 4965.4, -9.13, 11.497, 142, -3.5, 3.483, 183.9, 4.49, 5.598, 9940.9, 6.62, 9.862, 1321.4, 7.55, 10.82, 4128.5, 7.56, 5.835, 58, 7.65, 3.343, 366.3, 9.29, 2.801, 13314.3, 9.88, 5.982, 141.9, 15.71, 0.847],
    [130.55, 4475.1, 3.59, 6787.7, -22, 1.851, 31.6, -19.9, 4.356, 4953.3, -12.19, 8.468, 13059.7, -10.41, 9.269, 1104.3, -6.46, 0.919, 397.3, -4.74, 9.045, 240.4, -3.1, 1.696, 857.9, -1.43, 13, 644.6, 1.92, 12.989, 1038.8, 3.04, 12.998, 184, 3.09, 6.855, 2720.7, 7.53, 1.067, 9763.1, 7.68, 5.344, 10494.2, 9.24, 11.647, 4267, 10.34, 10.303, 73.4, 13.36, 0.782, 7980.8, 14.54, 7.837, 15091.4, 18, 1.603],
    [158.76, 3613.8, 1.97, 1193.3, -21.38, 8.459, 5332.1, -20.79, 0.913, 31.7, -18.04, 4.226, 2578.6, -12.42, 12.997, 7437.9, -9.48, 13, 400, -7.3, 12.316, 2772.8, -7.02, 7.644, 3606.6, -5.1, 3.789, 232.4, -3.95, 1.578, 889.3, -3.52, 3.842, 184.5, 3.78, 5.988, 1294.7, 8.47, 6.531, 3235.8, 9.74, 4.2, 2383.9, 11.38, 8.752, 8006.1, 13.08, 13, 4279.6, 13.17, 6.656, 71.4, 18.64, 0.498, 16127.9, 19.01, 0.564],
    [133.56, 4970.1, 0.9, 4489, -14.75, 1.517, 6483.2, -14.16, 5.971, 29.8, -13.69, 1.783, 7408, -12.72, 10.111, 1213.8, -9.22, 12.998, 408.2, -8.07, 11.012, 591.3, -6.39, 7.574, 2665.7, -6.24, 9.434, 3279, -4.41, 12.987, 235.8, -3.48, 6.601, 359.6, 2.88, 13, 8014.2, 4.44, 13, 8174.2, 4.48, 13, 182.4, 5.27, 4.076, 2223.9, 6.47, 6.018, 4344, 11.02, 8.018, 15212.3, 15.7, 2.415, 64.4, 17.42, 0.498],
    [143.4, 3726, 5.08, 6501.5, -20.71, 4.267, 4702.4, -19.54, 6.5, 338.3, -8.64, 0.788, 3703.5, -8.39, 7.572, 393.9, -8.29, 6.586, 5661, -7.11, 12.973, 1282.8, -5.27, 4.846, 9532.7, -4.21, 12.849, 31.6, -4.09, 3.799, 878.2, -3.78, 2.603, 3169.7, 2.44, 4.603, 5215.4, 3.83, 11.171, 5439.1, 4.03, 6.527, 380, 7.77, 2.232, 4235.4, 13.11, 7.91, 63.4, 15.46, 0.624, 14356.1, 19.34, 1.59, 16292, 19.98, 3.635],
    [77.38, 4684.9, -0.33, 8350.2, -20.99, 1.772, 4775.2, -16.56, 1.233, 13401.2, -13.22, 5.607, 1184.6, -12.63, 13, 248.4, -7.54, 1.16, 2563.5, -6.89, 13, 399.7, -6.26, 6.01, 808.6, -6.07, 1.634, 5172.7, -3.91, 13, 182.2, 3.16, 7.856, 2124.5, 5.84, 9.742, 5330.8, 6.83, 13, 4409.9, 7.01, 13, 11477.5, 7.35, 1.859, 65, 8.26, 0.896, 275.4, 9.9, 0.308, 8999, 13.37, 9.297, 14931.4, 18, 1.638],
    [86.87, 4739.6, 0.33, 7551.3, -21.73, 10.988, 5627.3, -12.96, 1.553, 3717.3, -12.09, 1.189, 7479.9, -10.26, 8.373, 3943.2, -8.92, 12.911, 11544.9, -7.76, 12.064, 1221.9, -7.41, 13, 400.7, -5.35, 8.716, 711.7, -3.06, 12.495, 2798.1, -1.73, 5.517, 1449.3, 2.92, 6.534, 4289.4, 3.28, 9.116, 350.8, 3.39, 7.94, 178.9, 5.94, 4.883, 8060.7, 6.75, 12.931, 2332.4, 7.27, 4.77, 61.4, 12.25, 0.55, 16037.2, 19.81, 1.68],
    [165.68, 4578.9, 3.17, 6065, -19.69, 13, 7833.2, -19.18, 2.921, 5040.4, -11.25, 2.242, 929.2, -4.89, 2.077, 322.6, -4.27, 0.592, 208.8, -3.79, 7.566, 9841.9, -3.56, 12.215, 391.7, -2.96, 9.919, 1214.9, -2.02, 6.219, 5563.7, 1.77, 13, 1675.8, 2.55, 8.201, 1022.3, 3.12, 13, 2539.1, 5.14, 3.114, 4240.7, 13.25, 4.116, 10855.8, 13.46, 2.4, 8727.6, 15.76, 6.554, 16156, 16.6, 2.797, 66.2, 19.18, 0.607],
    [122.09, 5199.4, -0.18, 5104.1, -22, 3.023, 7230.4, -21.65, 0.724, 3614.3, -17.69, 4.182, 1191.4, -7.31, 12.299, 1616.7, -6.71, 12.985, 8831, -5.25, 11.061, 926.2, -3.58, 12.977, 206.8, -3.37, 9.067, 179.7, 2.1, 10.584, 577.7, 2.78, 3.854, 8148.5, 3.65, 11.212, 1445.5, 4.5, 12.979, 2181, 7.97, 3.296, 9816.9, 11.33, 10.624, 5413.3, 12.96, 11.914, 64.9, 18.03, 0.519, 3943.8, 18.15, 3.517, 14213.5, 19.99, 1.082],
    [145.81, 5542.7, 0.35, 4779.1, -22, 3.169, 6920, -22, 1.419, 3721.5, -14.91, 7.478, 3191.8, -12.6, 13, 1217.1, -8.32, 9.901, 10053.3, -8.31, 6.272, 209.7, -7.02, 6.619, 840.8, -3.9, 13, 98.6, -3.89, 13, 403.6, -3.67, 10.906, 513.5, 1.93, 13, 182.3, 4.72, 7.825, 2239.9, 4.95, 2.801, 1303.1, 5.04, 9.43, 9183, 10.34, 7.041, 4390.2, 18.53, 3.695, 16082.9, 20, 1.589, 64.3, 20, 0.52],
    [137.14, 8117.9, -1.5, 10697.1, -17.73, 2.995, 8103.9, -9.54, 6.039, 6741.3, -8.83, 6.858, 47, -8.21, 0.64, 2214.6, -4.06, 7.385, 5377.2, -3.92, 2.699, 869.8, -3.74, 13, 1813.2, -3.44, 6.783, 3220.5, -1.93, 11.278, 1428, 1.87, 11.53, 5176, 4.96, 10.318, 4185.1, 6.59, 7.94, 6089.6, 7.27, 8.45, 1202.1, 7.68, 8.745, 2771.3, 7.91, 8.122, 2044.3, 8.21, 6.824, 144.5, 13.36, 0.664, 14671.3, 18.12, 2.778],
    [151.11, 6307.3, 1.15, 7865.7, -21.94, 2.572, 1668, -19.22, 5.951, 2333.1, -13.64, 3.808, 10996.6, -8.64, 7.499, 42.5, -8.53, 0.597, 7271.8, -8.23, 10.415, 5776, -7.36, 8.457, 8754.1, -5.02, 8.193, 1107.7, -2.99, 5.648, 716.7, -1.71, 0.549, 6703.4, 3.02, 4.93, 4890.7, 3.26, 12.989, 1197.2, 3.99, 10.837, 2901.3, 5.1, 11.392, 9935.9, 5.39, 6.112, 15395.8, 6.5, 10.373, 142.1, 12.33, 0.7, 2143.8, 16.87, 3.847],
    [169.55, 5486.3, -0.55, 6394.8, -21.98, 2.633, 3022.7, -19.31, 9.23, 1134.9, -12.64, 5.435, 4360.6, -12.2, 6.481, 1801.8, -11.99, 5.905, 61.6, -9.71, 0.539, 9045.8, -8.02, 4.508, 2190.1, -5.84, 12.872, 2712.8, 4.6, 12.707, 4974.6, 7.02, 7.214, 3526, 9.58, 1.804, 2047.8, 9.95, 4.341, 6631.1, 12.02, 13, 13742.2, 13.14, 2.094, 1182.9, 13.23, 5.858, 5683, 15.6, 5.453, 15380.1, 16.31, 2.045, 137, 17.13, 0.524],
    [118.7, 10049.2, 0.82, 8523, -22, 1.475, 11483.8, -14.93, 0.902, 1761.7, -6.16, 3.806, 6983.2, -5.58, 9.55, 2230, -4.36, 10.636, 873.8, -3.38, 11.18, 32, -3.26, 2.699, 4657.4, -3.14, 13, 1097.6, -3.09, 5.519, 3244.3, -1.74, 13, 4159.8, 1.97, 13, 6187.9, 6.25, 5.497, 7565.2, 6.87, 5.097, 2811.4, 7.02, 7.493, 1191.2, 8.12, 7.293, 144.3, 8.96, 0.711, 2030.5, 9.88, 5.516, 15098.7, 11.17, 2.873],
    [174.37, 8051.3, 1.82, 6439.7, -21.96, 1.115, 11516.8, -17.58, 4.639, 1748, -14.93, 12.999, 2634.2, -13.79, 10.715, 8425.3, -12.45, 3.25, 1711.1, -12.12, 7.64, 43.2, -5.14, 3.054, 1091.1, -4.22, 5.107, 4394.9, -0.52, 4.837, 1201.1, 5.51, 7.058, 3667, 5.58, 12.895, 14104.7, 6.51, 5.859, 29.1, 6.71, 3.512, 4939.3, 7.51, 5.675, 2909.9, 7.96, 4.681, 2053.6, 8.52, 4.503, 6786.1, 9.52, 13, 129.8, 11.27, 0.678],
    [141.95, 6053.7, 4.95, 8812.3, -22, 1.296, 1135.4, -19.32, 2.319, 3088.9, -15.89, 10.019, 43.4, -12.23, 2.415, 4647.2, -10.18, 6.889, 7260.9, -9.89, 13, 1799.3, -9.63, 4.548, 6279.7, -7.07, 13, 73.1, -2.83, 3.543, 5805.9, 1.3, 13, 116.4, 2.17, 6.04, 29.3, 2.94, 6.224, 7843.7, 3.91, 11.836, 172.7, 4.34, 0.943, 2921.7, 4.57, 3.03, 2016.6, 8.47, 11.228, 1195.2, 18.68, 3.614, 15786.3, 20, 1.321],
    [105.77, 5208.4, -1.49, 10014.5, -12.3, 2.059, 13712.4, -11.52, 5.763, 1831.9, -10.52, 5.075, 6876.2, -8.77, 7.431, 5664.4, -5.46, 10.274, 42.9, -4.99, 2.243, 870.3, -4.23, 5.025, 2267.4, -4.1, 6.562, 8253, 4.03, 10.609, 1207.3, 4.97, 12.38, 4378.2, 5.95, 8.128, 2764.5, 6.64, 9.287, 6280.1, 7.76, 7.129, 14903.3, 8.16, 4.143, 2042.1, 9.41, 6.248, 16090.5, 10.17, 1.943, 16108.9, 10.21, 1.939, 143.6, 12.06, 0.696],
    [114.49, 4904.6, -1.03, 6466.5, -18.23, 0.58, 1656.4, -14.21, 5.366, 2322.3, -4.07, 11.9, 2317.5, -3.98, 11.907, 1084, -3.55, 4.249, 38.5, -3.29, 2.835, 12357.9, -2.31, 11.002, 837.5, -1.02, 11.002, 3670.4, 1.04, 11.006, 10300.6, 2.08, 10.912, 1260, 2.64, 5.533, 2182.4, 2.9, 10.552, 2950.9, 3.46, 10.804, 3840.2, 8.24, 1.513, 2052.3, 9.95, 4.159, 5011.3, 10.73, 6.425, 138.9, 12.29, 0.65, 16227.6, 18.7, 2.563],
    [57.05, 4005.6, 5.18, 42.5, -22, 0.63, 9401.3, -17.61, 1.151, 7135.4, -16.03, 10.258, 1828.7, -15.92, 3.292, 3037, -15.3, 7.008, 4502.8, -14.31, 4.654, 6218.3, -13.57, 12.35, 896.4, -5.55, 2.066, 379.8, -3.21, 9.599, 332.5, 2.37, 9.61, 7774.2, 4.24, 11.292, 2719.3, 5, 13, 137.4, 9.92, 0.848, 14373.8, 11.41, 2.936, 1990.9, 11.73, 8.072, 5447.7, 12, 1.136, 10493.5, 17.12, 6.492, 16157.1, 17.72, 2.989],
    [137.25, 7107.8, -0.84, 9394.2, -21.47, 4.701, 26.5, -10.93, 0.838, 7226.9, -9.15, 0.88, 6114.1, -5.47, 10.694, 7380, -3.35, 8.414, 1624, -3.23, 9.062, 785.5, -3.16, 7.608, 2927.3, -2.27, 8.629, 6663.6, 1.98, 11.535, 4676.3, 4.01, 11.885, 1856, 5.17, 12.217, 2504.9, 6.39, 5.004, 3796.2, 6.81, 6.982, 1095.3, 7.16, 7.967, 5553.9, 7.95, 8.871, 8386.8, 8.73, 6.765, 130.5, 13.66, 0.682, 13389.4, 16.86, 3.427],
    [139.59, 4237.5, -0.2, 6940, -22, 1.84, 1508.1, -20.77, 6.776, 14912.4, -12.01, 6.892, 26.2, -9.19, 0.761, 9999.7, -7.81, 9.29, 5105.8, -6.87, 8.627, 2298.7, -4.73, 11.301, 1020.4, -4.48, 10.679, 847.9, -3.8, 4.103, 2643, 4.14, 11.71, 1066.2, 4.46, 6.533, 840.7, 4.9, 12.418, 4627.8, 6.53, 2.482, 6031.6, 7.56, 5.677, 9050.1, 7.67, 7.254, 1854.1, 7.98, 5.02, 131.1, 13.78, 0.668, 14988.3, 19.98, 0.706],
    [142.08, 3676.7, 4.28, 8774, -18.94, 1.788, 27.4, -15.87, 0.611, 1631.3, -13.22, 4.986, 2748.9, -12.48, 9.857, 5654.3, -10.56, 13, 4130.3, -7.09, 7.661, 1009.4, -4.97, 12.952, 830, -4.7, 1.151, 2150.3, -4.16, 13, 4412.9, 0.86, 10.515, 4426.7, 2.82, 13, 1092, 4.22, 12.097, 1827, 5.19, 6.98, 5173.8, 8.78, 3.633, 134.3, 9.59, 0.874, 9419.3, 12.82, 9.041, 12552.7, 19.98, 1.739, 16899.5, 20, 0.921],
    [93.85, 9090.4, 1.03, 9882.2, -13.52, 0.874, 9853.9, -12.41, 1.199, 7742, -8.66, 6.525, 4246.9, -6.47, 6.462, 6293.1, -6.39, 9.246, 1619.1, -6.22, 2.905, 7980.2, -4.77, 3.232, 2938, -4.5, 9.617, 3477.4, -4.44, 10.941, 806, -3.16, 5.097, 5047.6, -2.44, 8.175, 3705.7, 1.51, 12.972, 5556.1, 2.41, 8.824, 2570.1, 4.38, 5.133, 1096.1, 6.54, 10.432, 1825.3, 7.72, 7.844, 13358.4, 8.64, 4.712, 135.9, 9.01, 0.738],
    [102.27, 5003.1, 1.57, 6538.7, -22, 1.365, 10897.8, -20.86, 3.644, 1561, -19.67, 5.369, 1020.7, -10.78, 4.057, 2361.4, -7.91, 8.416, 7968.5, -4.79, 11.256, 5198.3, -4.66, 11.908, 3959.3, -2.24, 11.586, 7108.5, 1.63, 12.977, 4529.2, 3.13, 6.237, 2676.1, 3.46, 13, 1859.3, 7.18, 3.791, 136.1, 9.63, 0.635, 9131.7, 9.85, 7.839, 1073.5, 11.38, 4.361, 6243.3, 11.51, 13, 12576.6, 17.97, 3.806, 16202.2, 20, 4.407],
    [128.08, 3435, 5.32, 2802.6, -22, 12.905, 7730.6, -15.28, 2.428, 4096.5, -14.14, 6.207, 1605.3, -11.39, 6.268, 5718.5, -10.37, 9.693, 954.6, -7.85, 1.19, 6620, -6.37, 11.456, 1007.5, -5.3, 10.635, 10750.8, -4.63, 10.056, 2149.1, -3.43, 13, 943.1, 1.64, 12.92, 9636.7, 5.18, 12.912, 7270.1, 5.25, 9.757, 133, 5.54, 0.862, 1090.1, 7.54, 7.403, 6039.7, 8.41, 2.206, 12978, 16.08, 1.908, 15272.8, 19.78, 2.218],
    [85.4, 6070.3, -1.48, 8927.4, -17.69, 2.362, 11917, -13.09, 1.65, 1668.1, -11.09, 4.617, 6352.4, -8.53, 5.033, 5167.3, -6.99, 6.771, 3577.1, -4.82, 2.746, 2037.8, -4.71, 13, 799.3, -3.98, 3.523, 1778.7, 2.66, 9.017, 1948.3, 3.19, 6.213, 1881.2, 3.74, 7.268, 2501.8, 4.76, 7.811, 1094.1, 4.79, 12.3, 5658.2, 6.96, 7.878, 3911.1, 7.6, 5.997, 129.3, 13, 0.664, 13732.1, 13.53, 4.256, 16041.8, 17.43, 6.44],
    [83.97, 5079.2, -0.57, 5669.3, -19.2, 0.874, 1501.5, -16.55, 4.604, 12069.7, -15, 2.218, 8476.7, -11.74, 4.798, 6976.3, -5.91, 6.125, 851.9, -5.46, 3.283, 1017.9, -4.64, 8.186, 2520.8, -3.26, 12.999, 3100.8, -1.35, 10.739, 1103.4, 3.34, 3.21, 3673.5, 3.56, 8.933, 2669.7, 4.78, 6.083, 3293.9, 4.78, 9.661, 835.6, 5.16, 12.735, 1828.8, 9.13, 4.481, 4559.7, 10.09, 5.568, 130.4, 12.52, 0.684, 16326.7, 17.75, 1.374],
    [128.97, 5460.1, 4.5, 7964.2, -21.17, 1.347, 1662.4, -18.97, 3.717, 8649.8, -17.38, 12.635, 2786.4, -15.39, 10.089, 10865.6, -12.3, 2.742, 5666, -10.72, 7.367, 3974.7, -8.34, 4.78, 6590.2, -8.03, 12.999, 856.6, -5.35, 1.546, 345.8, -3.17, 10.131, 5246.5, 1.35, 12.268, 302.7, 2.26, 11.146, 2423, 2.53, 12.799, 1117.8, 4.7, 13, 114.5, 8, 0.831, 9529.7, 10.84, 5.237, 1785.9, 11.36, 5.37, 16152.2, 20, 5.722],
    [153.91, 8399.9, -0.87, 10182.8, -21.79, 3.025, 26.1, -11.28, 0.959, 7747.2, -9.29, 5.298, 6415.4, -8.88, 6.08, 9610.6, -8.56, 7.593, 2114.8, -4.18, 12.347, 1722.4, -3.92, 7.633, 822.7, -3.12, 10.63, 3090.5, -2.84, 7.722, 6443.6, -0.76, 9.934, 8802.8, 4.52, 7.485, 3984.1, 5.32, 12.618, 5839.6, 5.73, 12.751, 1967.2, 6.23, 5.92, 2637.8, 6.31, 6.413, 1148.1, 7.36, 7.93, 14016.5, 13.59, 4.576, 134.6, 14.75, 0.645],
    [161.83, 4739.5, 7.26, 1586.4, -20.37, 5.523, 8307, -16.93, 1.186, 7010.9, -12.17, 4.976, 26, -11.57, 0.79, 2484.3, -7.66, 3.113, 5461.3, -4.84, 13, 891.2, -4.25, 3.753, 1062.9, -2.45, 12.827, 535.5, -2.43, 0.551, 1138.3, 2.87, 12.765, 4704.6, 4.56, 11.674, 881.1, 5.05, 12.991, 2737, 7.42, 7.8, 6514.5, 7.78, 4.777, 1975.7, 9.82, 5.083, 9271.6, 11.55, 6.575, 134.5, 12.08, 0.743, 13712.4, 12.09, 1.406],
    [180.87, 4801.1, 1.23, 8931.8, -20.71, 1.414, 2850.7, -18.46, 8.962, 1706.5, -16.77, 3.373, 26.5, -12.63, 0.947, 2048.7, -11.51, 7.273, 5909.5, -10.79, 13, 4224.5, -8.5, 4.757, 11150.9, -8.32, 10.792, 1044.3, -6.05, 13, 827.6, -4.09, 2.562, 4718.7, 4.75, 11.587, 5413.9, 7.66, 5.6, 2295.9, 8.71, 0.602, 1939.6, 10.95, 7.049, 9894.3, 11.34, 9.002, 12323.6, 12.3, 1.833, 139.2, 13.59, 0.703, 14282, 19.82, 1.531],
    [100.62, 9051.9, 0.76, 8118, -21.97, 1.69, 10694.4, -16.11, 1.011, 6674.7, -5.65, 10.533, 2849, -4.83, 1.418, 1642.2, -4.8, 3.98, 4445.7, -4.13, 12.224, 894, -2.83, 2.078, 3604, -1.4, 11.027, 3105, -1.38, 11.015, 3346, 1, 11.02, 3350.3, 1.01, 11.02, 5870.9, 4.87, 8.441, 7200.5, 6.46, 5.47, 1144.3, 7.03, 9.182, 1925.2, 7.55, 8.854, 140.6, 8.51, 0.782, 2683.7, 8.68, 4.625, 14160.9, 9.9, 3.846],
    [107.11, 6047.1, 0.47, 7922.2, -22, 1.19, 1641, -21.49, 6.504, 10959.2, -12.5, 3.513, 2499.5, -12.45, 12.17, 5514, -8.47, 4.382, 1061.5, -7.47, 4.436, 4182.1, -4.37, 5.027, 6043.1, -2.14, 11.058, 6964.8, -1.72, 11.019, 6470.8, 1.73, 11.037, 6471.9, 1.91, 11.042, 2775.8, 3.96, 12.638, 4702.3, 4.37, 5.991, 1131.4, 8.14, 5.083, 1957.6, 8.54, 5.087, 142.7, 9.79, 0.618, 9531.3, 10.48, 6.845, 13344.4, 14.55, 5.582],
    [117.64, 4892.8, 4.08, 2933.2, -21.98, 13, 9257.8, -18.54, 2.529, 4334.2, -11.03, 6.342, 1724.2, -8.25, 7.275, 6761.5, -7.8, 1.932, 2040.9, -5.84, 4.347, 1056.8, -5.44, 11.131, 888.8, -4.16, 2.083, 1576.6, -4.07, 4.482, 73.4, -2.03, 3.265, 111.1, 1.42, 11.042, 2574.5, 3.63, 9.127, 1144.3, 5.39, 9.766, 150.2, 7.09, 0.552, 1933.3, 8.26, 7.838, 13696.5, 11, 2.858, 9903.1, 11.52, 7.987, 16145.5, 17.6, 1.718],
    [92.96, 6011.2, 0.27, 9467.3, -18.78, 1.86, 12855.8, -17.66, 2.768, 1738.4, -9.05, 5.572, 6623.7, -8.98, 6.858, 5415.9, -6.36, 6.726, 2191.6, -4.32, 0.28, 818.5, -4.09, 8.891, 1041.4, -3.8, 9.164, 2144.6, -3.69, 12.668, 3663.8, -3.04, 9.05, 4117.3, 5.77, 6.926, 2623.9, 5.92, 8.078, 1131.1, 6.2, 6.737, 5928.4, 7.22, 7.798, 1968.8, 7.53, 6.206, 134.5, 11.31, 0.732, 14295.6, 12.9, 3.109, 16470.5, 14.15, 2.615],
    [83.62, 4231.8, -1.98, 6167.6, -11.93, 0.98, 1626, -11.71, 5.849, 1513, -9.36, 5.081, 7980, -8.41, 3.182, 2712.4, -8.29, 1.912, 12468.4, -7.17, 5.922, 2177.7, -6.8, 12.999, 1026.4, -5.44, 5.419, 5441.1, -3.26, 12.999, 772.5, -2.15, 3.765, 3568.9, 4.93, 5.076, 7949, 5.29, 12.858, 1924.4, 5.93, 1.615, 2044.4, 6.13, 4.247, 2829.8, 7.22, 6.645, 4816.5, 9.77, 5.594, 137.7, 13.01, 0.68, 15985.5, 18.4, 2.735],
    [132.7, 3738.1, 4.91, 8944.5, -21.15, 1.759, 5893.1, -19.93, 5.725, 1732.2, -15.86, 3.227, 2911.3, -12.8, 8.219, 4198.5, -8.22, 5.352, 11305.2, -6.84, 12.941, 853.4, -5.97, 1.748, 7003, -5.82, 8.725, 2764.7, -3.93, 11.372, 366.4, -3.39, 11.978, 7453.3, 3.2, 11.476, 2564.3, 3.89, 12.411, 120.4, 7.48, 0.852, 1884.2, 9, 8.506, 16353.8, 13.38, 10.555, 9921.3, 14.37, 6.335, 5617.2, 14.92, 2.963, 14820.8, 15.74, 1.365],
    [129.99, 9608.7, 1.04, 205.1, -21.59, 2.308, 6810.2, -18.73, 3.061, 699.5, -6.8, 6.149, 8747.7, -5.78, 6.394, 2050.5, -5.42, 6.731, 870.5, -4.44, 9.083, 4579.9, -4.09, 9.151, 1424.7, -3.85, 7.047, 32.5, -3.75, 2.593, 170.7, -2.1, 12.457, 305.4, 2.63, 7.592, 960.9, 3.39, 13, 3819, 4.19, 2.174, 194.1, 8.06, 6.385, 2226.3, 9.03, 2.132, 51.7, 11.35, 1.064, 5664.5, 13.78, 2.194, 233.6, 16.93, 2.842],
    [44.18, 5423, 3.42, 202.9, -22, 1.991, 30.2, -18.67, 2.006, 4539.9, -12.96, 8.815, 6020.9, -11.74, 4.584, 8120.6, -9.26, 2.179, 1669.3, -8.54, 2.758, 10396.4, -8.04, 7.608, 888.4, -4.47, 11.427, 737.1, -4.44, 6.891, 552.9, 2.1, 4.335, 977, 5.67, 10.101, 2266.7, 6.19, 11.107, 192.8, 8.48, 8.659, 9497, 8.69, 5.495, 1696, 11.03, 8.502, 5497.4, 11.73, 3.196, 15174.4, 20, 0.773, 236.8, 20, 1.831],
    [87.73, 10498, -5.39, 9563.9, -14.55, 5.528, 6864, -12.91, 4.069, 1511.9, -9.56, 13, 30.3, -9.46, 1.322, 12056.8, -6.36, 11.14, 3346.7, -5.82, 13, 12643.4, -5.05, 9.717, 123.1, -4.79, 10.327, 716.5, -4.14, 13, 1011.6, 7.17, 5.257, 4004.1, 7.81, 6.473, 10706.9, 8.51, 5.471, 505.8, 9.01, 1.601, 1980.1, 10.3, 2.382, 15530.5, 11.18, 5.605, 263.2, 11.55, 1.743, 47.6, 13.06, 0.672, 5537.5, 19.12, 4.468],
    [68.59, 6968.7, 1.71, 6660.8, -22, 2.138, 886.6, -16.7, 3.046, 1386.5, -7.76, 6.945, 3102, -6.63, 13, 4714.9, -6.11, 7.63, 198.3, -5.66, 0.448, 1784.9, -4.02, 6.857, 612.8, 3.84, 5.32, 1599.9, 3.99, 6.196, 49.9, 4.15, 1.334, 51, 5.08, 1.441, 11487.5, 5.36, 9.557, 297.8, 6.41, 4.059, 2821.2, 8.68, 1.639, 5925.5, 10.37, 1.748, 962.6, 11.23, 2.389, 241, 11.89, 4.884, 15379.2, 20, 2.494],
    [73.66, 10806.1, 5.41, 10764.6, -22, 8.862, 8244.6, -15.89, 0.656, 213, -12.55, 0.445, 8111.8, -10.83, 0.474, 6136.1, -9.99, 10.929, 4596.2, -9.23, 9.938, 2721.3, -9.05, 9.98, 1431, -8.67, 5.744, 878.6, -8.57, 8.48, 1861.6, -4.1, 9.963, 623.7, 4.15, 5.562, 1633.8, 4.24, 12.288, 3021.5, 4.43, 8.707, 2567, 5.5, 6.171, 12257.9, 7.31, 7.519, 50.1, 9.89, 1.315, 5616.7, 10.28, 2.678, 254.2, 17.3, 1.819],
    [54.58, 8192.4, -0.63, 6847.5, -22, 5.258, 4463.8, -13.09, 1.601, 9061.8, -11.02, 4.732, 369.5, -9.59, 4.516, 1299.1, -7.57, 2.302, 2775.8, -6.08, 5.474, 854.7, -6.05, 11.111, 122.2, -5.43, 7.118, 29.7, -2.37, 3.274, 635.8, 5.78, 6.944, 51, 5.93, 1.907, 2032.8, 7.19, 6.352, 240.5, 8.19, 6.399, 1078.3, 8.81, 7.884, 3355.4, 10.58, 6.824, 334.5, 11.76, 1.443, 5241.3, 14.19, 4.591, 15649.1, 19.72, 3.831],
    [48.75, 5719.6, 0.21, 6667, -18.56, 4.494, 13818.4, -14.92, 7.384, 175.5, -9.4, 3.423, 4613.7, -8.97, 4.944, 209.3, -7.78, 11.163, 8774.8, -6.85, 13, 1440, -5.66, 4.515, 684, -5.25, 3.566, 879.1, -3.27, 12.984, 2050.9, -3.19, 8.369, 1133.7, -2.21, 5.212, 972.8, 2.65, 11.47, 12531.7, 5.65, 2.869, 2440.7, 5.82, 2.663, 233.2, 8.44, 2.863, 5146.3, 9.22, 1.115, 51.3, 10.67, 1.33, 16105.1, 18.85, 3.361],
    [51.47, 4731.3, 2.44, 6265.5, -13.31, 8.212, 2032.5, -10.09, 3.35, 4624.6, -9.64, 7.46, 7632.2, -9.05, 13, 184.9, -8.89, 2.158, 1453.3, -8.67, 6.668, 10496.5, -8.09, 13, 741.7, -7.8, 11.079, 889.4, -7.46, 12.081, 1173.1, -6.74, 6.059, 1665.8, 3.76, 12.996, 972.1, 4.52, 13, 5473.5, 6.19, 6.297, 12241.4, 6.23, 7.517, 244.3, 8.51, 3.689, 2267.6, 8.7, 3.274, 50.8, 9.71, 1.541, 15460.5, 20, 2.217],
    [60.52, 4260.5, 0.49, 3870.3, -20.23, 4.444, 200.1, -16.64, 1.371, 6457, -15.34, 12.824, 4589.9, -12.25, 11.091, 1460.2, -11.23, 4.1, 710.4, -8.98, 9.309, 878, -8.13, 6.183, 1197.9, -6.56, 12.808, 2483.7, -5.42, 9.601, 3161.9, 4.48, 9.327, 944.5, 5.18, 13, 5325, 5.9, 3.598, 4032.4, 7.46, 7.046, 50.1, 8.17, 1.847, 10904.3, 12.14, 6.584, 241.2, 16.34, 2.207, 15596.5, 18.74, 3.91, 16263.3, 19.32, 4.549],
    [134.87, 10712.4, -0.07, 100.1, -17.07, 3.168, 36.9, -16.65, 6.867, 6609.3, -15.37, 5.781, 386.9, -12.38, 1.815, 13101.6, -9.09, 4.226, 50.8, -8.15, 8.59, 8151.1, -7.87, 1.675, 643.6, -4.94, 9.905, 2115.2, -4, 11.634, 271.5, -3.71, 4.476, 829.7, 4.01, 13, 2506.5, 4.88, 11.601, 3636.4, 5.21, 8.506, 314.9, 5.8, 6.37, 2630.9, 7.31, 1.393, 81.5, 10.08, 2.994, 5777.1, 13.51, 2.671, 123.5, 20, 1.749],
    [171.89, 6142.4, 8.59, 33.9, -22, 3.836, 8776.3, -21.99, 1.46, 371.5, -18.09, 0.754, 101.5, -15.72, 3.195, 5726.1, -11.94, 1.055, 3642.4, -10.85, 13, 1518.5, -8.12, 4.353, 2056.5, -7.67, 13, 49.3, -6.16, 6.692, 2539.4, 6.75, 10.511, 317.6, 6.76, 7.924, 819.9, 6.94, 9.156, 81.3, 9.46, 3.133, 8243.8, 16.01, 7.865, 11063.2, 16.71, 4.816, 5464.6, 19.91, 7.956, 124, 20, 1.716, 15700.1, 20, 1.994],
    [140.09, 7453.4, 0.47, 392, -21.99, 2.037, 6288.6, -19.91, 3.924, 46.9, -19.35, 11.116, 3914.7, -16.47, 5.158, 92.7, -15.51, 8.482, 672.3, -14.88, 7.854, 9031, -11.43, 10.366, 1546.1, -10.67, 8.717, 274.6, -9.09, 3.726, 2171.8, -7.52, 11.168, 3010.2, -6.48, 13, 2009, 5.7, 10.162, 3504, 12.42, 7.658, 717.8, 12.85, 5.739, 5378.1, 13.66, 4.342, 314.4, 15.83, 1.221, 15675.3, 16.23, 3.878, 124.3, 16.85, 1.992],
    [165, 6761.8, 3.08, 371.2, -22, 0.862, 12830.5, -19.6, 11.51, 6890.8, -16.97, 3.313, 99.1, -11.45, 3.85, 4796.9, -6.45, 13, 1053.3, -3.84, 10.23, 1901.9, -2.47, 11.272, 5499.1, 5.8, 5.057, 3606.8, 5.9, 13, 1713, 6.66, 12.985, 1154.2, 7.78, 10.156, 740.3, 8.26, 5.328, 317.8, 8.75, 5.788, 2564.3, 9.26, 7.989, 124.5, 10.73, 5.116, 191.6, 12.54, 0.718, 80.6, 14.49, 1.699, 15766.7, 20, 1.703],
    [122.56, 6926.2, 2.89, 384.3, -17.05, 1.123, 6894.7, -16.8, 3.398, 12835.3, -14.61, 10.5, 99.4, -10.2, 4.037, 38.5, -7.69, 8.375, 4791.4, -6.91, 13, 1993.3, -5.96, 7.116, 1078, -5.58, 4.798, 1496.3, -4.23, 12.831, 2570.8, 5.1, 13, 5501.2, 5.53, 5.234, 736.8, 7.4, 7.001, 316.6, 7.98, 6.068, 192.2, 9.01, 1.089, 1147.4, 9.3, 11.409, 80.3, 11.39, 2.339, 124.6, 11.6, 4.597, 15799.1, 20, 1.777],
    [113.15, 7620, -3.16, 6944.4, -22, 0.723, 36.7, -18.28, 9.32, 668.1, -14.84, 6.548, 1560.8, -13.63, 4.492, 400.8, -13.31, 5.545, 949.1, -10.26, 7.244, 4482.5, -9.7, 6.441, 2433.7, -8.49, 13, 508.1, -7.39, 6.063, 51.1, -5.25, 10.94, 84.8, 3.88, 8.343, 323.8, 4.43, 10.605, 206.9, 8.88, 2.013, 1726, 9.15, 1.423, 5067.6, 12.56, 1.895, 716.3, 18.15, 5.315, 123.4, 18.38, 2.52, 16157.1, 20, 1.399],
    [75.19, 7269.3, -2.49, 6561, -21.9, 3.589, 104.1, -15.94, 3.769, 32.6, -9.2, 7.294, 13356.4, -7.88, 13, 421.6, -7.22, 1.849, 895.7, -5.62, 13, 608.7, -3.86, 9.138, 2096.8, -2.98, 8.816, 711.3, 3.64, 13, 2505, 4.32, 12.206, 541.9, 4.67, 9.883, 15370.7, 5.29, 13, 956.2, 5.7, 11.042, 2886.3, 9.78, 1, 830, 10.87, 13, 80.1, 12.75, 2.247, 5789.6, 14.02, 3.653, 124, 20, 2.101],
    [76.7, 6763.7, -6.78, 6429, -17.97, 6.704, 102.2, -14.41, 3.52, 3917.4, -11.41, 0.28, 622.8, -9.28, 1.463, 9741.3, -8.73, 9.896, 1293.9, -6.33, 13, 3661.4, -5.14, 13, 360.9, -4.36, 5.494, 304.2, 4.54, 7.338, 543.2, 6.85, 7.446, 166.5, 7.84, 1.526, 11037.2, 12.41, 5.26, 811.4, 13.55, 1.719, 123.4, 14.85, 3.761, 5536, 19.07, 4.588, 16106.2, 19.5, 2.608, 2689.1, 19.98, 1.962, 81.1, 19.99, 1.293],
    [96.57, 6050, -1.66, 6376.8, -22, 2.24, 100.1, -19.91, 2.774, 662.1, -13.92, 5.106, 4654.2, -9.3, 13, 2336.4, -8.36, 12.27, 361.8, -8.13, 2.378, 1577.9, -6.68, 7.418, 3916.1, -5.93, 11.23, 2015.3, 4.09, 6.011, 2579.9, 4.09, 13, 878.4, 6.9, 13, 313.7, 8.74, 5.622, 594.3, 8.95, 6.102, 728.6, 12.15, 11.905, 16121.6, 15.64, 4.429, 81.2, 17.83, 1.499, 5503.6, 19.05, 4.126, 124.1, 19.23, 2.335],
    [66.84, 9467.1, 1.17, 8019.4, -12.91, 6.906, 5868, -11.96, 7.612, 11211.3, -9.16, 5.972, 29.1, -8.31, 1.664, 1761.7, -6.31, 4.638, 15856.6, -5.98, 6.225, 157.1, -4.88, 1.964, 4502.9, -4, 6.225, 954.1, -2.99, 12.998, 338.3, -2, 8.312, 12702.6, 2.74, 3.12, 854.2, 3.27, 4.76, 10124.8, 5.24, 8.987, 5326.3, 6.02, 5.993, 2113.7, 6.2, 1.399, 50.2, 6.57, 1.715, 222.6, 6.62, 1.473, 3777.4, 6.7, 1.56],
    [73.94, 7328.3, 4.38, 8178.5, -22, 1.618, 10431.3, -15.5, 10.115, 3080.1, -13.05, 5.908, 28.9, -9.3, 2.176, 1557.4, -8.3, 1.29, 5541.3, -7.38, 9.172, 4632.9, -5.51, 13, 4082.3, -5, 13, 142.6, -4.25, 1.31, 5910.5, 3.51, 10.344, 800.2, 3.58, 5.464, 50.6, 4.92, 2.758, 5043.1, 5.05, 11.976, 230.5, 5.94, 2.002, 1365.8, 8.61, 4.103, 2459.2, 8.78, 1.953, 9459.5, 14.01, 3.446, 14113.4, 14.37, 3.01],
    [81.51, 8651.5, 0.93, 8515.5, -20.52, 8.053, 5922.5, -16.5, 2.495, 11593.1, -9.28, 10.315, 4245.5, -8.52, 11.65, 2242.4, -8.08, 13, 32.4, -7.88, 5.612, 114.6, -7.38, 6.392, 3260.6, -3.64, 11.109, 354.2, -3.11, 10.899, 3248.8, -3, 11.047, 474.5, 2.43, 5.969, 786.8, 2.55, 2.364, 51.6, 3.83, 5.802, 3556.2, 3.89, 10.592, 14073.8, 6.52, 3.006, 250.6, 6.71, 1.582, 10120.2, 9.36, 10.381, 5064.1, 11.66, 3.821],
    [68.03, 6773.6, 4.39, 5903.6, -14.76, 2.489, 1729.9, -12.38, 6.945, 7863.1, -8.8, 6.67, 12543.7, -8.35, 5.678, 4311.2, -7.94, 13, 1007.5, -7.71, 1.82, 327.4, -5.52, 1.442, 135.1, -4.87, 1.187, 1284.9, -3.79, 7.841, 630.9, 4.55, 7.596, 2102.1, 4.81, 0.482, 290, 5.6, 5.258, 1480.9, 5.79, 7.516, 1066.3, 7.31, 7.768, 48.9, 9.17, 1.678, 16269.9, 9.66, 8.041, 223.5, 10.47, 2.195, 13965, 14.65, 2.212],
    [54.49, 9434.9, -1.6, 6359.5, -21.99, 1.8, 4263, -19.93, 12.371, 10576.2, -16.7, 5.622, 3091, -12.28, 9.12, 7947.8, -7.09, 13, 1197.1, -6.35, 5.656, 959.6, -5.84, 13, 2572.4, -4.68, 13, 1626.2, -4.47, 5.309, 139.1, -2.51, 2.044, 1089.7, 7.39, 4.691, 1503.2, 7.71, 8.973, 7215.2, 8.48, 11.731, 642.7, 8.57, 4.334, 16163.7, 11.01, 12.692, 48.6, 11.34, 1.248, 230.2, 12.3, 1.613, 4467.6, 12.51, 2.876],
    [61.28, 9824.7, -3.26, 6005.1, -16.86, 0.779, 1300.6, -13.86, 8.184, 8625.6, -10.79, 13, 1748.5, -10.46, 8.882, 12025.5, -9.97, 5.097, 114.3, -8.77, 6.307, 359.8, -7.79, 6.276, 5858.1, -6.62, 5.606, 3538.2, -5.73, 4.626, 152.7, -5.73, 7.416, 10353.6, 5.64, 4.05, 648.4, 7.16, 4.255, 48.5, 8.22, 1.861, 2993.1, 10.46, 5.093, 1475.7, 11.07, 2.681, 4990.5, 13.25, 4.199, 13362.4, 13.71, 4.401, 238.2, 14.25, 0.759],
    [52.03, 10992.4, -1.69, 13001.4, -21.98, 0.634, 4639.6, -17.55, 1.435, 2863.9, -10.84, 9.633, 1771.7, -9.36, 5.566, 7895.8, -7.96, 10.078, 160.2, -5.62, 2.524, 961.2, -4.57, 9.753, 1184.5, -3.98, 3.702, 5835.3, -3.66, 11.602, 558.2, -2.97, 12.642, 890.5, 1.19, 12.754, 7155.2, 1.79, 12.184, 10125.5, 4.95, 11.926, 224.8, 5.36, 2.864, 4146.7, 9.31, 3.587, 49.2, 11.68, 1.325, 5125.6, 13.39, 6.1, 3008.4, 19.98, 1.193],
    [49.59, 6092.5, -0.81, 11342.8, -22, 8.86, 1899, -17.7, 4.055, 6809.7, -16.12, 1.9, 4255.2, -11.27, 7.059, 2799.3, -8.14, 4.557, 5317.3, -6.36, 5.025, 159.5, -5.71, 2.412, 1124.5, -5.41, 1.786, 14434.3, -3.88, 13, 629.9, 3.47, 13, 771.5, 4.27, 13, 225.2, 5.38, 2.653, 1796.4, 5.73, 10.038, 4778.2, 7.94, 5.773, 2145.5, 8.47, 3.085, 49.5, 10.83, 1.513, 12563.5, 11.01, 8.982, 16464.8, 13.16, 2.797],
    [41.99, 4898.4, -3.39, 5667.2, -22, 2.261, 2199.9, -14.06, 13, 9091.2, -12.53, 10.064, 1838.5, -9.7, 11.648, 3858.4, -9.64, 13, 156.3, -6.47, 1.387, 1271.4, -5.86, 6.366, 342.1, -5.45, 5.648, 29.8, -4.23, 3.364, 1015.2, -3.58, 13, 485.6, 2.5, 13, 746.2, 2.69, 13, 49.6, 6, 2.8, 260.1, 8.59, 1.299, 2461.4, 8.79, 8.42, 9633.5, 10.49, 2.699, 5168.7, 16.27, 5.829, 16231.3, 19.99, 1.166],
    [120.39, 4269.9, 3.66, 30.9, -18.96, 2.671, 6543.7, -17.31, 3.279, 4952.8, -15.24, 6.048, 13038.6, -10.22, 7.719, 968.5, -7.88, 12.999, 1113.1, -6.98, 0.937, 7134, -5.86, 13, 397.8, -4.92, 8.499, 241, -3.28, 1.57, 3860.5, -2.71, 13, 184, 3.17, 6.776, 2639.6, 5.75, 1.146, 998.8, 7.18, 8.538, 7989.8, 9.77, 11.344, 4260.6, 10.21, 7.988, 10261, 10.27, 6.368, 71.6, 12.18, 0.787, 15094, 18.35, 1.747],
    [150.79, 3597, 1.66, 1193.6, -21.53, 8.519, 5324.3, -20.94, 0.898, 31.5, -16.91, 2.888, 2578.6, -12.49, 12.974, 7436.8, -9.35, 13, 400, -7.3, 12.416, 2772.2, -6.85, 7.758, 3615.5, -4.56, 3.973, 228.8, -3.93, 1.547, 889, -3.59, 3.841, 184.7, 3.94, 5.741, 1294.5, 8.49, 6.6, 3231.5, 9.25, 4.371, 2383.9, 11.44, 8.72, 8006.2, 13.06, 13, 4280, 13.2, 6.648, 69.5, 18.03, 0.492, 16145.9, 19.17, 0.559],
    [133.14, 4964.4, 0.39, 4485.1, -14.86, 1.533, 6483.1, -14.13, 5.917, 30.1, -13.45, 1.726, 7405.8, -12.77, 10.248, 1213.8, -9.24, 12.999, 408.1, -8.14, 10.983, 591.1, -6.34, 7.517, 2665.5, -6.23, 9.385, 3279.1, -4.38, 13, 235.8, -3.48, 6.61, 359.7, 2.9, 13, 8015.7, 4.39, 13, 8174.3, 4.48, 13, 182.4, 5.26, 4.109, 2223.9, 6.47, 6.026, 4343.9, 11.15, 7.944, 15216.6, 15.77, 2.397, 64.1, 17.47, 0.495],
    [173.72, 3930.2, 6.43, 6479.6, -21.8, 2.737, 4686.8, -21.05, 5.624, 3710.9, -8.92, 7.414, 239.5, -6.67, 0.974, 819.1, -5.9, 1.049, 400.4, -5.59, 6.478, 1290.5, -4.79, 4.921, 9539.1, -3.62, 12.361, 2331.2, -1.82, 12.247, 452.3, 0.94, 13, 3165.6, 2.04, 4.554, 182.9, 2.47, 8.671, 7923.8, 3.86, 12.762, 5216.8, 7.64, 11.838, 4249.2, 15.38, 6.309, 65.4, 17.47, 0.632, 14333.9, 17.47, 1.847, 16281.6, 20, 4.179],
    [108.18, 4451.5, 1.33, 8336.7, -21.98, 1.526, 4401.6, -18.81, 1.58, 1184.8, -12.36, 13, 13407.1, -10.68, 5.393, 2561.2, -6.68, 13, 400.6, -6.14, 6.029, 792.8, -6.05, 1.552, 243.1, -3.91, 1.464, 181.7, 3.41, 6.473, 522.2, 5.01, 0.715, 3726.7, 5.47, 13, 2125.4, 5.7, 10.024, 12224.1, 6.88, 8.969, 10799.7, 7.11, 6.227, 4389.7, 11.64, 11.598, 64.9, 14.67, 0.583, 9035.5, 15.03, 8.216, 14916.6, 20, 1.618],
    [87.08, 4707, 0.02, 7587.5, -22, 9.62, 3790.5, -13.6, 1.016, 5680.6, -11.24, 1.822, 7400.9, -10.22, 12.873, 3943.4, -9.56, 12.854, 11544.1, -7.82, 12.242, 1222.7, -7.39, 13, 400.9, -5.48, 8.765, 710.9, -3.06, 12.415, 2797, -1.77, 4.51, 1445.5, 3.14, 5.464, 350.7, 3.39, 8.412, 4276.6, 3.4, 8.362, 178.8, 5.92, 4.887, 8053.9, 6.52, 12.659, 2334.9, 8, 4.386, 61.5, 12.11, 0.564, 15997.4, 19.56, 1.668],
    [175.74, 4408.3, 5.8, 6070, -22, 13, 7780.7, -20.17, 2.456, 5063.1, -9.2, 3.414, 1019.9, -8.88, 1.737, 309.8, -6.51, 0.489, 13050.1, -4.31, 13, 208.6, -3.74, 7.728, 380.4, -3.51, 5.809, 3150.9, -3.05, 6.241, 98.3, -2.65, 13, 2652.3, 2.57, 5.844, 356.6, 2.6, 12.858, 1030.1, 5.52, 7.935, 4239.4, 8.26, 7.021, 11101.8, 10.2, 2.65, 16270.4, 12.96, 2.392, 8724.5, 15.7, 7.393, 68.9, 18.76, 0.587],
    [129.91, 4335, -0.28, 3654.4, -21.98, 2.817, 6495.2, -20.43, 1.437, 4977.5, -14.05, 11.713, 8856.5, -10.4, 13, 1192.8, -8.51, 10.218, 1617.5, -7.49, 10.691, 913.4, -4.15, 7.994, 209.2, -4.07, 9.649, 7484.1, -3.69, 10.577, 391.6, -2.19, 10.854, 594.7, 2.48, 6.901, 1449.9, 2.73, 11.097, 6731.9, 3.98, 11.415, 2205.3, 5.93, 4.3, 9734.2, 8.6, 10.82, 3902.9, 14.65, 6.175, 64, 19.16, 0.495, 14505, 19.67, 1.236],
    [142.42, 5245.3, 0.36, 6927.7, -22, 1.237, 4775.6, -21.13, 3.404, 3718.6, -15.73, 7.126, 3190.4, -13.26, 13, 10040.9, -9.97, 5.208, 1216, -8.11, 9.552, 209.7, -6.92, 6.841, 841.2, -4.02, 13, 98.5, -3.99, 12.999, 403.4, -3.6, 11.587, 513.6, 1.99, 13, 2223.3, 3.99, 3.499, 182.2, 4.68, 7.939, 1304.3, 4.94, 11.217, 9195.9, 11.69, 5.925, 4395.5, 17.3, 3.921, 16096.7, 20, 1.394, 64.2, 20, 0.505],
    [149.23, 10163.7, -0.58, 7427.4, -21.09, 1.981, 86.8, -13.06, 2.625, 32.1, -12.15, 11.744, 238.3, -11.25, 5.299, 10957.6, -9.7, 3.418, 745.6, -7.98, 1.007, 2918.9, -3.83, 11.728, 1831.1, -1.88, 11.213, 185.5, 3.35, 4.635, 1599.2, 4.13, 10.157, 2190, 4.36, 11.206, 14679.1, 5.52, 3.459, 730.1, 9.97, 3.493, 3677.6, 10.61, 1.137, 251, 10.93, 6.629, 5581.5, 12.48, 3.104, 65.5, 16.87, 2.558, 109.4, 20, 2.519],
    [164.3, 6673, -0.1, 7283.7, -22, 3.199, 612, -22, 3.404, 30.3, -17.86, 10.28, 12564.2, -13.35, 13, 75.3, -12.21, 3.898, 230.3, -10.62, 3.648, 2731.4, -10.04, 10.353, 1441.9, -8.5, 9.758, 335.9, -7.81, 5.965, 934.1, -5.07, 8.665, 188.7, 2.75, 13, 1588.3, 6.29, 8.228, 3792.8, 7.81, 6.534, 239.5, 10.38, 1.053, 65.5, 16.32, 2.552, 648.3, 17.88, 3.24, 109.8, 18.9, 2.856, 14766.2, 20, 1.929],
    [106, 8907.9, -1.91, 7234.4, -22, 1.647, 628.4, -18.91, 12.969, 40.6, -14.73, 11.996, 1123.7, -12.76, 13, 234.6, -7.81, 2.981, 84.8, -7.63, 2.692, 957.4, -7.57, 13, 3285.4, -5.48, 13, 1958, -4.63, 13, 1678.8, 5.37, 13, 662.2, 6.45, 0.99, 13908.2, 8.51, 6.269, 263, 9.23, 5.769, 3759.1, 9.28, 8.128, 64.4, 10.65, 3.797, 189.7, 11.07, 4.085, 5702.8, 15.14, 2.703, 111, 19.41, 2.624],
    [146.43, 4556.8, 5.01, 6450.2, -19.93, 1.568, 86.3, -15.87, 3.497, 1425.7, -9.44, 1.952, 11170, -9.39, 10.406, 463.6, -8.03, 0.558, 911.4, -6.2, 5.565, 77.6, -3.57, 11.764, 323.8, -2.19, 11.879, 264.9, 6.26, 6.263, 184.5, 6.27, 4.668, 1007.7, 7.02, 10.049, 688.9, 8.91, 5.625, 5047.7, 10.71, 1.732, 1526.1, 11.63, 7.527, 110, 14.22, 3.566, 66.1, 18.44, 1.671, 13704.4, 20, 1.585, 16205.6, 20, 4.968],
    [98.03, 7729.6, -0.08, 7616.6, -22, 1.072, 78.3, -19.42, 4.164, 2654.2, -16.95, 13, 1429.4, -12.01, 3.944, 602.1, -10.76, 1.703, 910.3, -10.32, 4.874, 9989.8, -9.88, 7.34, 343.6, -7.21, 10.157, 174.1, -1.74, 4.578, 280, 5.37, 4.922, 4043.1, 6.89, 13, 182.4, 10.11, 2.675, 1031.9, 10.55, 4.342, 1545.9, 13.81, 8.912, 65.4, 15.55, 1.997, 110, 15.63, 3.546, 666.2, 17.58, 5.051, 14953.4, 18.08, 2.476],
    [97.01, 9803, -7.02, 7786.3, -20.89, 2.599, 80.3, -13.18, 2.911, 11190.4, -11.18, 5.887, 4231.5, -10.14, 13, 921.3, -9.98, 12.365, 236.9, -9.59, 3.391, 319.3, -7.94, 9.738, 1392, -4.58, 12.617, 144, -1.7, 12.999, 2317.9, 5.38, 13, 1607.4, 5.63, 5.604, 768.4, 6.23, 1.155, 3648.4, 8.08, 13, 16070.7, 10.1, 3.625, 189.7, 14.17, 3.046, 263.9, 15.38, 2.313, 111.3, 17.24, 2.891, 64.8, 20, 1.486],
    [79.47, 7131.5, 0.41, 11205.8, -17.39, 1.214, 6948.1, -17.29, 2.185, 87.7, -17.19, 2.454, 7893.5, -12.26, 12.213, 813.5, -10.68, 0.92, 235.6, -7.15, 11.758, 601.2, -2.67, 10.994, 1845.2, -2.07, 11.01, 548.8, 2.05, 11.074, 1618.5, 2.9, 10.524, 2199.6, 4.47, 11.077, 251.1, 6.52, 7.11, 5733, 7.56, 4.61, 4070.2, 7.69, 1.389, 731.2, 10.55, 3.306, 65.5, 18.13, 2.016, 108.9, 18.86, 2.989, 15853.2, 19.09, 1.967],
    [80.08, 6029.4, -1.21, 7425.9, -22, 3.318, 9739.4, -18.28, 6.952, 81.3, -17.8, 2.923, 5812.3, -13.49, 9.332, 12349.5, -12.78, 13, 12953.5, -10.44, 8.021, 2689.6, -8.09, 11.896, 1413.9, -7.51, 5.408, 908.8, -3.33, 0.632, 8045.8, 2.53, 12.972, 261.8, 4.24, 9.446, 5383.7, 5.89, 13, 687.5, 6.05, 7.682, 1587.2, 9.32, 9.009, 16033.7, 9.35, 4.44, 65.4, 15.92, 2.187, 16822.4, 15.99, 0.969, 108.6, 20, 2.576],
    [72.44, 8300.3, -0.83, 6279, -22, 3.581, 7834.4, -21.27, 1.707, 12294.6, -18.79, 1.428, 1589.7, -14.11, 1.041, 523.3, -14.1, 11.626, 85.2, -12.73, 3.029, 636.5, -9.74, 7.532, 317.9, -5.96, 8.287, 1138.1, -5.24, 13, 761.2, 6.24, 5.102, 278, 6.88, 6.03, 1244.1, 9.46, 11.512, 540.2, 10.68, 2.497, 64.6, 12.73, 3.049, 1682.3, 13.15, 5.47, 5758.4, 19.9, 1.686, 109.3, 20, 2.68, 16158.4, 20, 2.23],
    [86.11, 5483.5, -0.32, 50.1, -22, 1.452, 14089, -21.97, 5.136, 9514.9, -20.36, 3.051, 5916.9, -19.11, 11.334, 5803.2, -15.91, 8.098, 3593.7, -9.24, 7.576, 2432.1, -5.47, 13, 490.3, -4.27, 10.482, 4441.3, -3.5, 13, 1480.5, -3.38, 5.868, 685.9, -2.67, 13, 3095, 2.3, 13, 7302.4, 3.12, 10.692, 842.7, 3.44, 6.834, 2297.4, 4.2, 2.387, 15485.3, 12.94, 2.997, 97.1, 14.73, 0.576, 10841.8, 20, 0.54],
    [94.81, 3410.1, -0.23, 50.3, -20.75, 1.329, 1534.7, -14.96, 7.957, 6397.6, -9.78, 5.064, 1009.7, -5.47, 10.762, 5093.3, -4.28, 11.248, 3678, -4.08, 8.289, 499.9, -3.17, 9.882, 692.9, -2.28, 10.972, 2551.4, -2.02, 11.05, 2337.4, 1.64, 10.746, 821.8, 2.07, 10.579, 4120.8, 2.5, 10.544, 4663.9, 3.08, 11.114, 2849.9, 6.48, 3.409, 7966, 10.1, 4.785, 12018.2, 12.77, 2.35, 94.5, 16.38, 0.48, 16106.3, 20, 1.838],
    [153.13, 4463.7, -1.2, 42.5, -13.51, 2.543, 9998.9, -13.47, 2.936, 60.9, -9.44, 2.073, 1689.4, -9.2, 3.694, 4021.1, -6.48, 4.912, 2172.1, -6.26, 11.228, 5656.4, -5.79, 5.206, 1024.1, -4.32, 9.022, 708.3, -3.68, 1.273, 53.5, 2.47, 6.256, 1211.8, 2.9, 2.867, 4893.5, 6.08, 11.448, 846.5, 6.68, 3.031, 2543.2, 7.13, 4.776, 7800.6, 7.19, 12.118, 11552, 12.72, 3.158, 85.2, 18.68, 0.409, 15744.1, 20, 1.317],
    [83.55, 5099, 2.56, 5871.5, -22, 7.384, 57, -10.49, 2.295, 47, -8.94, 2.828, 3499.5, -7.71, 2.346, 2402.5, -5.92, 11.673, 1060.3, -5.45, 0.998, 484.8, -3.51, 13, 388.8, -1.64, 12.998, 617.8, 1.64, 13, 29.2, 3.2, 2.463, 4852.3, 3.95, 6.077, 2256.7, 4.7, 5.308, 1163.2, 5.29, 5.451, 3220.8, 6.59, 5.549, 861.8, 7.01, 3.724, 101.3, 8.26, 0.705, 13053, 9.77, 5.089, 16054.6, 20, 2.269],
    [69.03, 5501.8, -1.49, 54.7, -22, 1.242, 5288, -22, 1.493, 6375.1, -11.88, 9.733, 1454.4, -9.89, 8.832, 3577.8, -7.71, 8.368, 7973, -5.18, 12.972, 2427, -3.26, 7.553, 489.4, -3.11, 5.516, 972.2, -3.09, 7.158, 2112.7, 1.54, 6.838, 1142.4, 3.56, 10.454, 448.6, 4.22, 6.356, 836.1, 4.62, 4.79, 10932.1, 5.94, 5.846, 3253.7, 7.85, 2.165, 4956.8, 8.42, 12.279, 16448.5, 13.45, 3.584, 95.6, 17.77, 0.454],
    [185.16, 8388.2, -4.04, 6020.3, -22, 1.05, 1781.7, -16.8, 6.083, 11521.8, -14.13, 6.038, 2763.7, -12.32, 7.95, 3813.3, -11.05, 7.433, 4666.8, -8.64, 13, 1490.3, -4.97, 10.427, 62.3, -3.11, 7.772, 1165.3, 3.23, 13, 159.9, 3.88, 3.374, 4978.8, 5.87, 12.999, 838.6, 7.66, 4.889, 16998.3, 8.64, 0.946, 92.6, 10.42, 1.412, 2181.6, 10.46, 1.204, 3822.4, 11.54, 1.914, 125.8, 11.69, 0.28, 30.4, 14.51, 2.675],
    [78.84, 6899.4, -1.21, 5811.7, -17.65, 6.971, 57.4, -13.42, 2.478, 6091.2, -9.95, 6.197, 2431.3, -8.28, 11.64, 14391.3, -7.41, 11.082, 3678, -6.97, 9.116, 46.2, -6.54, 2.891, 9392.4, -3.98, 3.997, 2798.3, -3.68, 13, 488.1, -3.14, 13, 1170.7, 2.88, 10.261, 3048.8, 2.97, 9.568, 28.9, 4.35, 2.297, 15885.8, 4.68, 4.018, 11042.5, 4.78, 10.473, 850.6, 4.86, 4.946, 2243.1, 6.45, 3.033, 100.7, 12.25, 0.483],
    [119.78, 5718.6, -1.35, 6336.4, -22, 8.511, 1546.9, -18.03, 10.145, 56.3, -14.57, 1.752, 5142.3, -13.65, 1.201, 10115.8, -12.54, 13, 14649.8, -11.57, 3.248, 3801, -7.22, 7.439, 1015.9, -4.81, 9.627, 4899.1, -3.93, 10.663, 2572.3, -3.87, 11.479, 1156.1, 2.18, 8.497, 4496.5, 2.87, 11.09, 823.5, 3.81, 6.991, 7864.7, 4.04, 10.033, 13159.6, 4.78, 5.718, 2863, 5.66, 3.455, 30.5, 9.19, 2.542, 85.8, 18.45, 0.498],
    [117.53, 5780.2, 2.25, 6376.7, -22, 0.845, 1678.4, -14.11, 5.312, 61.3, -7.41, 6.98, 2194.5, -5.61, 8.973, 10026.2, -5.55, 13, 3901.7, -5.3, 11.151, 691.8, -4.12, 9.28, 1025.8, -3.3, 8.527, 504.2, -2.53, 9.016, 1250.3, 1.94, 3.149, 342.7, 1.99, 8.896, 2466.1, 3.49, 3.632, 847.8, 4.58, 3.845, 13572.4, 6.58, 0.574, 30.4, 7.14, 3.438, 92.4, 7.49, 2.359, 155.6, 8.02, 1.393, 7987.4, 8.05, 12.94],
    [150.79, 3597, 2.16, 1193.6, -21.53, 8.519, 5324.3, -20.94, 0.898, 31.5, -16.91, 2.888, 2578.6, -12.49, 12.974, 7436.8, -9.35, 13, 400, -7.3, 12.416, 2772.2, -6.85, 7.758, 3615.5, -4.56, 3.973, 228.8, -3.93, 1.547, 889, -3.59, 3.841, 184.7, 3.94, 5.741, 1294.5, 8.49, 6.6, 3231.5, 9.25, 4.371, 2383.9, 11.44, 8.72, 8006.2, 13.06, 13, 4280, 13.2, 6.648, 69.5, 18.03, 0.492, 16145.9, 19.17, 0.559],
    [133.14, 4964.4, -0.11, 4485.1, -14.86, 1.533, 6483.1, -14.13, 5.917, 30.1, -13.45, 1.726, 7405.8, -12.77, 10.248, 1213.8, -9.24, 12.999, 408.1, -8.14, 10.983, 591.1, -6.34, 7.517, 2665.5, -6.23, 9.385, 3279.1, -4.38, 13, 235.8, -3.48, 6.61, 359.7, 2.9, 13, 8015.7, 4.39, 13, 8174.3, 4.48, 13, 182.4, 5.26, 4.109, 2223.9, 6.47, 6.026, 4343.9, 11.15, 7.944, 15216.6, 15.77, 2.397, 64.1, 17.47, 0.495],
    [87.08, 4707, 0.52, 7587.5, -22, 9.62, 3790.5, -13.6, 1.016, 5680.6, -11.24, 1.822, 7400.9, -10.22, 12.873, 3943.4, -9.56, 12.854, 11544.1, -7.82, 12.242, 1222.7, -7.39, 13, 400.9, -5.48, 8.765, 710.9, -3.06, 12.415, 2797, -1.77, 4.51, 1445.5, 3.14, 5.464, 350.7, 3.39, 8.412, 4276.6, 3.4, 8.362, 178.8, 5.92, 4.887, 8053.9, 6.52, 12.659, 2334.9, 8, 4.386, 61.5, 12.11, 0.564, 15997.4, 19.56, 1.668],
    [165.54, 4421.8, 6.32, 6070, -22, 13, 7786.4, -19.99, 2.454, 5072.6, -9.37, 3.425, 1013.4, -9.03, 1.694, 282.4, -5.55, 0.551, 13052.1, -4.28, 13, 208.5, -3.59, 8.192, 3157.7, -3.52, 5.654, 393.5, -3.26, 7.842, 98.3, -2.71, 13, 565.5, -1.69, 13, 2661.7, 2.39, 6.616, 1028.9, 5.47, 8.023, 4240.8, 7.73, 7.987, 11133.6, 8.9, 2.757, 16306, 11.88, 2.201, 8721, 15.86, 7.322, 68.6, 18.48, 0.59],
    [126.28, 4194.6, -1.44, 3659.9, -22, 2.389, 6696.9, -22, 1.865, 4988.2, -14.21, 11.56, 8866.6, -9.39, 13, 1192.6, -8.13, 10.738, 1616.9, -7.55, 11.739, 209.1, -4.11, 8.595, 920.4, -3.88, 9.957, 98.1, -3.2, 13, 393.6, -2.06, 9.474, 570.5, 2.46, 3.696, 1447.9, 3.65, 13, 2203.2, 6.32, 4.033, 9715.6, 8.22, 10.682, 6748.8, 9.51, 13, 3920.1, 13.9, 6.759, 14476, 20, 1.267, 65.7, 20, 0.457],
    [58.84, 5193.1, -0.46, 6937.7, -21.99, 1.156, 4772.4, -21.49, 3.372, 3717.3, -16.23, 6.894, 30.7, -13.9, 1.675, 3189.6, -13.63, 13, 10039.1, -11.55, 4.444, 1215.9, -8.11, 9.26, 209.8, -6.86, 6.519, 98.7, -4.4, 11.496, 841, -4.23, 13, 402.7, -3.85, 11.61, 2214.6, 3.65, 3.831, 182.5, 4.79, 8.527, 1304.3, 5, 11.764, 75.1, 10.36, 0.28, 9201.2, 12.97, 5.362, 4398.9, 17.21, 3.927, 16094.1, 19.13, 1.328],
    [95.2, 9563, -1.63, 6232, -22, 13, 768.6, -8.23, 0.28, 4302.4, -6.32, 5.645, 1713.6, -6.25, 6.483, 13052.3, -5.2, 6.866, 847.5, -4.82, 9.777, 8274.6, -3.79, 10.439, 2328.8, -3.3, 7.794, 29.6, -3.16, 2.705, 243, -2.13, 3.54, 488.7, 2.31, 11.612, 10054.4, 2.35, 12.085, 1307, 2.53, 13, 294.8, 3.03, 7.041, 3957.2, 4.06, 4.766, 15053.7, 5.93, 4.902, 4934.2, 7.71, 6.329, 1766.5, 17.33, 0.372],
    [84.7, 7636.5, 2.97, 6986.8, -14.05, 8.218, 8240.4, -12.13, 3.506, 4392.2, -11.71, 3.446, 3162.2, -9.04, 8.76, 1810.3, -8.45, 9.514, 1748.8, -8.3, 13, 15593.6, -6.85, 7.854, 883.3, -6.42, 12.278, 243, -3.63, 4.143, 29.8, -3.02, 3.046, 388.6, -2.26, 6.074, 620, 1.67, 13, 973.2, 2.02, 8.386, 3443.7, 4.11, 12.638, 1362, 4.42, 4.219, 2282.8, 6.36, 0.857, 14248.9, 6.8, 2.648, 5738.8, 12.14, 4.449],
    [112.11, 11100.3, 1.64, 6587.1, -16.39, 0.314, 1848.2, -8.83, 11.818, 843.2, -8.23, 8.742, 4095.6, -7.37, 10.773, 698.7, -6.95, 13, 255.1, -5.94, 1.013, 116.2, -2.01, 5.477, 91.7, 1.42, 4.988, 506.8, 2.66, 2.929, 2177, 4.3, 13, 755.2, 4.67, 10.441, 187.1, 5.76, 7.422, 300.2, 8.73, 4.231, 2604.1, 10.84, 4.852, 3511.4, 12.95, 8.238, 5080.9, 13.28, 6.369, 1451.4, 14.91, 1.437, 5831.6, 20, 5.364],
    [40.64, 9890.4, -3.39, 6252.5, -12.95, 9.633, 846.1, -12.76, 3.97, 411.4, -11.13, 1.787, 1719.5, -6.76, 7.571, 4377.8, -5.72, 12.711, 5372.9, -5.54, 10.128, 5367.9, -4.92, 9.093, 547.3, -4.22, 7.574, 2142.1, -3.28, 11.677, 8482.4, -3.11, 4.533, 186.6, 2.52, 9.175, 1941.2, 3.3, 7.701, 5793.1, 3.49, 11.026, 1031.4, 5.26, 7.024, 1501.3, 6.76, 8.978, 4987.3, 6.8, 12.658, 2717.2, 7.74, 0.727, 589.3, 13.34, 0.503],
    [35.14, 10490.5, -3.8, 873.5, -20.5, 2.355, 4703.2, -18.83, 5.321, 10625, -14.94, 5.181, 8242, -14.62, 3.199, 6670, -10.26, 9.231, 427.1, -10.07, 1.341, 1714.3, -9.23, 8.843, 1195.5, -8.55, 3.929, 2171.6, -7.58, 12.623, 14474.1, -7.34, 6.953, 1501.5, 3.87, 12.754, 16097.1, 4.74, 4.873, 2389.4, 4.81, 9.873, 636.5, 5.06, 10.46, 11901.4, 5.9, 8.606, 4916.5, 12.49, 5.281, 1070.8, 14.67, 1.663, 816.5, 15.76, 0.28],
    [60.64, 4791.2, 2.94, 4218.6, -17.6, 6.353, 4668.2, -12.01, 13, 849.7, -10.87, 7.877, 6886.3, -10.11, 3.002, 2019.9, -9.83, 4.383, 5312.4, -7.52, 8.757, 55.6, -6.96, 1.463, 411.5, -4.48, 3.071, 116.4, -3.38, 2.851, 41.2, 3.7, 2.468, 624.1, 5, 8.932, 297, 5.22, 6.491, 187.1, 5.25, 9.092, 1053.4, 7.03, 7.023, 5836.2, 8.28, 8.358, 4963.4, 10.18, 9.885, 1496.4, 11.36, 5.577, 15183.3, 19.99, 0.358],
    [41.69, 7106.1, 5.46, 6295.7, -20.37, 7.476, 12808.4, -13.11, 7.503, 274.2, -7.03, 0.718, 837.9, -6.19, 5.007, 4271.7, -4.1, 9.351, 1132.3, -3.8, 9.444, 8050.9, -3.73, 9.087, 2200.1, -3.05, 8.697, 5343.4, -2.54, 11.103, 542.4, -2.46, 9.742, 662, -1.53, 11.036, 166.5, -1.37, 10.453, 323.7, 1.57, 6.551, 5822, 2.27, 11.126, 1346.4, 2.36, 7.971, 2454.2, 2.47, 2.032, 11701.2, 3.43, 9.465, 4927.1, 7.03, 10.914],
    [34.23, 7553, 2.88, 10552.1, -19.67, 0.525, 190.9, -9.13, 0.632, 6751, -6.56, 10.864, 4654.6, -5.74, 12.371, 3196, -5.51, 7.925, 874.3, -5.25, 12.959, 1793.9, -4.75, 8.615, 552.6, -1.56, 13, 2957.2, 1.1, 12.997, 747.6, 1.91, 13, 489.5, 2.04, 7.312, 3588.7, 6.24, 3.472, 153.4, 7.26, 0.485, 1388.3, 7.72, 3.763, 2473.3, 9.32, 3.65, 5028.8, 9.75, 8.919, 16143, 15.56, 3.341, 11957.1, 15.94, 6.53],
    [37.21, 6186.7, 1.59, 7452, -12.48, 2.084, 13100.4, -9.84, 7.03, 1820.2, -9.16, 13, 866.2, -8.85, 11.965, 5467.9, -7.88, 13, 4246.9, -4.68, 13, 171.6, -3.3, 8.577, 239.8, -3.23, 5.508, 97.9, -3.12, 0.662, 3123.9, -2.96, 7.112, 284.4, 3.39, 3.296, 104.3, 3.84, 4.027, 3493.4, 3.97, 13, 513.1, 4.16, 13, 2582.3, 6.68, 8.157, 1431.8, 8.93, 1.825, 5768, 10.31, 9.914, 16227.6, 20, 2.013],
    [158.15, 9668.7, 0.09, 6580.1, -21.95, 0.841, 203.7, -9.36, 9.432, 78.2, -8.45, 10.696, 2938.7, -6.7, 6.926, 11528.9, -5.95, 11.154, 1510.2, -5.56, 4.642, 709.2, -5.26, 13, 1050.8, -3.74, 2.672, 158.6, -3.48, 9.029, 368.5, -1.2, 9.085, 97.9, 1.3, 12.996, 904.9, 1.63, 10.355, 300.9, 4.09, 8.01, 9991.2, 5.71, 9.297, 215.1, 5.86, 2.97, 2972.3, 11.05, 0.516, 5264.3, 19.09, 1.864, 62.1, 20, 1.257],
    [49.47, 4766.9, 2.5, 7607.1, -22, 6.664, 26, -21.34, 0.368, 6020.5, -11.59, 9.877, 2627.1, -11.09, 5.724, 77.6, -10.77, 7.3, 204.7, -9.24, 10.172, 1471.7, -6.2, 8.848, 13090.4, -6.12, 13, 471.6, -2.33, 13, 780.1, 2.21, 13, 4181.5, 5.03, 12.049, 302, 5.83, 6.381, 215.9, 7.63, 2.818, 2485.3, 7.72, 2.389, 5971.2, 8.46, 2.684, 10872.5, 9.4, 4.586, 66.4, 18.12, 1.09, 15723, 19.98, 0.905],
    [106.42, 9799.8, 2.9, 2074.7, -20.85, 13, 1552.1, -18.85, 4.484, 6798.9, -18.05, 1.364, 8199.8, -9.59, 4.329, 12647.7, -9.27, 0.656, 27.4, -8.69, 1.996, 201.9, -3.24, 12.995, 116.9, -2.77, 13, 497.3, 3.35, 3.891, 180.6, 3.43, 9.237, 230.7, 5.19, 8.276, 89.7, 5.48, 4.148, 10160.7, 5.65, 12.986, 296, 5.87, 3.876, 5106.6, 7.21, 5.655, 58, 7.26, 3.147, 7201.3, 8.81, 11.343, 1778.1, 13.83, 2.08],
    [67.73, 6364.1, -3.21, 7947.8, -20.78, 3.183, 6269.3, -18.49, 9.293, 720, -18.44, 4.595, 11922, -12.48, 5.17, 1123.2, -10.84, 3.252, 77.3, -9, 7.826, 388.4, -6.49, 3.641, 3843.3, -4.9, 12.996, 202.7, -4.57, 13, 182.5, 3.69, 9.993, 48.9, 4.22, 1.515, 1905.1, 5.91, 8.449, 65.8, 10.11, 2.035, 16540.7, 11.37, 2.173, 1071.9, 11.47, 5.423, 231.4, 14.52, 1.773, 10600.1, 14.63, 0.28, 657.8, 19.85, 3.04],
    [52.37, 6058, -2.8, 8245.2, -13.97, 4.188, 6518.4, -10.8, 1.72, 78.4, -8.29, 7.657, 3568.6, -7.04, 4.84, 12589.3, -6.68, 10.191, 384, -5.91, 2.661, 1382.5, -3.2, 10.146, 2573.3, -2.94, 11.063, 2344, 2.9, 11.118, 3824.6, 6.13, 1.641, 1070.4, 6.19, 7.144, 13789.5, 6.55, 10.45, 67.1, 6.91, 2.735, 56.5, 8.53, 1.078, 10064.9, 9.1, 2.674, 637.9, 9.74, 8.001, 266.7, 11.56, 1.082, 16597.3, 19.95, 1.811],
    [99.8, 8334.5, -0.9, 6266, -22, 1.062, 7599.8, -8.72, 8.554, 685.1, -8.24, 1.769, 4601.8, -7.05, 6.52, 1582.8, -6.38, 13, 116.7, -6, 5.416, 353.5, -4.12, 6.745, 155.6, -2.97, 10.886, 9706.5, 2.97, 13, 180.3, 4.25, 9.856, 1080, 4.83, 12.447, 3271.2, 7.47, 13, 231.5, 8.26, 7.229, 301.2, 8.58, 3.596, 2398.5, 9.85, 6.358, 61.4, 11.91, 0.505, 642.2, 15.12, 2.49, 5430.3, 20, 6.156],
    [56.43, 5228.4, 0.62, 6091.8, -21.98, 7.811, 80.3, -15.7, 4.362, 169, -11.66, 1.727, 13263.6, -10.86, 12.936, 11591.5, -10.23, 12.683, 7433.7, -9.48, 3.074, 202.8, -9.48, 9.247, 1474.8, -7.44, 5.708, 2811, -6.38, 3.853, 1031.6, -4.58, 3.644, 9835.5, 2.28, 7.779, 10687.1, 4.7, 9.372, 2567.4, 6.32, 1.672, 207.1, 10.76, 1.684, 16230.4, 12.56, 3.735, 5813.6, 14.15, 1.81, 16262.6, 14.28, 4.027, 67.8, 19.15, 1.483],
    [62.55, 8423.1, 2.33, 7597.1, -22, 1.065, 204.7, -17.89, 1.48, 80.1, -17.42, 5.887, 12974, -17.38, 1.936, 1491.1, -13.18, 7.88, 1058.8, -5.07, 2.342, 2068.5, -4.93, 13, 6293.5, -4.33, 10.396, 710, -3.9, 13, 10633.7, 3.62, 12.357, 5736.5, 3.72, 13, 765.6, 4.38, 13, 3714.4, 4.56, 10.386, 2267.6, 4.76, 9.66, 15345.1, 4.79, 2.133, 53, 5.78, 1.14, 69.8, 13.9, 2.005, 231, 17.48, 1.766],
    [48.93, 6248.8, 4.64, 7520.6, -16.3, 0.881, 1550.8, -14.06, 8.282, 2011.1, -12.12, 11.806, 6340.6, -11.65, 12.858, 202.5, -8.7, 11.228, 76.8, -8.24, 6.668, 4483.9, -8, 12.966, 3174.7, -7.1, 10.609, 160, -6.54, 2.692, 1197.3, -6.39, 1.241, 31.3, -5.51, 2.043, 5701.5, 0.66, 12.744, 2251.6, 3.4, 8.52, 291.3, 3.93, 11.738, 228.1, 5.53, 3.499, 1698.7, 5.91, 5.488, 65.3, 8.02, 1.559, 16178.6, 20, 4.549],
    [206.48, 6966, 5.32, 32.6, -19.41, 7.697, 7129.8, -18.12, 5.008, 532, -13.2, 7.069, 1120.2, -12.65, 2.072, 342, -7.74, 6.876, 2651.4, -5.83, 6.206, 8441.1, -5.83, 6.654, 429.1, -5.15, 7.719, 44.4, -4.83, 8.128, 240.6, -3.66, 4.175, 189.5, 1.99, 12.531, 2363.7, 4.59, 12.036, 586.4, 5.29, 10.239, 3370.2, 6.52, 5.943, 5688.7, 9.67, 1.501, 1173.4, 12.45, 7.553, 15501.8, 14.5, 2.447, 107.7, 15.79, 1.651],
    [195.15, 6444.5, 1.11, 6530, -22, 1.06, 31.9, -16.07, 6.278, 540.9, -14.23, 4.435, 1342.6, -13.03, 9.641, 8523, -10.8, 10.12, 3920.9, -8.28, 9.369, 1728.8, -6.42, 13, 2028.5, -4.57, 13, 347.5, -4.55, 9.726, 295.4, 4.32, 13, 2244.9, 5.43, 10.924, 1169.7, 5.99, 13, 3292.8, 7.31, 5.493, 9551.8, 8.77, 5.256, 15462, 12.97, 1.726, 578.3, 13.2, 3.168, 5315.7, 16.57, 2.061, 109.2, 19.99, 1.11],
    [119.16, 7840.2, 1.26, 28.8, -17.88, 1.834, 7895.4, -13.76, 1.942, 2439.2, -13.14, 5.019, 1383, -12.22, 9.621, 530.5, -11.01, 13, 5089.2, -9.67, 8.719, 350.9, -8.17, 13, 1902.7, -6.82, 13, 440, -2.6, 13, 747.3, 3.64, 12.278, 3544.8, 5.14, 1.779, 15717.9, 7.09, 1.687, 294.2, 7.11, 7.359, 1194.9, 7.4, 13, 16311.1, 7.78, 2.063, 2289.4, 7.94, 12.998, 189.1, 8.04, 4.701, 112, 13.9, 2.154],
    [181.22, 5144.2, 8.38, 6763.6, -22, 5.063, 535.5, -20.47, 5.897, 8386.2, -15.04, 9.918, 2384.1, -13.18, 2.491, 347.7, -10.99, 6.285, 878.6, -10.73, 3.064, 10740.5, -10.37, 3.584, 1352.9, -9.59, 6.604, 5142.8, -8.61, 13, 432.3, -8.42, 6.509, 3968.7, -5.21, 13, 129.5, -2.53, 2.297, 189.4, 3.6, 9.438, 587.7, 10.18, 6.496, 110.1, 13.32, 1.811, 2334.1, 13.67, 11.643, 16333, 15.35, 5.763, 14361.8, 19.99, 1.943],
    [130.54, 5788.1, 3.2, 536.7, -21.98, 4.979, 6731.3, -21.97, 4.35, 330.9, -18.51, 1.971, 8397.4, -14.46, 12.743, 10838, -10.9, 3.555, 999.1, -10.16, 1.186, 2601.7, -8.56, 11.369, 2050.9, -6.12, 9.575, 1344.8, -5.66, 7.556, 5154.9, -5.41, 13, 5931.5, 6.58, 13, 192.1, 6.68, 2.955, 1123.8, 9.42, 5.707, 108.2, 12.46, 1.837, 16456.2, 15.68, 4.311, 300.9, 17.26, 2.515, 14337.4, 19.96, 1.695, 588.7, 19.99, 3.099],
    [93.56, 8690.3, -3.76, 6925.5, -22, 1.212, 537.7, -15.42, 11.585, 5423.8, -10.47, 13, 830.3, -9.34, 7.088, 355, -8.5, 11.152, 1312.6, -8.22, 10.425, 166, -6.27, 1.278, 448.6, -5.98, 10.293, 293.5, 7.28, 5.212, 758.5, 7.93, 5.148, 1154.5, 8.03, 13, 596.5, 9.02, 12.365, 4065.7, 9.78, 7.982, 3245.8, 11.65, 9.168, 110.8, 13.4, 2.225, 5890.7, 15.27, 4.055, 14715, 15.98, 3.354, 189.6, 19.98, 1.704],
    [103.78, 6466.8, -0.37, 7205.8, -17.4, 8.524, 1058, -15.76, 3.324, 533.4, -14.24, 6.724, 8319.4, -12.24, 8.902, 1405.3, -11.07, 3.129, 2662.5, -8.45, 6.843, 2033.3, -8.36, 4.518, 10223.4, -4.81, 11.75, 4715.8, -4.52, 6.219, 183.2, -4.12, 3.992, 206, 3.51, 2.544, 5203.3, 6.41, 0.97, 581.5, 9.74, 5.48, 1156.1, 9.98, 5.249, 15685.8, 11.71, 3.293, 2005.2, 13.49, 0.429, 107.3, 13.79, 1.913, 16268.1, 15.68, 4.518],
    [107.24, 7459.3, 3.07, 539.1, -20.58, 5.622, 6454, -19.4, 1.109, 10994.1, -16.66, 4.1, 1414.1, -13.38, 6.649, 2052.8, -11.98, 13, 3166.9, -9.49, 13, 8541.5, -6.62, 11.029, 1728.3, -6.17, 13, 4893.5, -6.06, 13, 1024, -5.58, 13, 2262.8, 4.28, 12.938, 1627.2, 4.75, 12.31, 3548.8, 5, 6.211, 4530.9, 7, 6.461, 5889.2, 11.33, 10.328, 106.5, 13.07, 2.201, 572.5, 16.01, 3.125, 16292.1, 20, 5.127],
    [104.7, 5346.4, -0.97, 7061.7, -17.55, 7.065, 536, -15.59, 13, 8424, -13.27, 4.071, 13039.9, -13.01, 3.58, 1818.6, -9.82, 1.858, 1348.4, -8.28, 12.992, 343.7, -7.23, 7.721, 1064.3, -3.76, 12.412, 3925, -3.03, 11.466, 750.5, 2.33, 9.194, 1191.4, 3.17, 9.658, 1720.8, 7.07, 4.144, 3256.7, 7.41, 5.179, 288.2, 7.79, 4.691, 587.9, 8.18, 10.649, 16217.5, 12.23, 2.8, 108.5, 13.65, 2.554, 16040.9, 17.22, 0.922],
    [142.06, 6331.7, -2.51, 1168.1, -15.43, 3.255, 7865.8, -14.78, 2.808, 579.9, -11.36, 8.701, 38.7, -10.69, 7.341, 2894.5, -7.67, 8.49, 6520.6, -5.65, 9.993, 4023.9, -5.32, 5.591, 305.2, -4.36, 2.204, 4673.7, 1.63, 11.048, 2326, 3.47, 5.253, 185, 4.69, 1.382, 743.4, 5.04, 13, 291.9, 6.04, 6.121, 638.3, 7.51, 10.678, 3731.5, 10.67, 1.368, 1224, 16.07, 5.364, 11352.6, 18.5, 0.711, 119, 19.57, 2.291],
    [181.32, 8532.1, 2.8, 581.6, -22, 4.827, 14401.4, -17.9, 7.618, 8279.9, -16.29, 3.886, 1442, -11.98, 0.669, 34.4, -10.15, 2.479, 403.1, -7.63, 1.175, 6605.7, -5.98, 2.009, 2787.2, -4.8, 5.187, 974.2, -4.2, 13, 1884.6, -1.41, 13, 5455.1, 2.93, 8.476, 4208.6, 3.1, 13, 291.1, 4.48, 13, 1240.6, 5.91, 8.099, 1720.2, 6.04, 12.975, 2358.2, 10.23, 3.421, 640.9, 18.04, 1.804, 121.3, 20, 1.989],
    [162.26, 5442.3, 0.63, 595.2, -15.66, 9.265, 4497.5, -14.16, 13, 8674.1, -12.73, 8.24, 36.1, -11.74, 3.467, 1536.3, -10.49, 1.072, 2574, -8.67, 11.074, 6408.8, -7.62, 3.572, 927, -6.7, 3.663, 341.9, -4.45, 8.702, 3541.4, 4.52, 12.987, 290.3, 4.71, 10.996, 177.1, 5.44, 2.325, 2314.2, 8.15, 12.589, 10981.1, 9.21, 13, 1252.7, 10.15, 5.995, 639.8, 10.8, 6.565, 15188.5, 16.75, 1.52, 119, 20, 2.584],
    [188.99, 6946.4, 3.44, 472.9, -22, 0.531, 7323.9, -12.87, 3.157, 2959.4, -9.5, 10.351, 345.2, -6.83, 6.357, 929.6, -5.22, 9.898, 1135.9, -4.56, 9.151, 33.2, -4.33, 8.336, 587.5, -3.34, 11.448, 1038.2, 3.31, 10.906, 5635.6, 3.34, 8.557, 744.8, 3.74, 11.65, 2340.8, 5.39, 13, 500.3, 6.21, 8.156, 3242.8, 6.97, 4.243, 12072.3, 9.32, 4.234, 118.9, 12.79, 4.284, 637, 15.64, 10.249, 199.4, 19.36, 0.703],
    [85.18, 9204, -5.97, 8190.2, -16.31, 8.005, 9060.1, -10.46, 0.992, 484.7, -8.23, 0.747, 582.5, -8.15, 10.728, 5728.5, -3.78, 11.845, 3095.5, -3.55, 11.2, 3094.1, -3.54, 11.145, 343.3, -2.89, 7.649, 1610.4, -2.84, 13, 289.8, 4.84, 7.113, 742.2, 5.6, 13, 1050.8, 6.01, 10.911, 3270.7, 6.54, 12.159, 12461.1, 6.9, 1.687, 2351.7, 9.01, 10.881, 118.9, 13.02, 4.176, 178.8, 15.53, 0.791, 647.2, 18.77, 5.079],
    [105.95, 7153.3, -11.39, 594.3, -18.03, 5.513, 856.4, -14.72, 3.702, 3469.5, -12.67, 12.314, 2113.5, -11.27, 1.743, 1498.4, -10.8, 6.61, 370.1, -9.74, 2.309, 7166.6, -7.73, 2.873, 2956.8, -6.55, 13, 75.7, -3.22, 2.468, 150.3, -0.19, 13, 191.1, 3.9, 11.571, 5303.5, 4.95, 13, 1741.7, 9.6, 3.716, 119, 11.28, 4.531, 2340.9, 16.1, 9.032, 197.6, 19.88, 0.28, 643.8, 20, 5.545, 15443.4, 20, 2.299],
    [91.96, 5754, -1.74, 570.9, -15.24, 5.204, 6848.2, -14.91, 1.684, 13645.2, -14.3, 5.073, 10417.7, -9.78, 11.95, 965.5, -9.68, 1.129, 1115.5, -5.89, 13, 2931.3, -4.42, 11.202, 417.6, -3.24, 13, 228.2, 2.54, 3.604, 3347.8, 4.71, 6.944, 2388.9, 6.22, 4.096, 749.1, 6.69, 13, 1234.3, 7.08, 9.377, 10830.6, 10.16, 3.1, 5031.3, 11.57, 1.234, 622.4, 12.64, 2.251, 16031.8, 18.07, 1.79, 119.8, 18.11, 2.581],
    [90.74, 6240.6, -1.98, 6478.1, -18.05, 9.711, 7547.4, -12.51, 2.492, 1519.6, -12.5, 3.402, 545.3, -12.24, 5.23, 11892, -7.92, 8.792, 2868, -7.64, 5.699, 4653.2, -6.97, 13, 317.7, -5.88, 6.648, 1052.5, -5.49, 4.065, 427.7, -5.32, 8, 273.1, 3.36, 0.574, 489.9, 4.17, 8.538, 4997.3, 5.5, 12.061, 11030.3, 5.8, 5.922, 2487.4, 5.95, 9.153, 741.7, 7.07, 13, 15750.5, 9.08, 12.56, 119.5, 17.69, 2.677],
    [146.41, 5740, 5.33, 13890.5, -22, 7.233, 3990.3, -19.86, 0.957, 7238.8, -16.55, 4.572, 587.7, -14.23, 7.079, 1013.5, -13.1, 2.64, 328, -7.65, 3.122, 177.4, -6.86, 7.647, 1684.3, -4.95, 2.15, 2933.6, -4.41, 13, 435.6, -4.18, 8.625, 386.2, 2.01, 13, 2332.8, 4.44, 5.658, 285.7, 4.97, 8.974, 3448.8, 7.81, 5.054, 644.5, 8.35, 8.227, 4198.9, 12.76, 7.45, 119, 15.27, 2.976, 15998.1, 19.84, 3.137],
    [174.96, 10897, -0.15, 11887.1, -19.16, 1.953, 81.8, -14.73, 3.422, 1434.1, -10.3, 1.571, 5554.8, -8.6, 3.6, 576.1, -6.16, 8.02, 262.2, -5.26, 2.81, 7982.8, -4.56, 6.135, 1115.1, -4, 13, 502, 3.31, 8.064, 10647.5, 5.48, 4.049, 1260.2, 6.57, 6.658, 14862.1, 7.49, 6.216, 280.9, 7.66, 7.214, 4775.7, 8.88, 12.973, 1591.2, 9.53, 6.237, 2480.9, 11.8, 1.262, 55.9, 15.65, 1.768, 105.3, 20, 1.493],
    [113.7, 9340.2, -1.61, 8042.2, -22, 5.403, 1368.7, -18.61, 1.604, 82.7, -13.94, 3.211, 2786.6, -13.54, 3.524, 3962.6, -13.26, 3.038, 1787.2, -12.12, 8.39, 29.1, -10.34, 13, 6115.4, -9.98, 7.199, 11725.6, -7.96, 4.802, 575.3, -6.22, 12.502, 286, 4.91, 11.741, 1612.8, 5.75, 6.029, 4549.4, 6.66, 1.798, 2984.1, 7.28, 10.25, 14831.2, 8.06, 13, 56.6, 12.93, 2.289, 2041.6, 18.5, 0.521, 106.2, 18.87, 1.597],
    [204.87, 7295.2, 4.91, 5123.5, -21.23, 0.283, 70.9, -18.49, 5.397, 10702.9, -14.26, 13, 1425.2, -11.57, 13, 893.2, -10, 8.098, 596.8, -8.54, 12.99, 356.6, -5.39, 12.923, 3860.3, 1.4, 7.539, 292.2, 4.16, 12.428, 1269.6, 4.37, 13, 652.2, 4.72, 12.189, 55.9, 9.34, 2.426, 1702, 10.19, 5.573, 6598.7, 12.21, 8.913, 2420, 14.3, 9.98, 4541.2, 18.36, 5.309, 15679.5, 19.62, 1.119, 106.3, 20, 1.549],
    [143.69, 7947.1, 9.6, 5434.8, -22, 12.998, 5386.7, -21.99, 1.14, 780, -12.37, 0.63, 8808, -12.27, 7.454, 11464.3, -11.32, 4.4, 79.7, -10.83, 3.26, 1402.8, -8.07, 6.551, 1741.1, -5.76, 8.928, 365.3, -4.81, 1.107, 496.9, 3.56, 12.897, 285.6, 5.59, 10.207, 2563.8, 5.73, 1.091, 647.7, 7.88, 10.142, 1528.1, 8.19, 7.22, 106.4, 10.16, 3.601, 56.2, 12.34, 2.074, 16087.6, 14.91, 6.254, 4922.7, 15.15, 8.868],
    [119.08, 5523.5, 8.92, 1777.5, -21.16, 5.638, 8175.8, -20.71, 9.523, 6128.8, -19.13, 5.124, 3932.8, -18.9, 6.714, 667.7, -12.98, 0.475, 1354.3, -12.84, 2.983, 82.2, -12.4, 3.035, 2590.4, -8, 11.882, 156.5, 2.5, 9.415, 2347.2, 5.69, 13, 284.8, 5.92, 11.065, 1049, 6.97, 11.65, 666.3, 9.66, 5.193, 106.9, 10.51, 3.739, 1919.5, 11.08, 13, 15669.4, 11.92, 2.543, 56.1, 13.32, 1.836, 1558.4, 17.95, 3.918],
    [166.23, 6643.8, -7.5, 7729.6, -22, 2.968, 1399.7, -18.11, 3.684, 3977.7, -10.54, 3.258, 1988.5, -9.4, 13, 877.1, -9.01, 11.573, 6130.7, -8.51, 5.042, 3003.7, -7.81, 12.446, 69.7, -5.8, 5.664, 385.9, -4.83, 3.187, 4579.8, 8.11, 5.409, 13713.9, 10.69, 0.957, 657, 11.45, 10.606, 105.8, 13.28, 3.146, 218.4, 13.36, 0.644, 6813.7, 18.25, 4.13, 58.6, 19.05, 0.772, 1534.6, 19.29, 2.497, 16131.7, 20, 3.778],
    [62.02, 5659.6, -0.25, 12577.5, -15.81, 3.421, 84.3, -14.47, 3.329, 5710.3, -12.12, 4.463, 1163.2, -9.38, 2.032, 553.4, -6.55, 12.711, 1866.4, -3.77, 10.017, 1417.5, -2.89, 8.788, 743.5, 2.96, 13, 490.7, 3.37, 11.325, 275.9, 3.41, 9.35, 1594.2, 3.66, 7.27, 4804.6, 4.5, 13, 1237.3, 6.69, 9.147, 2432.8, 8.23, 1.355, 55.8, 14.49, 1.827, 15602.6, 14.96, 1.901, 106.7, 15.91, 2.513, 16270, 17.9, 2.334],
    [64.09, 6563.2, 0.79, 6215, -20.51, 6.692, 83.7, -18.8, 3.08, 8406.3, -17.91, 4.482, 4122.5, -15.15, 12.179, 1260.2, -14.14, 2.689, 3491.8, -9.04, 3.462, 2835.9, -9.03, 7.418, 1802.5, -8.77, 7.821, 562.6, -6.61, 11.014, 677.8, -3.77, 11.771, 203.1, -1.75, 2.451, 740.8, 3.27, 13, 275.2, 3.47, 13, 1592.7, 4.52, 11.458, 2985.8, 9.01, 0.814, 56.3, 14.36, 1.898, 105.7, 17.55, 2.313, 16167.9, 19.48, 9.674],
    [54.11, 4582.5, -1.44, 733.3, -15.86, 0.565, 8878.3, -15.45, 13, 89.9, -12.56, 2.589, 587.9, -9.24, 13, 3787.9, -8.44, 6.943, 1425.6, -7.37, 12.998, 5531.2, -7.18, 4.624, 1269.1, 4.16, 11.421, 654.4, 4.83, 12.978, 6614.1, 5.2, 13, 1771.3, 6.32, 9.806, 8189.7, 7.41, 13, 279.1, 8.74, 7.164, 107.1, 15.59, 2.303, 56.5, 16.16, 1.775, 513.6, 18.08, 0.946, 16233.6, 20, 4.025, 15692, 20, 3.914],
    [152.13, 7986.6, 3.41, 6005.7, -21.97, 2.029, 90.7, -19.57, 2.498, 32.5, -12.15, 2.079, 282.2, -9.51, 1.767, 1043.3, -8.17, 0.994, 1939, -7.73, 5.572, 580.1, -5.64, 8.491, 11706.7, -5.64, 7.524, 2989.8, -1.42, 11.944, 747.6, 3.06, 13, 16332.7, 3.33, 12.36, 10132.7, 3.83, 8.885, 3247.5, 5.67, 6.622, 284.6, 10.14, 6.171, 2166.9, 11.43, 2.315, 72.7, 14.28, 2.332, 5145.8, 18.65, 2.485, 110.4, 19.74, 2.109],
    [136.98, 6249.9, 4.3, 91.9, -18.7, 2.607, 9037.5, -15.58, 1.2, 5754.5, -13.66, 1.775, 8072.9, -11.56, 12.912, 32.3, -11.24, 2.039, 270.6, -9.29, 1.879, 3258.9, -9.27, 13, 1305.6, -9.1, 1.68, 583.1, -5.3, 5.571, 735.2, 4.53, 13, 2300.8, 8.27, 7.599, 7494.4, 9.69, 9.464, 281.6, 10.31, 5.262, 72.5, 13.51, 2.338, 9952.8, 17.14, 7.108, 4933, 18.17, 7.481, 110.4, 19.99, 1.897, 14679.4, 20, 1.136],
    [193.04, 8257, 3.55, 5683.9, -22, 3.995, 3613.8, -17.3, 10.556, 33.4, -16.08, 7.816, 82.1, -14.66, 5.591, 602.5, -13.65, 8.974, 11796.6, -11.07, 2.426, 8031.5, -11.06, 5.07, 1215.1, -9.18, 0.54, 1395.1, -7.88, 12.983, 357, -5.16, 13, 292.6, 5.2, 11.794, 1754.7, 6, 11.33, 67.9, 6.54, 3.079, 13902.1, 6.66, 7.997, 3133, 8.95, 11.862, 643.8, 11.4, 5.178, 4856, 13.6, 5.002, 111.5, 20, 1.658],
    [108.17, 4556.8, 8.83, 987.5, -20.71, 1.972, 6201.8, -16.99, 3.405, 11532.4, -13.32, 9.328, 89.8, -11.8, 3.814, 1567.6, -10.21, 2.249, 29.6, -10.06, 0.971, 397.4, -9.9, 0.991, 4300.8, -8.38, 5.505, 2970.4, -5.36, 13, 284.3, 5.2, 10.684, 662, 5.79, 9.973, 4887.1, 5.89, 5.996, 2304.3, 6.56, 13, 72.4, 8.51, 2.747, 111.9, 9.31, 5.1, 1535.7, 11.78, 9.089, 1032.4, 15.35, 6.045, 15194.9, 20, 0.684],
    [145.28, 6134.7, 5.67, 91.4, -20.63, 2.362, 835.5, -17.83, 0.549, 6229.7, -16.03, 4.013, 11544.2, -9.59, 12.892, 4302.1, -5.95, 13, 1728, -3.49, 7.154, 28.6, -3.39, 4.181, 3245.8, 5.42, 13, 4932.2, 5.48, 7.673, 281.8, 5.5, 9.692, 1537.8, 6.93, 12.657, 2312.9, 8.5, 12.301, 1048.5, 8.79, 9.261, 681.5, 12.33, 2.926, 13739.7, 12.47, 4.452, 71.2, 13.15, 2.019, 16371.2, 18.55, 4.385, 108.4, 20, 1.451],
    [81.64, 9832.7, -5.72, 8817, -22, 0.677, 2188.9, -18.33, 8.515, 601.5, -15.81, 6.868, 864.9, -11.34, 4.111, 2648, -10.28, 6.278, 1389.9, -10.26, 5.946, 31.9, -8.81, 2.28, 359.9, -5.79, 13, 463.5, -4.34, 12.96, 75.5, 4.42, 6.244, 292.6, 7.29, 5.618, 4625.8, 7.82, 6.874, 9129.7, 8.77, 13, 190.8, 12.55, 1.388, 110.4, 16.69, 2.833, 2302.4, 17.64, 2.232, 15738.2, 18.81, 2.008, 642, 19.99, 4.378],
    [67.58, 6146.1, 0.72, 5902.4, -21.99, 3.38, 93.5, -18.61, 3.15, 11900.7, -10.08, 13, 12633.2, -9.48, 10.666, 1191, -9.27, 0.926, 1925.2, -7.73, 4.554, 51, -6.19, 0.28, 549.2, -5.08, 10.15, 3003.8, -3.35, 12.998, 272.3, 3.47, 8.11, 487.3, 3.75, 12.95, 3223.9, 4.09, 9.371, 741.2, 6.83, 13, 2161.9, 13.47, 1.4, 5193.4, 14.17, 3.289, 16291.5, 17.81, 5.349, 111.1, 18.19, 2.465, 72.6, 18.89, 1.487],
    [81.78, 5571.6, 0.93, 5888.4, -22, 2.819, 92.4, -18.74, 3.004, 8812.1, -14.26, 3.319, 1259.7, -11.27, 2.213, 3258.9, -9.66, 3.961, 10894, -9.38, 12.205, 1864.9, -7.75, 8.841, 4169.8, -7.5, 12.548, 572.5, -5.9, 6.727, 318.2, -2.35, 11.078, 274.9, 3.39, 11.734, 741.6, 5.61, 13, 2426.7, 7.97, 2.618, 9805.7, 13.13, 5.119, 4993.5, 14.61, 4.487, 72.4, 15.79, 1.764, 111, 17.58, 2.482, 15938.9, 20, 3.058],
    [111.18, 4838.3, 1.9, 5739.7, -20.23, 1.368, 90, -18.03, 3.212, 4184.3, -14.61, 13, 12636.1, -13, 7.798, 596.6, -12.7, 13, 1407, -12.32, 3.811, 3497, -10.94, 11.347, 869.8, -10.03, 10.867, 2101.1, -8.28, 12.7, 1114.9, -7.02, 8.529, 178, -3.95, 7.055, 1803.9, 2.63, 10.722, 280.3, 5.85, 10.448, 111.2, 12.35, 4.217, 16018.8, 17.11, 1.719, 16060.1, 17.51, 1.744, 73.9, 20, 1.202, 4849.9, 20, 3.395],
    [163.25, 7476.2, -0.66, 87.8, -21.01, 3.133, 5701.4, -18.2, 8, 6070.6, -13.89, 7.453, 532.5, -12.16, 5.177, 7983.7, -11.3, 8.266, 2800.6, -9.33, 8.566, 11082.2, -9.05, 7.237, 8859.8, -8.83, 3.92, 1454.3, -3.9, 9.616, 9898.3, 2.27, 11.742, 9649.2, 2.33, 12.018, 1002.1, 3.31, 2.95, 3842.8, 3.83, 2.7, 2553.5, 7.77, 1.551, 578.2, 9.46, 5.13, 12476.5, 10.26, 0.632, 4976.1, 11.18, 5.62, 104.5, 18.34, 0.757],
    [178.23, 5135.5, 3.63, 83.9, -22, 3.876, 5946.5, -15.65, 1.846, 1388.3, -14.74, 7.327, 539.2, -12.9, 4.602, 2462.6, -7.11, 3.562, 4080, -6.65, 6.343, 1019.7, -3.8, 13, 8800.4, -3.12, 10.366, 805.9, -2.29, 8.58, 8789.5, -2.24, 10.629, 1650.2, 4.51, 5.996, 9637.8, 4.58, 9.995, 3440.9, 5.05, 4.628, 587.3, 9.94, 5.091, 4919, 10.12, 3.847, 11742.4, 16.2, 4.735, 107.7, 16.57, 0.878, 15815.3, 19.99, 4.056],
    [220.4, 10215.8, 2.06, 9062.1, -22, 0.439, 75.3, -12.94, 4.468, 544.1, -12.86, 4.076, 2723.7, -12.12, 12.999, 13294.8, -10.91, 7.705, 3120.5, -8.53, 12.998, 50, -7.56, 0.892, 1128.1, -5.61, 11.144, 1444.6, -5.52, 13, 177, 3.12, 7.511, 428.4, 3.5, 11.014, 912.2, 5.89, 12.397, 2134.4, 7.69, 3.169, 2984.8, 7.96, 5.553, 4338.3, 9.36, 6.25, 598.1, 10.96, 4.68, 11665, 16.45, 2.776, 110.3, 20, 0.801],
    [67.79, 6470.4, 3.45, 5830.2, -22, 5.426, 86.3, -22, 2.181, 532.8, -11.64, 3.853, 8899.6, -9.58, 3.698, 2834.1, -7.51, 12.019, 6091.4, -6.46, 4.26, 1413.1, -4.67, 5.191, 838.4, -3.58, 4.259, 373.6, -1.22, 11.222, 3568.3, 2.17, 13, 426.5, 2.85, 12.971, 2358.5, 4.19, 3.608, 897.5, 4.35, 5.049, 12555.7, 6.54, 8.549, 4984.5, 9.5, 5.388, 584.5, 9.56, 5.358, 104.5, 14.26, 1.069, 16187.2, 15.05, 1.282],
    [88.23, 5871.6, 1.54, 5709.8, -22, 1.246, 80.3, -15.96, 1.179, 1374.6, -14.6, 4.258, 534.6, -8.03, 13, 1018.6, -7.61, 7.799, 2431.4, -5.99, 5.451, 8940.3, -5.37, 13, 480.7, -4.59, 4.8, 802.3, -3.61, 12.957, 432.7, 4, 9.705, 1668.2, 6.1, 5.719, 597.4, 6.45, 6.077, 4861.2, 6.89, 5.997, 3349.7, 7.56, 5.871, 1106.4, 8.02, 1.904, 11716.5, 12.99, 5.461, 15692.3, 13.95, 6.734, 99.4, 19.99, 0.775],
    [143.53, 6400.4, 3.76, 8830.4, -19.59, 0.784, 536.8, -17.17, 5.725, 1189.6, -15.12, 0.587, 80.6, -12.74, 1.312, 4995.3, -12.15, 13, 5991.6, -8.33, 13, 9338.2, -8.26, 13, 2756.7, -7.68, 13, 3890.8, -3.88, 7.346, 1319.1, -3.53, 12.656, 1672.2, 5.86, 4.853, 2152.8, 9.43, 3.557, 1241.7, 9.88, 4.063, 914.1, 9.93, 6.308, 11625.1, 11, 4.186, 584.8, 16, 2.147, 98.6, 19.78, 0.976, 16137.9, 19.98, 1.208],
    [55.61, 6777.5, 2.18, 90.8, -19.08, 2.073, 6147.9, -17.31, 8.378, 538.4, -15.47, 4.702, 5671.4, -14.79, 8.383, 1497.8, -12.09, 5.81, 13557.4, -10.23, 6.791, 9785.3, -10.11, 0.65, 8891.8, -5.44, 7.748, 2798.5, -5.22, 11.668, 1294.3, -2.14, 8.286, 2446.6, 6.01, 3.196, 1589.4, 6.2, 10.557, 3814.6, 6.67, 4.945, 9714.8, 6.99, 3.986, 4988.3, 10.29, 6.711, 569.7, 11.21, 5.3, 104.3, 16.37, 1.038, 16213.1, 19.71, 4.512],
    [45.72, 6120.8, -1.58, 13922.2, -17.25, 4.566, 8649.2, -15.42, 1.873, 84.8, -14.63, 2.577, 6145.3, -12.6, 2.921, 1330.3, -11.9, 4.957, 6198.6, -11.22, 9.244, 537.5, -8.67, 7.53, 2604.9, -3.69, 4.941, 3890.5, -3.58, 5.766, 4963.5, 4.12, 12.722, 255.3, 4.33, 0.818, 3472.1, 4.8, 4.884, 1617.2, 6.03, 3.381, 593.5, 7.65, 4.742, 9687.8, 8.6, 5.751, 11952.5, 9.53, 3.708, 106.5, 15.28, 1.083, 15906.1, 18.82, 2.391],
    [182.55, 4119.9, 5.73, 5739.3, -11.94, 8.898, 2734, -10.09, 12.72, 3908.4, -10, 0.302, 528.6, -8.15, 5.223, 70.6, -8.14, 2.069, 13347.4, -7.36, 8.612, 9485.9, -6.53, 9.927, 1384.5, -6.3, 3.23, 3149.4, -6.24, 11.435, 365.4, -5.12, 12.985, 4740.7, 4.38, 5.252, 2955.7, 4.81, 10.393, 608.5, 5.37, 8.182, 2145.3, 6.37, 2.908, 34.5, 7.14, 0.688, 11289.6, 13.45, 2.538, 106.2, 14.54, 1.465, 16538.6, 19.49, 1.783],
    [131.7, 10827.1, -1.84, 6017, -15.35, 3.32, 12901.4, -14.82, 1.213, 8247.4, -7.36, 5.457, 3193.7, -5.98, 5.893, 227.4, -5.65, 2.437, 1207.9, -4.46, 9.786, 1308.2, -4.39, 12.116, 128.8, -3.86, 1.465, 924.5, -3.27, 9.973, 346.2, -1.59, 11.461, 1907.3, -1.46, 13, 647.1, 1.81, 13, 2772.5, 2.01, 11.936, 509.7, 3.41, 9.395, 1361, 3.92, 2.03, 7465.2, 10.62, 3.432, 4317.5, 13.58, 2.337, 167.7, 13.84, 0.322],
    [84.15, 4159.8, 1.91, 2922.4, -10.93, 6.217, 12247.5, -8.41, 10.785, 28.7, -7.69, 0.704, 235.1, -5.64, 3.36, 9395.4, -5.42, 3.497, 2126.5, -4.88, 7.638, 5045.6, -3.63, 13, 2550.6, -3.43, 10.419, 8058.9, -2.93, 11.888, 1230.6, -1.31, 12.999, 6221.4, 1.93, 12.959, 511.2, 3.25, 8.78, 1874.8, 3.26, 8.083, 3274.6, 3.33, 12.037, 1377.3, 4.13, 11.688, 230, 7.93, 0.677, 10379, 8.67, 4.407, 15414.9, 19.4, 1.466],
    [121.01, 4778.1, 2.83, 9830, -17.73, 2.788, 11359.8, -9.97, 13, 36.7, -8.93, 0.693, 4553.7, -7.61, 2.909, 350.5, -4.76, 8.427, 1252.6, -4.64, 7.812, 115.1, -4.16, 5.835, 3049, -2.34, 12.92, 800.1, -2.08, 13, 88.1, 0.87, 2.54, 650, 1.96, 12.892, 1909.6, 2.68, 12.842, 519.5, 2.88, 12.995, 1457.1, 3.76, 9.778, 317, 4.06, 0.28, 6710.8, 4.38, 7.96, 10576.1, 18.7, 3.657, 15332.6, 18.71, 3.542],
    [62.46, 5802.9, 4.67, 6296.2, -22, 0.856, 1221.5, -11.78, 1.058, 2998.9, -11.15, 8.08, 12935.9, -8.6, 4.078, 8479.1, -8.46, 10.293, 930.9, -4.76, 6.561, 1836.7, -4.39, 5.843, 572.8, -3.56, 10.248, 233, -3.55, 5.025, 519.2, 2.99, 6.379, 2156.2, 3.62, 2.54, 1024.7, 4.71, 4.3, 621.7, 4.88, 0.481, 1449.7, 5.87, 2.864, 9752.8, 6.78, 5.919, 3930.4, 8.44, 4.009, 6931.1, 17.23, 6.654, 16340.2, 20, 2.544],
    [56.5, 4908.2, 1.63, 6473, -16.15, 0.696, 3007.2, -14.5, 9.797, 11117.2, -11.81, 8.944, 2107.9, -8.5, 9.087, 5961.6, -7.24, 12.155, 13827, -4.34, 11.003, 233, -3.67, 5.626, 5006.7, -2.54, 11.079, 1576.6, -2.13, 12.788, 118.1, -1.61, 10.544, 5300.7, 1.88, 11.075, 504.2, 3.88, 7.548, 1383.2, 4, 13, 1857.7, 4.87, 6.234, 202.5, 5.17, 0.362, 10483.2, 5.69, 7.305, 6813.3, 13.63, 4.583, 15793.3, 20, 1.693],
    [89.22, 5794.4, 7.43, 7750.9, -16.34, 0.56, 6866.7, -15.83, 13, 5850.9, -11.96, 8.221, 4690.1, -9.71, 3.745, 9790.6, -9.02, 13, 3096.2, -7.26, 1.208, 1727.2, -5.78, 8.362, 695.3, -5.67, 1.234, 115, -3.93, 4.988, 410.7, -3.52, 13, 309.1, 2.13, 4.963, 1398.1, 3.87, 11.983, 1845.2, 4.3, 4.854, 514.5, 4.33, 7.554, 5395.9, 5.65, 10.169, 4460.8, 10.06, 11.486, 6440.7, 11.21, 4.983, 16060.4, 20, 2.868],
    [47.19, 6654.8, 1.25, 3322, -15.4, 3.174, 14056.2, -9.81, 4.118, 13757.4, -9.75, 3.984, 9997.7, -8.49, 2.095, 5801.7, -6.54, 6.812, 1236.2, -6.46, 5.144, 219.1, -5.86, 2.094, 755.4, -4.04, 5.528, 664.3, -2.96, 9.467, 399.8, -1.73, 4.644, 7034.9, 1.45, 13, 487.7, 1.5, 11.745, 2363.9, 2.86, 7.067, 840.6, 3.35, 6.698, 10935.1, 7.52, 6.504, 242.5, 7.72, 0.462, 16331.5, 8.37, 4.945, 3719.5, 13.81, 2.212],
    [48.6, 4503.5, 2, 9152.5, -10.23, 0.65, 3857.1, -8.92, 9.923, 1905, -6.88, 2.404, 685.6, -6.85, 2.65, 2968, -6.03, 5.059, 224.3, -4.83, 2.624, 1104.2, -4.44, 2.567, 5884.6, -4.16, 11.468, 412.7, -2.52, 3.767, 493.3, 1.48, 12.999, 599.7, 2.41, 12.79, 4007.5, 2.47, 4.18, 3218, 2.77, 10.31, 5645.5, 3.68, 11.784, 1684.5, 3.74, 4.448, 7087, 5.27, 12.999, 353, 6.87, 0.28, 16687.3, 18.1, 2.518],
    [66.89, 4745.4, 4.37, 705.7, -11.53, 3.715, 10223.3, -10.82, 13, 5925.6, -9.93, 12.175, 3893.7, -8.43, 1.018, 13438.3, -7.81, 3.074, 1120.6, -6.96, 7.357, 436.9, -6.78, 9.524, 4846.4, -5.34, 11.573, 4845, -3.98, 8.188, 69.4, -1.87, 1.855, 1806, 2.24, 2.56, 171.2, 2.38, 6.865, 377.4, 3.36, 8.354, 4423.4, 3.8, 10.537, 3475.4, 3.82, 12.309, 689.5, 6.5, 1.009, 5496, 7.98, 7.598, 16236.9, 19.99, 4.045],
    [97.7, 5589.1, 6.64, 51.7, -22, 5.275, 5120.9, -14.63, 2.003, 10830.4, -11.96, 2.905, 12768.1, -9.87, 13, 7618.8, -9.54, 5.448, 1320.5, -8.71, 0.374, 2401.1, -7.69, 8.798, 471.3, -7.54, 5.257, 892.4, -6.6, 4.986, 254.5, -1.79, 2.309, 191.8, 2.22, 4.972, 622.2, 3.76, 13, 14931.1, 5.37, 2.716, 2237.5, 6.46, 9.76, 526.5, 6.72, 13, 91.2, 6.72, 1.625, 1038.7, 7.99, 3.101, 3137.7, 9.35, 1.745],
    [22.58, 5564.8, 1.05, 6286.5, -20.34, 0.546, 59.1, -16.43, 1.879, 852.7, -10.74, 3.359, 1883.3, -8.88, 11.007, 1526.2, -8.7, 13, 3834.3, -7.83, 12.881, 9458.3, -7.68, 10.985, 5060.6, -6.8, 6.084, 478.3, -6.25, 6.197, 8150.5, -4.23, 10.538, 6607.6, -3.53, 10.975, 2692.7, -3.34, 11.137, 7329.3, 2.57, 7.943, 85, 5.56, 0.28, 4203.2, 8.05, 10.408, 82.5, 8.28, 1.296, 944.9, 12.1, 2.957, 15858.9, 16.3, 3.54],
    [89.4, 3720.5, -0.91, 35.3, -16.84, 2.058, 5514.2, -14.4, 8.691, 8900.2, -13.13, 12.999, 437.3, -9.92, 5.453, 497.8, -9.75, 13, 11623, -8.94, 9.387, 882.9, -8.81, 8.722, 2429.3, -8.02, 2.751, 750.8, -5.85, 7.963, 6135.4, 4.53, 12.947, 183.8, 5.4, 5.145, 1036.3, 6.84, 8.009, 10794.9, 7.59, 12.769, 459.3, 8.14, 1.653, 8536.4, 9.05, 4.419, 84.4, 13.73, 0.742, 15311, 14.25, 2.09, 16176.7, 17.9, 2.419],
    [28.3, 4961.8, 2.39, 54.5, -22, 3.311, 4520.3, -22, 6.882, 7363.3, -11.26, 4.095, 847.2, -11.08, 6.809, 9122.8, -8.43, 12.793, 474.8, -7.7, 5.05, 5513.8, -7.37, 12.157, 2431.7, -5.56, 4.236, 1542.5, -5.07, 1.041, 706.1, -4.61, 7.559, 188, 2.39, 7.054, 1937.9, 4.39, 4.646, 7975.5, 4.88, 4.86, 2698.2, 6.21, 2.21, 913.1, 8.81, 1.494, 92.4, 9.07, 1.105, 16087.7, 11.04, 3.398, 16203.6, 13.05, 2.126],
    [22.58, 5564.8, 1.55, 6286.5, -20.34, 0.546, 59.1, -16.43, 1.879, 852.7, -10.74, 3.359, 1883.3, -8.88, 11.007, 1526.2, -8.7, 13, 3834.3, -7.83, 12.881, 9458.3, -7.68, 10.985, 5060.6, -6.8, 6.084, 478.3, -6.25, 6.197, 8150.5, -4.23, 10.538, 6607.6, -3.53, 10.975, 2692.7, -3.34, 11.137, 7329.3, 2.57, 7.943, 85, 5.56, 0.28, 4203.2, 8.05, 10.408, 82.5, 8.28, 1.296, 944.9, 12.1, 2.957, 15858.9, 16.3, 3.54],
    [46.03, 5158.2, 4.82, 3580.6, -18.63, 1.282, 7190.6, -17.14, 0.843, 842.1, -11.72, 2.496, 45.8, -10.7, 1.271, 11270.6, -8.6, 13, 5524.3, -8.41, 10.072, 486.7, -7.68, 9.471, 2022.3, -4.44, 8.738, 2564.3, -3.19, 9.778, 2365, 2.84, 12.922, 35.1, 3.22, 1.746, 188.1, 4.1, 10.487, 87.8, 6.1, 1.347, 6260.4, 7.03, 13, 2936.9, 9.64, 12.998, 1016.2, 9.74, 2.417, 3907.3, 10.99, 8.122, 16147.3, 19.93, 2.171],
    [165.33, 3890.4, 2.44, 4891.8, -19.16, 12.846, 2404.6, -11.83, 4.017, 463.7, -9.1, 6.112, 653, -8.43, 0.37, 932.1, -8.29, 6.161, 8358.6, -7.62, 11.251, 49.4, -5.79, 3.864, 5880.2, -2.85, 13, 2976.1, 7.81, 4.956, 529.6, 8.05, 1.743, 4478.5, 8.56, 10.628, 1016.1, 10.21, 2.577, 6655.3, 10.64, 12.285, 2237.3, 11.64, 4.323, 11551.6, 11.97, 3.279, 87.9, 16.62, 0.625, 31.1, 18.49, 1.541, 15969.3, 20, 1.814],
    [74.73, 3923.3, -1.99, 2226.2, -18.67, 2.011, 5066.9, -16.51, 2.854, 1535.2, -15.39, 11.094, 1201, -14.49, 7.425, 7694.9, -13.13, 7.694, 871.4, -10.69, 3.968, 483.6, -9.53, 4.107, 43.9, -7.38, 3.542, 706.4, -7.08, 12.696, 185.7, 3.88, 3.792, 997.6, 4.35, 12.996, 2866.6, 5.04, 13, 526.4, 6.64, 12.998, 29.5, 8.61, 1.83, 11755.7, 10.31, 6.486, 90.2, 12.71, 0.746, 1278.6, 13.56, 0.632, 16073.4, 16.3, 5.382],
    [73.43, 5078.3, 4.44, 6433.4, -22, 0.704, 3455.3, -22, 2.24, 496.1, -9.49, 13, 8243.4, -9.46, 13, 39.4, -9.01, 2.901, 822.6, -8.74, 2.448, 5513.8, -8.71, 6.475, 11333, -7.4, 12.431, 2063.3, -6.73, 7.48, 433.6, -3.11, 7.982, 211.7, -2.85, 6.258, 187.9, 4.79, 7.267, 88.2, 5.92, 1.086, 1027.7, 7.73, 4.346, 2948.4, 10.1, 13, 15874, 10.37, 2.378, 6217.1, 11.92, 9.767, 3917.8, 14.32, 8.041],
    [103.82, 9126.1, 0.6, 6445.8, -19.21, 2.918, 168.1, -8.75, 1.603, 199.8, -8.54, 11.335, 4355.3, -5.89, 7.495, 8269.8, -5.52, 7.811, 823.5, -4.81, 8.399, 681.5, -4.73, 5.214, 30.8, -3.73, 3.023, 1342.4, -2.91, 11.65, 648.4, -2.66, 11.782, 766.7, 1.45, 6.468, 1630.7, 2.47, 10.023, 915, 3.93, 9.956, 2256.7, 5.93, 3.887, 4083.4, 8.43, 0.945, 49.5, 9.05, 1.34, 5436.5, 10.62, 2.486, 216, 10.86, 2.162],
    [84.85, 4813.6, 4.69, 193, -21.86, 1.948, 5663.6, -17.12, 1.799, 4309.3, -12.03, 9.989, 888.4, -7.84, 3.382, 28.8, -7.54, 2.854, 1440.9, -5.8, 6.701, 1867.6, -4.45, 6.034, 693.5, -3.64, 9.012, 524.8, 1.91, 5.232, 1598.5, 4.89, 10.526, 50.3, 5.33, 2.095, 2134.3, 5.68, 11.816, 8917.2, 7.65, 12.182, 183.1, 8.2, 9.195, 926.7, 11.03, 8.172, 224.8, 19.39, 1.939, 14007.6, 20, 1.396, 5172, 20, 2.448],
    [73.54, 10605.7, -4.89, 6517.2, -14.29, 4.346, 11571.4, -11.71, 4.639, 9034.6, -11.43, 4.563, 1433.9, -9.48, 11.623, 31.2, -8.52, 1.866, 3367.9, -7.31, 1.956, 198.9, -5.42, 13, 117.3, -4.77, 9.92, 680.7, -4.27, 12.904, 959, 7.04, 5.682, 14745.7, 7.92, 10.677, 10299.4, 8.4, 4.675, 479.5, 8.7, 1.578, 45.4, 10.06, 0.697, 1929.3, 11, 1.926, 239.3, 12.55, 1.586, 3727.3, 12.67, 5.274, 5242.9, 19.97, 4.09],
    [68.63, 5852.1, 3.23, 6386.5, -20.17, 1.847, 841.7, -16.36, 3.241, 4474.4, -9.76, 5.246, 220.1, -8.03, 0.347, 1318.3, -7.77, 6.708, 12625.6, -7.57, 12.554, 1695.5, -3.28, 12.17, 338.5, -2.96, 5.853, 1502, 3.47, 6.536, 578.9, 4.13, 5.009, 10876.3, 4.2, 10.333, 2388.7, 6.4, 5.623, 227.4, 9.38, 6.239, 282.7, 9.65, 1.887, 48.3, 9.79, 1.328, 910.1, 11.26, 2.346, 5105.4, 12.18, 1.102, 14406.3, 19.99, 1.6],
    [47.27, 7480.9, -2.94, 7609.9, -19.04, 3.008, 4427.9, -15.03, 3.95, 1373.5, -14.9, 4.095, 858.7, -14.53, 5.696, 10095.5, -13.66, 6.631, 1755.6, -12.19, 4.727, 5887.6, -10.19, 7.087, 2602, -6.41, 13, 188.4, -4.86, 1.538, 596.5, 5.94, 3.624, 11811.5, 6.7, 6.202, 904.6, 9.12, 4.834, 5005.2, 9.72, 2.835, 7954.8, 10.4, 13, 48.3, 10.85, 1.15, 15668.4, 14.33, 1.767, 236.6, 16.61, 1.838, 1585.1, 17.19, 1.517],
    [61.36, 9019.6, -1.67, 6472.2, -21.89, 10.509, 8361, -20.15, 0.662, 1127.8, -10.84, 2.234, 2742.6, -10.68, 8.113, 3980.3, -8.67, 2.297, 811.3, -5.61, 10.155, 116.2, -5.03, 8.314, 8212.2, -3.38, 10.721, 579.3, 7.41, 2.175, 47.3, 8.95, 1.295, 1937.5, 9.21, 4.138, 7580.6, 11.59, 6.773, 242.7, 13.25, 2.074, 10337.4, 13.67, 6.031, 3171.2, 14.43, 4.921, 1027.9, 14.68, 4.747, 5040.9, 17.19, 3.758, 14877.4, 17.96, 2.418],
    [45.62, 5414.4, 0.63, 6308.4, -16.07, 5.144, 13162.8, -10.19, 5.63, 166.7, -9.39, 3.442, 198.8, -7.82, 11.328, 8345.8, -5.77, 13, 1366.7, -5.63, 4.512, 4326.4, -5.51, 7.946, 649.3, -5.27, 3.637, 1957.2, -3.61, 7.717, 834.8, -3.25, 12.971, 1076.7, -2.22, 5.454, 925.4, 2.62, 11.426, 3795, 3.47, 1.94, 5479.2, 4.41, 4.255, 2319.8, 6.92, 2.258, 221.6, 8.39, 2.859, 48.9, 10.56, 1.336, 15806.6, 14.49, 1.042],
    [47.57, 5506.7, 2.82, 9992.6, -17.84, 8.501, 5969.3, -16.67, 6.273, 7235.5, -13.11, 11.072, 4394.3, -13.06, 7.574, 1925.7, -10.56, 3.849, 175.3, -8.82, 2.204, 1382.8, -8.74, 6.653, 704.5, -7.75, 11.173, 845.7, -7.49, 12.119, 1112.1, -6.48, 5.643, 8334.7, -6.21, 8.075, 1579.8, 3.53, 12.994, 5246.1, 4.61, 6.577, 923.4, 4.69, 13, 2131.2, 8.16, 3.256, 232.3, 8.4, 3.692, 48.5, 9.51, 1.555, 16510.9, 17.54, 2.059],
    [61.03, 3802.9, 2.72, 190, -18.34, 1.234, 3530.5, -14.08, 5.689, 6120.2, -13.94, 12.991, 1336.3, -12.47, 2.258, 4299.4, -9.68, 9.041, 680, -8.35, 5.253, 2392.3, -5.83, 6.849, 821.7, -4.7, 9.713, 335.9, -2.19, 9.602, 917.9, 1.47, 10.996, 289.3, 2.41, 10.635, 3018.5, 2.45, 11.325, 5211.2, 4.36, 8.639, 47.5, 7.65, 2.109, 10357.4, 11.73, 9.31, 227.8, 16.19, 2.257, 16238.9, 19.95, 3.703, 15014.5, 19.96, 3.038],
    [59.47, 5532, 0.33, 12616.6, -16, 3.251, 84.1, -14.26, 3.43, 5706.1, -12.11, 4.484, 1245.6, -11.31, 1.719, 552.3, -8.36, 4.049, 276.3, 3.37, 9.275, 1544.5, 3.46, 11.492, 1633.6, 4.08, 12.075, 743.7, 4.24, 13, 4805.8, 4.36, 13, 620.2, 6.1, 12.552, 498.8, 6.99, 6.482, 2464.7, 8.15, 1.68, 1248.2, 8.92, 8.036, 55.8, 14.17, 1.871, 15554.7, 14.7, 1.893, 106.8, 15.75, 2.556, 16262.5, 18.3, 2.353],
    [57.95, 6641.5, 0.27, 4153.6, -21.97, 6.046, 6229.1, -18.77, 8.183, 8406.7, -17.32, 4.524, 83.5, -16.86, 3.64, 1255.1, -11.88, 3.263, 1800.7, -7.07, 11.076, 558.3, -6.04, 9.272, 2825.3, -5.75, 9.053, 679.2, -3.07, 12.99, 491.2, 3.45, 11.708, 742.3, 3.81, 13, 276.3, 3.93, 12.319, 1588.6, 4.78, 12.147, 2388.5, 5.78, 2.928, 4391.5, 11.58, 3.677, 56.1, 13.72, 2.004, 106.4, 16.84, 2.471, 16167.2, 19.04, 9.687],
    [51.92, 4523.7, -1.4, 746.7, -15.73, 0.535, 8880.1, -15.44, 13, 89.9, -12.83, 2.58, 588.2, -9.1, 12.981, 3786.8, -8.54, 6.734, 1425.4, -7.24, 13, 5520.3, -7.12, 4.724, 1268.7, 4.33, 10.721, 654, 4.63, 12.91, 6617.1, 5.31, 13, 1770, 6.4, 9.593, 8187.6, 7.55, 12.989, 279.1, 8.77, 7.119, 107, 16.08, 2.208, 56.5, 16.27, 1.763, 509.8, 17.93, 0.915, 16226.7, 20, 4.146, 15680.9, 20, 3.847],
    [186.82, 7137.8, 0.49, 32.3, -20.59, 9.353, 7132, -17.82, 5.147, 1064.9, -14.25, 3.844, 532.5, -12.41, 7.456, 342.2, -6.69, 8.127, 8438.9, -5.85, 6.641, 2654.3, -5.54, 6.895, 1379.5, -4.74, 5.144, 428.9, -4.33, 9.13, 240.6, -2.69, 5.598, 189.2, 2.17, 12.063, 2361.1, 4.52, 12.534, 586.9, 5.58, 9.685, 3374.7, 6.8, 5.709, 5638.3, 10.38, 1.43, 1147.8, 11.88, 4.602, 15492.8, 14.78, 2.384, 107.5, 20, 1.182],
    [183.62, 4713.7, 1.37, 1324, -21.17, 2.985, 6397.9, -20.26, 1.693, 31.6, -16.6, 5.893, 2643.3, -15.33, 3.531, 3930.5, -14.8, 5.458, 8517.6, -11.34, 8.865, 2019.7, -11.25, 13, 1734.7, -10.72, 13, 545, -10.52, 3.526, 349.9, -5.42, 11.539, 2279.8, 0.59, 12.71, 9535.8, 9.11, 5.243, 593.2, 9.63, 4.877, 1194.1, 9.99, 7.875, 5580.2, 11.11, 2.603, 2790.4, 12.27, 0.7, 15485.9, 19.16, 1.3, 108.9, 20, 1.108],
    [99.51, 6430.1, -2.09, 28.5, -17.63, 1.91, 2437, -13.66, 4.749, 1383.4, -12.34, 9.367, 8046.2, -10.4, 1.758, 530.2, -10.38, 13, 5084.7, -9.69, 8.944, 350.6, -7.58, 13, 1902, -6.97, 13, 745.3, 3.87, 10.754, 3523.2, 4.59, 1.776, 13718.8, 7.23, 2.339, 1195, 7.42, 13, 294, 7.98, 6.119, 2289.2, 8.18, 12.989, 10026.8, 8.19, 6.752, 189, 9.38, 3.79, 112.6, 16.17, 1.884, 16052.4, 19.98, 2.236],
    [153.8, 5494, 1.94, 6771.4, -21.89, 5.052, 535.5, -19.47, 6.43, 8388.8, -15.13, 10.331, 10748.7, -11.08, 3.411, 2401.8, -10.97, 2.941, 347.6, -10.48, 6.492, 877.7, -8.85, 3.65, 1351.3, -8.56, 7.937, 432.7, -7.97, 6.752, 5142.4, -7.67, 13, 70.3, -3, 6.999, 144.6, -2.93, 5.123, 108.7, 4.05, 6.624, 588.3, 10.41, 6.175, 16356.5, 12.06, 4.389, 2339.2, 13.32, 11.515, 112, 13.6, 0.594, 14396.9, 19.83, 1.738],
    [150.18, 9463.1, -1.51, 6730.4, -22, 3.617, 10839, -22, 1.559, 535.1, -19.3, 6.775, 8399.2, -14.54, 13, 347.3, -10.72, 6.278, 2192.1, -9.19, 2.95, 1349, -8.26, 6.185, 433.2, -8.2, 6.451, 888.3, -7.98, 3.006, 2572.1, -6.62, 11.987, 3573, 3.74, 8.003, 1125.2, 4.83, 13, 107.5, 7.64, 3.536, 5938.3, 7.73, 13, 14584.9, 9.75, 1.861, 589.9, 10.39, 5.588, 2325.1, 10.46, 9.618, 118.5, 12.56, 0.306],
    [76.37, 9702.6, -6.5, 543.9, -18.97, 5.814, 7996.6, -16.98, 0.792, 5436.7, -11.56, 11.71, 829.8, -9.37, 6.746, 1312.9, -8.69, 9.287, 6956.1, -8.25, 11.042, 354, -7.86, 11.662, 2141.1, -4.93, 12.744, 1155.4, 7.94, 13, 758.5, 8.49, 5.169, 4061.5, 8.91, 9.284, 292, 9.78, 3.514, 3248, 10.77, 10.837, 5802.4, 10.78, 5.913, 14458.2, 13.45, 5.857, 192.5, 15.08, 2.537, 588.3, 15.4, 6.993, 110.6, 16.46, 1.858],
    [84.36, 6415.5, -4.42, 7207.2, -17.56, 8.609, 1058.3, -16.5, 3.17, 532.7, -13.88, 6.803, 8317.8, -11.85, 9.025, 1406.2, -11.11, 3.11, 2662.6, -8.55, 6.752, 2033.7, -8.39, 4.5, 4722.4, -4.79, 5.949, 10220.6, -4.66, 12.321, 182.1, -2.73, 5.895, 216.5, 3.08, 2.322, 5086.5, 5.2, 1.228, 582.3, 9.28, 5.871, 1156.6, 10.09, 5.253, 15692.7, 11.91, 3.471, 2045.3, 13.69, 0.387, 16284.7, 15.8, 4.583, 107.8, 18.33, 1.416],
    [95.03, 4572.6, 1.01, 1419.6, -13.98, 5.27, 537.2, -12.74, 6.94, 6554.9, -12.04, 1.433, 11078.4, -11.31, 5.519, 4846.5, -11.02, 6.797, 3151.5, -10.17, 13, 2057.6, -9.76, 13, 27.6, -7.79, 2.721, 2120.6, -6.98, 1.491, 1021, -6.36, 10.896, 1592.5, 4.33, 13, 2256.8, 6.37, 9.63, 587.6, 9.04, 6.325, 4636.4, 9.44, 7.193, 5877.7, 9.63, 11.561, 107.8, 15.11, 1.843, 16117.7, 16.56, 0.832, 16322.8, 17.72, 5.199],
    [96.13, 4940.8, 1.17, 7080.3, -17.08, 7.808, 535.8, -16.14, 11.449, 11866.8, -10.94, 0.999, 1859, -10.89, 1.006, 8324.2, -9, 8.261, 1347, -9, 12.957, 343.7, -8.12, 6.271, 3918.3, -7.66, 13, 1064.8, -6.41, 13, 1183.6, 3.93, 5.594, 1688, 5.02, 4.592, 289.2, 7.76, 4.55, 3391.8, 7.91, 2.392, 586.9, 8.06, 12.133, 10881.5, 13.43, 5.755, 15514.3, 15.54, 1.903, 109, 15.62, 2.107, 16255.1, 19.51, 2.767],
    [59.22, 14274.3, 2.05, 10267.4, -6.69, 1.924, 2897.5, -2.69, 1.135, 3868.8, -2.41, 1.575, 99.7, -2.05, 0.822, 67.3, -0.88, 1.585, 49.5, -0.76, 3.181, 1785, -0.54, 2.223, 1293.7, -0.45, 2.146, 733, -0.07, 2.038, 1546.5, 0.38, 2.244, 957.2, 0.4, 1.994, 54.3, 0.5, 2.64, 325.6, 0.87, 1.251, 457.2, 0.88, 1.465, 6724.5, 1.29, 1.667, 40.2, 2.7, 2.296, 35.2, 2.73, 2.422, 15531.7, 7.56, 0.867],
    [56.97, 13112.2, 4.16, 3830.7, -3.69, 1.493, 10551.8, -2.97, 2.204, 9542.1, -2.95, 1.983, 103.5, -1.42, 0.954, 2808.7, -1, 2.303, 48.2, -0.8, 3.702, 69.9, -0.79, 1.666, 200.2, -0.46, 1.11, 473.9, 0.35, 1.663, 652.3, 0.37, 1.75, 1366.8, 0.4, 2.032, 43.3, 0.8, 1.944, 6600, 0.85, 1.953, 36.9, 2.39, 1.837, 36.9, 2.4, 1.841, 15983.1, 5.95, 0.856, 15986.3, 5.96, 0.856],
    [52.68, 13344.5, -0.69, 3580, -1.77, 1.621, 8546.4, -1.36, 2.519, 9324.3, -1.27, 2.158, 10202.8, -1.24, 2.218, 50.1, -0.68, 2.709, 249.6, -0.31, 1.345, 99.3, -0.07, 1.949, 584.3, 0.19, 1.69, 1382.8, 0.21, 2.364, 3366, 0.53, 3.102, 55.3, 0.67, 3.398, 5175.8, 0.88, 1.931, 6559, 0.98, 1.931, 40, 2.33, 2.142, 35, 2.44, 1.607, 35, 2.44, 1.604, 16231.1, 6.73, 0.778, 16266.7, 6.73, 0.788],
    [98.61, 9741.9, 3.72, 42.1, -21.23, 0.602, 33, -21.12, 8.265, 6381.8, -13.78, 12.873, 9406.3, -6.79, 1.798, 3562.9, -4.85, 7.707, 770.2, -3.62, 3.921, 423.4, -3.32, 5.603, 2355, -2.93, 13, 547.6, -2.81, 3.272, 264.4, -2.73, 9.631, 368.2, 1.82, 7.77, 1520.4, 2.4, 13, 5799.2, 2.41, 1.691, 40, 6.71, 4.899, 7558.3, 6.88, 7.709, 3121.8, 8.21, 6.246, 16085, 11.39, 4.792, 117.2, 14.59, 1.728],
    [149.16, 9597.1, 1.92, 8527.9, -22, 1.915, 4676.6, -22, 2.485, 6520.2, -19.76, 11.304, 3582.8, -15.53, 11.144, 38.3, -12.17, 0.837, 32.5, -11.36, 6.319, 2389.7, -7.64, 7.645, 417.4, -2.53, 7.302, 763.8, -1.88, 13, 970, 3.42, 12.897, 366.3, 4.31, 4.214, 1533.1, 4.83, 8.836, 39.8, 4.95, 5.056, 3005.9, 11.73, 1.943, 12767.8, 11.96, 2.25, 4273, 13.3, 4.266, 7359.4, 15.35, 4.275, 116.4, 16.58, 1.46],
    [112.23, 11260.3, 2.77, 33.1, -22, 0.385, 4770, -16.66, 7.072, 10369.3, -14.15, 0.824, 6743.1, -11.61, 9.788, 432.4, -9.43, 5.006, 3888.8, -7.31, 13, 1342.9, -3.75, 3.865, 723.1, -3.25, 7.838, 168.9, 2.96, 10.451, 2444.9, 4.13, 8.029, 225.4, 4.96, 6.883, 16581.1, 5.41, 2.665, 1658.2, 5.65, 7.964, 6116.3, 6.24, 8.581, 13040.7, 7.82, 2.663, 3063.1, 8.78, 11.31, 402.7, 8.91, 1.989, 114, 17.85, 1.704],
    [138.6, 10428.5, -0.84, 11317.6, -20.04, 2.029, 6448.3, -10.61, 12.946, 3204.8, -4.76, 12.967, 424.4, -4.41, 6.81, 35.2, -3.96, 7.131, 524.3, -3.64, 1.904, 1082.2, -3.51, 3.778, 257, -2.27, 10.781, 233.8, 3.69, 6.618, 2439.5, 4.2, 13, 1886.7, 4.42, 12.778, 846.2, 4.98, 2.75, 1373.2, 6.58, 4.29, 340.4, 7.11, 1.544, 2998.7, 10.78, 5.638, 115.5, 14.19, 1.671, 11953.3, 15.38, 3.549, 16145.8, 16.81, 7.958],
    [137.04, 7209.7, -1.54, 6453.2, -10.56, 11.873, 11134.2, -9.5, 8.802, 2133.6, -8.03, 5.87, 428.9, -5.61, 2.321, 8945.7, -5.58, 3.654, 1690.8, -5.33, 7.187, 1103.1, -3.52, 3.65, 43.9, 1.77, 9.881, 8192.9, 2.64, 4.305, 229.5, 4.01, 7.376, 1346.6, 4.18, 5.328, 838.2, 5.24, 3.143, 12012.5, 5.92, 4.81, 2052.2, 7.39, 1.422, 2960.7, 7.68, 13, 346.5, 9.86, 1.852, 115.5, 16.04, 1.362, 16150, 16.62, 7.638],
    [161.17, 12915.9, -2.63, 6963.2, -21.13, 5.59, 9751, -20.48, 1.095, 3303.2, -8.01, 13, 437.7, -7.15, 5.12, 1513.2, -6.62, 13, 2161.6, -5.56, 13, 4409.2, -5.01, 13, 144.5, -3.51, 8.624, 1508.7, 3.23, 3.615, 1891.2, 3.92, 4.039, 6111.7, 4.59, 13, 230.9, 5.24, 7.28, 835.1, 7.58, 3.399, 2415.5, 7.81, 13, 353.6, 10.14, 1.463, 3023, 12.21, 9.957, 7558.3, 14.81, 3.445, 115.9, 18.51, 1.306],
    [105.39, 7422.3, -0.28, 6352.8, -15.91, 13, 4033.2, -6.01, 3.562, 15910.9, -3.72, 9.102, 213.8, -3.55, 1.285, 924.2, -3.16, 2.777, 27, -2.35, 0.469, 5624.2, -2.11, 13, 2366.3, -1.39, 12.156, 1355.3, -0.98, 13, 1112.7, 1.86, 12.352, 317.3, 2.58, 6.046, 2114.2, 2.91, 9.272, 7559.1, 3.99, 13, 12326.6, 4.79, 12.999, 4548.3, 5.84, 2.536, 952.4, 6.03, 8.408, 3118.5, 8.49, 5.889, 120.9, 16.26, 1.282],
    [116.01, 5731.9, 1.1, 6997.5, -13.43, 3.561, 1683.6, -13.39, 7.713, 8679, -12.61, 5.576, 5190.4, -12.22, 3.389, 3644, -9.95, 7.628, 10162.5, -7.53, 10.994, 2364.1, -7.12, 7.799, 1321.5, -4.01, 5.684, 237.5, -3.34, 1.091, 719, -3.22, 7.351, 45.1, -3.02, 7.233, 320.4, 3.73, 5.221, 3069.2, 7.71, 4.735, 7530.8, 9.66, 5.914, 16113.6, 9.71, 8.509, 1614.1, 9.92, 5.751, 120.5, 15.01, 1.401, 12920.5, 18.45, 2.172],
    [135.21, 5392.9, 4.01, 4759.7, -20.77, 2.558, 7092.8, -8.86, 9.856, 420.1, -7.15, 5.364, 236.6, -4.95, 0.28, 833.6, -3.83, 13, 1338.3, -3.71, 3.86, 44.4, -3.49, 5.481, 260.5, -2.47, 11.673, 552.1, 1.89, 4.602, 1663.1, 3.32, 8.421, 922.7, 4.4, 7.78, 3021.3, 7.55, 8.703, 104.1, 7.94, 1.589, 365.1, 9.39, 2.047, 5200.9, 9.49, 5.89, 15479.4, 10.21, 3.358, 127.3, 10.49, 2.364, 13994.8, 12.22, 1.752],
    [87.32, 6898.9, 4.41, 31.2, -19.45, 0.454, 5086.3, -17.16, 11.64, 7679.2, -5.52, 1.358, 2847.2, -5.07, 8.552, 363, -4.1, 1.399, 11819, -3.27, 4.68, 620.3, -3.14, 4.123, 1885.4, -2.91, 10.244, 210.1, -2.37, 12.861, 1216.1, 2.31, 13, 286.3, 3.04, 4.655, 9739.4, 3.91, 12.994, 12661.1, 5.42, 8.804, 4816.7, 5.75, 3.197, 6026.3, 7.47, 7.981, 2498.4, 8.1, 6.124, 93.3, 15.54, 1.589, 15702.5, 18.78, 1.745],
    [132.38, 6155.3, 0.79, 5188.5, -22, 3.118, 3722.7, -19.85, 9.504, 6613.6, -12.04, 7.417, 2879.3, -10.63, 8.705, 7939.1, -9.44, 11.695, 36.2, -7.98, 1.023, 1858.8, -7.19, 8.579, 775.8, 3.73, 10.671, 284.9, 3.93, 5.467, 1700.7, 4.84, 11.153, 1222, 5.57, 6.745, 9246.8, 7.25, 3.978, 2401.9, 9.3, 4.393, 3473.2, 9.33, 5.827, 10465.5, 11.26, 9.707, 5840.1, 13.87, 4.592, 93.1, 17.62, 1.372, 15572.8, 18.16, 1.458],
    [217.19, 4823.1, 5.94, 3716.1, -19.39, 6.143, 1192.2, -8.68, 1.866, 7050.9, -8.27, 13, 33.2, -8.06, 1.01, 5322.4, -7.63, 11.919, 2577.6, -6.92, 1.438, 350.4, -5.12, 5.549, 205.8, -4.79, 6.227, 584.4, -4.35, 4.268, 296.3, 3.28, 8.455, 1965.3, 4.2, 6.316, 189.6, 4.91, 5.971, 1309.8, 10.14, 5.583, 11182.2, 12.01, 3.091, 2454.5, 12.27, 7.196, 90.8, 19.36, 1.508, 13992.1, 20, 2.426, 16251.3, 20, 3.95],
    [156.49, 7264.9, 4.51, 329.8, -17.66, 0.992, 7670.7, -13.19, 0.717, 5182.1, -9.23, 11.658, 879.3, -5.15, 2.539, 1728.1, -2.94, 11.577, 2980.5, -2.12, 13, 1946.9, 3.05, 9.002, 184.1, 3.16, 9.778, 97.1, 4.57, 3.403, 684.1, 4.83, 2.877, 6074, 5.4, 3.517, 9721.5, 5.56, 8.922, 1079.9, 5.7, 5.065, 2367.9, 7.92, 10.625, 13063.1, 9.34, 13, 87.4, 11.36, 1.249, 285.4, 16.34, 1.475, 15762.6, 18.39, 2.038],
    [133.56, 4421.6, 3.86, 330.6, -11.27, 1.05, 8983.3, -10.49, 0.646, 8902.6, -9.9, 13, 5184, -8.88, 13, 1700.8, -5.33, 8.895, 877.2, -5.15, 3.312, 1351.6, -4.11, 8.898, 29.2, -3.45, 8.69, 2977.2, -3.08, 13, 1076.7, 3.57, 6.773, 184.3, 3.62, 8.743, 673.5, 3.87, 3.095, 6058.3, 6.48, 3.347, 2370.4, 6.78, 13, 9290.8, 10.51, 3.439, 276.3, 12.32, 1.851, 91.9, 14.15, 1.682, 14648.5, 18.1, 1.015],
    [145.35, 7003.2, 1.74, 7993.6, -19.8, 1.818, 2656.2, -18.94, 13, 5389.1, -13.77, 7.776, 3297.7, -11.75, 1.999, 3589.4, -8.8, 8.451, 2175.1, -8.15, 6.72, 350.1, -7.33, 4.897, 1734.6, -6.74, 9.481, 943.8, -4.47, 0.28, 1499.9, 3.25, 6.482, 1921.9, 4.95, 12.79, 183.9, 5.31, 6.579, 668.8, 7.43, 3.341, 284.3, 9.23, 1.561, 3270.3, 11.96, 12.596, 90.5, 15.78, 1.749, 2415.4, 17.37, 3.397, 15857.7, 19.99, 1.156],
    [85.85, 6321.1, -0.35, 12478.8, -12.31, 2.164, 5073.7, -8.15, 11.905, 173, -3.48, 1.221, 9028.5, -3.36, 11.175, 700.6, -3.12, 4.365, 5854.7, -3.03, 0.35, 3143.1, -3, 4.101, 1930.1, -1.09, 12.163, 253.8, 2.67, 5.767, 1672.9, 2.97, 8.847, 9859.1, 3.85, 12.869, 6052.7, 4.9, 9.575, 755.9, 5.15, 7.116, 3752.4, 6.1, 3.748, 2493.2, 9.9, 4.434, 16016.9, 14.51, 1.931, 16238.5, 14.93, 1.994, 96.8, 15.72, 1.339],
    [77.56, 4487.5, -0.78, 4813.2, -16.73, 3.355, 6983.5, -11.67, 8.98, 8300.6, -10.85, 12.981, 3729.6, -9.85, 10.525, 2934.3, -9.62, 6.094, 1892.8, -6.77, 8.7, 1367.7, -6.14, 7.929, 1056.9, -2.85, 5.561, 265.3, 3.31, 5.045, 772.8, 3.82, 12.997, 1259.1, 5.73, 4.822, 3465.4, 6.32, 12.691, 2467.2, 9.47, 4.119, 9393.2, 9.55, 3.765, 10434.2, 11.74, 8.77, 96, 14.8, 1.668, 16314.8, 15.9, 2.002, 16310.6, 19.8, 2.698],
    [108.64, 6205.9, 2.21, 7100.9, -16.76, 1.42, 3554.4, -10.51, 2.516, 5472.4, -8.05, 7.962, 13095.4, -7.95, 9.563, 196.5, -7.18, 0.609, 337, -6.31, 5.846, 1179.7, -5.35, 7.777, 668.4, -3.6, 12.777, 1009, -3.21, 10.771, 441.9, 2.04, 4.469, 1273.2, 4.31, 5.529, 737.7, 4.41, 8.212, 11100.8, 7.54, 7.355, 6063.7, 7.57, 8.813, 2408.1, 7.81, 8.326, 286.1, 10.42, 2.045, 96.5, 17.45, 1.433, 16353.9, 20, 2.978],
    [97.97, 9998.1, -5.08, 6900.4, -22, 3.543, 2331.9, -17.26, 2.899, 30.9, -9.77, 2.853, 1281.7, -8.79, 2.788, 568.5, -6.89, 1.064, 3656.5, -6.34, 7.081, 205.5, -4.81, 6.916, 834.1, -4.26, 13, 439.1, -1.34, 9.515, 1030.4, 1.74, 13, 3058.8, 2.96, 13, 524.3, 3.95, 12.975, 188.4, 6.18, 9.806, 292.9, 6.92, 2.896, 6293.5, 10.97, 7.123, 2176, 11.1, 2.796, 72.4, 14.28, 1.072, 3917.2, 19.46, 0.359],
    [131.97, 9632.1, -0.18, 30.7, -22, 8.662, 7438.4, -15.64, 9.03, 846.1, -12.55, 12.942, 707.2, -9.99, 12.998, 591.8, -9.51, 13, 11452.4, -8.23, 5.469, 447.7, -7.35, 6.7, 209, -5.6, 8.655, 2243.3, -3.86, 11.581, 1288.9, -3.24, 11.844, 646.4, 1.05, 10.023, 187.3, 4.18, 11.299, 2020.2, 4.62, 11.364, 905.3, 5.31, 4.5, 291.5, 6.58, 4.803, 5980.8, 8.25, 9.571, 3395.2, 10.12, 1.655, 74.8, 16.13, 1.166],
    [126.04, 9448.8, 2.99, 6826.7, -22, 1.049, 29.9, -18.15, 3.312, 2558, -9.76, 7.96, 1268.2, -8.27, 6.394, 283.5, -7.84, 0.544, 3509.8, -7.84, 5.33, 205.9, -6.11, 8.603, 5442.1, -3.1, 11.065, 116.3, -1.98, 10.983, 924.3, 1.67, 5.921, 5020.2, 2.3, 11.03, 5862, 2.71, 11.043, 3131, 6.29, 10.753, 1961.7, 7.26, 6.745, 189.2, 8.47, 6.78, 288.2, 10.69, 2.806, 72.9, 13.87, 1.269, 4488.7, 18.01, 1.204],
    [66.96, 10825.7, -1.76, 6968, -15.74, 2.292, 1290.4, -10.14, 5.633, 853, -10.11, 7.018, 3707.9, -7.9, 4.53, 424.8, -6.01, 2.777, 2313.6, -5.03, 2.879, 708.7, -4.57, 13, 205.8, -4.03, 10.753, 10069.6, -3.38, 5.073, 3192.3, 5.5, 13, 650.2, 5.65, 12.899, 1052.7, 5.77, 12.993, 187.7, 7.27, 7.791, 278.3, 7.93, 2.698, 6447, 9.96, 9.051, 1949.1, 10.02, 9.201, 68.8, 10.79, 1.143, 3944.7, 15.07, 0.914],
    [67.57, 11144.8, -1.85, 1292.6, -10.15, 4.77, 7105.2, -9.81, 4.147, 503.2, -7.9, 1.297, 842.3, -7.48, 13, 938.6, -3.91, 7.359, 2240.5, -3.85, 4.461, 11015.8, -3.76, 2.308, 11892, 6.27, 7.291, 184.7, 7.15, 9.756, 1044.5, 7.28, 7.102, 524.6, 7.34, 5.852, 6432.5, 7.96, 9.325, 3163.3, 8.76, 7.361, 1953.1, 8.79, 10.934, 4575.8, 8.91, 2.486, 641.1, 8.92, 10.745, 282.7, 10.36, 2.527, 68.6, 12.28, 0.928],
    [62.29, 7859.2, -4.37, 3372.9, -19.52, 13, 2174.2, -15.07, 13, 2496.5, -13.69, 6.698, 1745.3, -12.93, 7.997, 1268, -11.56, 6.648, 5080.4, -10.6, 13, 6546.8, -6.66, 2.014, 362, -6.64, 2.619, 8178.9, 3.96, 12.971, 1072.2, 5.67, 5.123, 637.6, 7.14, 4.625, 4054.4, 8.03, 0.936, 185.2, 8.36, 8.75, 3171.1, 9.82, 13, 70.4, 13.4, 1.04, 1967.3, 13.72, 1.898, 292.4, 13.84, 2.029, 16082.5, 20, 2.276],
    [47.56, 7368.4, -3.8, 6949.3, -16.94, 2.082, 698.8, -11.63, 8.073, 561.1, -11.54, 5.056, 828.9, -9.94, 12.973, 1298.7, -8.2, 3.376, 426.9, -7.87, 5.944, 2771.6, -5.41, 12.991, 3420.8, -3.81, 12.735, 166.5, -3.52, 12.98, 633.2, 1.84, 11.001, 261.7, 3.2, 8.978, 104.3, 5.08, 5.3, 766.7, 5.23, 12.971, 3076.1, 7.95, 5.5, 2e3, 8.75, 4.601, 561.1, 10.62, 0.857, 66.9, 14.02, 1.162, 5408.5, 15.25, 1.18],
    [54.92, 8086.3, -1.84, 10997.9, -22, 8.062, 6992.3, -14.84, 1.836, 698.2, -9.91, 13, 569.7, -6.91, 13, 3406.8, -6.59, 11.594, 2311.1, -5.37, 12.999, 1078.7, -4.07, 1.538, 205.8, -3.88, 12.657, 823.9, -2.71, 11.018, 438.3, -2.1, 11.001, 186.7, 2.35, 11.016, 763.1, 2.69, 11.025, 271.3, 5.1, 3.243, 993.3, 5.65, 5.317, 4014.8, 9.26, 2.365, 6058.2, 10.07, 12.018, 65.3, 14.09, 0.933, 16155.4, 15.6, 7.547],
    [54.48, 7816.6, 0.16, 2480.2, -17.23, 7.051, 4865.3, -16.66, 12.966, 5787.5, -11.77, 13, 1720.2, -9.74, 8.904, 1317.3, -7.74, 3.348, 8948, -6.51, 0.603, 164.3, -4.26, 6.338, 212.5, -3.19, 8.887, 581.8, -3, 13, 6277.5, 2.79, 13, 3125.9, 3.96, 13, 103.3, 5.57, 6.255, 274.3, 6.44, 3.859, 4596.4, 8.24, 6.887, 11569.8, 9.07, 13, 67.2, 10.59, 1.556, 2015.5, 11.72, 1.328, 16194, 18.56, 3.12]
  ] };

  // src/dsp/amps.js
  var tubes = {
    1: [0.4, 1.16, 0.32],
    4: [0.08, 0.86, 0.2],
    5: [0.02, 0.78, 0.17],
    6: [0.29, 1.09, 0.26],
    7: [0.14, 1, 0.31],
    9: [0.17, 0.89, 0.42],
    10: [0.24, 1.04, 0.21]
  };
  function tubeStage(p, sr) {
    const [hard, sensitivity, bias] = tubes[p[17]] ?? tubes[7];
    const drive = clamp(p[13], 0, 10), mix = nt(p[15]);
    const input = db(p[12]), level = db(p[16] - Math.min(0, p[16] + 6) * 0.64);
    const clean = 1 / (1 + (drive / 1.3) ** 2);
    const soft = p[17] === 7;
    const crunch = clamp((drive - 3.1) / 3, 0, 1);
    const lift = soft ? db(-4.6 * (1 - crunch)) : 1;
    const heat = (1.1 + drive * 0.83 + drive ** 2.3 * 0.74) * sensitivity * (1 + clean * 0.85);
    const tube = clipper(heat * input, clamp(p[14] * bias, -0.44, 0.44), hard);
    const voicing = eq(sr, [
      ["peak", 470, -1.9 - clean * 1.2, 1.25],
      ["peak", 1110, 1.45, 1.27],
      ["air", soft ? 3050 : 2250, soft ? 6 : p[17] === 5 ? 5.7 : 0],
      ["peak", 310, soft ? -1.8 * crunch : 0, 1.1]
    ]);
    const dc = highpass(21, sr);
    return (x) => voicing(dc((1 - mix) * x + mix * tube(x))) * level * lift;
  }
  function colorStage(p, sr) {
    const blend2 = nt(p[42]), gain = db(p[40]), volume = db(p[41]);
    const tone = eq(sr, [
      p[50] && ["high", p[55]],
      p[50] && ["low", p[52]],
      p[60] && ["peak", p[62], p[64], clamp(p[63], 0.45, 8)]
    ]);
    const heat = nt(p[2]), body = nt(p[3]), asym = nt(p[4]);
    const hardness = { 0: 0.28, 1: 0.12, 7: 0.55, 9: 0.65 }[p[1]] ?? 0.35;
    const drive = 1 + heat * (3.5 + body * 7) + heat * heat * 10;
    const tube = p[0] ? clipper(drive, 0.33 * asym, hardness) : pass;
    const dc = highpass(16, sr);
    const bits = p[30] ? 2 ** clamp(16 - p[31], 1, 16) : 0;
    const smooth = bits ? filter("low", 17e3 - nt(p[33]) * 15800, 0.71, 0, sr) : pass;
    let held = 0, step = 0;
    return (x) => {
      let y = tube(gain * tone(x));
      if (bits) {
        y = smooth(y);
        if (step-- <= 0) {
          step = p[32];
          held = Math.round(bits * y) / bits;
        }
        y = held;
      }
      return (x + (dc(y) - x) * blend2) * volume;
    };
  }
  function cabinet({ key, family }, sr) {
    const row = cabinet_models_default.models[cabinet_models_default.index[key]];
    if (row) {
      const [hp, lp, trim] = row, level = db(trim - 0.5), q = Math.SQRT1_2;
      const bands = [["high", hp, void 0, q], ["low", lp, void 0, q], ["low", lp, void 0, q]];
      for (let i = 3; i < row.length; i += 3) bands.push(["peak", row[i], row[i + 1], row[i + 2]]);
      const shape2 = eq(sr, bands);
      return (x) => level * shape2(x);
    }
    const [hz, color, cut] = {
      Cab_Audiophile: [36, 1, 15600],
      Cab_BoomBox: [116, 4, 7810],
      Cab_CabinetRadio: [240, 6, 3820],
      Cab_Gramophone: [420, 9, 2960],
      Cab_JukeBox: [99, 3, 6890],
      Cab_VintageHiFi: [57, 1.8, 11800]
    }[family];
    const shape = eq(sr, [["high", hz], ["peak", hz * 1.5, color * 0.8, 0.8], ["peak", 1360, color * 0.62, 0.8], ["low", cut]]);
    return (x) => shape(x);
  }

  // src/dsp/control-models.json
  var control_models_default = {
    Amp_TW22: [["tone", { "0": 1, "1": 8, "2": 20, "3": 0.5, "4": 1, "10": 1, "11": -9, "12": 400, "13": 1, "14": 1, "20": 1, "21": 15, "22": 15e3, "23": 0.1, "24": 1, "30": 1, "31": -8, "32": 20, "33": 0.6, "34": 1, "40": 1, "41": 1.1, "42": 1933, "43": 1, "44": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": -2.5, "65": 100 }, {}], ["tone", { "0": 1, "2": 404, "3": 1, "4": 1, "10": 1, "11": -22, "12": 420, "13": 0.17, "20": 1, "22": 376, "23": 1.1, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 450, "43": 0.88, "44": 1, "50": 2, "52": 821, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "31": ["Bass", 1, 0, -0.9314827, 4, 100, 0, 4], "1": ["Bass", 0, 0, 6.64286, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.7973246, 4, 100, 0, 4], "21": ["Treble", 1, 0, 0.5159798, 4, 100, 0, 4], "41": ["Mid", 1, 0, -0.4988128, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 7 }, { "12": ["Gain", 1, 0, -0.8574359, 8, 100, 0.7685269, 4], "13": ["Gain", 0, 0, 2.05357, 4, 100, 4.97767, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.25893, 4], "16": ["Gain", 1, 0, 0.2340992, 1, 100, -0.94787, 4] }], ["color", { "50": 1, "52": 2e4, "55": 20, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 2e4, "63": 0.5, "64": 2, "42": 100 }, { "41": ["Gain", 0, 0, 15.54947, 4, 100, -2.42473, 4], "2": ["Gain", 0, 0, 0.52048, 7, 100, 14.1875, 4] }]],
    Amp_TW26: [["tone", { "0": 1, "1": -11, "2": 20, "3": 0.6, "4": 1, "10": 1, "13": 0.7, "14": 1, "20": 2, "22": 11228, "23": 1, "24": 1, "30": 1, "31": 12, "32": 6800, "33": 0.2, "34": 1, "42": 1e3, "43": 1, "50": 1, "52": 2e4, "53": 0.2, "54": 1, "61": 50, "62": 50, "65": 100 }, { "11": ["Bass", 1, 0, -0.3341552, 4, 100, -0.7181617, 4], "12": ["Treble", 2, 0, 2.537946, 4, 100, 2.390935, 4], "21": ["Pres", 1, 0, 0, 6, 100, 0.6451866, 4] }], ["tone", { "0": 1, "1": 8.5, "2": 2794, "3": 0.15, "10": 1, "11": -22, "12": 420, "13": 0.17, "20": 1, "21": -8.2, "22": 20, "23": 0.24, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 440, "43": 0.88, "44": 1, "50": 1, "52": 1359, "53": 0.3, "54": 1, "61": 50, "62": 50, "64": -8, "65": 100 }, { "51": ["Treble", 1, 0, -0.6146534, 4, 100, 0, 4], "41": ["Mid", 1, 0, -0.4988128, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.8780179, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 1 }, { "16": ["Gain", 1, 0, 0.6379517, 4, 100, -0.6543441, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.51786, 4], "12": ["Gain", 1, 0, -0.8641974, 7, 100, 0.7006698, 4], "13": ["Gain", 0, 0, 1.31696, 4, 100, 5.93749, 4] }], ["color", { "50": 1, "52": 2e4, "55": 25, "0": 1, "1": 1, "3": 29, "61": 1, "62": 18250, "63": 0.5, "64": -6, "42": 100 }, { "2": ["Gain", 0, 0, 0.723, 7, 100, 22, 4], "41": ["Gain", 0, 0, 8.34125, 2, 100, -11.01703, 4] }]],
    Amp_TW40: [["tone", { "0": 1, "1": 8.5, "2": 2794, "3": 0.15, "10": 1, "11": -22, "12": 420, "13": 0.17, "20": 1, "21": -8.2, "22": 20, "23": 0.24, "30": 1, "32": 43, "33": 0.2, "34": 1, "40": 1, "42": 539, "43": 1.2, "44": 1, "50": 1, "52": 11228, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": -17, "65": 100 }, { "51": ["Treble", 1, 0, -0.7795031, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.7532669, 4, 100, 0, 4], "41": ["Mid", 1, 0, -0.7173194, 4, 100, 0, 4] }], ["tone", { "0": 1, "1": -15, "2": 20, "3": 2, "4": 1, "11": 4, "12": 232, "13": 1, "14": 1, "20": 1, "22": 11228, "23": 0.1, "24": 1, "30": 1, "32": 18500, "33": 0.1, "42": 1e3, "43": 1, "50": 1, "51": 5, "52": 2e4, "53": 0.7, "54": 1, "61": 50, "62": 50, "65": 100 }, { "21": ["Pres", 1, 0, 0, 0, 100, 0.9, 4], "64": ["Pres", 1, 0, 0.4376587, 0, 100, 0, 4] }], ["tube", { "15": 100, "17": 1 }, { "12": ["Gain", 1, 0, -0.6451866, 7, 100, 0.7685269, 4], "13": ["Gain", 0, 0, 0.51339, 6, 100, 7.03124, 4], "14": ["Gain", 0, 0, 0.08482, 8, 100, 0.25, 4], "16": ["Gain", 1, 0, 0.4988128, 0, 100, 3348098e-9, 4] }], ["color", { "50": 1, "52": 2e4, "55": 20, "0": 1, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 12.33324, 4, 100, -13.62747, 4], "2": ["Gain", 0, 0, 0.76438, 7, 100, 15.92313, 4] }]],
    Amp_AT120: [["tone", { "0": 1, "1": 6, "2": 2794, "3": 0.15, "4": 1, "10": 1, "11": -14, "12": 420, "13": 0.3, "14": 1, "20": 4, "21": -16, "22": 160, "23": 0.1, "24": 1, "30": 1, "32": 30, "33": 0.32, "34": 1, "40": 1, "42": 500, "43": 1.2, "44": 1, "50": 1, "52": 18e3, "53": 0.4, "54": 1, "61": 50, "62": 50, "64": 4, "65": 100 }, { "51": ["Treble", 1, 0, -0.9748811, 6, 100, 0, 4], "31": ["Bass", 1, 0, -0.9448489, 4, 100, 0, 4], "41": ["Mid", 1, 0, -0.8062354, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 10 }, { "14": ["Gain", 0, 0, 0, 8, 100, 0.3058, 4], "13": ["Gain", 0, 0, 1, 1, 50, 4.1554, 7, 100, 9.17949, 4], "12": ["Gain", 1, 0, -0.8467788, 4, 100, 0.5734377, 4], "16": ["Gain", 1, 0, 0.8904821, 2, 100, -0.8348399, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "52": 14300, "55": 20, "1": 1, "3": 29, "60": 1, "61": 1, "62": 14e3, "63": 1, "64": -4, "42": 100 }, { "41": ["Gain", 0, 0, -0.82528, 2, 100, -8.00383, 4], "2": ["Gain", 0, 0, 3.34822, 4, 100, 7.93749, 4] }]],
    Amp_AT20: [["tone", { "0": 1, "1": 8.5, "2": 2794, "3": 0.15, "10": 1, "11": -7, "13": 1, "14": 1, "20": 1, "21": 8, "22": 4100, "23": 0.24, "24": 1, "30": 1, "32": 20, "33": 0.1, "34": 1, "40": 1, "41": -6, "42": 660, "43": 0.88, "50": 2, "52": 821, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 9.5, "65": 100 }, { "12": ["Treble", 2, 0, 2.770852, 4, 100, 2.39794, 4], "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.4988128, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 5 }, { "13": ["Gain", 0, 0, 0.46254, 7, 100, 2.96874, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.06473, 4], "12": ["Gain", 1, 0, -0.8770104, 8, 100, 0.5564735, 4], "16": ["Gain", 1, 0, -6879378e-9, 0, 100, -3415794e-9, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "52": 2e4, "55": 45, "0": 1, "1": 1, "3": 10, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 8.12306, 1, 100, -14.27693, 4], "2": ["Gain", 0, 0, 1.02564, 7, 100, 30, 4] }]],
    Amp_BT15: [["tone", { "0": 1, "1": -18, "2": 25, "3": 0.35, "4": 1, "10": 1, "12": 304, "13": 0.28, "14": 1, "20": 1, "21": -23.2, "22": 2e4, "23": 0.35, "24": 1, "30": 1, "32": 20, "33": 0.1, "34": 1, "40": 1, "42": 535, "43": 1.8, "44": 1, "50": 1, "52": 15e3, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 15, "65": 100 }, { "51": ["Treble", 1, 0, -0.6993058, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.7087128, 4, 100, 0, 4], "11": ["Bass", 1, 0, -0.8242489, 4, 100, -0.8877981, 4], "41": ["Mid", 1, 0, -0.6725734, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 1 }, { "13": ["Gain", 0, 0, 2.05357, 4, 100, 5.49106, 4], "16": ["Gain", 1, 0, 0.9, 5, 100, -0.22158, 4], "12": ["Gain", 1, 0, -0.9, 7, 100, 0.7685269, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.06473, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "52": 13e3, "55": 20, "0": 1, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "2": ["Gain", 0, 0, 4.24108, 7, 100, 10.39286, 4], "41": ["Gain", 0, 0, -7.75331, 1, 100, -15.53297, 4] }]],
    Amp_BT30: [["tone", { "0": 1, "2": 25, "3": 0.15, "4": 1, "10": 1, "11": 2.5, "12": 3e3, "13": 0.35, "14": 1, "20": 1, "21": -28, "22": 19500, "23": 0.9, "24": 1, "30": 1, "32": 45, "33": 0.25, "34": 1, "40": 1, "42": 17368, "43": 0.7, "44": 1, "50": 1, "52": 14737, "53": 0.25, "54": 1, "61": 50, "62": 50, "65": 100 }, { "31": ["Bass", 1, 0, -0.8468303, 4, 100, 0, 4], "41": ["Pres", 1, 0, -0.9960189, 3, 100, 0, 4], "51": ["Treble", 1, 0, -0.9960189, 7, 100, 0, 4] }], ["tube", { "15": 100, "17": 6 }, { "12": ["Gain", 1, 0, -0.8520641, 7, 100, 0.7685269, 4], "13": ["Gain", 0, 0, 2.29911, 2, 100, 9.28571, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.12722, 4], "16": ["Gain", 1, 0, 0.9, 2, 100, -0.0911044, 4] }], ["color", { "50": 1, "52": 2e4, "55": 25, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 25, "63": 0.2, "64": 8, "42": 100 }, { "41": ["Gain", 0, 0, -0.76869, 2, 100, -14.03131, 4], "2": ["Gain", 0, 0, 6.0268, 7, 100, 11.0625, 4] }]],
    Amp_BT45: [["tone", { "1": -12, "2": 189, "3": 0.15, "4": 1, "10": 1, "11": -9, "12": 375, "13": 0.6, "14": 1, "20": 1, "21": 10, "22": 3e3, "23": 0.3, "24": 1, "30": 1, "32": 20, "33": 0.1, "34": 1, "40": 1, "42": 540, "43": 1.3, "44": 1, "50": 2, "52": 821, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "41": ["Mid", 1, 0, -0.6413854, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.4993088, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.4988128, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 1 }, { "16": ["Gain", 1, 0, 0.8855572, 1, 100, -0.7382739, 4], "13": ["Gain", 0, 0, 1.32555, 2, 100, 7.05356, 4], "12": ["Gain", 1, 0, -0.8720514, 6, 100, 0.7685269, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.35491, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "52": 6670, "55": 20, "0": 1, "1": 1, "3": 5, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, -6.25934, 6, 100, -9.15934, 4], "2": ["Gain", 0, 0, 2.00893, 7, 100, 5.13393, 4] }]],
    Amp_CA100: [["tone", { "0": 1, "1": 4, "2": 150, "3": 0.8, "4": 1, "10": 1, "11": 12, "12": 1600, "13": 0.4, "14": 1, "20": 1, "22": 16491, "23": 0.35, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 400, "43": 0.88, "44": 1, "50": 1, "52": 14e3, "53": 0.3, "54": 1, "61": 50, "62": 50, "64": 12, "65": 100 }, { "51": ["Treble", 1, 0, -0.512179, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.8423747, 4, 100, -0.2495021, 4], "21": ["Pres", 1, 0, -0.8741075, 8, 100, 0, 4], "41": ["Mid", 1, 0, -0.6814842, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 1 }, { "13": ["Gain", 0, 0, 3.01339, 4, 100, 10, 4], "12": ["Gain", 1, 0, 0.3986608, 8, 100, 0.6667413, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.50318, 4], "16": ["Gain", 1, 0, 0.6080167, 2, 100, 0.6072764, 4] }], ["tone", { "0": 1, "1": 4, "2": 150, "3": 0.8, "10": 1, "11": 12, "12": 1600, "13": 0.4, "20": 1, "21": -18, "22": 16491, "23": 0.35, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 400, "43": 0.88, "44": 1, "50": 1, "52": 14e3, "53": 0.3, "54": 1, "61": 50, "62": 50, "64": -6.5, "65": 100 }, { "51": ["Treble", 1, 0, -0.435132, 3, 100, -0.2568029, 4], "31": ["Bass", 1, 0, -0.4412378, 3, 100, -0.2495021, 4], "41": ["Mid", 1, 0, -0.4408878, 3, 100, -0.2568029, 4] }], ["color", { "50": 1, "52": 2e4, "55": 25, "0": 1, "1": 1, "3": 10, "60": 1, "61": 1, "62": 1600, "63": 0.8, "64": -2, "42": 100 }, { "2": ["Gain", 0, 0, 0, 7, 100, 0.5, 4], "41": ["Gain", 0, 0, -24, 4, 100, -21.44975, 4] }]],
    Amp_CA38: [["tone", { "0": 1, "1": -9, "2": 20, "3": 0.5, "4": 1, "10": 1, "12": 290, "13": 0.32, "14": 1, "20": 1, "21": -2, "22": 3656, "23": 0.4, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 315, "43": 0.8, "44": 1, "50": 2, "52": 605, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 15, "65": 100 }, { "41": ["Mid", 1, 0, -0.4988128, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.9181166, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.8151462, 4, 100, 0, 4], "11": ["Bass", 1, 0, -0.9, 4, 100, -0.9369042, 4] }], ["tube", { "15": 100, "17": 1 }, { "13": ["Gain", 0, 0, 1.09374, 6, 100, 8.32589, 4], "12": ["Gain", 1, 0, -0.8191142, 6, 100, 0.7685269, 4], "16": ["Gain", 1, 0, 0.9, 6, 100, -0.4102873, 4], "14": ["Gain", 0, 0, 0.04464, 8, 100, 0.24767, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "52": 13e3, "55": 20, "0": 1, "1": 1, "3": 12, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "2": ["Gain", 0, 0, 0.89286, 7, 100, 3.02679, 4], "41": ["Gain", 0, 0, -7.05549, 2, 100, -13.91263, 4] }]],
    Amp_CA85: [["tone", { "0": 1, "1": -24, "2": 30, "3": 1, "4": 1, "10": 1, "11": -17, "12": 290, "13": 0.5, "14": 1, "20": 1, "21": 1, "22": 8500, "23": 0.3, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 660, "43": 0.88, "44": 1, "50": 2, "52": 821, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 15, "65": 100 }, { "41": ["Mid", 1, 0, -0.4988128, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.4988128, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 1 }, { "14": ["Gain", 0, 0, 0, 8, 100, 0.10268, 4], "16": ["Gain", 1, 0, -0.2841517, 2, 100, -0.2892858, 4], "12": ["Gain", 1, 0, 0.3265622, 8, 100, 0.7685269, 4], "13": ["Gain", 0, 0, 2.05357, 4, 100, 7.96874, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "52": 18250, "55": 20, "0": 1, "1": 1, "3": 11, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, -9.4401, 1, 100, -16.96923, 4], "2": ["Gain", 0, 0, 2.00893, 7, 100, 4.14286, 4] }]],
    Amp_CS100: [["tone", { "0": 1, "1": 8.5, "2": 2794, "3": 0.15, "10": 2, "11": 10, "12": 16053, "13": 0.17, "14": 1, "20": 1, "21": 4, "22": 4800, "23": 0.94, "24": 1, "30": 1, "31": -12, "32": 20, "33": 0.2, "40": 1, "41": -6, "42": 660, "43": 0.88, "50": 1, "51": 10.5, "52": 2e4, "53": 0.7, "54": 1, "61": 50, "62": 50, "64": 15, "65": 100 }, {}], ["tube", { "15": 100, "17": 5 }, { "12": ["Gain", 1, 0, -0.6451866, 6, 100, 0.9, 4], "13": ["Gain", 0, 0, 0, 8, 100, 7.43303, 4], "14": ["Gain", 0, 0, 0, 8, 100, 1, 4], "16": ["Gain", 1, 0, 0.5533164, 1, 100, -0.2056718, 4] }], ["tone", { "0": 1, "2": 20, "3": 0.3, "4": 1, "10": 1, "11": -22, "12": 420, "13": 0.17, "20": 2, "22": 3368, "23": 0.24, "30": 1, "32": 20, "33": 0.15, "34": 1, "40": 1, "42": 390, "43": 0.31, "44": 1, "50": 1, "52": 9684, "53": 0.15, "54": 1, "61": 50, "62": 50, "64": -2.8, "65": 100 }, { "41": ["Mid", 1, 0, -0.6235641, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.6730698, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.6146534, 4, 100, 0, 4] }], ["color", { "50": 1, "52": 10350, "55": 35, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, -6.86923, 4, 100, -15.04065, 4], "2": ["Gain", 0, 0, 2.23215, 7, 100, 3.91964, 4] }]],
    Amp_CS120: [["tone", { "0": 1, "1": -16, "2": 20, "3": 0.2, "4": 1, "10": 1, "11": -24, "12": 462, "13": 0.27, "14": 1, "20": 1, "21": 6.5, "22": 2e3, "23": 1.04, "24": 1, "30": 1, "31": -12, "32": 20, "33": 0.1, "40": 1, "41": -6, "42": 660, "43": 0.88, "50": 2, "51": -3, "52": 7388, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 24, "65": 100 }, {}], ["tube", { "15": 100, "17": 1 }, { "12": ["Gain", 1, 0, -0.6451866, 8, 100, 0.7685269, 4], "13": ["Gain", 0, 0, 0.08928, 7, 100, 6.38392, 4], "16": ["Gain", 1, 0, 0.6451866, 0, 100, -0.04330391, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.49107, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "20": 2, "21": -4.5, "22": 849, "23": 1, "24": 1, "30": 1, "32": 117, "33": 0.6, "34": 1, "40": 1, "42": 462, "43": 0.27, "44": 1, "50": 2, "52": 1502, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 2, "65": 100 }, { "41": ["Mid", 1, 0, -0.4990049, 4, 100, 0.2920542, 4], "31": ["Bass", 1, 0, -0.6451866, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.8741075, 4, 100, 0, 4] }], ["color", { "52": 13e3, "55": 20, "0": 1, "1": 1, "3": 10, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, -10.97362, 8, 100, -13.5945, 4], "2": ["Gain", 0, 0, 11.16072, 2, 100, 22, 4], "4": ["Gain", 0, 0, 0, 6, 100, 42.85714, 4] }]],
    Amp_CS90: [["tone", { "0": 1, "1": 8.5, "2": 2794, "3": 0.15, "4": 1, "10": 1, "11": -9, "12": 533, "13": 0.2, "14": 1, "20": 1, "21": 4.3, "22": 20, "23": 0.24, "24": 1, "30": 1, "31": -12, "32": 20, "33": 0.2, "40": 1, "41": -6, "42": 660, "43": 0.88, "50": 2, "51": -6, "52": 821, "53": 0.1, "61": 50, "62": 50, "64": 15, "65": 100 }, {}], ["tube", { "15": 100, "17": 7 }, { "16": ["Gain", 1, 0, 0.5721968, 1, 71.15942, -0.5258465, 6, 100, 0.03384123, 4], "12": ["Gain", 1, 0, -0.8415107, 7, 100, 0.5691967, 4], "14": ["Gain", 0, 0, 0, 7, 100, 0.39509, 4], "13": ["Gain", 0, 0, 0.24554, 4, 100, 5.17857, 4] }], ["tone", { "0": 1, "1": 8.5, "2": 2794, "3": 0.15, "10": 1, "11": -35, "12": 375, "13": 0.1, "20": 1, "21": 4.3, "22": 20, "23": 0.24, "30": 1, "32": 20, "33": 0.3, "34": 1, "40": 1, "42": 476, "43": 1.98, "44": 1, "50": 1, "52": 10789, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "31": ["Bass", 1, 0, -0.695347, 4, 100, 0, 4], "41": ["Mid", 1, 0, -0.4988128, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.6859394, 4, 100, 0, 4] }], ["color", { "50": 1, "52": 19120, "55": 20, "1": 1, "2": 28, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 2.76155, 6, 100, -20.40384, 4] }]],
    Amp_EN30: [["tone", { "0": 1, "2": 2e4, "3": 0.2, "4": 1, "10": 1, "12": 1350, "13": 0.4, "14": 1, "20": 1, "21": -18.2, "22": 20, "23": 0.4, "24": 1, "30": 1, "32": 51, "33": 0.1, "34": 1, "40": 1, "42": 1350, "43": 0.4, "44": 1, "50": 1, "52": 2e4, "53": 0.2, "54": 1, "61": 50, "62": 50, "64": 15, "65": 100 }, { "51": ["Treble", 1, 0, -0.3116862, 4, 100, 0.5212817, 4], "41": ["Mid", 1, 0, -0.6837722, 4, 100, -0.3690427, 4], "31": ["Bass", 1, 0, -0.9292054, 7, 100, -0.6051788, 4], "11": ["Bass", 1, 0, 0, 4, 100, -0.8004737, 4], "1": ["Bright", 0, 0, 0, 6, 1, 12.64286, 4] }], ["tube", { "15": 100, "17": 10 }, { "12": ["Gain", 1, 0, -0.8605678, 6, 100, 0.7685269, 4], "16": ["Gain", 1, 0, 0.9, 4, 100, -0.505864, 4], "13": ["Gain", 0, 0, 2.05357, 4, 100, 8.72766, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.20536, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "20": 1, "22": 16500, "23": 0.13, "24": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, { "21": ["Pres", 1, 0, -0.7488114, 3, 100, 0.7488114, 4], "64": ["Pres", 1, 0, -0.5533164, 5, 100, -0.7488114, 4] }], ["color", { "50": 1, "52": 14e3, "55": 20, "0": 1, "1": 1, "3": 13, "60": 1, "61": 1, "62": 220, "63": 0.6, "64": 2, "42": 100 }, { "2": ["Gain", 0, 0, 3.34822, 7, 100, 5.92857, 4], "41": ["Gain", 0, 0, 1.18516, 2, 100, -9.77858, 4] }]],
    Amp_EN50: [["tone", { "0": 1, "2": 2e4, "3": 0.18, "4": 1, "10": 1, "11": -16, "12": 201, "13": 0.46, "14": 1, "20": 1, "21": -22, "22": 20, "23": 0.4, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 660, "43": 0.88, "44": 1, "50": 1, "54": 1, "61": 50, "62": 50, "64": 12, "65": 100 }, { "53": ["Treble", 0, 0, 0.15603, 4, 100, 0.3221, 4], "52": ["Treble", 2, 0, 4.30103, 4, 100, 3.875061, 4], "41": ["Mid", 1, 0, -0.4988128, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.8151462, 4, 100, 0.5257373, 4], "1": ["Bright", 0, 0, -3, 6, 1, 4.2857, 4] }], ["tube", { "15": 100, "17": 7 }, { "12": ["Gain", 1, 0, -0.7334228, 2, 100, 0.7133928, 4], "13": ["Gain", 0, 0, 0.90488, 4, 100, 6.10531, 4], "16": ["Gain", 1, 0, 0.9, 4, 100, -0.608721, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.13169, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "30": 1, "32": 70, "33": 0.6, "34": 1, "40": 1, "42": 180, "43": 0.5, "44": 1, "50": 1, "52": 5600, "53": 0.5, "54": 1, "61": 50, "62": 50, "64": -8, "65": 100 }, { "41": ["Mid", 1, 0, -0.2056718, 4, 100, 0.2056718, 4], "51": ["Treble", 1, 0, -0.3787091, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.3787091, 4, 100, 0, 4] }], ["color", { "50": 1, "55": 40, "0": 1, "1": 1, "3": 8, "60": 1, "61": 1, "62": 1300, "63": 0.8, "64": -1.5, "42": 100 }, { "52": ["Bright", 0, 0, 12559.02, 7, 1, 19516.34, 4], "41": ["Gain", 0, 0, -0.689, 1, 100, -7.11922, 4], "2": ["Gain", 0, 0, 1.78572, 7, 100, 8.38393, 4] }]],
    Amp_EpiphoneElectarCentury: [["tone", { "0": 1, "1": 0.5, "2": 20, "3": 0.15, "10": 1, "11": 3, "12": 1100, "13": 0.47, "14": 1, "20": 1, "21": 6, "22": 13421, "23": 0.1, "24": 1, "30": 1, "32": 20, "33": 0.2, "40": 1, "42": 660, "43": 0.88, "50": 2, "52": 821, "53": 0.1, "61": 50, "62": 50, "65": 100 }, {}], ["tube", { "15": 100, "17": 9 }, { "16": ["Gain", 1, 0, 0.377901, 2, 100, -0.709152, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.81752, 4], "12": ["Gain", 1, 0, -0.7171863, 8, 100, 0.2856542, 4], "13": ["Gain", 0, 0, 0.17512, 4, 100, 2.58372, 4] }], ["tone", { "0": 1, "1": 8, "2": 20, "3": 0.5, "4": 1, "10": 1, "11": -3, "12": 1100, "13": 0.47, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": -2, "65": 100 }, {}], ["color", { "52": 13e3, "55": 20, "0": 1, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "2": ["Gain", 0, 0, 8.971, 6, 100, 11.75609, 4], "41": ["Gain", 0, 0, 2.7344, 1, 100, -6.90947, 4] }]],
    Amp_EpiphoneElectarM: [["tone", { "0": 1, "1": 0.5, "2": 20, "3": 0.15, "10": 1, "11": 3, "12": 1100, "13": 0.47, "14": 1, "20": 1, "21": 6, "22": 13421, "23": 0.1, "24": 1, "30": 1, "32": 20, "33": 0.2, "40": 1, "42": 660, "43": 0.88, "50": 2, "52": 821, "53": 0.1, "61": 50, "62": 50, "65": 100 }, {}], ["tube", { "15": 100, "17": 9 }, { "16": ["Gain", 1, 0, 0.377901, 2, 100, -0.709152, 4], "13": ["Gain", 0, 0, 0.17512, 4, 100, 2.58372, 4], "12": ["Gain", 1, 0, -0.7171863, 8, 100, 0.2856542, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.59788, 4] }], ["tone", { "0": 1, "1": 8, "2": 20, "3": 0.5, "4": 1, "10": 1, "11": -3, "12": 1100, "13": 0.47, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": -2, "65": 100 }, {}], ["color", { "52": 13e3, "55": 20, "0": 1, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 5.7783, 1, 100, -6.3241, 4], "2": ["Gain", 0, 0, 2.87343, 6, 100, 22, 4] }]],
    Amp_EpiphoneElectricHawaiian: [["tone", { "0": 1, "1": 8, "2": 20, "3": 0.5, "4": 1, "10": 1, "11": -3, "12": 1100, "13": 0.47, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": -2, "65": 100 }, {}], ["tube", { "15": 100, "17": 9 }, { "12": ["Gain", 1, 0, -0.7171863, 8, 100, 0.2856542, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.83819, 4], "16": ["Gain", 1, 0, 0.377901, 2, 100, -0.7729764, 4], "13": ["Gain", 0, 0, 0.17512, 4, 100, 5.99457, 4] }], ["tone", { "0": 1, "1": 0.5, "2": 20, "3": 0.15, "10": 1, "11": 3.5, "12": 1100, "13": 0.47, "14": 1, "20": 1, "21": 6, "22": 13421, "23": 0.1, "24": 1, "30": 1, "33": 0.4, "34": 1, "40": 3, "43": 0.88, "44": 1, "50": 2, "52": 821, "53": 0.1, "61": 50, "62": 50, "65": 100 }, { "31": ["Tone", 1, 0, -0.9841511, 4, 100, 0.4988128, 4], "32": ["Tone", 2, 0, 4.007752, 4, 100, 4.30103, 4], "42": ["Tone", 2, 0, 3, 4, 100, 4.30103, 4], "64": ["Tone", 1, 0, 0.6451866, 2, 100, -0.2056718, 4] }], ["color", { "52": 16050, "55": 20, "0": 1, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "2": ["Gain", 0, 0, 1.06464, 6, 100, 20.19121, 4], "41": ["Gain", 0, 0, 7.96911, 1, 100, -9.51866, 4] }]],
    Amp_EpiphoneZephyr: [["tone", { "0": 1, "1": 8, "2": 20, "3": 0.5, "4": 1, "10": 1, "11": -3, "12": 1100, "13": 0.47, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": -2, "65": 100 }, {}], ["tone", { "0": 1, "1": 0.5, "2": 20, "3": 0.15, "10": 1, "11": 3.5, "12": 1100, "13": 0.47, "14": 1, "20": 1, "21": 6, "22": 13421, "23": 0.1, "24": 1, "30": 1, "31": -22, "32": 20, "33": 0.4, "34": 1, "40": 3, "42": 660, "43": 0.88, "44": 1, "50": 2, "52": 821, "53": 0.1, "61": 50, "62": 50, "65": 100 }, { "42": ["?Tone", 2, 0, 3, 4, 100, 4.30103, 4], "64": ["?Tone", 1, 0, 0.4988128, 2, 100, -0.2056718, 4], "32": ["?Tone", 2, 0, 4.007752, 4, 100, 4.30103, 4], "31": ["?Tone", 1, 0, -0.9841511, 4, 100, 0.4939447, 4] }], ["tube", { "15": 100, "17": 9 }, { "16": ["Gain", 1, 0, 0.377901, 2, 100, -0.709152, 4], "13": ["Gain", 0, 0, 0.17512, 4, 100, 2.58372, 4], "12": ["Gain", 1, 0, -0.7171863, 8, 100, 0.2856542, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.59788, 4] }], ["color", { "52": 13e3, "55": 20, "0": 1, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "2": ["Gain", 0, 0, 7.26619, 6, 100, 39.31266, 4], "41": ["Gain", 0, 0, 3.93176, 1, 100, -8.04541, 4] }]],
    Amp_GB100: [["tone", { "0": 1, "2": 2794, "3": 0.15, "4": 1, "10": 1, "11": -10.5, "12": 375, "13": 0.4, "20": 1, "21": -8.2, "22": 20, "23": 0.24, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 490, "43": 1, "44": 1, "50": 1, "52": 4850, "53": 0.3, "54": 1, "61": 50, "62": 50, "65": 100 }, { "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0, 4], "1": ["Pres", 0, 0, 0, 6, 100, 12.85714, 4], "41": ["Mid", 1, 0, -0.792869, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.6369303, 4, 100, 0, 4] }], ["tone", { "0": 1, "1": -8, "2": 20, "3": 0.15, "4": 1, "10": 1, "11": -7, "12": 376, "13": 0.3, "14": 1, "20": 1, "21": 14, "22": 6660, "23": 0.3, "24": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "50": 1, "51": -12, "52": 19e3, "53": 0.6, "54": 1, "61": 50, "62": 50, "64": 4, "65": 100 }, {}], ["tube", { "15": 100, "17": 1 }, { "13": ["Gain", 0, 0, 4.01786, 4, 100, 9.88838, 4], "12": ["Gain", 1, 0, 0.1526789, 7, 100, 0.5267856, 4], "16": ["Gain", 1, 0, -0.6446425, 8, 100, -0.2892858, 4], "14": ["Gain", 0, 0, 0.03349, 8, 100, 0.51339, 4] }], ["color", { "55": 20, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 8110, "63": 0.8, "64": -4, "42": 100 }, { "2": ["Gain", 0, 0, 0, 7, 100, 10.83928, 4], "41": ["Gain", 0, 0, -11.87582, 6, 100, -14.10732, 4], "52": ["Gain", 0, 0, 2e4, 4, 100, 16974.24, 4] }]],
    Amp_GB38: [["tone", { "0": 1, "2": 2794, "3": 0.15, "4": 1, "10": 1, "11": -20, "12": 420, "13": 0.17, "14": 1, "20": 1, "21": -9, "22": 20, "23": 0.24, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 660, "43": 0.88, "44": 1, "50": 2, "52": 821, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 8, "65": 100 }, { "41": ["Mid", 1, 0, -0.4988128, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.4988128, 4, 100, 0, 4], "1": ["Pres", 0, 0, 0, 6, 100, 9, 4] }], ["tube", { "15": 100, "17": 7 }, { "14": ["Gain", 0, 0, 0.22098, 8, 100, 0.49331, 4], "16": ["Gain", 1, 0, 0.1410656, 0, 100, -0.08243044, 4], "12": ["Gain", 1, 0, -0.8665493, 8, 100, 0.3868306, 4], "13": ["Gain", 0, 0, 1, 4, 100, 4.88003, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "55": 20, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 14e3, "63": 1, "42": 100 }, { "52": ["Gain", 0, 0, 2e4, 4, 100, 16974.24, 4], "41": ["Gain", 0, 0, 1.87253, 2, 100, -10.82032, 4], "64": ["Gain", 0, 0, 0, 2, 100, -10.07143, 4], "2": ["Gain", 0, 0, 24.55358, 7, 100, 38.51786, 4] }]],
    Amp_GB50: [["tone", { "0": 1, "2": 2794, "3": 0.15, "4": 1, "10": 1, "11": -22, "12": 420, "13": 0.17, "14": 1, "20": 1, "21": -8.2, "22": 20, "23": 0.24, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 660, "43": 0.88, "44": 1, "50": 2, "52": 821, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 12, "65": 100 }, { "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.4988128, 4, 100, 0, 4], "41": ["Mid", 1, 0, -0.4988128, 4, 100, 0, 4], "1": ["Pres", 0, 0, 0, 6, 100, 9, 4] }], ["tube", { "15": 100, "17": 7 }, { "13": ["Gain", 0, 0, 2.05357, 6, 100, 7.63392, 4], "12": ["Gain", 1, 0, -0.3011162, 8, 100, 0.4080357, 4], "14": ["Gain", 0, 0, 0.14509, 8, 100, 0.30357, 4], "16": ["Gain", 1, 0, -0.2056718, 0, 100, -0.4376587, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "55": 20, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 14e3, "63": 1, "42": 100 }, { "64": ["Gain", 0, 0, -4.98214, 2, 100, -5.89286, 4], "41": ["Gain", 0, 0, -3.88901, 1, 100, -12.52583, 4], "52": ["Gain", 0, 0, 2e4, 4, 100, 16974.24, 4], "2": ["Gain", 0, 0, 17.63393, 7, 100, 26.91071, 4] }]],
    Amp_GibsonGA79: [["tone", { "0": 1, "1": 0.5, "2": 20, "3": 0.15, "10": 1, "11": 5, "12": 1100, "13": 0.47, "14": 1, "20": 1, "21": 3.5, "22": 8249, "23": 0.2, "24": 1, "30": 1, "32": 45, "33": 0.17, "34": 1, "40": 1, "42": 660, "43": 0.88, "50": 1, "52": 18500, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 10, "65": 100 }, { "41": ["Treble", 1, 0, -0.8221721, 1, 100, 0.2578836, 4], "31": ["Bass", 1, 0, -0.9, 1, 100, 0, 4] }], ["tube", { "15": 100, "17": 7 }, { "14": ["Gain", 0, 0, 0, 8, 100, 0.24608, 4], "16": ["Gain", 1, 0, 0.377901, 2, 100, -0.709152, 4], "13": ["Gain", 0, 0, 0.17512, 4, 100, 3.41474, 4], "12": ["Gain", 1, 0, -0.7171863, 8, 100, 0.2856542, 4] }], ["tone", { "0": 1, "1": 8, "2": 20, "3": 0.5, "4": 1, "10": 1, "11": -5, "12": 1100, "13": 0.47, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": -12, "65": 100 }, {}], ["color", { "50": 1, "52": 2e4, "55": 20, "0": 1, "1": 1, "3": 29, "4": 5, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 15.86015, 1, 100, -3.14049, 4], "2": ["Gain", 0, 0, 1.49221, 6, 100, 20.61878, 4] }]],
    Amp_GibsonGA8: [["tone", { "0": 1, "1": 0.5, "2": 20, "3": 0.15, "10": 1, "11": 5, "12": 1100, "13": 0.47, "14": 1, "20": 1, "21": 3.5, "22": 8249, "23": 0.2, "24": 1, "30": 1, "32": 45, "33": 0.17, "34": 1, "40": 1, "42": 660, "43": 0.88, "50": 1, "52": 18500, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 10, "65": 100 }, { "51": ["Treble", 1, 0, -0.8221721, 1, 100, 0.1237844, 4], "31": ["Bass", 1, 0, -0.9, 1, 100, 0, 4] }], ["tube", { "15": 100, "17": 7 }, { "14": ["Gain", 0, 0, 0, 8, 100, 0.20215, 4], "16": ["Gain", 1, 0, 0.4564537, 2, 100, -0.709152, 4], "12": ["Gain", 1, 0, -0.7171863, 8, 100, 0.2856542, 4], "13": ["Gain", 0, 0, 0.17512, 4, 100, 3.41474, 4] }], ["tone", { "0": 1, "1": 8, "2": 20, "3": 0.5, "4": 1, "10": 1, "11": -5, "12": 1100, "13": 0.47, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": -12, "65": 100 }, {}], ["color", { "52": 13e3, "55": 20, "0": 1, "3": 73, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 15.36523, 1, 100, -5.95025, 4], "2": ["Gain", 0, 0, 1.49221, 6, 100, 29.40431, 4] }]],
    Amp_GibsonGA88: [["tone", { "0": 1, "1": 0.5, "2": 20, "3": 0.15, "10": 1, "11": 5, "12": 1100, "13": 0.47, "14": 1, "20": 1, "21": 3.5, "22": 8249, "23": 0.2, "24": 1, "30": 1, "32": 45, "33": 0.17, "34": 1, "40": 1, "42": 660, "43": 0.88, "50": 1, "52": 18500, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 10, "65": 100 }, { "31": ["Bass", 1, 0, -0.9, 1, 100, 0, 4], "41": ["Treble", 1, 0, -0.8221721, 1, 100, 0, 4] }], ["tube", { "15": 100, "17": 7 }, { "13": ["Gain", 0, 0, 0.17512, 4, 100, 3.41474, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.24608, 4], "16": ["Gain", 1, 0, 0.377901, 2, 100, -0.709152, 4], "12": ["Gain", 1, 0, -0.7171863, 8, 100, 0.2856542, 4] }], ["tone", { "0": 1, "1": 8, "2": 20, "3": 0.5, "4": 1, "10": 1, "11": -5, "12": 1100, "13": 0.47, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": -12, "65": 100 }, {}], ["color", { "52": 13e3, "55": 20, "0": 1, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 16.44552, 1, 100, -4.66244, 4], "2": ["Gain", 0, 0, 1.49221, 6, 100, 20.61878, 4] }]],
    Amp_HG100: [["tone", { "0": 1, "1": -36, "2": 2e4, "3": 0.5, "4": 1, "10": 1, "11": -4, "12": 419, "13": 0.4, "14": 1, "20": 1, "21": -44, "22": 45, "23": 0.2, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 500, "43": 0.88, "44": 1, "50": 1, "52": 15e3, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 15, "65": 100 }, { "51": ["Treble", 1, 0, -0.7126723, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.62406, 4, 100, 0, 4], "41": ["Mid", 1, 0, -0.6592071, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 7 }, { "13": ["Gain", 0, 0, 2.05357, 7, 100, 10, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.09598, 4], "16": ["Gain", 1, 0, -0.8397321, 8, 100, -0.8109376, 4], "12": ["Gain", 1, 0, 0.708259, 7, 100, 0.9, 4] }], ["tone", { "0": 1, "1": 5, "2": 20, "3": 0.1, "4": 1, "12": 1e3, "13": 1, "20": 1, "21": -5, "22": 18246, "23": 0.4, "24": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": 11, "65": 100 }, {}], ["color", { "50": 1, "52": 13e3, "55": 40, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 14e3, "63": 1, "64": -9, "42": 100 }, { "41": ["Gain", 0, 0, -3.65385, 2, 100, -16.07693, 4], "2": ["Gain", 0, 0, 1.56251, 7, 100, 4.36607, 4] }]],
    Amp_HG180: [["tone", { "0": 1, "1": -6.5, "2": 19500, "3": 0.3, "4": 1, "10": 1, "11": -4.5, "12": 175, "13": 0.15, "14": 1, "20": 1, "21": -48, "22": 35, "23": 0.2, "24": 1, "30": 1, "32": 31, "33": 0.2, "34": 1, "40": 1, "42": 585, "43": 1.3, "44": 1, "50": 1, "52": 16e3, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 15, "65": 100 }, { "41": ["Mid", 1, 0, -0.6369303, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.6280192, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.6285157, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 6 }, { "16": ["Gain", 1, 0, -0.5470982, 2, 100, -0.6285713, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.06473, 4], "13": ["Gain", 0, 0, 2.05357, 4, 100, 10, 4], "12": ["Gain", 1, 0, 0.6107143, 8, 100, 0.9, 4] }], ["tone", { "1": 5, "2": 64, "3": 1, "4": 1, "10": 1, "11": 6, "12": 140, "13": 0.6, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "52": 14740, "55": 20, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 12540, "63": 1, "64": -6, "42": 100 }, { "41": ["Gain", 0, 0, -0.68901, 1, 100, -11.46538, 4], "2": ["Gain", 0, 0, 3.12501, 7, 100, 5.70536, 4] }]],
    Amp_HG500: [["tone", { "0": 1, "1": -42, "2": 20, "3": 1.5, "4": 1, "10": 1, "11": -5.5, "12": 600, "13": 0.7, "14": 1, "20": 1, "21": 1.5, "22": 3512, "23": 0.9, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "43": 0.88, "44": 1, "50": 1, "52": 2e4, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 18, "65": 100 }, { "31": ["Bass", 1, 0, -0.9683772, 4, 100, -0.9205672, 4], "42": ["MidFreq", 2, 0, 2.30103, 4, 100, 3.44248, 4], "51": ["Treble", 1, 0, -0.4988128, 4, 100, 0.4988128, 4], "41": ["Mid", 1, 0, -0.2920542, 4, 100, 0.2920542, 4] }], ["tube", { "15": 100, "17": 1 }, { "12": ["Gain", 1, 0, 0, 8, 100, 0.9, 4], "13": ["Gain", 0, 0, 0.58036, 4, 100, 9.84078, 4], "16": ["Gain", 1, 0, -0.5725449, 2, 100, -0.5649552, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.0558, 4] }], ["tone", { "0": 1, "1": 8, "2": 20, "3": 2.15, "4": 1, "10": 1, "11": -5.5, "12": 600, "13": 0.7, "20": 1, "21": 1.5, "22": 3512, "23": 0.9, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "43": 0.88, "44": 1, "50": 1, "52": 2e4, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Treble", 1, 0, -0.4988128, 4, 100, 0.4988128, 4], "31": ["Bass", 1, 0, 0.6077771, 4, 100, 0.9014781, 4], "42": ["MidFreq", 2, 0, 2.30103, 4, 100, 3.44248, 4], "41": ["Mid", 1, 0, -0.4988128, 4, 100, 0.4988128, 4] }], ["color", { "50": 1, "52": 15180, "55": 60, "1": 1, "3": 29, "60": 1, "61": 1, "62": 330, "63": 1, "64": -3, "42": 100 }, { "2": ["Gain", 0, 0, 2.67858, 7, 100, 5.25893, 4], "41": ["Gain", 0, 0, -2.43846, 1, 100, -16.23681, 4] }]],
    Amp_Marshall1962Bluesbreaker: [["tone", { "0": 1, "2": 2794, "3": 0.15, "4": 1, "10": 1, "12": 402, "13": 0.45, "14": 1, "20": 1, "21": 18, "22": 16500, "23": 0.11, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 585, "43": 1.2, "44": 1, "50": 1, "52": 8249, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "1": ["Pres", 0, 0, 0, 6, 100, 10.87264, 4], "51": ["Treble", 1, 0, -0.5905112, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.8221721, 4, 100, -0.2920542, 4], "41": ["Mid", 1, 0, -0.6639271, 4, 100, 0, 4], "11": ["Bass", 1, 0, -0.3316561, 4, 100, -0.4376587, 4], "64": ["Pres", 1, 0, 0.1901865, 4, 100, -0.2056718, 4] }], ["tube", { "15": 100, "17": 1 }, { "14": ["Gain", 0, 0, 0.06967, 8, 100, 0.5051, 4], "12": ["Gain", 1, 0, -0.8881481, 7, 100, 0.6005168, 4], "16": ["Gain", 1, 0, 0.8576829, 2, 100, -0.3284266, 4], "13": ["Gain", 0, 0, 0.81372, 7, 100, 8.99225, 4] }], ["tone", { "0": 1, "1": 15.5, "2": 20, "3": 0.65, "4": 1, "10": 1, "12": 376, "13": 0.3, "14": 1, "20": 1, "21": 14, "22": 6660, "23": 0.3, "30": 1, "31": 2, "32": 20, "33": 0.2, "34": 1, "42": 1e3, "43": 1, "50": 1, "52": 19e3, "53": 0.6, "54": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "52": 13e3, "55": 30, "0": 1, "1": 1, "3": 14, "61": 1, "62": 1220, "63": 0.8, "42": 100 }, { "2": ["Gain", 0, 0, 1.85839, 6, 100, 15.54005, 4], "41": ["Gain", 0, 0, -1.84932, 2, 100, -17.82845, 4] }]],
    Amp_MarshallDSL100H: [["tone", { "0": 1, "2": 2794, "3": 0.15, "4": 1, "10": 1, "11": -12, "12": 20, "13": 0.15, "14": 1, "20": 1, "21": 12, "22": 2600, "23": 0.2, "24": 1, "30": 1, "32": 45, "33": 0.1, "34": 1, "40": 1, "42": 666, "43": 1, "44": 1, "50": 1, "52": 10500, "53": 0.35, "54": 1, "61": 50, "62": 50, "65": 100 }, { "1": ["Pres", 0, 0, 0, 6, 100, 12.85714, 4], "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0, 4], "41": ["Mid", 1, 0, -0.8753918, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.8896562, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 1 }, { "12": ["Gain", 1, 0, -0.8537809, 7, 100, 0.8459948, 4], "16": ["Gain", 1, 0, 0.6122052, 7, 100, -0.6671861, 4], "13": ["Gain", 0, 0, 1.09796, 4, 100, 10, 4], "14": ["Gain", 0, 0, 0.03349, 8, 100, 0.48443, 4] }], ["tone", { "0": 1, "2": 53, "3": 0.6, "4": 1, "10": 1, "11": -7, "12": 376, "13": 0.3, "14": 1, "20": 1, "21": 14, "22": 6660, "23": 0.3, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "50": 1, "51": -12, "52": 19e3, "53": 0.6, "54": 1, "61": 50, "62": 50, "65": 100 }, { "1": ["Res", 0, 0, 0, 4, 100, 15, 4] }], ["color", { "50": 1, "52": 15e3, "55": 30, "0": 1, "1": 1, "3": 16, "4": 2, "60": 1, "61": 1, "62": 1220, "63": 0.8, "64": -1, "42": 100 }, { "41": ["Gain", 0, 0, -8, 0, 100, -13.67521, 4], "2": ["Gain", 0, 0, 11.16072, 7, 100, 22, 4] }]],
    Amp_MarshallDSL15H: [["tone", { "0": 1, "2": 2794, "3": 0.15, "4": 1, "10": 1, "11": -12, "12": 20, "13": 0.15, "14": 1, "20": 1, "21": 12, "22": 2600, "23": 0.2, "24": 1, "30": 1, "32": 45, "33": 0.1, "34": 1, "40": 1, "42": 666, "43": 1, "44": 1, "50": 1, "52": 10500, "53": 0.35, "54": 1, "61": 50, "62": 50, "65": 100 }, { "1": ["Pres", 0, 0, 0, 6, 100, 12.85714, 4], "51": ["Treble", 1, 0, -0.8896562, 4, 100, 0, 4], "41": ["Mid", 1, 0, -0.8753918, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 1 }, { "16": ["Gain", 1, 0, 0.6122052, 7, 100, -0.6671861, 4], "13": ["Gain", 0, 0, 1.09796, 4, 100, 10, 4], "14": ["Gain", 0, 0, 0.03349, 8, 100, 0.48443, 4], "12": ["Gain", 1, 0, -0.8537809, 7, 100, 0.8459948, 4] }], ["tone", { "0": 1, "1": 9, "2": 53, "3": 0.6, "10": 1, "11": -7, "12": 376, "13": 0.3, "14": 1, "20": 1, "21": 14, "22": 6660, "23": 0.3, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "50": 1, "51": -12, "52": 19e3, "53": 0.6, "54": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "52": 15e3, "55": 45, "0": 1, "1": 1, "3": 28, "4": 2, "60": 1, "61": 1, "62": 1220, "63": 0.8, "64": -1, "42": 100 }, { "41": ["Gain", 0, 0, -8, 0, 100, -13.67521, 4], "2": ["Gain", 0, 0, 11.16072, 7, 100, 22, 4] }]],
    Amp_MarshallJCM800: [["tone", { "0": 1, "2": 2794, "3": 0.15, "4": 1, "10": 1, "11": -8, "12": 20, "13": 0.15, "14": 1, "20": 1, "21": 14, "22": 6660, "23": 0.3, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 490, "43": 1, "44": 1, "50": 1, "52": 4850, "53": 0.3, "54": 1, "61": 50, "62": 50, "64": 5, "65": 100 }, { "41": ["Mid", 1, 0, -0.792869, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.6369303, 4, 100, 0, 4], "1": ["Pres", 0, 0, 0, 6, 100, 12.85714, 4], "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 1 }, { "13": ["Gain", 0, 0, 4.01786, 4, 100, 10, 4], "16": ["Gain", 1, 0, -0.6446425, 7, 100, -0.6671861, 4], "14": ["Gain", 0, 0, 0.03349, 8, 100, 0.5051, 4], "12": ["Gain", 1, 0, 0.1526789, 7, 100, 0.9, 4] }], ["tone", { "0": 1, "1": -8, "2": 20, "3": 0.15, "10": 1, "11": -7, "12": 376, "13": 0.3, "14": 1, "20": 1, "21": 14, "22": 6660, "23": 0.3, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "50": 1, "51": -12, "52": 19e3, "53": 0.6, "54": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "55": 30, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 1220, "63": 0.8, "64": -1, "42": 100 }, { "2": ["Gain", 0, 0, 11.16072, 7, 100, 22, 4], "52": ["Gain", 0, 0, 2e4, 4, 100, 16974.24, 4], "41": ["Gain", 0, 0, -10.89995, 0, 100, -15, 4] }]],
    Amp_MarshallJTM45: [["tone", { "0": 1, "2": 2794, "3": 0.15, "4": 1, "10": 1, "12": 402, "13": 0.45, "14": 1, "20": 1, "21": 18, "22": 16500, "23": 0.11, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 585, "43": 1.2, "44": 1, "50": 1, "52": 8249, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Treble", 1, 0, -0.5905112, 4, 100, 0, 4], "64": ["Pres", 1, 0, 0.1901865, 4, 100, -0.2056718, 4], "41": ["Mid", 1, 0, -0.6639271, 4, 100, 0, 4], "1": ["Pres", 0, 0, 0, 6, 100, 10.87264, 4], "11": ["Bass", 1, 0, -0.3316561, 4, 100, -0.4376587, 4], "31": ["Bass", 1, 0, -0.8221721, 4, 100, -0.2920542, 4] }], ["tube", { "15": 100, "17": 1 }, { "12": ["Gain", 1, 0, -0.8881481, 7, 100, 0.6005168, 4], "13": ["Gain", 0, 0, 0.81372, 7, 100, 8.99225, 4], "16": ["Gain", 1, 0, 0.8576829, 2, 100, -0.3284266, 4], "14": ["Gain", 0, 0, 0.06967, 8, 100, 0.5051, 4] }], ["tone", { "0": 1, "1": 15.5, "2": 20, "3": 0.65, "4": 1, "10": 1, "12": 376, "13": 0.3, "14": 1, "20": 1, "21": 14, "22": 6660, "23": 0.3, "30": 1, "31": 2, "32": 20, "33": 0.2, "34": 1, "42": 1e3, "43": 1, "50": 1, "52": 19e3, "53": 0.6, "54": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "52": 13e3, "55": 30, "0": 1, "3": 14, "4": 1, "61": 1, "62": 1220, "63": 0.8, "42": 100 }, { "2": ["Gain", 0, 0, 1, 8, 100, 15.54005, 4], "41": ["Gain", 0, 0, -4, 5, 100, -15.5, 4] }]],
    Amp_MarshallJVM410H: [["tone", { "0": 1, "2": 2794, "3": 0.15, "4": 1, "10": 1, "11": -12, "12": 20, "13": 0.15, "14": 1, "20": 1, "21": 12, "22": 2600, "23": 0.2, "24": 1, "30": 1, "32": 45, "33": 0.1, "34": 1, "40": 1, "42": 666, "43": 1, "44": 1, "50": 1, "52": 10500, "53": 0.35, "54": 1, "61": 50, "62": 50, "64": 5, "65": 100 }, { "51": ["Treble", 1, 0, -0.8896562, 4, 100, 0, 4], "1": ["Pres", 0, 0, 0, 6, 100, 12.85714, 4], "41": ["Mid", 1, 0, -0.8753918, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 1 }, { "13": ["Gain", 0, 0, 1.09796, 4, 100, 10, 4], "12": ["Gain", 1, 0, -0.8537809, 7, 100, 0.9, 4], "14": ["Gain", 0, 0, 0.03349, 8, 100, 0.5051, 4], "16": ["Gain", 1, 0, 0.6122052, 7, 100, -0.6671861, 4] }], ["tone", { "0": 1, "1": -8, "2": 20, "3": 0.15, "10": 1, "11": -7, "12": 376, "13": 0.3, "14": 1, "20": 1, "21": 14, "22": 6660, "23": 0.3, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "50": 1, "51": -12, "52": 19e3, "53": 0.6, "54": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "52": 13e3, "55": 30, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 1220, "63": 0.8, "64": -1, "42": 100 }, { "41": ["Gain", 0, 0, -6, 0, 100, -13.67521, 4], "2": ["Gain", 0, 0, 11.16072, 7, 100, 22, 4] }]],
    Amp_MarshallPlexi: [["tone", { "0": 1, "2": 2794, "3": 0.15, "4": 1, "10": 1, "12": 402, "13": 0.45, "14": 1, "20": 1, "22": 16500, "23": 0.11, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 585, "43": 1.2, "44": 1, "50": 1, "52": 8249, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Treble", 1, 0, -0.5905112, 4, 100, 0, 4], "21": ["Loudness2", 1, 0, -0.4988128, 4, 100, 0.8741075, 4], "64": ["Pres", 1, 0, 0.1901865, 4, 100, -0.2056718, 4], "31": ["Bass", 1, 0, -0.7761279, 4, 100, -0.1087491, 4], "11": ["Bass", 1, 0, -0.3316561, 4, 100, -0.4376587, 4], "41": ["Mid", 1, 0, -0.6639271, 4, 100, 0, 4], "1": ["Pres", 0, 0, 3, 6, 100, 15, 4] }], ["tube", { "15": 100, "17": 1 }, { "13": ["Loudness1", 0, 0, 0.81372, 7, 100, 8.99225, 4], "14": ["Loudness1", 0, 0, 0.06967, 8, 100, 0.5051, 4], "16": ["Loudness1", 1, 0, 0.8576829, 2, 100, -0.3284266, 4], "12": ["Loudness1", 1, 0, -0.8881481, 7, 100, 0.6005168, 4] }], ["tone", { "0": 1, "1": 15.5, "2": 20, "3": 0.65, "4": 1, "10": 1, "12": 376, "13": 0.3, "14": 1, "20": 1, "21": 14, "22": 6660, "23": 0.3, "30": 1, "31": 1, "32": 20, "33": 0.2, "34": 1, "42": 1e3, "43": 1, "50": 1, "52": 19e3, "53": 0.6, "54": 1, "61": 50, "62": 50, "65": 100 }, { "64": ["Loudness2", 1, 0, 0.6018928, 1, 100, 0.2056718, 4] }], ["color", { "52": 13e3, "55": 30, "0": 1, "1": 1, "3": 20, "4": 5, "61": 1, "62": 1220, "63": 0.8, "42": 100 }, { "41": ["Loudness1", 0, 0, -7, 5, 100, -15.5, 4], "2": ["Loudness1", 0, 0, 1, 8, 100, 15.54005, 4] }]],
    Amp_OrangeJimmyBean: [["tone", { "0": 1, "1": 8.5, "2": 2794, "3": 0.15, "10": 2, "11": 10, "12": 16053, "13": 0.17, "14": 1, "20": 1, "21": 4, "22": 4800, "23": 0.94, "24": 1, "30": 1, "31": -12, "32": 20, "33": 0.2, "40": 1, "41": -6, "42": 660, "43": 0.88, "50": 1, "51": 10.5, "52": 2e4, "53": 0.7, "54": 1, "61": 50, "62": 50, "64": 15, "65": 100 }, {}], ["tube", { "15": 100, "17": 5 }, { "16": ["Gain", 1, 0, 0.5533164, 1, 100, -0.2056718, 4], "13": ["Gain", 0, 0, 0, 8, 100, 7.43303, 4], "12": ["Gain", 1, 0, -0.6451866, 6, 100, 0.9, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.50646, 4] }], ["tone", { "0": 1, "2": 20, "3": 0.3, "4": 1, "10": 1, "11": -22, "12": 420, "13": 0.17, "20": 2, "22": 3368, "23": 0.24, "30": 1, "32": 20, "33": 0.15, "34": 1, "40": 1, "42": 390, "43": 0.31, "44": 1, "50": 1, "52": 9684, "53": 0.15, "54": 1, "61": 50, "62": 50, "64": -2.8, "65": 100 }, { "31": ["Bass", 1, 0, -0.6730698, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.6146534, 4, 100, 0, 4], "41": ["Mid", 1, 0, -0.6235641, 4, 100, 0, 4] }], ["color", { "50": 1, "52": 10350, "55": 35, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, -6.86923, 7, 100, -16.5, 4], "2": ["Gain", 0, 0, 2.23215, 7, 100, 2.32, 4] }]],
    Amp_OrangeAD50: [["tone", { "0": 1, "1": -4, "2": 20, "3": 0.5, "4": 1, "10": 1, "12": 10789, "13": 0.15, "14": 1, "20": 1, "21": 12, "22": 5500, "23": 0.2, "24": 1, "30": 1, "32": 20, "33": 0.18, "34": 1, "40": 1, "41": -6, "42": 548, "43": 0.88, "44": 1, "50": 1, "52": 5500, "53": 0.2, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Treble", 1, 0, -0.709377, 7, 100, 0, 4], "11": ["Mid", 1, 0, 0, 7, 100, 0.9, 4], "64": ["Mid", 1, 0, 0, 8, 100, -0.4988128, 4], "31": ["Bass", 1, 0, -0.831334, 4, 100, 0, 4] }], ["tube", { "14": 1, "15": 100, "17": 6 }, { "12": ["Gain", 1, 0, -0.9, 4, 100, 0.5526314, 4], "16": ["Gain", 1, 0, -0.7473691, 0, 100, -0.7520466, 4], "13": ["Gain", 0, 0, 0.96457, 7, 100, 9.33518, 4] }], ["tone", { "0": 1, "1": -9, "2": 166, "3": 0.5, "12": 1e3, "13": 1, "20": 1, "21": -3, "22": 14298, "23": 0.3, "30": 1, "31": 12, "32": 188, "33": 0.4, "40": 1, "41": 1, "42": 17807, "43": 0.3, "50": 3, "52": 8500, "53": 1, "61": 50, "62": 50, "64": -2, "65": 100 }, {}], ["color", { "50": 1, "52": 2e4, "55": 20, "0": 1, "3": 9, "61": 1, "62": 9540, "63": 0.1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 10, 2, 100, -10, 4], "2": ["Gain", 0, 0, 1, 8, 100, 18.61792, 4] }]],
    Amp_OrangeOR100: [["tone", { "0": 1, "1": 9, "2": 56, "3": 0.45, "4": 1, "10": 1, "11": -2, "12": 620, "13": 0.8, "14": 1, "20": 1, "21": 12, "22": 20, "23": 0.9, "24": 1, "30": 1, "32": 20, "33": 0.25, "34": 1, "40": 1, "41": 11, "42": 2794, "43": 0.35, "44": 1, "50": 1, "51": 4, "52": 2e4, "53": 0.2, "54": 1, "61": 50, "62": 50, "65": 100 }, { "64": ["?FAC", 1, 0, 0, 4, 5, 0.4988128, 4], "31": ["?FAC", 1, 0, 0, 4, 0.99602, -0.7181617, 4, 2.00531, -0.8741075, 4, 2.99469, -0.9469116, 4, 4.01062, -0.9874107, 4, 5, -0.9960189, 4], "41": ["?HFDrive", 1, 0, 0, 4, 100, 0.7491076, 4] }], ["tube", { "14": 0.8, "15": 100, "17": 6 }, { "16": ["Gain", 1, 0, -0.683545, 0, 100, -0.6882223, 4], "12": ["Gain", 1, 0, -0.9044741, 4, 100, 0.5526314, 4], "13": ["Gain", 0, 0, 1.01625, 7, 100, 9.33518, 4] }], ["tone", { "0": 1, "1": -18, "2": 43, "3": 0.28, "10": 1, "11": 12, "12": 18e3, "13": 0.3, "20": 1, "22": 8400, "23": 0.24, "30": 1, "32": 20, "33": 0.15, "34": 1, "40": 1, "41": -6, "42": 20, "43": 0.25, "50": 1, "52": 2e4, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Treble", 1, 0, 0, 7, 100, 0.9369042, 4], "64": ["Treble", 1, 0, 0, 7, 100, -0.7181617, 4], "31": ["Bass", 1, 0, -0.9757489, 4, 100, 0, 4], "41": ["?FAC", 1, 0, 0, 9, 1, -0.7181617, 9, 2, -0.8741075, 9, 3, -0.9469116, 9, 4, -0.9874107, 9, 5, -0.9960189, 4] }], ["color", { "50": 1, "52": 16050, "55": 20, "0": 1, "1": 1, "3": 14, "61": 1, "62": 9540, "63": 0.1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 10, 1, 100, -15.5, 4], "2": ["Gain", 0, 0, 2, 8, 100, 35, 4] }]],
    Amp_OrangeOR50H: [["tone", { "0": 1, "1": -9.5, "2": 20, "3": 0.5, "4": 1, "12": 1e3, "13": 1, "20": 1, "21": 3, "22": 6e3, "23": 0.7, "24": 1, "30": 1, "31": -4, "32": 30, "33": 0.4, "40": 1, "41": 1, "42": 17807, "43": 0.3, "50": 1, "52": 10789, "53": 0.15, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Punch", 1, 0, 0, 6, 100, 0.9369042, 4] }], ["tube", { "14": 1, "15": 100, "17": 6 }, { "12": ["Gain", 1, 0, -0.884836, 4, 100, 0.8521146, 4], "13": ["Gain", 0, 0, 0.99041, 7, 100, 9.33518, 4], "16": ["Gain", 1, 0, -0.4086093, 0, 100, -0.9631579, 4] }], ["tone", { "0": 1, "1": -4, "2": 30, "3": 0.8, "4": 1, "10": 1, "11": 5, "12": 200, "13": 0.6, "14": 1, "20": 1, "21": 3, "22": 6e3, "23": 0.7, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 700, "43": 1, "44": 1, "50": 1, "52": 2e4, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": -11, "65": 100 }, { "31": ["Bass", 1, 0, -0.8932262, 4, 100, 0, 4], "51": ["Treble", 1, 0, -0.8950534, 7, 100, 0, 4], "41": ["Mid", 1, 0, -0.8031153, 4, 100, 0, 4] }], ["color", { "50": 1, "52": 14300, "55": 50, "0": 1, "1": 1, "3": 27, "4": 3, "60": 1, "61": 1, "62": 3333, "63": 0.1, "64": 2, "42": 100 }, { "2": ["Gain", 0, 0, 1, 8, 100, 13.96676, 4], "41": ["Gain", 0, 0, 5, 4, 100, -6.5, 4] }]],
    Amp_OrangeRockerverb: [["tone", { "0": 1, "1": -14, "2": 25, "3": 0.5, "4": 1, "12": 1e3, "13": 1, "20": 1, "21": 18, "22": 4373, "23": 0.22, "24": 1, "30": 1, "31": 12, "32": 188, "33": 0.4, "40": 1, "41": 1, "42": 17807, "43": 0.3, "50": 1, "52": 11667, "53": 0.6, "54": 1, "61": 50, "62": 50, "64": -4, "65": 100 }, { "51": ["Treble", 1, 0, 0.1031537, 6, 100, 0.4043378, 4] }], ["tube", { "14": 0.9, "15": 100, "17": 6 }, { "16": ["Gain", 1, 0, -0.1287646, 0, 100, -0.7324084, 4], "12": ["Gain", 1, 0, -0.8750169, 7, 100, 0.8226572, 4], "13": ["Gain", 0, 0, 1.01625, 7, 100, 9.33518, 4] }], ["tone", { "0": 1, "1": -18, "2": 43, "3": 0.28, "10": 1, "12": 187, "13": 0.8, "14": 1, "20": 1, "22": 2e4, "23": 0.54, "24": 1, "30": 1, "32": 20, "33": 0.28, "34": 1, "40": 1, "42": 500, "43": 0.8, "44": 1, "50": 1, "52": 4373, "53": 0.23, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Treble", 1, 0, -0.7506384, 7, 100, 0, 4], "41": ["Mid", 1, 0, -0.7102773, 4, 100, 0, 4], "21": ["Treble", 1, 0, -0.6750669, 4, 100, 0, 4], "64": ["Treble", 1, 0, 0.5164911, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.8415107, 4, 100, 0, 4], "11": ["Mid", 1, 0, 0.2920542, 1, 100, 0, 4] }], ["color", { "50": 1, "52": 17370, "55": 50, "0": 1, "1": 1, "3": 15, "61": 1, "62": 9540, "63": 0.1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, -2, 2, 100, -20, 4], "2": ["Gain", 0, 0, 1.46543, 7, 100, 19.90991, 4] }]],
    Amp_OrangeTinyTerror: [["tone", { "0": 1, "1": -22, "2": 20, "3": 0.2, "4": 1, "10": 1, "11": 12, "12": 18e3, "13": 0.3, "20": 1, "21": 7, "22": 9500, "23": 0.35, "24": 1, "30": 1, "31": -12, "32": 20, "33": 0.2, "40": 1, "41": -6, "42": 660, "43": 0.88, "50": 1, "51": -6, "52": 15e3, "53": 0.4, "61": 50, "62": 50, "65": 100 }, {}], ["tube", { "14": 0.9, "15": 100, "17": 6 }, { "12": ["Gain", 1, 0, -0.8651977, 4, 100, 0.6557321, 4], "16": ["Gain", 1, 0, -0.6049919, 0, 100, -0.9631579, 4], "13": ["Gain", 0, 0, 0.99041, 7, 100, 9.5419, 4] }], ["tone", { "0": 1, "1": 8, "2": 20, "3": 0.6, "4": 1, "12": 1e3, "13": 1, "20": 1, "21": -3, "22": 14298, "23": 0.3, "30": 1, "31": 12, "32": 188, "33": 0.4, "40": 1, "41": 1, "42": 17807, "43": 0.3, "50": 1, "52": 2e4, "53": 0.14, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Tone", 1, 0, -0.99, 7, 100, 0, 4], "64": ["Tone", 1, 0, 0.6837722, 1, 100, 0.3690427, 4] }], ["color", { "52": 2e4, "55": 50, "0": 1, "1": 1, "3": 14, "61": 1, "62": 12540, "63": 3.1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 5, 0, 100, -5, 4], "2": ["Gain", 0, 0, 1.46543, 7, 100, 41.87374, 4] }]],
    Bass_Amp_BT600B: [["tone", { "0": 1, "2": 45, "3": 0.2, "4": 1, "10": 1, "12": 660, "13": 0.6, "14": 1, "20": 1, "22": 13421, "23": 0.1, "24": 1, "30": 1, "31": 3, "32": 33, "33": 0.1, "34": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, { "11": ["Mid", 1, 0, -0.8221721, 4, 100, 0.8221721, 4], "1": ["Bass", 0, 0, -18, 1, 100, 12, 4], "21": ["Treble", 1, 0, -0.8221721, 4, 100, 0.8221721, 4] }], ["tone", { "0": 1, "2": 200, "3": 1.2, "4": 1, "10": 1, "12": 345, "13": 1.3, "14": 1, "20": 1, "22": 1340, "23": 1.5, "24": 1, "30": 1, "32": 2650, "33": 1.25, "34": 1, "42": 1e3, "43": 1, "50": 1, "51": 5, "52": 20, "53": 0.9, "54": 1, "61": 50, "62": 50, "65": 100 }, { "11": ["340", 1, -15, -0.8221721, 4, 15, 0.8221721, 4], "31": ["2600", 1, -15, -0.8221721, 4, 15, 0.8221721, 4], "21": ["1200", 1, -15, -0.8221721, 4, 15, 0.8221721, 4], "1": ["180", 0, -15, -14.99999, 4, 15, 14.99999, 4] }], ["color", { "52": 18e3, "55": 40, "0": 1, "1": 7, "3": 55, "61": 1, "62": 1e3, "42": 100 }, { "2": ["Gain", 0, 0, 0, 4, 100, 50.29123, 4], "40": ["Gain", 0, 0, -20.0081, 6, 100, 24, 4], "41": ["Gain", 0, 0, 14, 0, 100, -20, 4] }], ["comp", { "2": 0.075, "3": 0.15 }, { "1": ["Compression", 0, 0, 1.5, 7, 100, 8, 4], "4": ["Compression", 1, 0, 0.5308092, 8, 100, 0.693705, 4], "0": ["Compression", 0, 0, 0, 6, 100, -40.10291, 4] }]],
    Bass_Amp_BT880B: [["color", { "52": 18e3, "55": 40, "0": 1, "1": 1, "3": 13, "60": 1, "61": 1, "62": 400, "64": -1, "42": 100 }, { "41": ["Gain", 0, 0, 24, 0, 100, -12, 4], "40": ["Gain", 0, 0, -24, 4, 100, 24, 4], "2": ["Gain", 0, 0, 0, 6, 100, 65.31987, 4] }], ["tone", { "0": 1, "2": 20, "3": 0.25, "4": 1, "12": 1e3, "13": 1, "20": 1, "22": 18e3, "23": 0.2, "24": 1, "30": 1, "33": 1.1, "34": 1, "40": 1, "43": 1, "44": 1, "50": 1, "53": 0.9, "54": 1, "61": 50, "62": 50, "65": 100 }, { "21": ["Treble", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "51": ["Hi", 1, -12, -0.8221721, 5, 12, 0.8221721, 4], "32": ["LoFreq", 2, 30, 1.477121, 4, 300, 2.477121, 4], "41": ["Mid", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "1": ["Bass", 0, -12, -12, 5, 12, 12, 4], "31": ["Lo", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "52": ["HiFreq", 2, 1.2, 3.079181, 4, 12, 4.079181, 4], "42": ["MidFreq", 2, 200, 2.30103, 4, 2e3, 3.30103, 4] }], ["tone", { "0": 1, "1": 6, "2": 44, "3": 0.6, "4": 1, "10": 1, "11": 2.5, "12": 18e3, "13": 0.3, "14": 1, "20": 2, "22": 8e3, "23": 1, "24": 1, "30": 1, "32": 45, "33": 0.5, "34": 1, "40": 1, "42": 520, "43": 0.6, "44": 1, "50": 1, "52": 7500, "53": 1.2, "54": 1, "61": 50, "62": 50, "65": 100 }, { "64": ["?Enhance", 1, 0, 0.1954705, 4, 100, 0.2982588, 4], "51": ["?Enhance", 1, 0, 0, 6, 100, 0.6062909, 4], "41": ["?Enhance", 1, 0, 0, 7, 100, -0.7488114, 4], "31": ["?Enhance", 1, 0, 0, 6, 100, 0.484179, 4], "21": ["?Enhance", 1, 0, 0, 6, 100, 0.7488114, 4] }]],
    Bass_Amp_BT975B: [["tone", { "0": 1, "2": 180, "3": 0.8, "4": 1, "10": 1, "11": 8, "12": 888, "13": 0.3, "14": 1, "20": 1, "22": 3600, "23": 0.2, "24": 1, "30": 1, "32": 20, "33": 0.1, "34": 1, "40": 1, "42": 663, "43": 0.6, "44": 1, "50": 1, "52": 12500, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "21": ["HiShift", 1, 0, 0.2056718, 4, 1, 0.6018928, 4], "51": ["Treble", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "1": ["LoShift", 0, 0, -2, 4, 1, -8, 4], "41": ["Mid", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "31": ["Bass", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["tube", { "15": 100, "17": 7 }, { "13": ["Gain", 0, 0, 1.07143, 8, 100, 7.14285, 4], "12": ["Gain", 1, 0, -0.6851135, 8, 100, -0.4695994, 4], "14": ["Gain", 0, 0, 0, 4, 100, 0.35268, 4], "16": ["Gain", 1, 0, 0, 0, 100, -0.7488114, 4] }], ["tone", { "0": 1, "1": 3, "2": 65, "3": 0.8, "10": 1, "11": -8, "12": 888, "13": 0.3, "14": 1, "20": 1, "21": -6, "22": 2e4, "23": 0.1, "24": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": -2, "65": 100 }, { "4": ["LoShift", 0, 0, 0, 9, 1, 1, 9] }], ["color", { "50": 1, "52": 17370, "55": 20, "0": 1, "1": 1, "3": 8, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 10.0733, 5, 100, -9.53047, 4], "2": ["Gain", 0, 0, 1.8721, 2, 100, 13.68414, 4] }]],
    Bass_Amp_CH300B: [["tone", { "0": 1, "1": 2, "2": 25, "3": 0.1, "4": 1, "10": 1, "11": -1.5, "12": 650, "13": 0.4, "14": 1, "20": 1, "21": 4, "22": 2e4, "23": 0.18, "24": 1, "30": 1, "31": -12, "32": 20, "33": 0.2, "40": 1, "41": -6, "42": 660, "43": 0.88, "50": 2, "51": -6, "52": 821, "53": 0.1, "61": 50, "62": 50, "65": 100 }, {}], ["tube", { "15": 100, "17": 7 }, { "16": ["Gain", 1, 0, 0.7887805, 0, 100, -0.8072153, 4], "14": ["Gain", 0, 0, 0, 7, 100, 0.4, 4], "13": ["Gain", 0, 0, 0.1, 0, 16.43357, 2.15323, 8, 100, 3.79463, 4], "12": ["Gain", 1, 0, -0.6009517, 3, 100, 0.6158485, 4] }], ["tone", { "0": 1, "2": 45, "3": 0.1, "4": 1, "10": 1, "13": 0.4, "14": 1, "20": 1, "22": 15500, "23": 0.1, "24": 1, "30": 1, "32": 25, "33": 0.35, "34": 1, "40": 1, "42": 520, "43": 0.55, "44": 1, "50": 1, "52": 8500, "53": 0.8, "54": 1, "61": 50, "62": 50, "65": 100 }, { "21": ["Treble", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "31": ["Enhance", 1, 0, 0, 7, 100, 0.4988128, 4], "51": ["Enhance", 1, 0, 0, 7, 100, 0.6018928, 4], "64": ["Enhance", 1, 0, -0.4988128, 4, 100, -0.2726047, 4], "41": ["Enhance", 1, 0, 0, 8, 100, -0.7488114, 4], "1": ["Bass", 0, -15, -15, 5, 15, 15, 4], "12": ["MidFreq", 2, 200, 2.30103, 4, 2e3, 3.30103, 4], "11": ["Mid", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }]],
    Bass_Amp_CH350B: [["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 2e4, "23": 1, "24": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "60": 1, "62": 50 }, { "65": ["Gain", 0, 0, 28.79378, 4, 100, 80.35019, 4], "64": ["Gain", 1, 0, 0.6449419, 6, 67.16429, -0.4175408, 1, 100, -0.3559635, 4], "61": ["Gain", 0, 0, 0, 4, 100, 99.22179, 4], "21": ["Gain", 1, 0, -0.6837722, 4, 100, 0.4988128, 4] }], ["tone", { "0": 1, "2": 3300, "3": 0.15, "4": 1, "10": 1, "11": -2, "12": 888, "13": 0.13, "14": 1, "20": 1, "22": 40, "23": 0.24, "24": 1, "30": 1, "32": 30, "33": 1, "34": 1, "40": 1, "42": 90, "43": 1, "44": 1, "50": 1, "52": 250, "53": 1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["250", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "41": ["90", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "31": ["30", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "21": ["Bass", 1, 0, -0.7251704, 4, 100, 0.352952, 4], "1": ["Treble", 0, 0, -6, 4, 100, 9, 4] }], ["tone", { "0": 1, "2": 800, "3": 1, "4": 1, "10": 1, "12": 2500, "13": 1, "14": 1, "20": 1, "22": 7500, "23": 1, "24": 1, "30": 1, "31": 24, "32": 20, "33": 0.6, "34": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "62": 50, "64": -6, "65": 100 }, { "1": ["800", 0, -15, -15.00002, 5, 15, 15, 4], "21": ["7500", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "11": ["2500", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }]],
    Bass_Amp_CH600B: [["color", { "52": 2e4, "55": 90, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 20, "63": 0.1, "64": 5, "42": 100 }, { "2": ["Gain", 0, 0, 1.04399, 7, 100, 19.08171, 4], "41": ["Gain", 0, 0, -0.79378, 2, 100, -7.5, 4] }], ["tone", { "0": 1, "1": 8.5, "2": 20, "3": 0.6, "4": 1, "10": 1, "12": 20, "13": 0.1, "14": 1, "20": 1, "22": 15500, "23": 0.1, "24": 1, "30": 1, "32": 30, "33": 0.9, "34": 1, "40": 1, "42": 90, "43": 0.9, "44": 1, "50": 1, "52": 250, "53": 0.9, "54": 1, "61": 50, "62": 50, "65": 100 }, { "31": ["30", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "21": ["Treble", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "51": ["250", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "41": ["90", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "11": ["Bass", 1, -12, -0.7488114, 5, 12, 0.7488114, 4] }], ["tone", { "0": 1, "2": 800, "3": 0.9, "4": 1, "10": 1, "12": 2500, "13": 0.9, "14": 1, "20": 1, "22": 7500, "23": 0.9, "24": 1, "30": 1, "32": 15e3, "33": 0.9, "34": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": 2, "65": 100 }, { "21": ["7500", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "1": ["800", 0, -12, -12, 5, 12, 12, 4], "11": ["2500", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "31": ["?15000", 1, -12, -0.7488114, 5, 12, 0.7488114, 4] }], ["comp", { "1": 3, "2": 0.03, "3": 0.01 }, { "4": ["Compression", 1, 0, 0.2360121, 5, 100, 0.8742448, 4], "0": ["Compression", 0, 0, 0, 1, 100, -57.89241, 4] }]],
    Bass_Amp_CS240B: [["tone", { "0": 1, "1": 6, "2": 20, "3": 0.45, "4": 1, "10": 1, "12": 285, "13": 0.9, "14": 1, "20": 1, "21": 2, "22": 5e3, "23": 0.4, "24": 1, "30": 1, "32": 20, "33": 0.15, "34": 1, "40": 1, "42": 285, "43": 0.9, "44": 1, "50": 1, "52": 6500, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "11": ["Treble", 1, 0, 0, 7, 100, -0.3690427, 4], "51": ["Treble", 1, 0, 0, 4, 100, 0.9086934, 4], "41": ["Bass", 1, 0, 0, 7, 100, -0.3690427, 4], "31": ["Bass", 1, 0, 0, 4, 100, 0.9164601, 4] }], ["tube", { "15": 100, "17": 7 }, { "14": ["Gain", 0, 0, 0, 8, 100, 0.49469, 4], "12": ["Gain", 1, 0, -0.7488114, 8, 100, 0.7685269, 4], "16": ["Gain", 1, 0, -0.1626462, 4, 26.45688, 0.3021067, 4, 62.58741, -0.6170038, 7, 100, -0.132498, 4], "13": ["Gain", 0, 0, 0.28314, 4, 100, 7.03124, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "52": 2e4, "55": 20, "0": 1, "1": 1, "3": 24, "60": 1, "61": 1, "62": 16050, "63": 0.5, "64": -2.5, "42": 100 }, { "2": ["Gain", 0, 0, 3.96228, 7, 100, 22, 4], "41": ["Gain", 0, 0, 8.04615, 2, 100, -18.05156, 4] }]],
    Bass_Amp_CS300B: [["tone", { "0": 1, "1": 12, "2": 20, "3": 0.5, "4": 1, "10": 2, "11": 5, "12": 1500, "13": 1, "14": 1, "20": 1, "21": -17.5, "22": 2e4, "23": 0.8, "24": 1, "30": 1, "31": -48, "32": 20, "33": 1.5, "40": 1, "41": -8, "42": 540, "43": 0.5, "44": 1, "50": 1, "51": 5, "52": 1800, "53": 0.6, "54": 1, "61": 50, "62": 50, "65": 100 }, { "64": ["Gain", 1, 0, -0.7488114, 6, 100, 0.8004737, 4] }], ["tone", { "0": 1, "2": 45, "3": 0.3, "4": 1, "12": 1e3, "13": 1, "20": 1, "22": 15500, "23": 0.1, "24": 1, "30": 1, "32": 520, "33": 0.2, "34": 1, "42": 1e3, "43": 1, "50": 1, "52": 1600, "53": 0.2, "54": 1, "62": 61, "65": 100 }, { "60": ["Gain", 0, 0, 0, 9, 2, 1, 9, 100, 1, 9], "31": ["LoMid", 1, 0, -0.6018928, 3, 100, 0.6018928, 4], "64": ["Gain", 1, 0, 0.756348, 9, 2, 0.5667186, 0, 100, -0.8756462, 4], "1": ["Bass", 0, 0, -12, 3, 100, 12, 4], "61": ["Gain", 0, 0, 0, 7, 100, 47.5658, 4], "51": ["HiMid", 1, 0, -0.6018928, 3, 100, 0.6018928, 4], "21": ["Treble", 1, 0, -0.7488114, 3, 100, 0.7488114, 4] }], ["color", { "50": 1, "52": 2e4, "55": 20, "0": 1, "1": 1, "61": 1, "62": 4200, "64": 11, "42": 100 }, { "40": ["Gain", 0, 0, -11, 7, 100, 24, 4], "41": ["Gain", 0, 0, 10.32369, 1, 100, -16.08045, 4], "2": ["Gain", 0, 0, 4, 4, 100, 30.43771, 4] }]],
    Bass_Amp_CS75B: [["tone", { "0": 1, "2": 20, "3": 0.13, "4": 1, "10": 1, "12": 780, "13": 0.3, "14": 1, "20": 1, "22": 14500, "23": 0.1, "24": 1, "30": 1, "32": 95, "33": 1.5, "34": 1, "40": 1, "42": 1600, "43": 1, "44": 1, "50": 1, "52": 3500, "53": 0.8, "54": 1, "61": 50, "62": 50, "64": 2.5, "65": 100 }, { "41": ["Mid", 1, -15, 0.4988128, 5, 15, -0.4988128, 4], "31": ["Bass", 1, -15, 0.4988128, 5, 15, -0.4988128, 4], "21": ["Treble", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "1": ["Bass", 0, -15, -15, 5, 15, 15, 4], "51": ["Treble", 1, -15, 0.4988128, 5, 15, -0.4988128, 4], "11": ["Mid", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["comp", { "0": -24, "1": 1.5, "2": 0.01, "3": 0.05 }, {}], ["color", { "52": 2e4, "55": 40, "0": 1, "1": 1, "2": 69, "3": 65, "60": 1, "61": 1, "62": 14e3, "63": 1, "64": -10 }, { "42": ["Gain", 0, 0, 0, 4, 100, 100, 4], "41": ["Gain", 0, 0, 1, 0, 100, -2.24309, 4] }]],
    Bass_Amp_EdenE300: [["color", { "52": 18e3, "55": 40, "0": 1, "1": 1, "3": 9, "60": 1, "61": 1, "62": 400, "64": -1, "42": 100 }, { "2": ["Gain", 0, 0, 0, 6, 100, 65.31987, 4], "41": ["Gain", 0, 0, 24, 0, 100, -12, 4], "40": ["Gain", 0, 0, -20, 4, 100, 24, 4] }], ["tone", { "0": 1, "2": 50, "3": 0.25, "4": 1, "12": 1e3, "13": 1, "20": 2, "22": 2e3, "23": 0.2, "24": 1, "30": 1, "32": 1e3, "33": 1.1, "40": 1, "42": 800, "43": 0.85, "44": 1, "50": 1, "52": 1e3, "53": 0.9, "61": 50, "62": 50, "65": 100 }, { "21": ["Treble", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "41": ["Mid", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "1": ["Bass", 0, -12, -12, 5, 12, 12, 4] }], ["tone", { "0": 1, "1": 6, "2": 44, "3": 0.6, "4": 1, "10": 1, "11": 2.5, "12": 18e3, "13": 0.3, "14": 1, "20": 2, "22": 8e3, "23": 1, "24": 1, "30": 1, "32": 45, "33": 0.5, "34": 1, "40": 1, "42": 520, "43": 0.6, "44": 1, "50": 1, "52": 7500, "53": 1.2, "54": 1, "61": 50, "62": 50, "65": 100 }, { "21": ["Enhance", 1, 0, 0, 6, 100, 0.7488114, 4], "31": ["Enhance", 1, 0, 0, 6, 100, 0.484179, 4], "64": ["Enhance", 1, 0, 0.1954704, 4, 100, 0.2982588, 4], "41": ["Enhance", 1, 0, 0, 7, 100, -0.7488114, 4], "51": ["Enhance", 1, 0, 0, 6, 100, 0.6062909, 4] }]],
    Bass_Amp_EdenWT550: [["color", { "52": 18e3, "55": 40, "0": 1, "1": 1, "3": 9, "60": 1, "61": 1, "62": 400, "64": -1, "42": 100 }, { "41": ["Gain", 0, 0, 24, 0, 100, -12, 4], "40": ["Gain", 0, 0, -20, 4, 100, 24, 4], "2": ["Gain", 0, 0, 0, 6, 100, 65.31987, 4] }], ["tone", { "0": 1, "2": 20, "3": 0.25, "4": 1, "12": 1e3, "13": 1, "20": 1, "22": 18e3, "23": 0.2, "24": 1, "30": 1, "33": 1.1, "34": 1, "40": 1, "43": 1, "44": 1, "50": 1, "53": 0.9, "54": 1, "61": 50, "62": 50, "65": 100 }, { "32": ["LoFreq", 2, 30, 1.477121, 4, 300, 2.477121, 4], "1": ["Bass", 0, -12, -12, 5, 12, 12, 4], "41": ["Mid", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "21": ["Treble", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "42": ["MidFreq", 2, 200, 2.30103, 4, 2e3, 3.30103, 4], "31": ["Lo", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "51": ["Hi", 1, -12, -0.8221721, 5, 12, 0.8221721, 4], "52": ["HiFreq", 2, 1.2, 3.079181, 4, 12, 4.079181, 4] }], ["tone", { "0": 1, "1": 6, "2": 44, "3": 0.6, "4": 1, "10": 1, "11": 2.5, "12": 18e3, "13": 0.3, "14": 1, "20": 2, "22": 8e3, "23": 1, "24": 1, "30": 1, "32": 45, "33": 0.5, "34": 1, "40": 1, "42": 520, "43": 0.6, "44": 1, "50": 1, "52": 7500, "53": 1.2, "54": 1, "61": 50, "62": 50, "65": 100 }, { "41": ["Enhance", 1, 0, 0, 7, 100, -0.7488114, 4], "64": ["Enhance", 1, 0, 0.1954704, 4, 100, 0.2982588, 4], "21": ["Enhance", 1, 0, 0, 6, 100, 0.7488114, 4], "51": ["Enhance", 1, 0, 0, 6, 100, 0.6062909, 4], "31": ["Enhance", 1, 0, 0, 6, 100, 0.484179, 4] }]],
    Bass_Amp_EdenWT800: [["color", { "52": 18e3, "55": 40, "0": 1, "1": 1, "3": 8, "60": 1, "61": 1, "62": 400, "64": -1, "42": 100 }, { "41": ["Gain", 0, 0, 24, 0, 100, -12, 4], "40": ["Gain", 0, 0, -20, 4, 100, 24, 4], "2": ["Gain", 0, 0, 0, 6, 100, 65.31987, 4] }], ["tone", { "0": 1, "2": 20, "3": 0.25, "4": 1, "12": 1e3, "13": 1, "20": 1, "22": 18e3, "23": 0.2, "24": 1, "30": 1, "33": 1.1, "34": 1, "40": 1, "43": 1, "44": 1, "50": 1, "53": 0.9, "54": 1, "61": 50, "62": 50, "65": 100 }, { "52": ["HiFreq", 2, 1.2, 3.079181, 4, 12, 4.079181, 4], "41": ["Mid", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "42": ["MidFreq", 2, 200, 2.30103, 4, 2e3, 3.30103, 4], "32": ["LoFreq", 2, 30, 1.477121, 4, 300, 2.477121, 4], "1": ["Bass", 0, -12, -12, 5, 12, 12, 4], "51": ["Hi", 1, -12, -0.8221721, 5, 12, 0.8221721, 4], "21": ["Treble", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "31": ["Lo", 1, -12, -0.7488114, 5, 12, 0.7488114, 4] }], ["tone", { "0": 1, "1": 6, "2": 44, "3": 0.6, "4": 1, "10": 1, "11": 2.5, "12": 18e3, "13": 0.3, "14": 1, "20": 2, "22": 8e3, "23": 1, "24": 1, "30": 1, "32": 45, "33": 0.5, "34": 1, "40": 1, "42": 520, "43": 0.6, "44": 1, "50": 1, "52": 7500, "53": 1.2, "54": 1, "61": 50, "62": 50, "65": 100 }, { "21": ["Enhance", 1, 0, 0, 6, 100, 0.7488114, 4], "64": ["Enhance", 1, 0, 0.1954704, 4, 100, 0.2982588, 4], "51": ["Enhance", 1, 0, 0, 6, 100, 0.6062909, 4], "31": ["Enhance", 1, 0, 0, 6, 100, 0.484179, 4], "41": ["Enhance", 1, 0, 0, 7, 100, -0.7488114, 4] }], ["comp", { "0": -26, "1": 1.8, "2": 0.07, "3": 0.15, "4": 2 }, {}]],
    Bass_Amp_HT100B: [["tone", { "0": 1, "1": 2, "2": 2794, "3": 0.15, "4": 1, "10": 1, "11": -18, "12": 420, "13": 0.17, "14": 1, "20": 1, "21": -6.7, "22": 20, "23": 0.24, "24": 1, "30": 1, "32": 20, "33": 0.2, "34": 1, "40": 1, "42": 660, "43": 0.88, "44": 1, "50": 2, "52": 821, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 12, "65": 100 }, { "51": ["Treble", 1, 0, -0.4988128, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0.2432821, 4], "41": ["Mid", 1, 0, -0.4988128, 4, 100, 0, 4] }], ["tube", { "15": 100, "17": 7 }, { "12": ["Gain", 1, 0, -0.6945336, 8, 100, 0.7474746, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.06473, 4], "13": ["Gain", 0, 0, 2.05357, 4, 100, 7.03124, 4], "16": ["Gain", 1, 0, 0, 2, 100, -0.709152, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "50": 1, "52": 15500, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": 2, "65": 100 }, { "51": ["Pres", 1, 0, -0.7488114, 5, 100, 0, 4] }], ["color", { "50": 1, "55": 20, "0": 1, "1": 1, "3": 29, "60": 1, "61": 1, "62": 14e3, "63": 1, "42": 100 }, { "41": ["Gain", 0, 0, 8.88, 6, 100, -10.02076, 4], "52": ["Gain", 0, 0, 2e4, 4, 100, 16974.24, 4], "64": ["Gain", 0, 0, 0, 2, 100, -10.07143, 4], "2": ["Gain", 0, 0, 3.9585, 7, 100, 14.79778, 4] }]],
    Bass_Amp_HT300B: [["tone", { "0": 1, "1": 7, "2": 35, "3": 0.25, "10": 1, "11": -9, "12": 496, "13": 0.7, "20": 1, "21": 8, "22": 14737, "23": 0.1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, { "14": ["LoShift", 0, 0, 0, 9, 1, 1, 9], "64": ["Gain", 1, 0, -0.6837722, 8, 100, 0.6837722, 4], "4": ["LoShift", 0, 0, 0, 9, 1, 1, 9], "24": ["HiShift", 0, 0, 0, 9, 1, 1, 9] }], ["tone", { "0": 1, "1": 16, "2": 26, "3": 1, "4": 1, "11": 1.5, "12": 780, "13": 0.6, "14": 1, "20": 1, "21": -15, "22": 16500, "23": 1, "30": 1, "32": 28, "33": 0.3, "34": 1, "40": 1, "44": 1, "50": 1, "52": 8823, "54": 1, "60": 4, "62": 50, "65": 100 }, { "53": ["Treble", 0, 0, 0.2, 4, 100, 0.1, 4], "42": ["MidFreq", 2, 0, 2.414973, 9, 1, 2.718004, 9, 2, 2.963696, 9, 3, 3.204119, 9, 4, 3.446818, 4], "61": ["Gain", 0, 0, 2.0202, 6, 100, 75.08418, 4], "41": ["Mid", 1, 0, -0.8741075, 4, 100, 0.7081498, 4], "64": ["Gain", 1, 0, 0.62699, 1, 100, -0.126182, 4], "43": ["MidFreq", 0, 0, 0.46397, 9, 1, 0.933, 9, 2, 0.866, 9, 2.99747, 1.20102, 9, 4, 0.79899, 4], "51": ["Treble", 1, 0, -0.8741075, 3, 100, 0.8741075, 4], "31": ["Bass", 1, 0, -0.4988128, 6, 100, 0.8741075, 4] }], ["color", { "52": 2e4, "55": 26, "0": 1, "1": 1, "61": 1, "62": 2e4, "64": -3, "42": 100 }, { "2": ["Gain", 0, 0, 5, 1, 100, 50.37037, 4], "40": ["Gain", 0, 0, -10, 8, 100, 10, 4], "41": ["Gain", 0, 0, 6.18569, 1, 100, -12.58424, 4] }]],
    Bass_Amp_HT400B: [["tone", { "0": 1, "2": 9397, "3": 0.15, "4": 1, "10": 1, "12": 395, "13": 0.3, "14": 1, "20": 1, "22": 45, "23": 0.24, "24": 1, "30": 1, "32": 62, "33": 0.6, "34": 1, "40": 1, "42": 660, "43": 0.68, "44": 1, "50": 1, "52": 12544, "53": 0.2, "54": 1, "61": 50, "62": 50, "65": 100 }, { "21": ["LoShift", 1, 0, 7745198e-10, 4, 1, 0.7298462, 4], "64": ["HiShift", 1, 0, 0.6018928, 4, 1, 0.3272883, 4], "11": ["LoShift", 1, 0, 0, 4, 1, -0.5473849, 4], "51": ["Treble", 1, 0, -0.7586824, 2, 100, 0.724317, 4], "1": ["HiShift", 0, 0, 0, 6, 1, 9, 4], "31": ["Bass", 1, 0, -0.7488114, 2, 100, 0.6690259, 4], "41": ["Mid", 1, 0, -0.7033909, 6, 100, 0.6524382, 4] }], ["tube", { "15": 100, "17": 7 }, { "12": ["Gain", 1, 0, -0.7103384, 8, 100, 0.7685269, 4], "16": ["Gain", 1, 0, 0, 2, 100, 1373699e-9, 4], "13": ["Gain", 0, 0, 2.05357, 4, 100, 7.03124, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.25587, 4] }], ["tone", { "2": 1e3, "3": 1, "10": 1, "11": -3.5, "12": 792, "13": 0.7, "14": 1, "22": 1e3, "23": 1, "30": 1, "31": 8, "32": 20, "33": 0.4, "34": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "52": 16490, "55": 40, "0": 1, "1": 1, "3": 19, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "2": ["Gain", 0, 0, 3.6815, 7, 100, 14.52078, 4], "41": ["Gain", 0, 0, -1.33867, 1, 100, -20.48236, 4] }]],
    Bass_Amp_LT25B: [["tone", { "1": 1.5, "2": 730, "3": 1, "4": 1, "10": 1, "11": 8, "12": 25, "13": 0.6, "14": 1, "20": 1, "21": -13, "22": 2e4, "23": 0.6, "24": 1, "31": 5.5, "32": 120, "33": 1, "40": 1, "41": -10, "42": 490, "43": 0.8, "50": 1, "51": 9.5, "52": 9e3, "53": 0.2, "61": 50, "62": 50, "65": 100 }, { "44": ["LoShift", 0, 0, 0, 9, 1, 1, 9], "64": ["Gain", 1, 0, -0.7488114, 8, 100, 0.7488114, 4], "54": ["HiShift", 0, 0, 0, 9, 1, 1, 9], "34": ["LoShift", 0, 0, 0, 9, 1, 1, 9] }], ["tone", { "0": 1, "2": 300, "3": 1, "10": 1, "12": 650, "13": 1, "20": 1, "22": 14500, "23": 1, "30": 1, "32": 30, "33": 0.25, "34": 1, "40": 1, "44": 1, "50": 1, "52": 9500, "53": 0.1, "54": 1, "60": 4, "62": 50, "63": 1, "65": 100 }, { "31": ["Bass", 1, 0, -0.7488114, 4, 100, 0.8221721, 4], "41": ["Mid", 1, 1, -0.9369042, 4, 100, 0.7488114, 4], "51": ["Treble", 1, 0, -0.7752214, 4, 100, 0.8182782, 4], "61": ["Gain", 0, 0, 0, 2, 100, 80.63973, 4], "64": ["Gain", 1, 0, 0.6940031, 0, 100, 0, 4], "42": ["MidFreq", 2, 0, 2.39794, 9, 1, 2.716003, 9, 2, 2.954242, 9, 3, 3.20412, 9, 4, 3.444544, 4], "43": ["MidFreq", 0, 0, 0.5, 9, 1, 1.1, 9, 2.00506, 0.95, 9, 3, 1.5, 9, 4, 0.933, 4] }], ["color", { "52": 18e3, "55": 160, "0": 1, "61": 1, "62": 8250, "64": 6, "42": 100 }, { "40": ["Gain", 0, 0, 0.32323, 8, 100, 10, 4], "41": ["Gain", 0, 0, 4.90584, 0, 100, -13.46492, 4], "2": ["Gain", 0, 0, 0, 4, 100, 50, 4] }]],
    Bass_Amp_LT85B: [["tone", { "0": 1, "2": 15175, "3": 0.15, "4": 1, "10": 1, "12": 304, "13": 0.4, "14": 1, "20": 1, "21": -5.7, "22": 20, "23": 0.24, "30": 1, "32": 45, "33": 0.6, "34": 1, "40": 1, "42": 296, "43": 1.2, "44": 1, "50": 1, "52": 3225, "53": 0.1, "54": 1, "61": 50, "62": 50, "64": -7, "65": 100 }, { "41": ["Mid", 1, 0, -0.6923326, 2, 100, 0.2543406, 4], "1": ["HiShift", 0, 0, -12, 6, 1, 0, 4], "51": ["Treble", 1, 0, -0.1007157, 4, 100, 0.8404288, 4], "11": ["Treble", 1, 0, 0, 4, 100, -0.6241626, 4], "31": ["Bass", 1, 0, -0.8317485, 4, 100, 0.1492871, 4] }], ["tube", { "15": 100, "17": 7 }, { "12": ["Gain", 1, 0, -0.06296999, 8, 100, 0.7685269, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.06473, 4], "13": ["Gain", 0, 0, 2.05357, 4, 100, 7.03124, 4], "16": ["Gain", 1, 0, 0.05789458, 2, 100, 0, 4] }], ["tone", { "2": 1e3, "3": 1, "10": 1, "11": -19.5, "12": 978, "13": 0.1, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["color", { "50": 1, "52": 2e4, "55": 20, "0": 1, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "2": ["Gain", 0, 0, 4.78953, 7, 100, 22, 4], "41": ["Gain", 0, 0, 10.93307, 5, 100, -11.2308, 4] }]],
    Bass_Amp_OrangeAD200B: [["tone", { "0": 1, "1": 12, "2": 20, "3": 0.4, "4": 1, "12": 1e3, "13": 1, "20": 1, "21": 14.5, "22": 11e3, "23": 0.1, "24": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["tube", { "15": 100, "17": 7 }, { "12": ["Gain", 1, 0, -0.2926449, 8, 100, 0.7685269, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.55052, 4], "13": ["Gain", 0, 0, 1.0975, 7, 100, 7.03124, 4], "16": ["Gain", 1, 0, -0.461499, 2, 100, -0.4587642, 4] }], ["tone", { "0": 1, "1": 14, "2": 20, "3": 0.16, "4": 1, "10": 1, "11": -22, "12": 420, "13": 0.17, "20": 1, "22": 2e4, "23": 0.24, "24": 1, "30": 1, "32": 20, "33": 0.18, "34": 1, "40": 1, "42": 460, "43": 1.3, "44": 1, "50": 1, "52": 12544, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Treble", 1, 0, -0.715435, 4, 100, 0, 4], "21": ["Gain", 1, 0, -0.4376587, 4, 100, -0.8252276, 4], "41": ["Mid", 1, 0, -0.8289037, 4, 100, 0, 4], "31": ["Bass", 1, 0, -0.8829107, 4, 100, 0, 4] }], ["color", { "52": 13e3, "55": 20, "0": 1, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 2, 4, 100, -16, 4], "2": ["Gain", 0, 0, 4.70077, 8, 100, 22, 4] }]],
    DI_Amp_BassDriver: [["tone", { "0": 1, "1": -12, "2": 90, "3": 1, "4": 1, "10": 1, "11": 9, "12": 666, "13": 0.5, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}], ["tube", { "17": 7 }, { "13": ["Gain", 0, 0, 6.78571, 4, 100, 7.03124, 4], "12": ["Gain", 1, 0, 8482235e-9, 8, 100, 0.7133928, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.06473, 4], "15": ["Blend", 0, 0, 0, 7, 100, 100, 4], "16": ["Gain", 1, 0, -0.6955363, 4, 100, -0.8609374, 4] }], ["tone", { "0": 1, "1": 12, "2": 90, "3": 1, "4": 1, "10": 1, "11": -9, "12": 888, "13": 0.5, "14": 1, "20": 1, "21": 5.5, "22": 2794, "23": 0.6, "30": 1, "32": 110, "33": 0.4, "34": 1, "40": 1, "42": 2900, "43": 0.6, "44": 1, "50": 2, "52": 3512, "53": 1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Pres", 1, 0, 0, 4, 100, 0.4990049, 4], "31": ["Bass", 1, 0, -0.6018928, 4, 100, 0.6018928, 4], "41": ["Treble", 1, 0, -0.6018928, 4, 100, 0.6018928, 4] }], ["color", { "50": 1, "52": 13e3, "55": 20, "1": 1, "2": 28, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Blend", 0, 0, 8, 2, 100, -3.96429, 4] }]],
    DI_Amp_MixerPre: [["tone", { "0": 1, "1": 8.5, "2": 2794, "3": 0.15, "10": 1, "11": -22, "12": 420, "13": 0.17, "20": 1, "21": -8.2, "22": 20, "23": 0.24, "32": 180, "33": 0.2, "34": 1, "40": 1, "42": 666, "44": 1, "50": 2, "52": 6500, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "31": ["Bass", 1, 0, -0.4988128, 4, 100, 0.4988128, 4], "51": ["Treble", 1, 0, -0.6592071, 4, 100, 0.2056718, 4], "43": ["Mid", 0, 0, 1.5, 1, 100, 0.5, 4], "41": ["Mid", 1, 0, -0.6451866, 4, 100, 0.2920542, 4] }], ["tube", { "17": 4 }, { "12": ["Gain", 1, 0, -0.5089288, 4, 100, -0.01183038, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.05805, 4], "13": ["Gain", 0, 0, 0, 4, 100, 10, 4], "16": ["Gain", 1, 0, 4241551e-9, 1, 100, -0.6116074, 4], "15": ["Gain", 0, 0, 0, 4, 100, 100, 4] }], ["color", { "50": 1, "55": 20, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 7.05989, 6, 100, -19.33791, 4], "52": ["Tone", 0, 0, 1500, 2, 100, 2e4, 4], "2": ["Gain", 0, 0, 11.16072, 7, 100, 22, 4] }]],
    DI_Amp_TubePre: [["tube", { "17": 5 }, { "13": ["Gain", 0, 0, 0, 7, 100, 4.99999, 4], "16": ["Gain", 1, 0, 4241551e-9, 6, 100, -0.8660716, 4], "15": ["Gain", 0, 0, 0, 7, 100, 100, 4], "12": ["Gain", 1, 0, -0.5089288, 8, 100, -0.01183038, 4], "14": ["Gain", 0, 0, 0, 8, 100, 0.05805, 4] }], ["tone", { "0": 1, "1": 8.5, "2": 2794, "3": 0.15, "10": 1, "11": -22, "12": 420, "13": 0.17, "20": 1, "21": -8.2, "22": 20, "23": 0.24, "32": 180, "33": 0.2, "34": 1, "40": 1, "44": 1, "50": 2, "52": 6500, "53": 0.1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "41": ["Mid", 1, 0, -0.6451866, 4, 100, 0.2920542, 4], "31": ["Bass", 1, 0, -0.6451866, 4, 100, 0.2920542, 4], "43": ["MidFreq", 0, 0, 0.6, 9, 1, 1, 9, 2, 1.4, 4], "51": ["Treble", 1, 0, -0.4988128, 4, 100, 0.4988128, 4], "42": ["MidFreq", 2, 0, 2.681241, 9, 1, 2.959041, 9, 2, 3.447158, 4] }], ["color", { "50": 1, "52": 2e4, "55": 30, "1": 1, "3": 29, "61": 1, "62": 14e3, "63": 1, "64": -10, "42": 100 }, { "41": ["Gain", 0, 0, 5.24395, 7, 100, -0.36648, 4], "2": ["Gain", 0, 0, 11.16072, 7, 100, 22, 4] }]],
    Bass_Pedal_BassAutoFilter: [["eq", { "0": 6, "1": -24, "2": 100, "3": 0.5, "5": 6, "6": 15, "7": 900, "8": 0.8, "9": 1, "10": 6, "11": -4, "12": 100, "13": 0.5, "14": 1 }, { "15": ["Sens", 1, 0, -0.9369042, 4, 100, 0.9369042, 4] }], ["meter", { "2": -36, "3": -12, "6": 0.05 }, { "0": ["Attack", 0, 10, 0.01, 4, 1e3, 1, 4], "1": ["Release", 0, 10, 0.01, 4, 1e3, 1, 4] }], ["eq", { "0": 6, "3": 1, "5": 6, "10": 6, "13": 3 }, { "12": ["$env0", 2, -36, 1.39794, 2, -12, 3.90309, 4], "2": ["$env0", 2, -36, 2.30103, 0, -12, 4, 4], "8": ["Res", 0, 0, 0.5, 8, 100, 5.15488, 4], "11": ["Res", 1, 0, 0.1087491, 7, 100, 0.8529417, 4], "15": ["Sens", 1, 0, 0.9369042, 4, 100, -0.9369042, 4], "7": ["$env0", 2, -36, 1.69897, 1, -12, 3.812913, 4], "4": ["FilterType", 0, 0, 1, 9, 0.75, 0, 9, 2, 0, 9], "1": ["Res", 1, 0, 0.2243362, 7, 100, 0.9369042, 4], "9": ["FilterType", 0, 0, 0, 9, 1e-3, 0, 9, 0.74789, 1, 9, 1.25, 0, 9, 2, 0, 9], "6": ["Res", 1, 0, 0.4376587, 7, 100, 0.8660419, 4], "14": ["FilterType", 0, 0, 0, 9, 1.75, 1, 9, 2, 1, 9] }], ["tone", { "0": 1, "1": 6, "2": 35, "3": 0.8, "4": 1, "10": 1, "11": -15, "12": 900, "13": 0.8, "14": 1, "20": 1, "21": 4, "22": 100, "23": 0.5, "24": 1, "30": 3, "33": 1, "40": 5, "50": 4, "53": 1, "61": 50, "62": 50, "65": 100 }, { "52": ["$env0", 2, -36, 1.39794, 2, -12, 3.90309, 4], "42": ["$env0", 2, -36, 1.69897, 1, -12, 3.812913, 4], "43": ["Res", 0, 0, 0.5, 8, 100, 2.52049, 4], "44": ["FilterType", 0, 0, 0, 9, 0.50158, 1, 9, 1.5, 0, 9, 2, 0, 9], "64": ["FilterType", 1, 0, 5397607e-9, 9, 0.75204, 0.1589932, 9, 1.72464, 0.1919411, 9, 2, 0.1919411, 4], "34": ["FilterType", 0, 0, 1, 9, 0.50158, 0, 9, 2, 0, 9], "32": ["$env0", 2, -36, 2.30103, 0, -12, 4, 4], "54": ["FilterType", 0, 0, 0, 9, 1.75362, 1, 9, 2, 1, 9] }]],
    Bass_Pedal_BassChorus: [["eq", { "0": 4, "1": -20, "2": 120, "3": 1, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, {}], ["mod", { "0": 7 }, { "9": ["Rate", 0, 0.1, 0.1, 4, 10, 10, 4], "10": ["Depth", 0, 0, 9.69529, 8, 100, 100, 4], "1": ["Mix", 0, 0, 19.97783, 4, 100, 100, 4], "16": ["Mix", 1, 0, 0, 1, 100, -9390474e-9, 4] }], ["eq", { "0": 4, "1": 20, "2": 120, "3": 0.5, "4": 1, "5": 6, "6": -1.5, "7": 677, "8": 1, "9": 1, "11": -6.5, "12": 12105, "13": 1, "15": 1 }, {}]],
    Bass_Pedal_BassDistortion: [["eq", { "0": 6, "2": 95, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1, "15": 24 }, { "1": ["Filter", 1, 0, -0.8741075, 4, 100, 0.8741075, 4] }], ["tone", { "0": 1, "1": 3, "2": 20, "3": 1, "10": 1, "11": -18, "12": 47, "13": 0.6, "14": 1, "20": 3, "21": 3, "22": 12105, "23": 1, "24": 1, "32": 462, "33": 1, "34": 1, "40": 1, "41": 12, "42": 47, "43": 0.5, "44": 1, "50": 2, "52": 1502, "53": 0.1, "54": 1, "60": 2, "62": 100, "65": 100 }, { "64": ["Gain", 1, 0, -0.9108749, 8, 100, -0.7761279, 4], "31": ["Tone", 1, 0, 0.1956205, 7, 100, -0.7283754, 4], "61": ["Gain", 0, 0, 50.74102, 6, 100, 100, 4], "51": ["Tone", 1, 0, -0.7897239, 1, 100, 0.5577732, 4] }], ["eq", { "0": 6, "2": 95, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["Filter", 1, 0, 0.8221721, 4, 100, -0.8221721, 4] }]],
    Bass_Pedal_BassEnbig: [["stereo", { "11": -48, "15": -48, "5": 2, "6": -8.5, "7": 45, "8": 0.6 }, { "3": ["Mix", 1, 0, -0.9968377, 0, 100, -0.2920542, 4], "2": ["Mix", 1, 0, 0, 8, 100, -0.7488114, 4], "14": ["Rate", 0, 0, 0.03, 8, 100, 0.04, 4], "12": ["Depth", 1, 0, -0.9960189, 4, 100, -0.6846154, 4], "10": ["Rate", 0, 0, 0.03, 7, 100, 0.05, 4], "16": ["Depth", 1, 0, -0.9960189, 4, 100, -0.6837722, 4] }]],
    Bass_Pedal_BassEQ8: [["eq", { "0": 6, "2": 1100, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["1100", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["1100", 1, -15, 0.3690427, 4, 15, -0.3690427, 4] }], ["eq", { "0": 6, "2": 2700, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["2700", 1, -15, 0.3690427, 4, 15, -0.3690427, 4], "1": ["2700", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["eq", { "0": 6, "2": 6800, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["6800", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["6800", 1, -15, 0.3690427, 4, 15, -0.3690427, 4] }], ["eq", { "0": 6, "2": 16e3, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["16000", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["16000", 1, -15, 0.3690427, 4, 15, -0.3690427, 4] }], ["eq", { "0": 6, "2": 30, "3": 0.5, "4": 1, "5": 6, "7": 200, "8": 0.5, "10": 6, "12": 400, "13": 0.5 }, { "15": ["30", 1, -15, 0.3690427, 4, 15, -0.3690427, 4], "1": ["30", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["eq", { "0": 6, "2": 75, "3": 0.5, "4": 1, "5": 6, "7": 1600, "8": 0.5, "10": 6, "12": 3200, "13": 0.5 }, { "15": ["75", 1, -15, 0.3690427, 4, 15, -0.3690427, 4], "1": ["75", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["eq", { "0": 6, "2": 185, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["185", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["185", 1, -15, 0.3690427, 4, 15, -0.3690427, 4] }], ["eq", { "0": 6, "2": 460, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["460", 1, -15, 0.3690427, 4, 15, -0.3690427, 4], "1": ["460", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }]],
    Bass_Pedal_BassFilterDelay: [["echo", { "3": 0.2, "4": 1e4, "5": 0.2, "8": 0.1, "9": 2 }, { "7": ["Feedback", 0, 0, 0, 7, 100, 89, 4], "0": ["Mix", 0, 0, 100, 8, 100, 29.08587, 4], "6": ["Time", 0, 10, 10, 4, 1e3, 1e3, 4], "2": ["Filter", 2, 0, 1.30103, 3, 100, 3, 4], "1": ["Mix", 0, 0, 0, 0, 100, 100, 4] }]],
    Bass_Pedal_BassFilterEcho: [["echo", { "3": 0.8, "4": 1e4, "5": 0.2, "8": 0.9, "9": 1 }, { "1": ["Mix", 0, 0, 19.66759, 0, 100, 100, 4], "6": ["Time", 0, 10, 10, 4, 1e3, 1e3, 4], "7": ["Feedback", 0, 0, 0, 7, 100, 95, 4], "2": ["Filter", 2, 0, 1.653212, 2, 100, 3, 4], "0": ["Mix", 0, 0, 100, 8, 100, 39.61219, 4] }]],
    Bass_Pedal_BassFlanger: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "8": 0.5, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "7": ["Filter", 2, 0, 2, 9, 50, 4, 9, 100, 4, 4], "6": ["Filter", 1, 0, -0.9369042, 0, 50, 0, 8, 100, -0.9369042, 4] }], ["mod", { "7": 0.3, "19": 50 }, { "0": ["Filter", 0, 0, 2, 4, 100, 0.5, 4], "10": ["Depth", 0, 0, 10.1913, 7, 100, 100, 4], "9": ["Rate", 0, 0, 0.1, 8, 100, 9.9763, 4], "1": ["Mix", 0, 0, 10, 2, 100, 100, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "8": 0.5, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "6": ["Filter", 1, 0, 0.9369042, 0, 50, 0, 8, 100, 0.9369042, 4], "7": ["Filter", 2, 0, 2, 9, 50, 4, 9, 100, 4, 4] }]],
    Bass_Pedal_BassFuzz: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Filter", 1, 0, 0.9, 1, 41.21532, 0.8758259, 7, 100, 0.9369042, 4] }], ["tone", { "0": 1, "1": -29.5, "2": 20, "3": 0.9, "4": 1, "10": 1, "11": 10, "13": 0.8, "14": 1, "22": 1e3, "23": 1, "30": 1, "31": 8.5, "32": 100, "33": 1, "34": 1, "40": 1, "41": -9, "43": 0.7, "44": 1, "50": 1, "52": 3200, "53": 0.1, "54": 1, "60": 4, "62": 26, "63": 19, "65": 95 }, { "61": ["Gain", 0, 0, 44.87535, 4, 100, 100, 4], "42": ["Filter", 2, 0, 1.69897, 6, 100, 2.90309, 4], "64": ["Gain", 1, 0, -0.5272626, 6, 100, -0.07210571, 4], "12": ["Filter", 2, 0, 1.69897, 6, 100, 2.90309, 4] }], ["color", { "50": 1, "55": 30, "0": 1, "2": 6, "3": 7, "60": 1, "61": 1, "64": -12, "42": 100 }, { "41": ["Tone", 0, 0, -9.33297, 8, 100, -13.33601, 4], "62": ["Tone", 0, 0, 1459.003, 7, 100, 2e4, 4], "52": ["Tone", 0, 0, 1500, 7, 100, 2e4, 4] }]],
    Bass_Pedal_BassOverdrive: [["eq", { "0": 6, "2": 65, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["Filter", 1, 0, 0.9369042, 4, 100, -0.9, 4] }], ["tone", { "0": 1, "1": -24, "2": 65, "3": 0.5, "4": 1, "10": 1, "11": 12, "12": 666, "13": 0.4, "14": 1, "20": 1, "22": 9500, "23": 0.5, "24": 1, "30": 1, "32": 90, "33": 0.8, "34": 1, "40": 1, "41": -10.5, "42": 666, "43": 0.5, "44": 1, "50": 1, "52": 18e3, "53": 0.1, "54": 1, "60": 1, "63": 7 }, { "65": ["Blend", 0, 0, 10.80332, 4, 100, 100, 4], "64": ["Blend", 1, 0, -0.2466401, 1, 100, -0.6208287, 4], "61": ["Gain", 0, 0, 20, 4, 100, 90.74074, 4], "21": ["Tone", 1, 0, 0.4988128, 0, 100, 0, 4], "51": ["Tone", 1, 0, -0.9369042, 1, 100, 0, 4] }], ["eq", { "0": 6, "2": 65, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["Filter", 1, 0, -0.9205672, 5, 100, 0.6991753, 4] }]],
    Bass_Pedal_BassPhase: [["sweep", { "0": 21, "1": 160, "2": 5, "5": 1, "8": 4e3, "10": 5, "12": 21, "13": 325, "14": 5, "17": 1, "20": 6e3, "22": 5, "24": 21, "25": 875, "26": 5, "29": 1, "32": 9e3, "34": 5 }, { "7": ["Rate", 0, 1, 8e3, 0, 100, 100, 4], "35": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "16": ["Mix", 1, 0, 0, 4, 100, -0.9683772, 4], "4": ["Mix", 0, 0, 0, 4, 100, -30, 4], "23": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "15": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "21": ["Mix", 1, 0, 0, 4, 100, -0.9683772, 4], "27": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "3": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "11": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "33": ["Mix", 1, 0, 0, 4, 100, -0.9683772, 4], "28": ["Mix", 1, 0, 0, 4, 100, -0.9683772, 4], "19": ["Rate", 0, 1, 8e3, 0, 100, 100, 4], "31": ["Rate", 0, 1, 8e3, 0, 100, 100, 4], "9": ["Mix", 1, 0, 0, 4, 100, -0.9683772, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Depth", 1, 0, -0.4335299, 8, 100, -0.825778, 4] }]],
    Bass_Pedal_BassSubOctave: [["voice", { "5": 1, "6": -1200, "9": 6, "10": 9, "12": 0.8, "19": 1e3, "20": 1 }, { "11": ["Tone", 2, 0, 1.812913, 6, 100, 2.863357, 4], "3": ["Mix", 1, 0, -0.1586049, 7, 100, -0.9999841, 4], "4": ["Mix", 1, 0, -0.8741075, 1, 100, 0.2056718, 4], "8": ["Tone", 1, 0, 0.2920542, 2, 100, 0, 4] }]],
    Bass_Pedal_BassWah: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": 12, "7": 1100, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, -6, 4, 100, 12, 4] }], ["meter", { "2": -36, "3": -12 }, { "1": ["Speed", 0, 0, 0.9, 2, 500, 0, 4], "0": ["Speed", 0, 0, 0.5, 2, 500, 0.01, 4], "6": ["Speed", 0, 0, 0.3, 1, 500, 0, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": -12, "7": 1100, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, 6, 4, 100, -12, 4] }], ["tone", { "0": 5, "10": 5, "11": 14, "20": 3, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "40": 5, "41": 7.5, "42": 1e3, "43": 0.1, "52": 1e3, "53": 1, "60": 4, "61": 1, "62": 50, "63": 5, "65": 100 }, { "2": ["$env0", 2, -36, 2.18327, 1, -12, 2.87017, 4], "3": ["$env0", 0, -36, 4.2, 7, -12, 3.5, 4], "14": ["Auto", 0, 0, 1, 9, 1, 0, 9], "4": ["Auto", 0, 0, 0, 9, 1, 1, 9], "12": ["Pedal", 2, 0, 2.18327, 2, 100, 2.87017, 4], "13": ["Pedal", 0, 0, 4.2, 1, 100, 3.5, 4], "64": ["$env0", 1, -36, 0.8004737, 6, -12, 0.8741075, 4] }]],
    Bass_Pedal_EdenWTDI: [["color", { "52": 18e3, "55": 40, "0": 1, "1": 1, "3": 8, "60": 1, "61": 1, "62": 400, "64": -1, "42": 100 }, { "41": ["Gain", 0, 0, 24, 0, 100, -12, 4], "2": ["Gain", 0, 0, 0, 6, 100, 65.31987, 4], "40": ["Gain", 0, 0, -24, 4, 100, 24, 4] }], ["tone", { "0": 1, "2": 20, "3": 0.25, "4": 1, "13": 1, "20": 1, "22": 18e3, "23": 0.2, "24": 1, "30": 1, "32": 1e3, "33": 1.1, "34": 1, "40": 1, "42": 1e3, "43": 1, "44": 1, "50": 1, "52": 1e3, "53": 0.9, "54": 1, "61": 50, "62": 50, "65": 100 }, { "31": ["LoShift", 1, 0, 0, 4, 1, 0.6451866, 4], "1": ["Bass", 0, -12, -12, 5, 12, 12, 4], "41": ["Mid", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "12": ["MidShift", 2, 0, 2.740363, 4, 1, 3.342423, 4], "21": ["Treble", 1, -12, -0.7488114, 5, 12, 0.7488114, 4] }], ["tone", { "0": 1, "1": 6, "2": 44, "3": 0.6, "4": 1, "10": 1, "11": 2.5, "12": 18e3, "13": 0.3, "14": 1, "20": 2, "22": 8e3, "23": 1, "24": 1, "30": 1, "32": 45, "33": 0.5, "34": 1, "40": 1, "42": 520, "43": 0.6, "44": 1, "50": 1, "52": 7500, "53": 1.2, "54": 1, "61": 50, "62": 50, "65": 100 }, { "51": ["Enhance", 1, 0, 0, 6, 100, 0.6062909, 4], "21": ["Enhance", 1, 0, 0, 6, 100, 0.7488114, 4], "31": ["Enhance", 1, 0, 0, 6, 100, 0.484179, 4], "41": ["Enhance", 1, 0, 0, 7, 100, -0.7488114, 4], "64": ["Enhance", 1, 0, 0.1954704, 4, 100, 0.2982588, 4] }], ["comp", { "2": 0.07, "3": 0.15 }, { "0": ["Compression", 0, 0, -10, 3, 100, -34, 4], "4": ["Compression", 1, 0, 0, 8, 100, 0.6045346, 4], "1": ["Compression", 0, 0, 1, 7, 100, 20, 4] }]],
    Bass_Pedal_MBComp: [["eq", { "0": 6, "1": 12, "2": 110, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Compress", 1, 0, -0.7488114, 6, 100, 0.7488114, 4] }], ["meter", { "1": 0.1, "2": -36 }, { "0": ["Rate", 0, 0, 0, 8, 100, 0.5, 4] }], ["eq", { "0": 6, "1": -12, "2": 110, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "11": 12, "12": 560, "13": 1, "14": 1 }, {}], ["meter", { "1": 0.1, "2": -36 }, { "0": ["Rate", 0, 0, 0, 4, 100, 0.5, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "11": -12, "12": 560, "13": 1, "14": 1 }, { "15": ["Compress", 1, 0, 0.7488114, 6, 100, -0.6268186, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "30": 1, "32": 280, "33": 0.2, "34": 1, "40": 1, "41": -2, "42": 295, "43": 0.6, "44": 1, "50": 1, "52": 310, "53": 0.2, "54": 1, "61": 50, "62": 50, "65": 100 }, { "64": ["Compress", 1, 0, 0, 7, 100, 0.6451866, 4], "51": ["$env1", 1, -36, 0, 7, 0, -0.7488114, 4], "31": ["$env0", 1, -36, 0, 6, 0, -0.7488114, 4] }]],
    Pedal_80sFlanger: [["mod", { "0": 0.8, "7": -0.9, "19": 50, "16": 2 }, { "10": ["Depth", 0, 0, 36.7538, 7, 100, 100, 4], "9": ["Rate", 0, 0, 0.1, 8, 100, 9.9763, 4], "1": ["Mix", 0, 0, 8.88393, 2, 100, 73.4375, 4] }], ["color", { "52": 18e3, "55": 40, "0": 1, "2": 15, "3": 9, "61": 1, "62": 1e3, "41": -4, "42": 100 }, {}]],
    Pedal_AcousticEmulator: [["comp", { "0": -18, "1": 1.2, "2": 0.2, "3": 0.15, "4": 5 }, {}], ["tone", { "0": 1, "3": 1, "4": 1, "10": 1, "11": -10, "12": 1502, "13": 0.7, "14": 1, "20": 1, "21": -7, "22": 4517, "23": 1.2, "24": 1, "30": 1, "32": 79, "33": 1, "34": 1, "40": 1, "41": -10, "42": 20, "43": 0.6, "44": 1, "50": 1, "52": 9828, "53": 0.3, "54": 1, "61": 50, "62": 50, "65": 100 }, { "2": ["MidShift", 2, 50, 1.69897, 4, 5e3, 3.69897, 4], "1": ["Mid", 0, 1, -45, 4, 100, -10, 4], "51": ["Tone", 1, 0, -0.8221721, 3, 100, 0.8221721, 4], "31": ["Body", 1, 0, -0.7488114, 3, 100, 0.7488114, 4], "64": ["Mid", 1, 1, 0.6018928, 4, 100, 0, 4] }], ["spring", { "0": 0.1, "1": 4.2, "2": 4, "4": -18, "5": 3e-3 }, {}], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "20": 1, "21": -12, "22": 2e4, "23": 0.3, "24": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, {}]],
    Pedal_AmpEQ: [["tone", { "0": 1, "3": 0.3, "4": 1, "10": 1, "13": 1, "14": 1, "20": 1, "23": 0.1, "24": 1, "30": 1, "32": 8900, "33": 0.8, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "64": 1, "65": 100 }, { "22": ["TrebleFreq", 2, 0, 4.217484, 4, 1, 4.30103, 4], "11": ["Mid", 1, 0, -0.6451866, 1, 100, -0.1087491, 4], "21": ["Treble", 1, 0, -0.6091231, 1, 100, 0.05063985, 4], "2": ["BassFreq", 2, 0, 1.30103, 4, 1, 2.041393, 4], "12": ["MidShift", 2, 0, 2.447158, 4, 0.9967, 2.643453, 4, 2, 2.823474, 4], "1": ["Bass", 0, 0, -18, 1, 100, 0, 4] }]],
    Pedal_AmpTrem: [["color", { "52": 18e3, "55": 40, "0": 1, "2": 18, "60": 1, "61": 1, "62": 260, "64": 1, "42": 100 }, {}], ["trem", { "4": 100, "9": -4 }, { "1": ["Depth", 0, 0, 10, 1, 100, 100, 4], "2": ["Speed", 0, 1, 0.5, 7, 100, 12, 4] }]],
    Pedal_AmpVibe: [["color", { "50": 1, "52": 18e3, "55": 40, "0": 1, "60": 1, "61": 1, "62": 1e3, "30": 1, "42": 100 }, {}], ["mod", { "0": 5, "19": 50, "1": 100 }, { "9": ["Speed", 0, 0, 1, 7, 100, 10, 4], "10": ["Mix", 0, 0, 10, 7, 100, 100, 4] }]],
    Pedal_AnalogueDelay: [["echo", { "2": 120, "3": 0.2, "4": 1e4, "5": 0.2, "8": 0.2, "9": 2 }, { "6": ["Time", 0, 10, 10, 4, 1e3, 1e3, 4], "7": ["Feedback", 0, 0, 0, 4, 100, 90, 4], "1": ["Mix", 0, 0, 0, 1, 100, 100, 4], "0": ["Mix", 0, 0, 100, 7, 100, 10, 4] }]],
    Pedal_AutoFilter: [["eq", { "0": 6, "1": -24, "2": 100, "3": 0.5, "5": 6, "6": 20, "7": 900, "8": 0.8, "9": 1, "10": 6, "11": 20, "12": 5e3, "13": 0.5, "14": 1 }, { "15": ["Sens", 1, 0, -0.9369042, 4, 100, 0.9369042, 4] }], ["meter", { "2": -36, "3": -12 }, { "1": ["Release", 0, 10, 0.01, 4, 1e3, 1, 4], "0": ["Attack", 0, 10, 0.01, 4, 1e3, 1, 4] }], ["tone", { "0": 1, "1": 6, "2": 35, "3": 0.8, "4": 1, "10": 1, "11": -20, "12": 900, "13": 0.8, "14": 1, "20": 1, "21": -20, "22": 5e3, "23": 0.5, "24": 1, "30": 3, "33": 1, "40": 5, "50": 4, "53": 1, "61": 50, "62": 50, "65": 100 }, { "52": ["$env0", 2, -36, 2, 6, -12, 3.544068, 4], "43": ["Res", 0, 0, 0.5, 7, 100, 3.2, 4], "44": ["FilterType", 0, 0, 0, 9, 0.75713, 1, 9, 1.24868, 0, 9, 2, 0, 9], "54": ["FilterType", 0, 0, 0, 9, 1.50158, 1, 9, 2, 1, 9], "42": ["$env0", 2, -36, 2.176091, 1, -12, 3.812913, 4], "64": ["Sens", 1, 0, 0.9369042, 4, 100, -0.9369042, 4], "34": ["FilterType", 0, 0, 1, 9, 0.50158, 0, 9, 2, 0, 9], "32": ["$env0", 2, -36, 2, 1, -12, 4, 4] }], ["eq", { "0": 6, "3": 1, "5": 6, "10": 6, "13": 3 }, { "6": ["Res", 1, 0, 0.4376587, 7, 100, 0.9369042, 4], "2": ["$env0", 2, -36, 2, 1, -12, 4, 4], "4": ["FilterType", 0, 0, 1, 9, 0.49868, 0, 9, 2, 0, 9], "8": ["Res", 0, 0, 0.5, 4, 100, 0.65, 4], "14": ["FilterType", 0, 0, 0, 9, 1.75, 1, 9, 2, 1, 9], "12": ["$env0", 2, -36, 2.30103, 6, -12, 3.544068, 4], "15": ["Res", 1, 0, 0, 7, 100, -0.3690427, 4], "1": ["Res", 1, 0, 0.06371515, 7, 100, 0.8863701, 4], "11": ["Res", 1, 0, 0.1087491, 8, 100, 0.8340451, 4], "9": ["FilterType", 0, 0, 0, 9, 1e-3, 0, 9, 0.75, 1, 9, 1.25, 0, 9, 2, 0, 9], "7": ["$env0", 2, -36, 2, 1, -12, 3.544068, 4] }]],
    Pedal_AutoVibe: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, -18, 4, 100, 6, 4] }], ["meter", { "2": -36, "3": -12, "6": 0.26 }, { "1": ["Release", 0, 0, 0.99286, 4, 100, 0, 4], "0": ["Attack", 0, 0, 1.9509, 4, 100, 0, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, 18, 4, 100, -6, 4] }], ["mod", { "0": 40, "18": 100, "22": 180, "16": -1.5 }, { "10": ["Mix", 0, 0, 1, 8, 100, 84.15178, 4], "9": ["$env0", 0, -36, 0, 9, -35.998, 0, 6, -12, 20, 4], "1": ["Mix", 0, 0, 0, 4, 100, 100, 4] }]],
    Pedal_BakedRotatoe: [["mod", { "0": 0.9, "7": -0.5, "18": 100, "19": 49, "16": 6 }, { "10": ["Balance", 0, 0, 10, 4, 100, 100, 4], "9": ["Rate", 0, 0, 0.81, 7, 100, 6.8, 4], "1": ["Mix", 0, 0, 0, 2, 100, 50.97561, 4] }], ["trem", {}, { "2": ["Rate", 0, 0, 0.8, 7, 100, 5.7, 4], "1": ["Mix", 0, 0, 0, 2, 100, 66.36011, 4] }]],
    Pedal_BassEmulator: [["voice", { "5": 1, "6": -1200, "9": 2, "12": 1, "19": 1e3, "20": 1, "4": -96 }, { "11": ["Tone", 2, 0, 2, 4, 100, 3.255272, 4], "10": ["Body", 1, 0, -0.3690427, 4, 100, 0.4988128, 4] }]],
    Pedal_BitCruncher: [["color", { "52": 18e3, "55": 40, "0": 1, "2": 66, "3": 6, "61": 2, "62": 7960, "64": 9, "30": 1, "40": 10, "41": -14 }, { "32": ["Release", 0, 0, 0, 9, 1, 1, 9, 1.92, 2, 9, 3, 3, 9, 4, 4, 9, 5, 5, 9, 6, 6, 9, 7, 7, 9, 8, 8, 9, 9, 9, 9, 10, 10, 9, 11, 11, 9, 12, 12, 9, 13, 13, 9, 14, 14, 9, 15, 15, 9, 16, 16, 9, 17, 17, 9, 18, 18, 9, 19, 19, 9, 20, 20, 9, 21, 21, 9, 22, 22, 9, 23, 23, 9, 24, 24, 9, 25, 25, 9, 26, 26, 9, 27, 27, 9, 28, 28, 9, 29, 29, 9, 30, 30, 9, 31, 31, 9, 32, 32, 9], "4": ["Sens", 0, 1, 39.7561, 1, 100, 0, 4], "42": ["Mix", 0, 0, 0, 4, 100, 100, 4], "31": ["FilterType", 0, 2, 15, 9, 3, 14, 9, 4, 13, 9, 4.999528, 12, 9, 6, 11, 9, 7, 10, 9, 8, 9, 9], "33": ["Attack", 0, 0, 100, 7, 100, 0, 4] }]],
    Pedal_BobFilter: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": 12, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, -14, 4, 100, 4, 4] }], ["meter", { "2": -36, "3": -12, "6": 0.2 }, { "1": ["Release", 0, 10, 1e-3, 4, 1e3, 1, 4], "0": ["Attack", 0, 10, 1e-3, 4, 250, 0.25, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": -12, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 1, 0, 0.8004737, 4, 100, -0.3690427, 4] }], ["tone", { "0": 3, "3": 1, "10": 5, "13": 0.1, "20": 4, "23": 1, "30": 1, "33": 5, "42": 1e3, "43": 1, "50": 1, "51": 15, "53": 5, "60": 4, "61": 1, "62": 50, "63": 5 }, { "65": ["Mix", 0, 0, 1, 1, 100, 100, 4], "64": ["Filter", 1, 0, -6714719e-9, 9, 0.73927, 0.9369042, 9, 1.24752, 0.9369042, 9, 1.25072, -4524674e-9, 9, 2, -189668e-8, 4], "32": ["$env0", 2, -36, 1.30103, 2, -12, 3.812913, 4], "24": ["Filter", 0, 0, 0, 9, 1.50055, 1, 9, 2, 1, 9], "12": ["$env0", 2, -36, 1.30103, 2, -12, 3.126173, 4], "52": ["$env0", 2, -36, 1.30103, 6, -12, 3.685268, 4], "14": ["Filter", 0, 0, 0, 9, 0.63806, 1, 9, 1.37514, 0, 9, 1.999, 0, 9, 2, 0, 9], "22": ["$env0", 2, -36, 1.30103, 6, -12, 3.685268, 4], "34": ["Filter", 0, 0, 1, 9, 0.49945, 0, 9, 2, 0, 9], "2": ["$env0", 2, -36, 1.30103, 2, -12, 3.812913, 4], "54": ["Filter", 0, 0, 0, 9, 1.50275, 1, 9, 2, 1, 9], "4": ["Filter", 0, 0, 1, 9, 0.49945, 0, 9, 2, 0, 9], "31": ["?Res", 1, 0, 0.2920542, 4, 100, 0.8741075, 4], "13": ["?Res", 0, 0, 1.99198, 7, 100, 20, 4], "51": ["?Res", 1, 0, 0.2940564, 4, 100, 0.8415107, 4] }]],
    Pedal_BuzzOne: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1, "15": 14 }, {}], ["tone", { "0": 1, "1": -40, "2": 20, "3": 0.9, "4": 1, "10": 1, "11": 6, "12": 720, "13": 1.6, "14": 1, "22": 1e3, "23": 1, "30": 1, "31": 6, "32": 100, "33": 1, "34": 1, "40": 1, "41": 6, "42": 800, "43": 1, "50": 1, "52": 3200, "53": 1, "54": 1, "60": 3, "62": 50, "63": 10, "65": 100 }, { "61": ["Gain", 0, 0, 0, 4, 100, 100, 4], "64": ["Gain", 1, 0, 0, 4, 100, -0.04659703, 4] }], ["color", { "50": 1, "52": 12e3, "55": 40, "0": 1, "2": 18, "3": 59, "61": 1, "62": 910, "63": 4, "64": 2, "42": 100 }, { "4": ["Tone", 0, 0, 50.59432, 4, 100, 0, 4], "41": ["Tone", 0, 0, -10, 4, 100, -14, 4] }]],
    Pedal_BuzzToo: [["color", { "52": 18e3, "55": 40, "0": 1, "1": 9, "3": 75, "61": 1, "62": 1e3, "40": 15, "42": 100 }, { "41": ["Gain", 0, 0, -124e-5, 4, 100, 9.89962, 4], "2": ["Gain", 0, 0, 0, 4, 100, 75.72816, 4] }], ["tone", { "2": 1e3, "3": 1, "12": 1e3, "13": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "60": 4, "61": 20, "62": 50, "63": 31, "65": 100 }, { "64": ["Gain", 1, 0, 0.3326418, 1, 100, -0.1285289, 4] }], ["color", { "50": 1, "1": 9, "2": 62, "60": 1, "61": 1, "62": 1300, "63": 5, "42": 100 }, { "52": ["Tone", 0, 0, 1059.029, 1, 100, 12374.56, 4], "64": ["Tone", 0, 0, -2.87379, 7, 50.25316, -8.58999, 1, 100, 1.5534, 4], "55": ["Tone", 0, 0, 20, 7, 100, 240, 4], "41": ["Tone", 0, 0, -19.5, 7, 100, -23.5, 4] }]],
    Pedal_CaptFuzzle: [["tone", { "0": 1, "1": -6, "2": 80, "3": 0.6, "4": 1, "10": 3, "12": 5500, "13": 1, "14": 1, "20": 2, "22": 20, "23": 1, "24": 1, "32": 450, "33": 1, "34": 1, "42": 1e3, "43": 1, "50": 2, "52": 2500, "53": 1, "54": 1, "60": 3, "62": 10, "65": 100 }, { "21": ["Gain", 1, 0, 0, 9, 100, 0, 8, 150, 0.9369042, 4], "31": ["Tone", 1, 0, 0.5080704, 6, 100, -0.4988128, 4], "64": ["Gain", 1, 0, -0.1276907, 0, 99.9472, -0.5721677, 1, 150, -0.5705037, 4], "63": ["Gain", 0, 0, 6.02679, 6, 100, 75, 0, 150, 74.77679, 4], "61": ["Gain", 0, 0, 10.12658, 8, 100, 90, 4, 150, 90.18987, 4], "51": ["Tone", 1, 0, -0.4988128, 2, 100, 0.4988128, 4] }]],
    Pedal_Chorus: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": -1.5, "7": 666, "8": 1, "9": 1, "11": -6.5, "12": 12105, "13": 1, "15": 1 }, {}], ["mod", { "0": 12 }, { "1": ["Mix", 0, 0, 1, 7, 100, 55.13393, 4], "10": ["Depth", 0, 0, 10, 5, 100, 100, 4], "9": ["Rate", 0, 0.1, 0.1, 8, 10, 10, 4], "16": ["Mix", 1, 0, 0, 1, 100, 0.1696073, 4] }]],
    Pedal_Chorus20: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": -0.5, "7": 677, "8": 1, "11": -6.5, "12": 12105, "13": 1, "15": 1 }, {}], ["mod", { "0": 13 }, { "9": ["Rate", 0, 0.1, 0.1, 8, 10, 10, 4], "1": ["Mix", 0, 0, 5.02247, 2, 100, 62.94643, 4], "10": ["Depth", 0, 0, 10, 6, 100, 100, 4] }], ["mod", { "0": 17 }, { "10": ["Depth", 0, 0, 10, 7, 100, 100, 4], "16": ["Mix", 1, 0, 8646601e-9, 0, 100, 0.1024792, 4], "9": ["Rate", 0, 0.1, 0.1, 8, 10, 10, 4], "1": ["Mix", 0, 0, 19.97783, 2, 100, 62.94643, 4] }]],
    Pedal_ClassicFlanger: [["mod", { "0": 2, "7": -0.8, "19": 50, "16": 2 }, { "9": ["Rate", 0, 0, 0.1, 8, 100, 9.9763, 4], "10": ["Depth", 0, 0, 10.1913, 7, 100, 100, 4], "1": ["Mix", 0, 0, 10, 2, 100, 100, 4] }], ["color", { "52": 18e3, "55": 40, "0": 1, "2": 15, "3": 9, "61": 1, "62": 1e3, "41": -2.5, "42": 100 }, {}]],
    Pedal_Compression: [["comp", {}, { "2": ["Attack", 0, 1, 1e-3, 4, 100, 0.1, 4], "1": ["Comp", 0, 0, 2, 7, 100, 20.09164, 4], "3": ["Release", 0, 10, 0.01, 4, 1e3, 1, 4], "4": ["Comp", 1, 0, 0.05593912, 8, 100, 0.7488114, 4], "0": ["Comp", 0, 0, -19.78505, 6, 100, -44, 4] }]],
    Pedal_CosmicEcho: [["echo", { "2": 210, "3": 0.5, "4": 8500, "5": 0.8, "8": 1 }, { "7": ["Feedback", 0, 0, 0, 4, 100, 49.01785, 4], "0": ["Mix", 0, 0, 100, 7, 100, 50.40179, 4], "1": ["Mix", 0, 0, 0, 1, 100, 88.16964, 4], "6": ["Time", 0, 10, 10, 4, 1e3, 1e3, 4] }]],
    Pedal_CustomDrive: [["eq", { "0": 6, "1": -24, "2": 20, "3": 0.5, "5": 6, "6": 4, "7": 666, "8": 0.8, "10": 5, "12": 12e3, "13": 1, "15": 24 }, { "9": ["Voice", 0, 0, 0, 9, 0.50055, 1, 9, 1, 1, 9], "4": ["Voice", 0, 0, 0, 9, 0.49945, 1, 9, 1, 1, 9] }], ["tone", { "0": 1, "1": -44, "2": 20, "3": 0.5, "10": 1, "11": 4, "12": 950, "13": 0.8, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "60": 1, "62": 99, "65": 100 }, { "4": ["Voice", 0, 0, 1, 9, 0.50055, 0, 9, 1, 0, 9], "64": ["Tone", 1, 0, -0.3575498, 1, 100, -0.6837722, 4], "14": ["Voice", 0, 0, 1, 9, 0.49945, 0, 9, 1, 0, 9], "61": ["Gain", 0, 0, 10, 4, 100, 100, 4] }], ["color", { "50": 1, "55": 40, "0": 1, "3": 12, "60": 1, "61": 1, "63": 0.3, "64": -12, "42": 100 }, { "52": ["Tone", 0, 0, 2e3, 6, 100, 16222, 4], "62": ["Tone", 0, 0, 2e3, 6, 100, 17957.6, 4], "2": ["Gain", 0, 0, 0, 4, 100, 8, 4], "41": ["Gain", 0, 0, -12, 7, 100, -4.61333, 4] }]],
    Pedal_DigitalChorus: [["eq", { "0": 6, "2": 100, "3": 0.5, "4": 1, "5": 6, "6": -1, "7": 677, "8": 1, "9": 1, "10": 6, "12": 1e4, "13": 0.5, "14": 1 }, { "1": ["LoFilter", 1, 0, 0, 6, 100, -0.9369042, 4], "11": ["HiFilter", 1, 0, 0, 6, 100, -0.9369042, 4] }], ["mod", { "0": 15, "18": 46 }, { "10": ["Depth", 0, 0, 10.49106, 8, 100, 94.96429, 4], "1": ["Mix", 0, 0, 1, 2, 100, 58.48214, 4], "16": ["Mix", 1, 0, 0, 1, 100, 0.1825777, 4], "9": ["Rate", 0, 0.1, 0.1, 4, 10, 10, 4] }], ["eq", { "0": 6, "2": 100, "3": 0.5, "4": 1, "5": 6, "6": -1, "7": 677, "8": 1, "9": 1, "10": 6, "12": 1e4, "13": 0.5, "14": 1 }, { "1": ["LoFilter", 1, 0, 0, 6, 100, 0.9369042, 4], "11": ["HiFilter", 1, 0, 0, 6, 100, 0.9369042, 4] }]],
    Pedal_DigitalVerb: [["room", { "11": 1 }, { "10": ["Time", 0, 0, 0.6, 6, 100, 4, 4], "15": ["Depth", 0, 0, 0, 4, 100, 100, 4], "62": ["Mix", 1, 0, -0.9999847, 8, 100, -0.5897321, 4], "61": ["Mix", 1, 0, -0.9999847, 8, 100, -0.6901785, 4], "60": ["Mix", 1, 0, 0, 8, 100, -0.999, 4] }]],
    Pedal_Distortion: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1, "15": 20 }, {}], ["tone", { "0": 4, "1": 3, "2": 62, "3": 1, "4": 1, "11": 20.5, "12": 2e4, "13": 1, "20": 3, "21": 3, "22": 13421, "23": 1, "24": 1, "32": 462, "33": 1, "34": 1, "42": 1e3, "43": 1, "50": 2, "52": 1502, "53": 0.1, "54": 1, "60": 2, "62": 100, "65": 100 }, { "64": ["Gain", 1, 0, -0.9108749, 8, 100, -0.719923, 4], "51": ["Tone", 1, 0, -0.7897239, 1, 100, 0.5577732, 4], "31": ["Tone", 1, 0, 0.1445325, 7, 100, -0.7445967, 4], "61": ["Gain", 0, 0, 19.71609, 6, 100, 100, 4] }]],
    Pedal_Enbiggenator: [["stereo", { "11": -48, "15": -48, "7": 1e3, "8": 1 }, { "10": ["Rate", 0, 0, 0.03, 7, 100, 0.05, 4], "2": ["Mix", 1, 0, 0, 8, 100, -0.7488114, 4], "14": ["Rate", 0, 0, 0.03, 8, 100, 0.04, 4], "16": ["Depth", 1, 0, -0.9960189, 4, 100, -0.6837722, 4], "12": ["Depth", 1, 0, -0.9960189, 4, 100, -0.6846154, 4], "3": ["Mix", 1, 0, -0.9968377, 0, 100, -0.2920542, 4] }]],
    Pedal_EQ5: [["eq", { "0": 6, "2": 5700, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["5700", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["5700", 1, -15, 0.3690427, 4, 15, -0.3690427, 4] }], ["eq", { "0": 6, "2": 63, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["63", 1, -15, 0.3690427, 4, 15, -0.3690427, 4], "1": ["63", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["eq", { "0": 6, "2": 250, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["250", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["250", 1, -15, 0.3690427, 4, 15, -0.4376587, 4] }], ["eq", { "0": 6, "2": 750, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["750", 1, -15, 0.3690427, 4, 15, -0.3690427, 4], "1": ["750", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["eq", { "0": 6, "2": 2200, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["2200", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["2200", 1, -15, 0.3690427, 4, 15, -0.3690427, 4] }]],
    Pedal_EQ8: [["eq", { "0": 6, "2": 800, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["800", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["800", 1, -15, 0.3690427, 4, 15, -0.3690427, 4] }], ["eq", { "0": 6, "2": 1600, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["1600", 1, -15, 0.3690427, 4, 15, -0.3690427, 4], "1": ["1600", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["eq", { "0": 6, "2": 3200, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["3200", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["3200", 1, -15, 0.3690427, 4, 15, -0.3690427, 4] }], ["eq", { "0": 6, "2": 6400, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["6400", 1, -15, 0.3690427, 4, 15, -0.3690427, 4], "1": ["6400", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["eq", { "0": 6, "2": 50, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["50", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["50", 1, -15, 0.3690427, 4, 15, -0.3690427, 4] }], ["eq", { "0": 6, "2": 100, "3": 0.5, "4": 1, "5": 6, "7": 200, "8": 0.5, "10": 6, "12": 400, "13": 0.5 }, { "15": ["100", 1, -15, 0.3690427, 4, 15, -0.3690427, 4], "1": ["100", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["eq", { "0": 6, "2": 200, "3": 0.5, "4": 1, "5": 6, "7": 1600, "8": 0.5, "10": 6, "12": 3200, "13": 0.5 }, { "15": ["200", 1, -15, 0.3690427, 4, 15, -0.3690427, 4], "1": ["200", 1, -15, -0.8221721, 5, 15, 0.8221721, 4] }], ["eq", { "0": 6, "2": 400, "3": 0.5, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "1": ["400", 1, -15, -0.8221721, 5, 15, 0.8221721, 4], "15": ["400", 1, -15, 0.3690427, 4, 15, -0.3690427, 4] }]],
    Pedal_FuzzWasHe: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1, "15": 24 }, {}], ["tone", { "0": 1, "1": 8, "2": 220, "3": 1, "4": 1, "10": 3, "12": 4373, "13": 1, "14": 1, "20": 2, "21": -9.5, "22": 591, "23": 1, "24": 1, "31": -3, "32": 250, "33": 1, "34": 1, "42": 1e3, "43": 1, "50": 1, "51": -18, "53": 0.8, "54": 1, "60": 3, "63": 10, "65": 100 }, { "61": ["Gain", 0, 0, 25, 4, 100, 89.76608, 4], "64": ["Gain", 1, 0, -0.8554103, 7, 100, -0.6327224, 4], "52": ["Tone", 2, 0, 3.703125, 4, 100, 4.30103, 4] }]],
    Pedal_GermaniumDrive: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1, "15": 20 }, {}], ["tone", { "0": 1, "1": -44.5, "2": 20, "3": 0.5, "4": 1, "10": 1, "11": 2, "12": 878, "13": 1, "14": 1, "20": 1, "21": -12, "22": 2e4, "23": 0.5, "32": 1e3, "33": 1, "40": 3, "43": 1, "44": 1, "50": 1, "51": -16, "53": 0.25, "54": 1, "60": 4, "62": 50, "63": 6, "65": 100 }, { "64": ["Gain", 1, 0, -0.8415107, 2, 100, -0.617599, 4], "52": ["Tone", 2, 0, 3.604728, 7, 100, 4.30103, 4], "61": ["Gain", 0, 0, 18.00853, 1, 100, 64.2395, 4], "42": ["Tone", 2, 0, 3.604728, 7, 100, 4.30103, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Tone", 1, 0, 0.2500108, 6, 100, -0.2920542, 4] }]],
    Pedal_Limiter: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1, "15": 24 }, {}], ["limit", { "2": 1e-3 }, { "4": ["Limit", 0, 0, 3, 6, 100, 24, 4], "3": ["Rate", 0, 0, 0.025, 6, 100, 0.25, 4], "1": ["Limit", 0, 0, 10, 7, 100, 30, 4], "0": ["Limit", 0, 0, -18, 6, 100, -44, 4] }]],
    Pedal_LineDrive: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 1e3, "13": 1, "15": 24 }, {}], ["tone", { "1": -20, "2": 140, "3": 1, "4": 1, "12": 1e3, "13": 1, "20": 2, "21": -6, "22": 5500, "23": 1, "24": 1, "32": 180, "33": 1, "34": 1, "40": 2, "42": 5500, "43": 1, "44": 1, "50": 2, "51": -6, "52": 8500, "53": 1, "54": 1, "60": 1, "62": 49, "65": 100 }, { "41": ["Tone", 1, 0, -0.7488114, 1, 100, 0.2920542, 4], "31": ["Tone", 1, 0, 0.4988128, 7, 100, -0.9369042, 4], "61": ["Gain", 0, 0, 20, 4, 100, 100, 4], "64": ["Gain", 1, 0, -0.9331656, 7, 100, -0.7339275, 4] }]],
    Pedal_LoFiFilter: [["color", { "50": 1, "2": 51, "3": 36, "61": 1, "62": 1e3, "42": 100 }, { "55": ["Mix", 0, 1, 50, 8, 100, 1e3, 4], "52": ["FilterType", 0, 1, 18e3, 6, 100, 1e3, 4] }]],
    Pedal_MarshallGuvnorPlus: [["eq", { "0": 6, "1": 9, "2": 100, "3": 1, "5": 6, "6": 5.5, "7": 888, "8": 0.5, "9": 1, "10": 5, "12": 12e3, "13": 1, "15": 9 }, {}], ["tone", { "1": -20, "2": 100, "3": 1.5, "10": 1, "11": 15, "12": 855, "13": 0.9, "14": 1, "20": 2, "21": -24, "22": 5e3, "23": 1, "31": -15, "32": 80, "33": 1, "34": 1, "42": 1e3, "43": 1, "50": 2, "51": -24, "52": 5e3, "53": 1, "54": 1, "60": 4, "61": 14, "62": 50, "64": 6, "65": 100 }, {}], ["tone", { "0": 1, "2": 109, "3": 1.2, "4": 1, "10": 1, "11": -9, "12": 855, "13": 1, "14": 1, "22": 1e3, "23": 1, "30": 1, "32": 130, "33": 1.5, "34": 1, "40": 1, "42": 888, "43": 1, "44": 1, "50": 1, "52": 5e3, "53": 1, "54": 1, "60": 4, "62": 50, "65": 100 }, { "51": ["Treble", 1, 0, -0.6451866, 3, 100, 0.8221721, 4], "31": ["Bass", 1, 0, -0.6451866, 3, 100, 0.6451866, 4], "41": ["Mid", 1, 0, -0.6451866, 3, 100, 0.6451866, 4], "61": ["Gain", 0, 0, 13.73683, 4, 100, 75.00897, 4], "1": ["Deep", 0, 0, -3, 7, 100, 9, 4], "64": ["Gain", 1, 0, -0.9369042, 7, 100, -0.7723354, 4] }]],
    Pedal_MarshallSupervibe: [["eq", { "0": 4, "2": 100, "3": 1, "5": 5, "8": 0.5, "9": 1, "11": -6.5, "12": 12105, "13": 1, "15": 1 }, { "6": ["Mix", 1, 0, 0.9369042, 4, 100, 0, 4], "7": ["Mix", 2, 0, 3, 4, 100, 4.30103, 4] }], ["mod", { "0": 13 }, { "10": ["Depth", 0, 0, 0, 6, 100, 100, 4], "9": ["Rate", 0, 0, 0.1, 8, 100, 10, 4], "1": ["Wave", 0, 0, 63.55906, 8, 100, 0, 4] }], ["mod", { "0": 17, "9": 4.5, "16": 3 }, { "10": ["Depth", 0, 0, 0, 8, 100, 89.29356, 4], "1": ["Wave", 0, 0, 0, 0, 100, 62.45863, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 5, "8": 0.5, "9": 1, "11": -6.5, "12": 12105, "13": 1, "15": 1 }, { "7": ["Mix", 2, 0, 3, 4, 100, 4.30103, 4], "6": ["Mix", 1, 0, -0.9369042, 4, 100, 0, 4] }]],
    Pedal_MetalDistortion: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1, "15": 24 }, {}], ["tone", { "1": -14, "2": 150, "3": 1, "4": 1, "10": 1, "11": 9, "12": 591, "13": 0.6, "14": 1, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "50": 2, "51": -20.5, "53": 1, "54": 1, "60": 4, "62": 50, "63": 14, "65": 100 }, { "64": ["Gain", 1, 0, -0.9292054, 7, 100, -0.6837722, 4], "61": ["Gain", 0, 0, 10.59603, 4, 100, 95.02924, 4], "52": ["Tone", 2, 0, 3.544068, 4, 100, 4.176091, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Tone", 1, 0, 0, 1, 100, -0.2694104, 4] }]],
    Pedal_ModDelay: [["mod", { "19": 50, "16": 1.5 }, { "1": ["Mix", 0, 0, 1, 6, 100, 64.19098, 4], "9": ["Rate", 0, 0.1, 0.1, 4, 10, 10, 4], "7": ["Feedback", 0, 0, 0, 4, 100, 0.95, 4], "10": ["Depth", 0, 1, 0.5, 8, 100, 98.08035, 4], "0": ["Time", 0, 10, 10, 4, 1e3, 1e3, 4] }]],
    Pedal_ModernFlanger: [["mod", { "16": 2 }, { "9": ["Rate", 0, 0, 0.1, 8, 100, 9.9763, 4], "7": ["Regen", 0, 0, -0.5, 2, 100, -0.95, 4], "10": ["Depth", 0, 0, 49.92344, 2, 100, 100, 4], "0": ["Depth", 0, 0, 2, 2, 100, 0.5, 4], "1": ["Mix", 0, 0, 1.96429, 2, 100, 69.19643, 4] }]],
    Pedal_ModernWah: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": 12, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, -14, 4, 100, 4, 4] }], ["meter", { "2": -36, "3": -12 }, { "6": ["Speed", 0, 0, 0.3, 4, 100, 0.11, 4], "0": ["Speed", 0, 0, 0.5, 4, 100, 0.01, 4], "1": ["Speed", 0, 0, 1, 4, 100, 0.1, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": -12, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, 14, 4, 100, -4, 4] }], ["tone", { "0": 5, "10": 5, "11": 14, "20": 3, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "40": 5, "41": 7.5, "42": 1e3, "43": 0.1, "52": 1e3, "53": 1, "60": 4, "61": 1, "62": 50, "63": 5, "65": 100 }, { "3": ["$env0", 0, -36, 7.6, 7, -12, 4.2, 4], "4": ["Auto", 0, 0, 0, 9, 1, 1, 9], "14": ["Auto", 0, 0, 1, 9, 1, 0, 9], "12": ["Pedal", 2, 0, 2.477121, 6, 100, 3.477121, 4], "13": ["Pedal", 0, 0, 7.61327, 7, 100, 4.2, 4], "64": ["$env0", 1, -36, 0.7301276, 6, -12, 0.8454253, 4], "2": ["$env0", 2, -36, 2.633468, 1, -12, 3.352183, 4] }]],
    Pedal_MultiPitch: [["pitch", {}, { "4": ["Mix", 1, 0, -0.9999841, 2, 100, 0, 4], "6": ["Pitch1", 0, -24, -2400, 4, 24, 2400, 4], "3": ["Mix", 1, 0, 0, 8, 100, -0.9999841, 4], "8": ["Tone", 1, 0, -0.9369042, 6, 100, 0.6837722, 4] }]],
    Pedal_MultiTrem: [["trem", {}, { "1": ["Mix", 0, 0, 19.88304, 4, 100, 100, 4], "2": ["Speed", 0, 0, 1, 7, 100, 15, 4], "4": ["Speed", 0, 0, 46.92857, 4, 100, 74.0357, 4], "5": ["Waveform", 0, 0, 0, 9, 2, 50, 9, 3, 28, 9, 4, 84, 4], "9": ["Mix", 1, 0, 0, 7, 100, 0.2501058, 4], "3": ["Waveform", 0, 0, 0, 9, 1, 1, 9, 2, 2, 9, 4, 2, 9] }]],
    Pedal_MultiVibe: [["mod", { "0": 5 }, { "9": ["Speed", 0, 0, 0.5, 7, 100, 10, 4], "1": ["Mix", 0, 0, 0, 1, 100, 100, 4], "18": ["Speed", 0, 0, 63.83929, 6, 100, 92.85715, 4], "10": ["Speed", 0, 0, 91.07143, 0, 100, 42.1875, 4], "19": ["Waveform", 0, 0, 0, 9, 2, 50, 9, 3, 24, 9, 4, 84, 4], "8": ["Waveform", 0, 0, 0, 9, 1, 1, 9, 2, 2, 9, 4, 0, 9] }]],
    Pedal_NoFiEcho: [["echo", { "2": 340, "3": 0.2, "4": 6500, "5": 9.8, "8": 0.2, "9": 3 }, { "0": ["Mix", 0, 0, 100, 8, 100, 13.16964, 4], "6": ["Time", 0, 10, 10, 4, 1e3, 1e3, 4], "1": ["Mix", 0, 0, 0, 2, 100, 100, 4], "7": ["Feedback", 0, 0, 0, 4, 100, 161.0714, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Mix", 1, 0, 0, 8, 49.94499, 6292655e-9, 8, 100, 0.4669321, 4] }]],
    Pedal_NoiseGate: [["gate", { "1": 9, "3": 0.25 }, { "2": ["Rate", 0, 0, 0.15, 1, 100, 1e-3, 4], "0": ["Thresh", 0, -90, -90, 4, -40, -10, 4] }]],
    Pedal_NPNDelay: [["echo", { "2": 80, "3": 0.2, "4": 7700, "5": 0.8, "8": 1, "9": 2 }, { "1": ["Mix", 0, 0, 0, 4, 100, 56.02679, 4], "6": ["Time", 0, 10, 10, 4, 1e3, 1e3, 4], "7": ["Feedback", 0, 0, 0, 4, 100, 84.73214, 4], "0": ["Mix", 0, 0, 100, 8, 100, 44.64286, 4] }]],
    Pedal_OctaveUp: [["voice", { "5": 1, "6": 1200, "9": 2, "12": 1, "19": 1e3, "20": 1 }, { "3": ["Mix", 1, 0, -0.1586049, 7, 100, -0.9999841, 4], "4": ["Mix", 1, 0, -0.8741075, 1, 100, 0, 4], "8": ["Tone", 1, 0, 0.6016269, 0, 100, 0, 4], "11": ["Tone", 2, 0, 2.397574, 6, 100, 4.221675, 4], "10": ["Tone", 1, 0, -0.9369042, 6, 100, -0.7488114, 4] }]],
    Pedal_Octavius: [["voice", { "5": 1, "6": -1200, "9": 4, "12": 1, "19": 1e3, "20": 1 }, { "4": ["Mix", 1, 0, -0.8741075, 1, 100, 0.2056718, 4], "11": ["Tone", 2, 0, 2.39794, 6, 100, 4.30103, 4], "3": ["Mix", 1, 0, -0.1586049, 7, 100, -0.9999841, 4], "8": ["Tone", 1, 0, 0.2920542, 2, 100, 0, 4] }]],
    Pedal_OilCanEcho: [["echo", { "2": 210, "3": 0.9, "4": 3200, "5": 0.3, "8": 1, "9": 2 }, { "0": ["Mix", 0, 0, 100, 8, 100, 49.33036, 4], "1": ["Mix", 0, 0, 0, 7, 100, 49.55357, 4], "7": ["Feedback", 0, 0, 0, 4, 100, 91.51785, 4], "6": ["Time", 0, 10, 10, 4, 1e3, 1e3, 4] }]],
    Pedal_OmniMod: [["mod", { "0": 5, "7": -0.6, "18": 100, "19": 49, "16": 6 }, { "1": ["Mix", 0, 0, 9.44, 0, 100, 100, 4], "9": ["Rate", 0, 0, 0.06, 7, 100, 10, 4], "10": ["Depth", 0, 0, 15.80357, 8, 100, 100, 4] }], ["trem", { "8": 91 }, { "1": ["Mix", 0, 0, 0, 2, 100, 60.33332, 4], "2": ["Rate", 0, 0, 0.05, 7, 100, 11, 4], "9": ["Mix", 1, 0, -0.1469971, 7, 100, -0.3069645, 4] }]],
    Pedal_Phaser: [["sweep", { "0": 6, "1": 250, "2": 1.5, "3": 1, "4": -26, "5": 1, "8": 600, "9": -26, "10": 1.5, "11": 1, "12": 6, "13": 1500, "14": 3.5, "15": 1, "16": -18, "17": 1, "20": 3600, "21": -18, "22": 3.5, "23": 1, "25": 15e3, "26": 0.5, "27": 0.2, "31": 1e3, "32": 2e4, "34": 0.5, "35": 0.2 }, { "19": ["Rate", 0, 0, 8e3, 1, 100, 100, 4], "7": ["Rate", 0, 0, 8e3, 1, 100, 100, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1, "15": 8 }, {}]],
    Pedal_PlanePhase: [["sweep", { "0": 21, "1": 160, "2": 5, "5": 1, "8": 4e3, "10": 5, "12": 21, "13": 325, "14": 5, "17": 1, "20": 6e3, "22": 5, "24": 21, "25": 875, "26": 5, "29": 1, "32": 9e3, "34": 5 }, { "16": ["Depth", 1, 0, 0, 7, 100, -0.9683772, 4], "21": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4], "19": ["Rate", 0, 0, 8e3, 0, 100, 50, 4], "33": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4], "28": ["Depth", 1, 0, 0, 7, 100, -0.9683772, 4], "4": ["Depth", 0, 0, 0, 7, 100, -30, 4], "27": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "35": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "31": ["Rate", 0, 0, 8e3, 0, 100, 50, 4], "3": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "9": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4], "7": ["Rate", 0, 0, 8e3, 0, 100, 50, 4], "15": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "11": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "23": ["Depth", 0, 0, 0, 8, 100, 0.5, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Depth", 1, 0, -0.4335299, 8, 100, -0.825778, 4] }]],
    Pedal_PlateVerb: [["room", {}, { "61": ["Mix", 1, 0, -0.9999847, 8, 100, -0.6451866, 4], "60": ["Mix", 1, 0, 0, 7, 100, -0.9999847, 4], "62": ["Mix", 1, 0, -0.9999847, 8, 100, -0.6451866, 4], "15": ["Depth", 0, 0, 0, 4, 100, 100, 4], "10": ["Time", 0, 0, 0.5, 7, 100, 4, 4], "11": ["Voice", 0, 0, 3.97561, 4, 1, 7.01098, 4] }]],
    Pedal_RangeBooster: [["tone", { "2": 550, "3": 1, "4": 1, "12": 1e3, "13": 1, "20": 1, "22": 5500, "23": 0.8, "24": 1, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "60": 4, "61": 5, "62": 50, "63": 5, "65": 100 }, { "21": ["Boost", 1, 0, -0.2920542, 4, 100, 0.4376587, 4], "64": ["Boost", 1, 0, -0.5502279, 1, 100, 6521438e-9, 4], "1": ["Boost", 0, 0, 4, 4, 100, -12, 4] }], ["color", { "52": 18e3, "55": 20, "0": 1, "1": 9, "2": 5, "60": 1, "61": 1, "62": 100, "63": 0.1, "64": -12, "42": 100 }, {}]],
    Pedal_RingMod: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": 12, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sensitivity", 1, 0, -0.4988128, 4, 100, 0.7488114, 4] }], ["meter", { "2": -36, "3": -12 }, { "1": ["Attack", 0, 0, 0.1, 4, 100, 4, 4], "6": ["Attack", 0, 0, 0, 4, 100, 0.5, 4], "0": ["Attack", 0, 0, 0.5, 4, 100, 0, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": -12, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sensitivity", 1, 0, 0.4988128, 4, 100, -0.7488114, 4] }], ["trem", { "4": 53, "5": 50, "9": 6 }, { "1": ["Depth", 0, 0, 5, 4, 100, 100, 4], "2": ["$env0", 0, -36, 30, 7, -12, 9526.782, 4], "3": ["Waveform", 0, 0, 0, 9, 1, 1, 9] }]],
    Pedal_SendInTheClones: [["mod", { "18": 47, "19": 50, "22": 180 }, { "1": ["Mix", 0, 0, 0, 4, 100, 100, 4], "0": ["Clones", 0, 0, 35, 8, 100, 58, 4], "7": ["Clones", 0, 0, -0.09821, 0, 100, -0.90179, 4], "9": ["Depth", 0, 0, 0.35714, 8, 100, 10.13393, 4], "10": ["Depth", 0, 0, 12.5, 8, 100, 20.75893, 4] }]],
    Pedal_ShaverPhaser: [["sweep", { "0": 21, "1": 360, "2": 12, "5": 1, "8": 3500, "10": 12, "12": 21, "13": 750, "14": 12, "17": 1, "20": 5500, "22": 12, "25": 15e3, "26": 0.5, "27": 0.2, "31": 1e3, "32": 2e4, "34": 0.5, "35": 0.2 }, { "3": ["Depth", 0, 0, 0, 8, 100, 0.7, 4], "16": ["Depth", 1, 0, 0, 7, 100, -0.9683772, 4], "21": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4], "19": ["Rate", 0, 0, 8e3, 0, 100, 50, 4], "9": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4], "15": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "23": ["Depth", 0, 0, 0, 8, 100, 0.5, 4], "4": ["Depth", 0, 0, 0, 7, 100, -30, 4], "7": ["Rate", 0, 0, 8e3, 0, 100, 50, 4], "11": ["Depth", 0, 0, 0, 8, 100, 0.7, 4] }]],
    Pedal_ShredZone: [["eq", { "0": 6, "1": 9, "2": 100, "3": 1, "5": 6, "6": 24, "7": 821, "8": 0.5, "10": 5, "12": 12e3, "13": 1, "15": 9 }, {}], ["tone", { "1": -20, "2": 100, "3": 1.5, "10": 1, "11": 15, "12": 855, "13": 0.9, "14": 1, "20": 2, "21": -24, "22": 5e3, "23": 1, "31": -15, "32": 80, "33": 1, "34": 1, "42": 1e3, "43": 1, "50": 2, "51": -24, "52": 5e3, "53": 1, "54": 1, "60": 4, "61": 31, "62": 50, "64": 6, "65": 100 }, {}], ["tone", { "2": 1e3, "3": 1, "10": 1, "11": -9, "12": 855, "13": 1, "14": 1, "22": 1e3, "23": 1, "30": 1, "32": 130, "33": 1.5, "34": 1, "40": 1, "42": 888, "43": 1, "44": 1, "50": 1, "52": 5e3, "53": 1, "54": 1, "60": 4, "62": 50, "65": 100 }, { "64": ["Gain", 1, 0, -0.9369042, 7, 100, -0.7723354, 4], "51": ["Treble", 1, -9, -0.6451866, 3, 9, 0.8221721, 4], "31": ["Bass", 1, -9, -0.6451866, 3, 9, 0.6451866, 4], "61": ["Gain", 0, 0, 13.73683, 4, 100, 75.00897, 4], "41": ["Mid", 1, -9, -0.6451866, 3, 9, 0.6451866, 4] }]],
    Pedal_SpringReverb: [["spring", { "2": 8, "5": 0.02 }, { "3": ["Mix", 1, 0, 0, 7, 100, -0.9369042, 4], "0": ["Time", 0, 0, 1, 4, 100, 4, 4], "4": ["Mix", 1, 0, -0.9999847, 6, 100, -0.9369042, 4], "1": ["Depth", 0, 0, 10, 4, 100, 0.5, 4] }]],
    Pedal_SuperDrive: [["color", { "50": 1, "52": 18e3, "55": 350, "0": 1, "1": 9, "3": 33, "4": 21, "60": 1, "61": 1, "62": 1070, "64": 4, "40": 20, "41": -9, "42": 100 }, { "2": ["Gain", 0, 0, 17.1521, 4, 100, 100, 4] }], ["color", { "50": 1, "55": 40, "60": 1, "61": 1, "64": -10, "42": 100 }, { "62": ["Tone", 0, 0, 1064.66, 8, 100, 1e4, 4], "52": ["Tone", 0, 0, 1393.981, 8, 100, 12e3, 4], "41": ["Gain", 0, 0, 0.33728, 7, 100, 2.60356, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Tone", 1, 0, 0.2492869, 2, 100, -0.4199533, 4] }]],
    Pedal_Swole: [["color", { "52": 18e3, "55": 40, "0": 1, "1": 1, "61": 1, "62": 1360, "64": 2, "40": 15, "42": 100 }, { "3": ["Smash", 0, 0, 10, 4, 100, 73.4375, 4], "4": ["Rate", 0, 0, 0, 8, 100, 80, 4], "41": ["Smash", 0, 0, -11.64285, 2, 100, -1.32142, 4], "2": ["Smash", 0, 0, 10, 4, 100, 100, 4] }]],
    Pedal_TremOle: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": 15, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, -18, 4, 100, 6, 4] }], ["meter", { "2": -36, "3": -12, "6": 0.5 }, { "0": ["Attack", 0, 0, 1, 1, 100, 0, 4], "1": ["Release", 0, 0, 2, 0, 100, 0.1, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": -15, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, 18, 4, 100, -6, 4] }], ["trem", { "5": 50 }, { "1": ["$env0", 0, -36, 57.36607, 1, -12, 100, 4], "2": ["$env0", 0, -36, 1, 6, -12, 12, 4] }]],
    Pedal_Tremolo: [["trem", {}, { "2": ["Speed", 0, 0, 1, 7, 100, 15, 4], "1": ["Mix", 0, 0, 10.06161, 4, 100, 100, 4], "9": ["Mix", 1, 0, 0, 8, 100, 0.2501058, 4] }]],
    Pedal_TubeSpring: [["color", { "52": 18e3, "55": 40, "0": 1, "1": 1, "2": 18, "4": 1, "61": 1, "62": 1e3, "41": -6, "42": 65 }, { "3": ["Depth", 0, 0, 0, 6, 100, 40.84821, 4] }], ["spring", { "2": 8, "5": 0.02 }, { "4": ["Mix", 1, 0, -0.9999847, 6, 100, -0.9369042, 4], "3": ["Mix", 1, 0, 0, 7, 100, -0.9369042, 4], "1": ["Depth", 0, 0, 5.05357, 4, 100, 1.03013, 4], "0": ["Depth", 0, 0, 2.60781, 4, 100, 5.06072, 4] }]],
    Pedal_UKWah: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": 12, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 1, 0, -0.8004737, 4, 100, 0.3690427, 4] }], ["meter", { "2": -36, "3": -12, "6": 0.1 }, { "0": ["Speed", 0, 0, 0.5, 4, 100, 0.01, 4], "1": ["Speed", 0, 0, 0.5, 4, 100, 0.01, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": -12, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 1, 0, 0.8004737, 4, 100, -0.3690427, 4] }], ["tone", { "2": 1e3, "3": 1, "10": 5, "20": 5, "32": 1e3, "33": 1, "42": 1e3, "43": 1, "52": 1e3, "53": 1, "60": 4, "61": 2, "62": 50, "63": 2, "64": 19, "65": 100 }, { "12": ["Pedal", 2, 0, 2.63749, 2, 100, 3.361728, 4], "23": ["$env0", 0, -36, 9.74394, 7, -12, 2.40707, 4], "14": ["Auto", 0, 0, 1, 9, 1, 0, 9], "22": ["$env0", 2, -36, 2.63749, 2, -12, 3.361728, 4], "24": ["Auto", 0, 0, 0, 9, 1, 1, 9], "13": ["Pedal", 0, 0, 9.73517, 7, 100, 2.38837, 4] }]],
    Pedal_USWah: [["eq", { "0": 4, "2": 100, "3": 1, "4": 1, "5": 6, "6": 12, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, -14, 4, 100, 4, 4] }], ["meter", { "2": -36, "3": -12 }, { "6": ["Speed", 0, 0, 0.3, 4, 100, 0.11, 4], "1": ["Speed", 0, 0, 1, 4, 100, 0.1, 4], "0": ["Speed", 0, 0, 0.5, 4, 100, 0.01, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": -12, "7": 1200, "8": 1, "9": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, 14, 4, 100, -4, 4] }], ["tone", { "0": 5, "10": 5, "11": 14, "20": 3, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "40": 5, "41": 7.5, "42": 1e3, "43": 0.1, "52": 1e3, "53": 1, "60": 4, "61": 1, "62": 50, "63": 5, "65": 100 }, { "3": ["$env0", 0, -36, 7.6, 7, -12, 4.2, 4], "64": ["$env0", 1, -36, 0.7301276, 6, -12, 0.8454253, 4], "14": ["Auto", 0, 0, 1, 9, 1, 0, 9], "4": ["Auto", 0, 0, 0, 9, 1, 1, 9], "2": ["$env0", 2, -36, 2.633468, 1, -12, 3.352183, 4], "12": ["Pedal", 2, 0, 2.633468, 2, 100, 3.352183, 4], "13": ["Pedal", 0, 0, 7.61327, 7, 100, 4.2, 4] }]],
    Pedal_ValveEcho: [["echo", { "2": 80, "3": 0.2, "4": 12100, "5": 0.5, "8": 1, "9": 1 }, { "1": ["Mix", 0, 0, 0, 4, 100, 75.44643, 4], "0": ["Mix", 0, 0, 100, 8, 100, 39.95536, 4], "6": ["Time", 0, 100, 10, 4, 1e3, 1e3, 4], "7": ["Feedback", 0, 0, 0, 4, 100, 79.82142, 4] }]],
    Pedal_VintageChorus: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "6": -1.5, "7": 677, "8": 1, "11": -6.5, "12": 15175, "13": 1, "14": 1, "15": 1 }, {}], ["mod", { "0": 9 }, { "16": ["Mix", 1, 0, 0, 1, 100, 0.100432, 4], "9": ["Rate", 0, 0.1, 0.1, 7, 10, 10, 4], "10": ["Depth", 0, 0, 10, 4, 100, 50, 4], "1": ["Mix", 0, 0, 0, 2, 100, 51.78571, 4] }], ["mod", { "0": 16 }, { "1": ["Mix", 0, 0, 0, 2, 100, 51.78571, 4], "10": ["Depth", 0, 0, 10, 4, 100, 50, 4], "16": ["Mix", 1, 0, 0, 1, 100, 0.100432, 4], "9": ["Rate", 0, 0.1, 0.1, 7, 10, 10, 4] }]],
    Pedal_VintageDistortion: [["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1, "15": 20 }, {}], ["tone", { "0": 4, "1": 3, "2": 62, "3": 1, "4": 1, "11": 20.5, "12": 2e4, "13": 1, "20": 3, "21": 3, "22": 13421, "23": 1, "24": 1, "32": 462, "33": 1, "34": 1, "42": 1e3, "43": 1, "50": 2, "52": 1502, "53": 0.1, "54": 1, "60": 2, "62": 100, "65": 100 }, { "64": ["Gain", 1, 0, -0.8414525, 8, 100, -0.6451866, 4], "51": ["Tone", 1, 0, -0.7897239, 1, 100, 0.5577732, 4], "31": ["Tone", 1, 0, 0.1445325, 7, 100, -0.7445967, 4], "61": ["Gain", 0, 0, 3.19824, 6, 100, 100, 4] }]],
    Pedal_VintageFlanger: [["mod", { "0": 3, "7": -0.8, "19": 50, "16": 2 }, { "10": ["Depth", 0, 0, 10.1913, 7, 100, 100, 4], "1": ["Mix", 0, 0, 10, 2, 100, 100, 4], "9": ["Rate", 0, 0, 0.1, 8, 100, 9.9763, 4] }], ["color", { "52": 18e3, "55": 40, "0": 1, "2": 15, "3": 9, "61": 1, "62": 1e3, "41": -6, "42": 100 }, {}]],
    Rack_RotaVibe: [["mod", { "0": 0.43, "7": -0.4, "18": 100, "19": 49, "22": 22, "16": 6 }, { "1": ["Mix", 0, 0, 9.44, 0, 100, 100, 4], "9": ["Rate", 0, 0, 0.81, 7, 100, 6.8, 4], "10": ["Depth", 0, 0, 10, 4, 100, 88, 4] }], ["trem", { "4": 100, "8": 40 }, { "2": ["Rate", 0, 0, 0.8, 7, 100, 5.7, 4], "1": ["Balance", 0, 0, 0, 2, 100, 100, 4] }]],
    Rack_StereoAnalogVibe: [["mod", { "0": 5, "19": 50, "22": 180, "1": 100 }, { "10": ["Mix", 0, 0, 10, 4, 100, 50, 4], "8": ["Waveform", 0, 0, 0, 9, 1, 1, 9, 2, 2, 9], "9": ["Speed", 0, 0, 0.5, 7, 100, 10, 4], "18": ["Speed", 0, 0, 69.41965, 0, 100, 76.11607, 4] }]],
    Rack_StereoPhaser: [["sweep", { "0": 6, "1": 80, "2": 10, "5": 1, "8": 2e3, "10": 10, "12": 6, "13": 162, "14": 10, "17": 1, "20": 3e3, "22": 10, "24": 6, "25": 437, "26": 10, "29": 1, "32": 4500, "34": 10 }, { "16": ["Depth", 1, 0, 0, 7, 100, -0.9683772, 4], "4": ["Depth", 0, 0, 0, 7, 100, -30, 4], "33": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4], "19": ["Rate", 0, 0.1, 8e3, 0, 10, 50, 4], "31": ["Rate", 0, 0.1, 8e3, 0, 10, 50, 4], "9": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4], "11": ["Depth", 0, 0, 0, 8, 100, 1, 4], "3": ["Depth", 0, 0, 0, 8, 100, 1, 4], "27": ["Depth", 0, 0, 0, 8, 100, 1, 4], "28": ["Depth", 1, 0, 0, 7, 100, -0.9683772, 4], "35": ["Depth", 0, 0, 0, 8, 100, 1, 4], "15": ["Depth", 0, 0, 0, 8, 100, 1, 4], "7": ["Rate", 0, 0.1, 8e3, 0, 10, 50, 4], "23": ["Depth", 0, 0, 0, 8, 100, 1, 4], "21": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4] }], ["sweep", { "0": 6, "1": 160, "2": 10, "5": 1, "8": 4e3, "10": 10, "12": 6, "13": 325, "14": 10, "17": 1, "20": 6e3, "22": 10, "24": 6, "25": 875, "26": 10, "29": 1, "32": 9e3, "34": 10 }, { "15": ["Depth", 0, 0, 0, 8, 100, 1, 4], "4": ["Depth", 0, 0, 0, 7, 100, -30, 4], "28": ["Depth", 1, 0, 0, 7, 100, -0.9683772, 4], "19": ["Rate", 0, 0.1, 8e3, 0, 10, 50, 4], "16": ["Depth", 1, 0, 0, 7, 100, -0.9683772, 4], "11": ["Depth", 0, 0, 0, 8, 100, 1, 4], "3": ["Depth", 0, 0, 0, 8, 100, 1, 4], "31": ["Rate", 0, 0.1, 8e3, 0, 10, 50, 4], "33": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4], "27": ["Depth", 0, 0, 0, 8, 100, 1, 4], "7": ["Rate", 0, 0.1, 8e3, 0, 10, 50, 4], "23": ["Depth", 0, 0, 0, 8, 100, 1, 4], "21": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4], "9": ["Depth", 1, 0, 0, 2, 100, -0.9683772, 4], "35": ["Depth", 0, 0, 0, 8, 100, 1, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Mix", 1, 0, 0, 7, 100, 0.2939946, 4] }]],
    Rack_StereoTubeTrem: [["color", { "52": 18e3, "55": 40, "0": 1, "1": 1, "2": 16, "3": 6, "4": 2, "61": 1, "62": 1e3 }, { "41": ["Mix", 0, 0, 0, 0, 100, -6.74999, 4], "42": ["Mix", 0, 0, 0, 1, 100, 100, 4] }], ["trem", { "4": 77, "5": 50, "8": 110 }, { "3": ["Waveform", 0, 0, 0, 9, 1, 1, 9, 2, 2, 9], "2": ["Speed", 0, 0, 0.1, 8, 100, 20, 4], "1": ["Mix", 0, 0, 30, 1, 100, 100, 4] }]],
    Rack_StudioChamber: [["room", {}, { "60": ["Mix", 1, 0, -0.2056718, 7, 100, -0.7470813, 4], "11": ["Tone", 0, 1, 10, 0, 100, 0.5, 4], "62": ["Mix", 1, 0, -0.99, 7, 100, -0.8587462, 4], "61": ["Mix", 1, 0, -0.99, 6, 100, -0.4977708, 4], "10": ["Time", 0, 0, 0.57326, 7, 100, 6.55581, 4], "15": ["Depth", 0, 0, 0, 4, 100, 100, 4] }]],
    Rack_StudioChorus: [["eq", { "0": 4, "2": 100, "3": 1, "4": 1, "5": 6, "6": -1.5, "7": 677, "8": 1, "10": 5, "12": 5500, "13": 1, "14": 1, "15": 1 }, { "11": ["HiFilter", 1, 0, 0, 6, 100, -0.9369042, 4], "1": ["LoFilter", 1, 0, 0, 6, 100, -0.9369042, 4] }], ["mod", {}, { "10": ["Depth", 0, 0, 1, 8, 100, 100, 4], "9": ["Rate", 0, 0.1, 0.1, 7, 10, 10, 4], "16": ["Mix", 1, 0, 0, 1, 100, 0.1350201, 4], "22": ["Stereo", 0, 0, 0, 4, 100, 180, 4], "0": ["Delay", 0, 0, 5, 4, 100, 35, 4], "1": ["Mix", 0, 0, 1, 4, 100, 100, 4] }], ["mod", {}, { "1": ["Mix", 0, 0, 1, 4, 100, 100, 4], "22": ["Stereo", 0, 0, 0, 4, 100, 180, 4], "0": ["Delay", 0, 0, 10, 8, 100, 50, 4], "9": ["Rate", 0, 0.1, 0.1, 7, 10, 10, 4], "16": ["Mix", 1, 0, 0, 1, 100, 0.1350201, 4], "10": ["Depth", 0, 0, 1, 8, 100, 50.22321, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "4": 1, "5": 6, "6": -1.5, "7": 677, "8": 1, "10": 5, "12": 5500, "13": 1, "14": 1, "15": 1 }, { "11": ["HiFilter", 1, 0, 0, 6, 100, 0.9369042, 4], "1": ["LoFilter", 1, 0, 0, 6, 100, 0.9369042, 4] }]],
    Rack_StudioCompressor: [["comp", {}, { "1": ["Ratio", 0, 0, 1.5, 9, 1, 2, 9, 2, 4, 9, 3, 8, 9, 4, 20, 4], "0": ["Threshold", 0, -50, -50, 4, 0, 0, 4], "4": ["Threshold", 1, -50, 0.5920467, 0, 0, 8550446e-10, 4], "2": ["Attack", 0, 0, 1e-3, 4, 250, 0.25, 4], "3": ["Release", 0, 10, 0.01, 4, 1e3, 1, 4] }]],
    Rack_StudioDelay: [["stereo", { "5": 2, "6": -15, "8": 0.4 }, { "11": ["Feedback", 1, 0, -0.7488114, 3, 100, -0.3690427, 4], "14": ["TimeR", 0, 10, 0.1, 4, 1e3, 1, 4], "15": ["Feedback", 1, 0, -0.7488114, 3, 100, -0.3690427, 4], "3": ["Mix", 1, 0, -0.9999841, 0, 100, -0.03026404, 4], "10": ["TimeL", 0, 10, 0.1, 4, 1e3, 1, 4], "2": ["Mix", 1, 0, 0, 8, 100, -0.8962372, 4], "7": ["Filter", 2, 0, 1.30103, 7, 100, 2.544068, 4], "12": ["Feedback", 1, 0, -0.9960189, 9, 45.26316, -0.9960189, 2, 100, -0.6396318, 4], "16": ["Feedback", 1, 0, -0.9960189, 9, 45.13158, -0.9960189, 2, 100, -0.6396318, 4] }]],
    Rack_StudioEQ: [["tone", { "3": 1, "4": 1, "10": 1, "14": 1, "20": 1, "24": 1, "30": 1, "31": 1.5, "32": 20, "33": 0.6, "34": 1, "40": 1, "41": 1.5, "42": 2e4, "43": 0.5, "44": 1, "50": 2, "53": 1, "54": 1, "61": 50, "62": 50, "65": 100 }, { "1": ["Bass", 0, -12, -12, 5, 12, 12, 4], "51": ["Treble", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "2": ["BassFreq", 2, 20, 1.30103, 4, 500, 2.69897, 4], "12": ["LoMidFreq", 2, 100, 2, 1, 2e3, 3.30103, 4], "11": ["LoMid", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "23": ["HiMidQ", 0, 0, 0.8, 4, 1, 2.5, 4], "22": ["HiMidFreq", 2, 0.8, 2.90309, 1, 8, 3.90309, 4], "21": ["HiMid", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "52": ["TrebleFreq", 2, 2, 3.30103, 1, 20, 4.30103, 4], "13": ["LoMidQ", 0, 0, 0.8, 4, 1, 2.5, 4] }]],
    Rack_StudioFlanger: [["eq", { "0": 4, "2": 100, "3": 1, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 5500, "13": 1, "14": 1 }, { "11": ["Tone", 1, 0, -0.9369042, 4, 100, 0, 4], "1": ["Tone", 1, 0, -0.9369042, 1, 50, 0.9369042, 7, 100, -0.9369042, 4] }], ["mod", { "0": 0.8, "19": 50 }, { "10": ["Depth", 0, 0, 10.1913, 7, 100, 100, 4], "1": ["Mix", 0, 0, 10, 2, 100, 100, 4], "7": ["Regen", 0, 0, 0, 7, 100, 0.90179, 4], "9": ["Rate", 0, 0.1, 0.1, 8, 10, 9.9763, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 5500, "13": 1, "14": 1 }, { "1": ["Tone", 1, 0, 0.9369042, 1, 50, -0.9369042, 7, 100, 0.9369042, 4], "11": ["Tone", 1, 0, -0.9369042, 4, 100, 0, 4] }]],
    Rack_StudioGraphicEQ: [["tone", { "0": 1, "3": 1, "4": 1, "10": 1, "13": 1, "14": 1, "20": 1, "23": 1, "24": 1, "30": 1, "33": 1, "34": 1, "40": 1, "43": 1, "44": 1, "50": 1, "52": 1e3, "53": 1, "61": 50, "62": 50, "65": 100 }, { "12": ["LoMidFreq", 2, 200, 2.30103, 4, 2e3, 3.30103, 4], "22": ["MidFreq", 2, 0.5, 2.69897, 4, 5, 3.69897, 4], "1": ["Bass", 0, -12, -12, 5, 12, 12, 4], "21": ["Mid", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "42": ["TrebleFreq", 2, 2, 3.30103, 4, 20, 4.30103, 4], "41": ["Treble", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "32": ["HiMidFreq", 2, 1, 3, 4, 10, 4, 4], "31": ["HiMid", 1, -12, -0.7488114, 5, 12, 0.7488114, 4], "2": ["BassFreq", 2, 20, 1.30103, 4, 500, 2.69897, 4], "11": ["LoMid", 1, -12, -0.7488114, 5, 12, 0.7488114, 4] }]],
    Rack_StudioPitch: [["voice", { "5": 1, "9": 4, "12": 1, "19": 1e3, "20": 1 }, { "3": ["Mix", 1, 0, -0.1674909, 7, 100, -0.9999841, 4], "4": ["Mix", 1, 0, -0.8741075, 1, 100, 0, 4], "11": ["Tone", 2, 0, 2.954242, 7, 100, 4.30103, 4] }]],
    Rack_StudioPlate: [["room", {}, { "62": ["Mix", 1, 0, -0.99, 7, 100, -0.8587462, 4], "60": ["Mix", 1, 0, -0.2056718, 7, 100, -0.7470813, 4], "61": ["Mix", 1, 0, -0.99, 6, 100, -0.4977708, 4], "11": ["Tone", 0, 1, 10, 0, 100, 0.5, 4], "15": ["Depth", 0, 0, 0, 4, 100, 100, 4], "10": ["Time", 0, 0, 0.57326, 7, 100, 5.55191, 4] }]],
    Rack_StudioVerb: [["room", {}, { "10": ["Time", 0, 0, 0.57326, 7, 100, 10, 4], "11": ["Tone", 0, 1, 10, 0, 100, 0.5, 4], "61": ["Mix", 1, 0, -0.99, 6, 100, -0.4977708, 4], "60": ["Mix", 1, 0, -0.2056718, 7, 100, -0.7470813, 4], "15": ["Depth", 0, 0, 0, 4, 100, 100, 4], "62": ["Mix", 1, 0, -0.99, 7, 100, -0.8587462, 4] }]],
    Rack_StudioWahFilter: [["eq", { "0": 4, "2": 100, "3": 1, "4": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, -6, 4, 100, 12, 4] }], ["meter", { "2": -36, "3": -12 }, { "1": ["Release", 0, 10, 0.01, 4, 1e3, 1, 4], "6": ["Release", 0, 10, 0.3, 4, 1e3, 0.11, 4], "0": ["Attack", 0, 0, 0, 4, 1e3, 1, 4] }], ["eq", { "0": 4, "2": 100, "3": 1, "5": 6, "7": 1e3, "8": 1, "10": 5, "12": 12e3, "13": 1 }, { "15": ["Sens", 0, 0, 6, 4, 100, -12, 4] }], ["tone", { "0": 5, "10": 5, "11": 14, "20": 3, "22": 1e3, "23": 1, "32": 1e3, "33": 1, "40": 5, "41": 7.5, "42": 1e3, "43": 0.1, "52": 1e3, "53": 1, "60": 4, "61": 1, "62": 50, "63": 5, "65": 100 }, { "13": ["Pedal", 0, 0, 7.61327, 7, 100, 4.2, 4], "14": ["Auto", 0, 0, 1, 9, 1, 0, 9], "4": ["Auto", 0, 0, 0, 9, 1, 1, 9], "3": ["$env0", 0, -36, 7.6, 7, -12, 4.2, 4], "2": ["$env0", 2, -36, 2.633468, 1, -12, 3.352183, 4], "12": ["Pedal", 2, 0, 2.633468, 2, 100, 3.352183, 4], "64": ["$env0", 1, -36, 0.7301276, 6, -12, 0.8454253, 4] }]],
    Rack_SynthFilter: [["eq", { "0": 6, "1": -24, "2": 100, "3": 0.5, "5": 6, "6": 20, "7": 900, "8": 0.8, "9": 1, "10": 6, "11": 20, "12": 5e3, "13": 0.5, "14": 1 }, { "15": ["Sens", 1, 0, -0.9369042, 4, 100, 0.9369042, 4] }], ["meter", { "2": -36, "3": -12 }, { "1": ["Release", 0, 10, 0.01, 4, 1e3, 1, 4], "0": ["Attack", 0, 10, 0.01, 4, 1e3, 1, 4] }], ["tone", { "0": 1, "1": 6, "2": 35, "3": 0.8, "4": 1, "10": 1, "11": -20, "12": 900, "13": 0.8, "14": 1, "20": 1, "21": -20, "22": 5e3, "23": 0.5, "24": 1, "30": 3, "33": 1, "40": 5, "50": 4, "53": 1, "61": 50, "62": 50, "65": 100 }, { "54": ["FilterType", 0, 0, 0, 9, 1.50158, 1, 9, 2, 1, 9], "32": ["$env0", 2, -36, 2, 1, -12, 4, 4], "42": ["$env0", 2, -36, 2.176091, 1, -12, 3.812913, 4], "52": ["$env0", 2, -36, 2, 6, -12, 3.544068, 4], "64": ["Sens", 1, 0, 0.9369042, 4, 100, -0.9369042, 4], "44": ["FilterType", 0, 0, 0, 9, 0.75713, 1, 9, 1.24868, 0, 9, 2, 0, 9], "34": ["FilterType", 0, 0, 1, 9, 0.50158, 0, 9, 2, 0, 9], "43": ["Res", 0, 0, 0.5, 7, 100, 3.2, 4] }], ["eq", { "0": 6, "3": 1, "5": 6, "10": 6, "13": 3 }, { "14": ["FilterType", 0, 0, 0, 9, 1.75, 1, 9, 2, 1, 9], "4": ["FilterType", 0, 0, 1, 9, 0.49868, 0, 9, 2, 0, 9], "12": ["$env0", 2, -36, 2.30103, 6, -12, 3.544068, 4], "7": ["$env0", 2, -36, 2, 1, -12, 3.544068, 4], "11": ["Res", 1, 0, 0.1087491, 8, 100, 0.8340451, 4], "6": ["Res", 1, 0, 0.4376587, 7, 100, 0.9369042, 4], "8": ["Res", 0, 0, 0.5, 4, 100, 0.65, 4], "2": ["$env0", 2, -36, 2, 1, -12, 4, 4], "15": ["Res", 1, 0, 0, 7, 100, -0.3690427, 4], "1": ["Res", 1, 0, 0.06371515, 7, 100, 0.8863701, 4], "9": ["FilterType", 0, 0, 0, 9, 1e-3, 0, 9, 0.75, 1, 9, 1.25, 0, 9, 2, 0, 9] }]],
    Rack_TapeEcho: [["echo", { "8": 0.65 }, { "3": ["Filter", 0, 0, 0.2, 4, 100, 1.5, 4], "6": ["Time", 0, 10, 10, 4, 1e3, 1e3, 4], "0": ["Mix", 0, 0, 100, 8, 100, 50.22321, 4], "7": ["Feedback", 0, 0, 0, 4, 100, 34.73214, 4], "4": ["Stereo", 2, 0, 4.176091, 4, 100, 3.30103, 4], "5": ["Stereo", 0, 0, 0.2, 7, 100, 1.86741, 4], "2": ["Filter", 2, 0, 1.30103, 4, 100, 2.69897, 4], "1": ["Mix", 0, 0, 0, 6, 100, 87.05357, 4] }]]
  };

  // src/dsp/profiles.js
  function blend(u, shape) {
    switch (shape) {
      case 0:
        return 1 - (1 - u) ** 3;
      case 1:
        return Math.sin(Math.PI * 0.5 * u);
      case 2:
        return u * (1.5 - 0.5 * u);
      case 3:
        return u < 0.5 ? 0.5 * Math.sin(Math.PI * u) : 1 - 0.5 * Math.sin(Math.PI * u);
      case 5:
        return 0.5 - 0.5 * Math.cos(Math.PI * u);
      case 6:
        return u * (0.5 + 0.5 * u);
      case 7:
        return 1 - Math.cos(Math.PI * 0.5 * u);
      case 8:
        return u * u * u;
      case 9:
        return 0;
      default:
        return u;
    }
  }
  function curveValue(c, x) {
    let i = 2;
    while (i + 3 < c.length && x >= c[i + 3]) i += 3;
    let y = c[i + 1];
    if (i + 3 < c.length && x > c[i]) {
      const u = (x - c[i]) / (c[i + 3] - c[i]);
      y += (c[i + 4] - y) * blend(u, c[i + 2]);
    }
    if (c[1] === 1) return y === 0 ? 0 : -20 * Math.sign(y) * Math.log10(Math.max(1585e-8, 1 - Math.abs(y)));
    return c[1] === 2 ? 10 ** y : y;
  }
  function axis(key, name, x) {
    if (key === "Bass_Amp_HT400B" && /^(Bass|Mid|Treble)$/.test(name)) return (x + 12) * 100 / 24;
    if (/^(Pedal_AutoVibe|Pedal_TremOle|Pedal_RingMod)$/.test(key)) {
      if (name === "Attack") return (x - 1) * 100 / 249;
      if (name === "Release") return (x - 10) * 100 / 990;
    }
    if (key === "Bass_Pedal_BassEnbig" && name === "Rate") return (x - 0.1) * 100 / 9.9;
    if (key === "Bass_Pedal_BassWah" && name === "Speed") return x * 5;
    if (key === "Rack_TapeEcho" && name === "Filter") return x * 50;
    return x;
  }
  function profileFor({ key, v, extra }) {
    return control_models_default[key].map(([type, base, curves]) => {
      const p = new Float64Array(66), motion = [];
      for (const id in base) p[id] = base[id];
      for (const id in curves) {
        const c = curves[id], name = c[0];
        if (name.startsWith("?")) {
          const x = extra?.[name.slice(1)];
          if (Number.isFinite(x)) p[id] = curveValue(c, x);
        } else if (name.startsWith("$env")) {
          motion.push({ meter: +name.slice(4), id: +id, curve: c });
          p[id] = curveValue(c, c[2]);
        } else {
          const x = axis(key, name, v[name] ?? c[2]);
          p[id] = curveValue(c, x);
          if (type === "echo" && name === "Time" && x > 1e3) p[id] = clamp(x, 1e3, 2e3);
          if (key === "Rack_StudioEQ" && x < c[2] && name.endsWith("Freq")) p[id] = 1e3 * x;
        }
      }
      return { type, p, motion };
    });
  }

  // src/dsp/pedals.js
  function meterStage(p, sr, meters) {
    const index = meters.length;
    meters.push(p[2]);
    const rise = timeFactor(p[0] * 1e3, sr), fall = timeFactor(1e3 * p[1], sr);
    const hold = p[6] * sr;
    let level = 0, held = 0, i = 0;
    return (x) => {
      const a = Math.abs(x);
      if (a >= level) {
        level += rise * (a - level);
        held = hold;
      } else if (held-- <= 0) level += fall * (a - level);
      if ((i++ & 15) === 0) meters[index] = clamp(20 * Math.log10(level + 1e-9), p[2], p[3]);
      return x;
    };
  }
  function controlRate(run, { motion, p }, meters) {
    if (!motion.length) return run;
    let n = 0;
    return (x) => {
      if ((n++ & 15) === 0) {
        for (let i = 0; i < motion.length; i++) {
          const a = motion[i];
          p[a.id] = curveValue(a.curve, meters[a.meter]);
        }
      }
      return run(x);
    };
  }
  var toneFilters = ["shelf", "peak", "air", "low", "high", "band"];
  var eqFilters = ["low", "high", "band", "notch", "shelf", "air", "peak"];
  function trackingBand(type, p, j, sr) {
    let z1 = 0, z2 = 0, n = 0, k = 1, g = 0, A = 1, dg = 0, dk = 0, da = 0;
    return (x) => {
      if ((n++ & 15) === 0) {
        const f = clamp(p[j + 2], 20, 0.42 * sr), q = clamp(p[j + 3], 0.1, 15);
        const a = type === "peak" ? db(p[j + 1] * 0.5) : 1;
        dg = (Math.tan(Math.PI * f / sr) - g) / 16;
        dk = (1 / (q * a) - k) / 16;
        da = (a - A) / 16;
      }
      g += dg;
      k += dk;
      A += da;
      const bp = (z1 + g * (x - z2)) / (1 + g * (g + k)), lp = z2 + g * bp;
      z1 = 2 * bp - z1;
      z2 = 2 * lp - z2;
      if (type === "low") return lp;
      if (type === "high") return x - k * bp - lp;
      if (type === "band") return k * bp;
      return x + k * (A * A - 1) * bp;
    };
  }
  function bandStack(node, sr, start, count, step) {
    const { p, motion } = node, bands = [];
    const types = step === 10 ? toneFilters : eqFilters;
    for (let j = start; j < start + count * step; j += step) {
      if (!p[j + 4]) continue;
      const type = types[p[j]] ?? "peak";
      if (motion.some((m) => m.id >= j && m.id < j + 4)) {
        bands.push(trackingBand(type, p, j, sr));
        continue;
      }
      const shelf = type === "shelf" || type === "air";
      if ((shelf || type === "peak") && Math.abs(p[j + 1]) < 1e-4) continue;
      bands.push(filter(type, p[j + 2], shelf ? Math.SQRT1_2 : clamp(p[j + 3], 0.1, 15), p[j + 1], sr));
    }
    if (!bands.length) return pass;
    return (x) => {
      for (let i = 0; i < bands.length; i++) x = bands[i](x);
      return x;
    };
  }
  function equalizer(node, sr) {
    const shape = bandStack(node, sr, 0, 3, 5), level = db(node.p[15]);
    return (x) => level * shape(x);
  }
  function toneStack(node, sr) {
    const { p, motion } = node;
    const pre = bandStack(node, sr, 0, 3, 10), post = bandStack(node, sr, 30, 3, 10);
    const mode = p[60], mix = nt(p[65]), level = db(p[64]), dynamic = motion.some((m) => m.id === 64);
    let drive = pass;
    if (mode) {
      const gain = nt(p[61]), rect = nt(p[63]), tone = nt(p[62]);
      const shape = clipper(1 + gain ** 1.7 * [0, 22, 42, 78, 28][mode], rect * 0.25, [0, 0.13, 0.7, 0.91, 0.36][mode]);
      const dc = highpass(27, sr), bright = filter("air", 2500, 0.707, (tone - 0.5) * 8, sr);
      drive = (x) => {
        const y = shape(x);
        return bright(dc(y + rect * (Math.abs(y) - y)));
      };
    }
    return (x) => {
      const wet = post(drive(pre(x)));
      return (x + (wet - x) * mix) * (dynamic ? db(p[64]) : level);
    };
  }
  function dynamics({ type, p }, sr) {
    if (type === "gate") {
      const threshold = db(p[0] - 13), follow = envelope(0.25, 12, sr);
      const rise = timeFactor(1e3 * p[2], sr), fall = timeFactor(1e3 * p[3], sr);
      let g = 0, open = false;
      return (x) => {
        open = follow(x) > threshold * (open ? 0.71 : 1);
        g += ((open ? 1 : 0) - g) * (open ? rise : fall);
        return x * g;
      };
    }
    if (type === "limit") {
      const comp = compressor(sr, p[0], p[1], p[2] * 1e3, p[3] * 1e3, p[4]);
      return (x) => Math.tanh(comp(x));
    }
    return compressor(sr, p[0], Math.max(1, p[1]), p[2] * 1e3, p[3] * 1e3, p[4]);
  }

  // src/dsp/pitch.js
  function transpose(sr, ratio) {
    if (ratio === 1) return (x) => x;
    const drift = 1 - ratio;
    const hop = Math.max(8, Math.ceil(sr * Math.min(0.026, 0.012 / Math.abs(drift))));
    const min = Math.ceil(Math.max(0, -2 * hop * drift)) + 3;
    const spread = Math.ceil(sr * 0.0255), max = min + spread, target = min + spread * 0.42;
    const stride = Math.max(2, Math.round(sr / 6300)), count = 60;
    const length = max + Math.ceil(Math.max(0, 2 * drift * hop)) + count * stride + 32;
    const data = new Float32Array(length * 2), ref = new Float32Array(count);
    const blend2 = Float32Array.from({ length: hop }, (_, i) => 0.5 - 0.5 * Math.cos(Math.PI * i / hop));
    let write = 0, age = 0, current = target + drift * hop, next = target;
    function sample(lag) {
      const p = write + length - lag, i = Math.floor(p);
      return data[i] + (data[i + 1] - data[i]) * (p - i);
    }
    let energy = 0;
    function difference(lag) {
      let e = 0, p = write + length - lag;
      for (let j = 0; j < count; j++, p -= stride) {
        const delta = data[p] - ref[j];
        e += delta * delta;
      }
      const bias = (lag - target) / spread;
      return e + energy * 15e-5 * bias * bias;
    }
    function align() {
      energy = 0;
      for (let j = 0; j < count; j++) {
        const x = sample(current + j * stride);
        ref[j] = x;
        energy += x * x;
      }
      if (energy < 1e-10) return target;
      let best = min, error = Infinity;
      for (let i = min; i <= max; i += stride) {
        const v = difference(i);
        if (v < error) {
          error = v;
          best = i;
        }
      }
      const l = Math.max(min, best - stride), r = Math.min(max, best + stride);
      for (let i = l; i <= r; i++) {
        const v = difference(i);
        if (v < error) {
          error = v;
          best = i;
        }
      }
      const a = difference(best - 1), b = difference(best + 1), d = a + b - 2 * error;
      const offset = d > 1e-14 ? 0.5 * (a - b) / d : 0;
      return best + Math.max(-0.5, Math.min(0.5, offset));
    }
    return (x) => {
      data[write] = data[write + length] = x;
      if (age === hop) {
        current = next;
        next = align();
        age = 0;
      }
      const a = sample(current), y = a + (sample(next) - a) * blend2[age++];
      current += drift;
      next += drift;
      if (++write === length) write = 0;
      return y;
    };
  }

  // src/dsp/time.js
  function oscillator(sr, start = 0) {
    let phase = start;
    return (rate, wave = 0, width = 50) => {
      phase += rate / sr;
      if (phase >= 1) phase -= Math.floor(phase);
      if (wave === 1) return 1 - 4 * Math.abs(phase - 0.5);
      if (wave === 2) return phase < clamp(width * 0.01, 0.05, 0.95) ? 1 : -1;
      if (wave === 3) return 2 * phase - 1;
      if (wave === 4) return 1 - 2 * phase;
      return Math.sin(2 * Math.PI * phase);
    };
  }
  function echo({ type, p }, stage, sr, side) {
    const { key, v, authoredTimes } = stage, stereo = type === "stereo";
    const j = side < 0 ? 10 : 14;
    function tapTime(index) {
      const id = index === 10 ? "TimeL" : "TimeR";
      return v[id] != null && authoredTimes?.[id] !== v[id] ? v[id] / 1e3 : p[index];
    }
    const time = stereo ? tapTime(j) : p[6] * 1e-3;
    const offset = key === "Rack_TapeEcho" ? 1 + side * 0.055 * nt(v.Stereo) : 1;
    const samples = time * sr * offset, line = delay(sr, time * offset + 0.011);
    const dry = stereo ? db(p[2]) : p[0] * 0.01, wet = stereo ? db(p[3]) : p[1] * 0.01;
    const feedback = stereo ? db(p[j + 1]) : p[7] * 0.01;
    const cross = stereo ? db(p[j + 2]) : 0;
    const tap = stereo ? tapTime(side < 0 ? 14 : 10) * sr : 0;
    const back = stereo ? delay(sr, tap / sr + 5e-3) : null;
    const shape = stereo ? filter("shelf", p[7], 0.707, p[6], sr) : filter("low", p[4], clamp(p[5], 0.24, 1.15), 0, sr);
    const hp = stereo ? pass : filter("high", p[2], clamp(p[3], 0.24, 1), 0, sr);
    const lp = lowpass(key === "Bass_Pedal_BassEnbig" ? 1500 + nt(v.Filter) * 12e3 : stereo ? 19e3 : p[4], sr);
    const regen = clamp(feedback, 0, 0.944);
    const gain = stereo ? Math.min(1, 0.947 / (regen + cross)) : 0.97;
    const heat = stereo ? 0.2 : 0.65 + 2.8 * p[8], wobble = stereo ? 0 : sr * 85e-5 * p[8];
    const wave = oscillator(sr, side > 0 ? 0.11 : 0);
    return (x) => {
      const y = lp(hp(shape(line.read(samples + wobble * wave(0.67)))));
      const other = back ? back.read(tap) : 0;
      if (back) back.write(y);
      line.write(sat((x + (regen * y + cross * other) * gain) * heat) / heat);
      return dry * x + wet * y;
    };
  }
  function echoCell(n, feedback, lp) {
    const data = new Float32Array(n);
    let i = 0;
    return (x) => {
      const z = data[i];
      data[i] = x + lp(z) * feedback;
      if (++i === n) i = 0;
      return z;
    };
  }
  function diffuser(n, g) {
    const data = new Float32Array(n);
    let i = 0;
    return (x) => {
      const z = data[i], v = x - z * g;
      data[i] = v;
      if (++i === n) i = 0;
      return z + g * v;
    };
  }
  var sizes = {
    SpringReverb: 0.68,
    TubeSpring: 0.81,
    PlateVerb: 0.77,
    DigitalVerb: 1.1,
    StudioChamber: 0.94,
    StudioPlate: 0.85,
    StudioVerb: 1.36,
    AcousticEmulator: 0.54
  };
  function reverb({ type, p }, { key, v }, sr, side) {
    const spring = type === "spring", name = key.split("_").at(-1);
    const depth = spring ? nt(v.Depth) : nt(p[15]);
    const scale = sizes[name] * (0.68 + 0.65 * depth) * (1 + side * 0.015);
    const damping = spring ? p[1] : p[11];
    const cutoff = clamp((spring ? 6800 : 10500) / Math.sqrt(Math.max(0.5, damping)) * (name === "DigitalVerb" ? 0.27 + nt(v.Tone) : 1), 1200, 16500);
    const seconds = clamp(spring ? p[0] : p[10], 0.09, 15);
    const diffuse = spring ? 0.24 : 0.41 + depth * 0.32;
    const lines = [0.0297, 0.0331, 0.0367, 0.0411].map((s) => {
      const n = Math.round(s * sr * scale) | 1;
      return echoCell(n, Math.min(0.983, 10 ** (-3 * n / (sr * seconds))), lowpass(cutoff, sr));
    });
    const d1 = diffuser(Math.round(43e-4 * scale * sr) | 1, diffuse);
    const d2 = diffuser(Math.round(27e-4 * scale * sr) | 1, diffuse * 0.85);
    const hp = highpass(spring ? 205 : 115, sr), lp = lowpass(cutoff, sr);
    const early = delay(sr, 0.08);
    const dry = db(spring ? p[3] : p[60]);
    const first = db(spring ? p[4] : p[61]), late = db(spring ? p[4] : p[62]);
    const wet = spring ? 1.45 : Math.min(3.25, 0.9 / Math.max(first, late));
    const predelay = sr * (spring ? p[5] : 3e-3 + 0.011 * depth);
    return (x) => {
      const z = lp(hp(x)), reflections = early.read(predelay);
      early.write(z);
      const out = lines[0](z) - lines[1](z) + lines[2](z) + lines[3](z);
      return dry * x + wet * (first * 0.58 * reflections + late * 1.08 * d2(d1(out)));
    };
  }
  function pitchShift({ p }, { key, v }, sr, side) {
    const semitones = v.Pitch ?? p[6] * 0.01;
    const shift = transpose(sr, 2 ** (semitones / 12));
    const balance = Math.min(1, 1 + side * (nt(v.Pan) * 2 - 1));
    const bass = key === "Pedal_BassEmulator", dry = bass ? 0 : db(p[3]);
    const wet = balance * db(p[8]) * (bass ? 1 : db(p[4]));
    const tone = p[9] === 6 ? filter("peak", p[11], p[12] || 0.8, p[10], sr) : p[9] === 2 ? filter("shelf", p[11], 0.707, p[10], sr) : pass;
    const lp = lowpass(p[11] || 12500, sr);
    return (x) => x * dry + tone(lp(shift(x))) * wet;
  }
  function amplitude({ p }, { key, v }, sr, side) {
    const wave = oscillator(sr, side > 0 ? p[8] / 360 : 0);
    const gain = db(p[9]), ring = key === "Pedal_RingMod";
    const mix = key === "Pedal_TremOle" ? nt(v.Mix) : 1;
    const smooth = lowpass(200 + nt(p[4]) * 2200, sr);
    return (x) => {
      const w = wave(p[2], p[3], p[5]), mod = ring ? w : smooth(w);
      const amount = p[1] * 0.01 * mix;
      return x * gain * (1 + amount * (ring ? mod - 1 : 0.5 * (mod - 1)));
    };
  }
  function modulation({ p }, { key, v }, sr, side) {
    const ms = p[0], mix = nt(p[1]), gain = db(p[16]);
    const base = sr * ms * 1e-3;
    const depthFraction = key === "Pedal_BakedRotatoe" ? nt(v.Depth) : 1;
    const depth = nt(p[10]) * Math.min(ms * 0.93, key === "Pedal_ModDelay" ? 9 : 7) * sr * 1e-3 * depthFraction;
    const line = delay(sr, ms * 1e-3 + 0.015), wave = oscillator(sr, side > 0 ? p[22] / 360 : 0);
    const regen = clamp(p[7], -0.956, 0.956);
    const smooth = lowpass(12 + (1 - nt(p[18])) * 500, sr);
    const cut = key === "Bass_Pedal_BassChorus" ? 22 + nt(v.LoFilter) * 700 : 20;
    const hp = highpass(cut, sr), lp = lowpass(15500, sr);
    return (x) => {
      const w = smooth(wave(p[9], key === "Pedal_MultiVibe" && v.Waveform >= 2 ? 2 : p[8], p[19]));
      const y = hp(lp(line.read(base + depth * w)));
      line.write(x + y * regen);
      return gain * (x + mix * (y - x));
    };
  }
  function sweep({ p }, { key, v }, sr, side) {
    const bands = [], scale = key === "Bass_Pedal_BassPhase" ? 0.4 + 1.2 * nt(v.Filter) : 1;
    for (let j = 0; j < 36; j += 12) {
      if (!p[j + 5]) continue;
      const lo = p[j + 1] * scale, span = Math.log(p[j + 8] / p[j + 1]);
      const period = sr * 1e-3 * p[j + 7], rate = sr / period;
      const a = p[j + 4], b = p[j + 9], q = p[j + 2] || 1;
      const wave = oscillator(sr, side > 0 ? 0.24 : 0);
      const amount = p[j + 3], end = p[j + 11];
      let z1 = 0, z2 = 0, step = 0, g = 0, k = 1, depth = 0;
      bands.push((x) => {
        if ((step++ & 7) === 0) {
          const u = 0.5 + 0.5 * wave(8 * rate);
          g = Math.tan(Math.PI * clamp(lo * Math.exp(span * u), 22, sr * 0.42) / sr);
          k = 1 / Math.max(0.35, q + (p[j + 10] - q) * u);
          depth = (db(a + (b - a) * u) - 1) * (0.6 + 0.4 * (amount + (end - amount) * u));
        }
        const bp = (z1 + g * (x - z2)) / (1 + g * (g + k)), lp = z2 + g * bp;
        z1 = 2 * bp - z1;
        z2 = 2 * lp - z2;
        return x + depth * k * bp;
      });
    }
    const mix = key === "Pedal_PlanePhase" ? nt(v.Mix) : 1;
    return (x) => {
      let y = x;
      for (let j = 0; j < bands.length; j++) y = bands[j](y);
      return x + mix * (y - x);
    };
  }

  // src/dsp/device.js
  function adapt(stage, profile, sr) {
    const { key, v } = stage;
    switch (key) {
      // The listed treble/shift curves address inactive bands. Route them
      // to the audible tone stack so the physical knobs still function.
      case "Amp_GibsonGA79":
      case "Amp_GibsonGA88":
        profile[0].p[44] = 1;
        break;
      case "Bass_Pedal_EdenWTDI":
        profile[1].p[42] = profile[1].p[12];
        break;
      case "Amp_EpiphoneZephyr":
        return eq(sr, [["shelf", 140, (v.Bass - 50) * 0.13], ["air", 2300, (v.Treble - 50) * 0.13]]);
      case "Amp_OrangeOR100":
        return eq(sr, [["peak", 760, (v.Mid - 50) * 0.14, 0.8]]);
      case "Pedal_AcousticEmulator":
        return eq(sr, [["air", 750, 5.5], ["peak", 2600, 2, 0.9]]);
      case "Bass_Amp_CH350B":
        return eq(sr, [["peak", 15e3, v[15e3], 1.1]]);
      case "Bass_Amp_HT100B":
        if (v.LoShift) profile[0].p[32] = 85;
        if (v.HiShift) profile[0].p[52] = 1740;
        break;
      case "Bass_Pedal_MBComp":
        profile[2].p[12] = profile[4].p[12] = v.Filter;
        profile[5].p[52] = v.Filter * 0.55;
        break;
    }
    return pass;
  }
  function make(node, stage, sr, side, meters) {
    switch (node.type) {
      case "tone":
        return toneStack(node, sr);
      case "eq":
        return equalizer(node, sr);
      case "color":
        return colorStage(node.p, sr);
      case "tube":
        return tubeStage(node.p, sr);
      case "meter":
        return meterStage(node.p, sr, meters);
      case "limit":
      case "comp":
      case "gate":
        return dynamics(node, sr);
      case "mod":
        return modulation(node, stage, sr, side);
      case "trem":
        return amplitude(node, stage, sr, side);
      case "sweep":
        return sweep(node, stage, sr, side);
      case "stereo":
      case "echo":
        return echo(node, stage, sr, side);
      case "room":
      case "spring":
        return reverb(node, stage, sr, side);
      case "voice":
      case "pitch":
        return pitchShift(node, stage, sr, side);
      default:
        throw Error("Invalid stage " + node.type + " on " + stage.key);
    }
  }
  var referenceTrim = {
    DI_Amp_TubePre: 8,
    DI_Amp_MixerPre: 3,
    DI_Amp_BassDriver: 1,
    Amp_OrangeTinyTerror: -12,
    Amp_BT30: -6,
    Amp_HG180: -3,
    Amp_EN30: -2,
    Bass_Amp_CS75B: -5,
    Bass_Amp_HT100B: -4,
    Bass_Amp_CS300B: 5,
    Bass_Amp_BT880B: 3,
    Rack_StudioWahFilter: -6,
    Pedal_BobFilter: -5,
    Pedal_Swole: -3
  };
  function deviceProcessor(stage, sr, side) {
    const profile = profileFor(stage), meters = [];
    const fix = adapt(stage, profile, sr);
    const steps = profile.map((node) => controlRate(make(node, stage, sr, side, meters), node, meters));
    if (fix !== pass) steps.push(fix);
    const trim = referenceTrim[stage.key];
    if (trim) {
      const gain = db(trim);
      steps.push((x) => x * gain);
    }
    return (x) => {
      for (let i = 0; i < steps.length; i++) x = steps[i](x);
      return x;
    };
  }

  // src/dsp/chain.js
  function processor(stage, sr, side = -1) {
    switch (stage.kind) {
      case "Cabinet":
        return cabinet(stage, sr);
      case "Input": {
        const gain = db(stage.trim), boost = nt(stage.drive);
        if (!boost) return (x) => x * gain;
        const factor = 1 + 35 * boost;
        return (x) => sat(x * gain * factor) * (0.8 - 0.35 * boost);
      }
      case "Output": {
        const gain = db(clamp(stage.volume + 15, -45, 15));
        return (x) => {
          const y = x * gain, a = Math.abs(y);
          return a < 0.36 ? y : Math.sign(y) * (0.36 + 0.37 * sat((a - 0.36) / 0.37));
        };
      }
      default:
        return deviceProcessor(stage, sr, side);
    }
  }
  var slots = ["Input", ...["PrePedal", "Amp", "Cabinet", "PostPedal", "Rack"].flatMap((slot) => slot === "Amp" || slot === "Cabinet" ? [slot] : [1, 2, 3, 4].map((i) => slot + i)), "Output"];
  var stereoKinds = /* @__PURE__ */ new Set(["Modulation", "Tremolo & vibrato", "Delay", "Reverb"]);
  function channel(sr, side) {
    const fade = Math.ceil(sr * 9e-3), bySlot = /* @__PURE__ */ new Map();
    let active = [], initialized = false;
    function patch(stages) {
      active = [];
      for (const slot of slots) {
        const stage = stages.get(slot);
        const prev = bySlot.get(slot);
        if (!stage && !prev) continue;
        const id = stage ? JSON.stringify(stage) : "";
        if (prev?.id === id) {
          if (stage || prev.fade > 0) active.push(prev);
          continue;
        }
        const next = {
          id,
          run: stage ? processor(stage, sr, side) : pass,
          before: prev?.run ?? pass,
          fade: initialized ? fade : 0
        };
        bySlot.set(slot, next);
        active.push(next);
      }
      initialized = true;
    }
    function run(x) {
      for (let j = 0; j < active.length; j++) {
        const block = active[j];
        const out = block.run(x);
        if (block.fade > 0) {
          x = out + (block.before(x) - out) * (block.fade / fade);
          if (--block.fade === 0) block.before = pass;
        } else x = out;
      }
      return Number.isFinite(x) ? x : 0;
    }
    return { patch, run };
  }
  function createChain(sr) {
    const left = channel(sr, -1), fade = Math.ceil(sr * 9e-3);
    let right = null, stereo = false, width = 0, initialized = false;
    function patch(config) {
      const stages = new Map(config.stages.map((s) => [s.slot, s]));
      stages.set("Input", { kind: "Input", drive: config.drive, trim: config.trim });
      stages.set("Output", { kind: "Output", volume: config.volume });
      left.patch(stages);
      stereo = config.stages.some((s) => stereoKinds.has(s.kind) || s.key === "Rack_StudioPitch");
      if (stereo && !right) right = channel(sr, 1);
      if (right) right.patch(stages);
      if (!initialized) width = stereo ? fade : 0;
      initialized = true;
    }
    function process(input, l, r) {
      for (let i = 0; i < l.length; i++) {
        const sample = input ? input[i] : 0;
        const x = left.run(sample);
        l[i] = x;
        if (!right) {
          if (r) r[i] = x;
          continue;
        }
        const y = right.run(sample);
        if (r) r[i] = x + (y - x) * (width / fade);
        if (stereo) width = Math.min(fade, width + 1);
        else if (--width <= 0) {
          width = 0;
          right = null;
        }
      }
    }
    return { patch, process };
  }

  // src/rig-worklet.js
  var RockfreeRig = class extends AudioWorkletProcessor {
    constructor(options) {
      super();
      this.chain = createChain(sampleRate);
      this.chain.patch(options.processorOptions.patch);
      this.pending = null;
      this.port.onmessage = (e) => {
        this.pending = e.data;
      };
    }
    process(inputs, outputs) {
      if (this.pending?.dispose) return false;
      if (this.pending) {
        const patch = this.pending;
        this.pending = null;
        try {
          this.chain.patch(patch);
        } catch (error) {
          this.port.postMessage({ error: error.message });
        }
      }
      const [left, right] = outputs[0];
      this.chain.process(inputs[0]?.[0], left, right);
      return true;
    }
  };
  registerProcessor("rockfree-rig", RockfreeRig);
})();
