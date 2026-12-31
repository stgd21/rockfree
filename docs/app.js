(() => {
  // src/assets.js
  var src = globalThis.document?.currentScript?.src;
  var root = src && new URL(".", src);
  var version = src && new URL(src).searchParams.get("v");
  function assetURL(file) {
    if (!root) return file;
    const url = new URL(file, root);
    if (version) url.searchParams.set("v", version);
    return url.href;
  }
  function storageKey(name, path2 = root?.pathname || "/") {
    return "fretlab-" + name + (path2 === "/" ? "" : "@" + path2);
  }

  // src/gear-specs.json
  var gear_specs_default = [
    ["Amp_AT120", "AT-120", "Amp", [["Gain", "Gain", 50, 1, 100, 1, "number"], ["Bass", "Bass", 44, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"]], "Cab_AT1121C_Condenser_Cone"],
    ["Amp_AT20", "AT-20", "Amp", [["Gain", "Gain", 32, 1, 100, 1, "number"], ["Bass", "Bass", 50, 1, 100, 1, "number"], ["Treble", "Treble", 85, 1, 100, 1, "number"]], "Cab_AT0112C_Ribbon_Edge"],
    ["Amp_BT15", "BTQ-15", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Bass", "Bass", 65, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 80, 1, 100, 1, "number"]], "Cab_BT1121C_Condenser_Edge"],
    ["Amp_BT30", "BTQ-30", "Amp", [["Gain", "Gain", 72, 1, 100, 1, "number"], ["Bass", "Bass", 65, 1, 100, 1, "number"], ["Pres", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 74, 1, 100, 1, "number"]], "Cab_BT1120C_57_Cone"],
    ["Amp_BT45", "BTQ-45", "Amp", [["Gain", "Gain", 40, 1, 100, 1, "number"], ["Bass", "Bass", 65, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 56, 1, 100, 1, "number"]], "Cab_BT410C_Ribbon_Edge"],
    ["Amp_CA100", "Cali-100", "Amp", [["Gain", "Gain", 100, 1, 100, 1, "number"], ["Bass", "Bass", 55, 1, 100, 1, "number"], ["Mid", "Mid", 85, 1, 100, 1, "number"], ["Treble", "Treble", 100, 1, 100, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"]], "Cab_CA412C_Ribbon_Cone"],
    ["Amp_CA38", "Cali-38", "Amp", [["Gain", "Gain", 65, 1, 100, 1, "number"], ["Bass", "Bass", 80, 1, 100, 1, "number"], ["Mid", "Mid", 80, 1, 100, 1, "number"], ["Treble", "Treble", 70, 1, 100, 1, "number"]], "Cab_CA112C_57_OffAxis"],
    ["Amp_CA85", "Cali-85", "Amp", [["Gain", "Gain", 12, 1, 100, 1, "number"], ["Bass", "Bass", 71, 1, 100, 1, "number"], ["Mid", "Mid", 42, 1, 100, 1, "number"], ["Treble", "Treble", 74, 1, 100, 1, "number"]], "Cab_CA215C_Ribbon_Cone"],
    ["Amp_CS100", "CL-SS 100", "Amp", [["Gain", "Gain", 12, 1, 100, 1, "number"], ["Bass", "Bass", 60, 1, 100, 1, "number"], ["Mid", "Mid", 60, 1, 100, 1, "number"], ["Treble", "Treble", 75, 1, 100, 1, "number"]], "Cab_CS1120C_Ribbon_Cone"],
    ["Amp_CS120", "CL-SS 120", "Amp", [["Gain", "Gain", 5, 1, 100, 1, "number"], ["Bass", "Bass", 60, 1, 100, 1, "number"], ["Mid", "Mid", 60, 1, 100, 1, "number"], ["Treble", "Treble", 70, 1, 100, 1, "number"]], "Cab_CS1515C_57_Edge"],
    ["Amp_CS90", "CL-SS 90", "Amp", [["Gain", "Gain", 2, 1, 100, 1, "number"], ["Bass", "Bass", 60, 1, 100, 1, "number"], ["Mid", "Mid", 60, 1, 100, 1, "number"], ["Treble", "Treble", 70, 1, 100, 1, "number"]], "Cab_CS212C_Condenser_Edge"],
    ["Amp_EN30", "EN-30", "Amp", [["Gain", "Gain", 60, 1, 100, 1, "number"], ["Bass", "Bass", 32, 1, 100, 1, "number"], ["Treble", "Treble", 88, 1, 100, 1, "number"], ["Mid", "Mid", 68, 1, 100, 1, "number"], ["Bright", "Bright", 1, 0, 1, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"]], "Cab_EN212C_Ribbon_Cone"],
    ["Amp_EN50", "EN-50", "Amp", [["Gain", "Gain", 85, 1, 100, 1, "number"], ["Bass", "Bass", 80, 1, 100, 1, "number"], ["Mid", "Mid", 24, 1, 100, 1, "number"], ["Treble", "Treble", 76, 1, 100, 1, "number"], ["Bright", "Bright", 1, 0, 1, 1, "number"]], "Cab_EN4120C_Condenser_Edge"],
    ["Amp_EpiphoneElectarCentury", "Epiphone\xAE Electar Century", "Amp", [["Gain", "Volume", 88, 1, 100, 1, "number"]], "Cab_TW110C_Ribbon_Cone"],
    ["Amp_EpiphoneElectarM", "Epiphone\xAE Electar Model M", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"]], "Cab_TW110C_Ribbon_Cone"],
    ["Amp_EpiphoneElectricHawaiian", "Epiphone\xAE Electric Hawaiian", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Tone", "Tone", 75, 1, 100, 1, "number"]], "Cab_TW110C_Ribbon_Cone"],
    ["Amp_EpiphoneZephyr", "Epiphone\xAE Zephyr", "Amp", [["Gain", "Speaker", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"]], "Cab_TW110C_Ribbon_Cone"],
    ["Amp_GB100", "GBC-1H", "Amp", [["Gain", "Gain", 100, 1, 100, 1, "number"], ["Bass", "Bass", 100, 1, 100, 1, "number"], ["Mid", "Mid", 100, 1, 100, 1, "number"], ["Treble", "Treble", 100, 1, 100, 1, "number"], ["Pres", "Presence", 52, 1, 100, 1, "number"]], "Cab_GB412CMKIII_Condenser_Edge"],
    ["Amp_GB38", "GBC-38", "Amp", [["Gain", "Gain", 65, 1, 100, 1, "number"], ["Bass", "Bass", 55, 1, 100, 1, "number"], ["Mid", "Mid", 85, 1, 100, 1, "number"], ["Treble", "Treble", 80, 1, 100, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"]], "Cab_GB412CMKI_57_Edge"],
    ["Amp_GB50", "GBC-50", "Amp", [["Gain", "Gain", 55, 1, 100, 1, "number"], ["Bass", "Bass", 65, 1, 100, 1, "number"], ["Mid", "Mid", 62, 1, 100, 1, "number"], ["Treble", "Treble", 80, 1, 100, 1, "number"], ["Pres", "Presence", 76, 1, 100, 1, "number"]], "Cab_GB412CMKII_Ribbon_Cone"],
    ["Amp_GibsonGA79", "Gibson\xAE GA-79", "Amp", [["Gain", "Volume 1", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"]], "Cab_EN212C_Ribbon_Cone"],
    ["Amp_GibsonGA8", "Gibson\xAE GA-8", "Amp", [["Gain", "Loudness", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"]], "Cab_EN212C_Ribbon_Cone"],
    ["Amp_GibsonGA88", "Gibson\xAE GA-88", "Amp", [["Gain", "Volume", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"]], "Cab_EN212C_Ribbon_Cone"],
    ["Amp_HG100", "HG-100", "Amp", [["Gain", "Gain", 100, 1, 100, 1, "number"], ["Bass", "Bass", 80, 1, 100, 1, "number"], ["Mid", "Mid", 69, 1, 100, 1, "number"], ["Treble", "Treble", 85, 1, 100, 1, "number"]], "Cab_HG212C_Ribbon_Edge"],
    ["Amp_HG180", "HG-180", "Amp", [["Gain", "Gain", 100, 1, 100, 1, "number"], ["Bass", "Bass", 88, 1, 100, 1, "number"], ["Mid", "Mid", 80, 1, 100, 1, "number"], ["Treble", "Treble", 68, 1, 100, 1, "number"]], "Cab_HG2120C_57_Edge"],
    ["Amp_HG500", "HG-500", "Amp", [["Gain", "Gain", 100, 1, 100, 1, "number"], ["Bass", "Bass", 65, 1, 100, 1, "number"], ["Mid", "Mid", 44, 1, 100, 1, "number"], ["MidFreq", "Mid-Frequency", 38, 1, 100, 1, "number"], ["Treble", "Treble", 86, 1, 100, 1, "number"]], "Cab_HG215C_Condenser_Edge"],
    ["Amp_Marshall1962Bluesbreaker", 'Marshall 1962 "Bluesbreaker" ', "Amp", [["Gain", "Volume", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"]], "Cab_Marshall1960TV_Condenser_Edge"],
    ["Amp_MarshallDSL100H", "Marshall DSL100H", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"], ["Res", "Resonance", 30, 1, 100, 1, "number"]], "Cab_Marshall1960AX_Ribbon_Cone"],
    ["Amp_MarshallDSL15H", "Marshall DSL15H", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"]], "Cab_Marshall1936_57_Edge"],
    ["Amp_MarshallJCM800", "Marshall JCM800", "Amp", [["Gain", "PreAmp", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"]], "Cab_Marshall1960a_Ribbon_Cone"],
    ["Amp_MarshallJTM45", "Marshall JTM45", "Amp", [["Gain", "Vol 1", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"]], "Cab_Marshall1960TV_Condenser_Edge"],
    ["Amp_MarshallJVM410H", "Marshall JVM410H", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"]], "Cab_Marshall1960AX_Condenser_Cone"],
    ["Amp_MarshallPlexi", "Marshall Plexi", "Amp", [["Loudness1", "Loudness 1", 88, 1, 100, 1, "number"], ["Loudness2", "Loudness 2", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"]], "Cab_Marshall1960a_Ribbon_Cone"],
    ["Amp_OrangeAD50", "Orange AD50", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"], ["Mid", "Presence", 66, 1, 100, 1, "number"]], "Cab_OrangePPC412_Ribbon_Edge"],
    ["Amp_OrangeJimmyBean", "Orange 'Jimmy Bean' Amp", "Amp", [["Gain", "Volume", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"]], "Cab_OrangeJimmyBean_57_Edge"],
    ["Amp_OrangeOR100", "Orange OR100", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"]], "Cab_OrangePPC412_57_Cone"],
    ["Amp_OrangeOR50H", "Orange OR50H", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"], ["Punch", "Punch", 66, 1, 100, 1, "number"]], "Cab_OrangePPC412_Ribbon_Cone"],
    ["Amp_OrangeRockerverb", "Orange Rockerverb 50 MkII", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 66, 1, 100, 1, "number"]], "Cab_OrangePPC212OB_Condenser_Edge"],
    ["Amp_OrangeTinyTerror", "Orange Tiny Terror", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Tone", "Tone", 75, 1, 100, 1, "number"]], "Cab_OrangePPC212OB_Condenser_Cone"],
    ["Amp_TW22", "AMTW-22", "Amp", [["Gain", "Gain", 25, 1, 100, 1, "number"], ["Bass", "Bass", 40, 1, 100, 1, "number"], ["Mid", "Mid", 56, 1, 100, 1, "number"], ["Treble", "Treble", 65, 1, 100, 1, "number"]], "Cab_TW110C_Ribbon_Cone"],
    ["Amp_TW26", "AMTW-26", "Amp", [["Gain", "Gain", 64, 1, 100, 1, "number"], ["Bass", "Bass", 44, 1, 100, 1, "number"], ["Mid", "Mid", 55, 1, 100, 1, "number"], ["Treble", "Treble", 76, 1, 100, 1, "number"], ["Pres", "Presence", 69, 1, 100, 1, "number"]], "Cab_TW112C_Condenser_Edge"],
    ["Amp_TW40", "AMTW-40", "Amp", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Bass", "Bass", 80, 1, 100, 1, "number"], ["Mid", "Mid", 80, 1, 100, 1, "number"], ["Treble", "Treble", 80, 1, 100, 1, "number"], ["Pres", "Presence", 69, 1, 100, 1, "number"]], "Cab_TW410C_Ribbon_Edge"],
    ["Bass_Amp_BT600B", "BH-600B", "Amp", [["Gain", "Gain", 20, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["180", "180hz", -4, -12, 12, 0.5, "db"], ["340", "340hz", 2, -12, 12, 0.5, "db"], ["Mid", "Mid", 65, 1, 100, 1, "number"], ["1200", "1.2khz", 4, -12, 12, 0.5, "db"], ["2600", "2.6khz", -6, -12, 12, 0.5, "db"], ["Treble", "Treble", 75, 1, 100, 1, "number"], ["Compression", "Compression", 45, 0, 100, 1, "%"]], "Bass_Cab_BT115BC_Tube_Cone"],
    ["Bass_Amp_BT880B", "BH-880B", "Amp", [["Gain", "Gain", 12, 1, 100, 1, "number"], ["Bass", "Bass", 4, -12, 12, 0.5, "db"], ["Lo", "Low-Mid", -9, -12, 12, 0.5, "db"], ["LoFreq", "Low-Mid Freq.", 220, 30, 300, 2.5, "hz"], ["Mid", "Mid", 4, -12, 12, 0.5, "db"], ["MidFreq", "Mid Frequency", 1200, 200, 2e3, 20, "hz"], ["Hi", "High-Mid", -4, -12, 12, 0.5, "db"], ["HiFreq", "High-Mid Freq.", 1.6, 1.2, 12, 0.1, "khz"], ["Treble", "Treble", 6, -12, 12, 0.5, "db"]], "Bass_Cab_BT410BC_Condenser_Cone"],
    ["Bass_Amp_BT975B", "BH-975B", "Amp", [["Gain", "Gain", 65, 1, 100, 1, "number"], ["LoShift", "Low-Shift", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }], ["Bass", "Bass", 5, -12, 12, 0.5, "db"], ["Mid", "Mid", 6, -12, 12, 0.5, "db"], ["HiShift", "High-Shift", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }], ["Treble", "Treble", 4, -12, 12, 0.5, "db"]], "Bass_Cab_BT212BC_57_Edge"],
    ["Bass_Amp_CH300B", "CLH-300B", "Amp", [["Gain", "Gain", 2, 1, 100, 1, "number"], ["Bass", "Bass", 2, -12, 12, 0.5, "db"], ["Mid", "Mid", -5, -12, 12, 0.5, "db"], ["MidFreq", "Mid-Frequency", 480, 200, 2e3, 2, "hz"], ["Treble", "Treble", 4, -12, 12, 0.5, "db"], ["Enhance", "Enhance", 35, 1, 100, 1, "%"]], "Bass_Cab_CH210BC_Condenser_Edge"],
    ["Bass_Amp_CH350B", "CLH-350B", "Amp", [["Gain", "Gain", 31, 1, 100, 1, "number"], ["Bass", "Bass", 6, 1, 100, 1, "number"], ["Treble", "Treble", 88, 1, 100, 1, "number"], ["30", "30hz", 6, -12, 12, 0.5, "db"], ["90", "90hz", -4, -12, 12, 0.5, "db"], ["250", "250hz", -6, -12, 12, 0.5, "db"], ["800", "800hz", 3, -12, 12, 0.5, "db"], ["2500", "2.5khz", -5, -12, 12, 0.5, "db"], ["7500", "7.5khz", 4, -12, 12, 0.5, "db"], ["15000", "15khz", 6, -12, 12, 0.5, "db"]], "Bass_Cab_CH410BC_57_Cone"],
    ["Bass_Amp_CH600B", "CLH-600B", "Amp", [["Gain", "Gain", 5, 1, 100, 1, "number"], ["Bass", "Bass", 4, -12, 12, 0.5, "db"], ["Treble", "Treble", 5, -12, 12, 0.5, "db"], ["30", "30hz", -4, -12, 12, 0.5, "db"], ["90", "90hz", 2, -12, 12, 0.5, "db"], ["250", "250hz", 1, -12, 12, 0.5, "db"], ["800", "800hz", -6, -12, 12, 0.5, "db"], ["2500", "2.5khz", 0, -12, 12, 0.5, "db"], ["7500", "7.5khz", -9, -12, 12, 0.5, "db"], ["Compression", "Compression", 55, 1, 100, 1, "number"]], "Bass_Cab_CH310BC_Condenser_Edge"],
    ["Bass_Amp_CS240B", "CSS-240B", "Amp", [["Gain", "Gain", 22, 1, 100, 1, "number"], ["Bass", "Bass", 66, 1, 100, 1, "number"], ["Treble", "Treble", 68, 1, 100, 1, "number"]], "Bass_Cab_CS15BC_Tube_Edge"],
    ["Bass_Amp_CS300B", "CSS-300B", "Amp", [["Gain", "Gain", 10, 1, 100, 1, "number"], ["Bass", "Bass", 88, 1, 100, 1, "number"], ["LoMid", "Lo Mid", 58, 1, 100, 1, "number"], ["HiMid", "Hi Mid", 44, 1, 100, 1, "number"], ["Treble", "Treble", 68, 1, 100, 1, "number"]], "Bass_Cab_CS410BC_Condenser_Cone"],
    ["Bass_Amp_CS75B", "CSS-75B", "Amp", [["Gain", "Gain", 45, 1, 100, 1, "number"], ["Bass", "Bass", 2, -12, 12, 0.5, "db"], ["Mid", "Mid", 4, -12, 12, 0.5, "db"], ["Treble", "Treble", 3, -12, 12, 0.5, "db"]], "Bass_Cab_CS112BC_Condenser_Cone"],
    ["Bass_Amp_EdenE300", "Eden E300", "Amp", [["Gain", "Gain", 12, 1, 100, 1, "number"], ["Bass", "Bass", 4, -12, 12, 0.5, "db"], ["Mid", "Mid", 4, -12, 12, 0.5, "db"], ["Treble", "Treble", -5, -12, 12, 0.5, "db"], ["Enhance", "Enhance", 35, 1, 100, 1, "%"]], ""],
    ["Bass_Amp_EdenWT550", "Eden WT550", "Amp", [["Gain", "Gain", 12, 1, 100, 1, "number"], ["Bass", "Bass", 4, -12, 12, 0.5, "db"], ["Lo", "Low-Mid", -9, -12, 12, 0.5, "db"], ["LoFreq", "Low-Mid Freq.", 220, 30, 300, 2.5, "hz"], ["Mid", "Mid", 4, -12, 12, 0.5, "db"], ["MidFreq", "Mid Frequency", 1200, 200, 2e3, 20, "hz"], ["Hi", "High-Mid", -4, -12, 12, 0.5, "db"], ["HiFreq", "High-Mid Freq.", 1.6, 1.2, 12, 0.1, "khz"], ["Treble", "Treble", 6, -12, 12, 0.5, "db"], ["Enhance", "Enhance", 35, 1, 100, 1, "%"]], ""],
    ["Bass_Amp_EdenWT800", "Eden WT800", "Amp", [["Gain", "Gain", 12, 1, 100, 1, "number"], ["Bass", "Bass", 4, -12, 12, 0.5, "db"], ["Lo", "Low-Mid", -9, -12, 12, 0.5, "db"], ["LoFreq", "Low-Mid Freq.", 220, 30, 300, 2.5, "hz"], ["Mid", "Mid", 4, -12, 12, 0.5, "db"], ["MidFreq", "Mid Frequency", 1200, 200, 2e3, 20, "hz"], ["Hi", "High-Mid", -4, -12, 12, 0.5, "db"], ["HiFreq", "High-Mid Freq.", 1.6, 1.2, 12, 0.1, "khz"], ["Treble", "Treble", 6, -12, 12, 0.5, "db"], ["Enhance", "Enhance", 35, 1, 100, 1, "%"]], ""],
    ["Bass_Amp_HT100B", "HW100B", "Amp", [["Gain", "Gain", 66, 1, 100, 1, "number"], ["Bass", "Bass", 88, 1, 100, 1, "number"], ["Mid", "Mid", 68, 1, 100, 1, "number"], ["Treble", "Treble", 44, 1, 100, 1, "number"], ["Pres", "Presence", 30, 1, 100, 1, "number"]], "Bass_Cab_GB415BC_57_Cone"],
    ["Bass_Amp_HT300B", "HW-300B", "Amp", [["Gain", "Gain", 68, 1, 100, 1, "number"], ["Bass", "Bass", 88, 1, 100, 1, "number"], ["Mid", "Mid", 24, 1, 100, 1, "number"], ["MidFreq", "Mid-Frequency", 1, 0, 4, 1, "enum", { One: "0", Two: "1", Three: "2", Four: "3", Five: "4" }], ["Treble", "Treble", 88, 1, 100, 1, "number"], ["HiShift", "High-Shift", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }], ["LoShift", "Low-Shift", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }]], "Bass_Cab_AT810BC_Tube_Edge"],
    ["Bass_Amp_HT400B", "HW-400B", "Amp", [["Gain", "Gain", 100, 1, 100, 1, "number"], ["Bass", "Bass", 4, -12, 12, 0.5, "db"], ["Mid", "Mid", 4, -12, 12, 0.5, "db"], ["Treble", "Treble", 4, -12, 12, 0.5, "db"], ["HiShift", "High-Shift", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }], ["LoShift", "Low-Shift", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }]], "Bass_Cab_CA1510BC_Condenser_Cone"],
    ["Bass_Amp_LT25B", "LW-25B", "Amp", [["Gain", "Gain", 15, 1, 100, 1, "number"], ["Bass", "Bass", 88, 1, 100, 1, "number"], ["Mid", "Mid", 88, 1, 100, 1, "number"], ["MidFreq", "Mid-Frequency", 0, 0, 2, 1, "enum", { One: "0", Two: "1", Three: "2" }], ["Treble", "Treble", 88, 1, 100, 1, "number"], ["HiShift", "High-Shift", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }], ["LoShift", "Low-Shift", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }]], "Bass_Cab_AT1150BC_Tube_Edge"],
    ["Bass_Amp_LT85B", "LW-85B", "Amp", [["Gain", "Gain", 44, 1, 100, 1, "number"], ["Bass", "Bass", 44, 1, 100, 1, "number"], ["Mid", "Mid", 44, 1, 100, 1, "number"], ["Treble", "Treble", 44, 1, 100, 1, "number"], ["HiShift", "High-Shift", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }]], "Bass_Cab_TW215BC_57_Cone"],
    ["Bass_Amp_OrangeAD200B", "Orange AD200B", "Amp", [["Gain", "Gain", 88, 1, 100, 1, "number"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 50, 1, 100, 1, "number"]], ""],
    ["Bass_Cab_AT1150BC", "AT-1150BC", "Cabinet"],
    ["Bass_Cab_AT810BC", "AT-810BC", "Cabinet"],
    ["Bass_Cab_BT115BC", "BH-115BC", "Cabinet"],
    ["Bass_Cab_BT212BC", "BH-212BC", "Cabinet"],
    ["Bass_Cab_BT410BC", "BH-410BC", "Cabinet"],
    ["Bass_Cab_CA1510BC", "CA-1510BC", "Cabinet"],
    ["Bass_Cab_CH210BC", "CH-21BC", "Cabinet"],
    ["Bass_Cab_CH310BC", "CH-3120BC", "Cabinet"],
    ["Bass_Cab_CH410BC", "CH-410BC", "Cabinet"],
    ["Bass_Cab_CS112BC", "CS-112BC", "Cabinet"],
    ["Bass_Cab_CS15BC", "CS-15BC", "Cabinet"],
    ["Bass_Cab_CS410BC", "CS-410BC", "Cabinet"],
    ["Bass_Cab_EdenD115XLT", "Eden D115XLT", "Cabinet"],
    ["Bass_Cab_EdenD212XLT", "Eden D212XLT", "Cabinet"],
    ["Bass_Cab_EdenD410XST", "Eden D410XST", "Cabinet"],
    ["Bass_Cab_EdenD610XST", "Eden D610XST", "Cabinet"],
    ["Bass_Cab_GB415BC", "GB-415BC", "Cabinet"],
    ["Bass_Cab_OrangeOBC115", "Orange OBC115", "Cabinet"],
    ["Bass_Cab_OrangeOBC810", "Orange OBC810", "Cabinet"],
    ["Bass_Cab_TW215BC", "TW-215BC", "Cabinet"],
    ["Bass_Pedal_BassAutoFilter", "Bass Auto Filter", "EQ & filters", [["Sens", "Sensitivity", 88, 1, 100, 1, "number"], ["Attack", "Attack Speed", 15, 1, 250, 1, "ms"], ["Release", "Release Speed", 120, 10, 1e3, 10, "ms"], ["FilterType", "Filter Type", 1, 0, 2, 1, "enum", { LP: "0", BP: "1", HP: "2" }], ["Res", "Mix", 38, 1, 100, 1, "%"]]],
    ["Bass_Pedal_BassChorus", "Bass Chorus", "Modulation", [["Rate", "Rate", 1, 0.1, 10, 0.1, "hz"], ["Mix", "Mix", 80, 0, 100, 1, "%"], ["Depth", "Depth", 65, 1, 100, 1, "%"], ["LoFilter", "Low Filter", 62, 1, 100, 1, "number"]]],
    ["Bass_Pedal_BassDistortion", "Bass Distortion", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 28, 1, 100, 1, "number"], ["Filter", "Filter", 50, 1, 100, 1, "%"]]],
    ["Bass_Pedal_BassEnbig", "Bass Enbiggenator", "Modulation", [["Rate", "Rate", 4, 0.1, 10, 0.1, "hz"], ["Mix", "Mix", 45, 0, 100, 1, "%"], ["Depth", "Depth", 55, 1, 100, 1, "%"], ["Filter", "Filter", 30, 1, 100, 1, "%"]]],
    ["Bass_Pedal_BassEQ8", "8-Band Bass EQ", "EQ & filters", [["30", "30hz", 8, -15, 15, 1, "db"], ["75", "75hz", 3, -15, 15, 1, "db"], ["185", "185hz", -9, -15, 15, 1, "db"], ["460", "460hz", -2, -15, 15, 1, "db"], ["1100", "1.1khz", 2, -15, 15, 1, "db"], ["2700", "2.7khz", -3, -15, 15, 1, "db"], ["6800", "6.8khz", 2, -15, 15, 1, "db"], ["16000", "16khz", 4, -15, 15, 1, "db"]]],
    ["Bass_Pedal_BassFilterDelay", "Bass Filter Delay", "Delay", [["Time", "Time", 360, 20, 2e3, 10, "ms"], ["Feedback", "Feedback", 45, 0, 100, 1, "%"], ["Mix", "Mix", 55, 1, 100, 1, "%"], ["Filter", "Low Filter", 20, 1, 100, 1, "number"]]],
    ["Bass_Pedal_BassFilterEcho", "Bass Filter Echo", "Delay", [["Time", "Time", 120, 20, 2e3, 10, "ms"], ["Feedback", "Feedback", 69, 0, 100, 1, "%"], ["Mix", "Mix", 65, 1, 100, 1, "%"], ["Filter", "Low Filter", 20, 1, 100, 1, "number"]]],
    ["Bass_Pedal_BassFlanger", "Bass Flange", "Modulation", [["Rate", "Rate", 20, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "%"], ["Mix", "Mix", 65, 0, 100, 1, "%"], ["Filter", "Filter", 50, 1, 100, 1, "%"]]],
    ["Bass_Pedal_BassFuzz", "Bass Fuzz", "Drive", [["Gain", "Gain", 66, 1, 100, 1, "number"], ["Tone", "Tone", 10, 1, 100, 1, "number"], ["Filter", "Filter", 75, 1, 100, 1, "%"]]],
    ["Bass_Pedal_BassOverdrive", "Bass Overdrive", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 40, 1, 100, 1, "number"], ["Blend", "Blend", 55, 1, 100, 1, "%"], ["Filter", "Filter", 75, 1, 100, 1, "%"]]],
    ["Bass_Pedal_BassPhase", "Bass Phase", "Modulation", [["Rate", "Rate", 78, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "%"], ["Mix", "Mix", 65, 0, 100, 1, "%"], ["Filter", "Filter", 65, 1, 100, 1, "%"]]],
    ["Bass_Pedal_BassSubOctave", "Bass Sub Octave", "Pitch", [["Mix", "Mix", 70, 0, 100, 1, "%"], ["Tone", "Tone", 88, 1, 100, 1, "number"]]],
    ["Bass_Pedal_BassWah", "Bass Wah", "EQ & filters", [["Auto", "Auto-Mode", 1, 0, 1, 1, "enum", { OFF: "0", ON: "1" }], ["Sens", "Sensitivity", 68, 1, 100, 1, "number"], ["Speed", "Speed", 89, 1, 100, 1, "number"], ["Pedal", "Pedal (Auto=OFF)", 50, 1, 100, 1, "number"]]],
    ["Bass_Pedal_EdenWTDI", "Eden WT D.I.", "EQ & filters", [["Gain", "Gain", 65, 1, 100, 1, "number"], ["Bass", "Bass", 4, -12, 12, 0.5, "db"], ["Mid", "Mid", 4, -12, 12, 0.5, "db"], ["Treble", "Treble", -5, -12, 12, 0.5, "db"], ["Enhance", "Enhance", 35, 1, 100, 1, "%"], ["LoShift", "Bass Boost", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }], ["MidShift", "Mid-Shift", 1, 0, 1, 1, "enum", { Off: "0", On: "1" }], ["Compression", "Compression", 45, 0, 100, 1, "%"]]],
    ["Bass_Pedal_MBComp", "MB Comp", "Dynamics", [["Compress", "Compression", 40, 1, 100, 1, "number"], ["Rate", "Recovery Speed", 40, 1, 100, 1, "number"], ["Filter", "Transition Band", 600, 100, 1e3, 10, "hz"]]],
    ["Cab_AT0112C", "AT-0112C", "Cabinet"],
    ["Cab_AT1121C", "AT-112.1C", "Cabinet"],
    ["Cab_Audiophile", "Audiophile Speakers", "Speaker"],
    ["Cab_BoomBox", "Boom Box", "Speaker"],
    ["Cab_BT1120C", "BT-1120C", "Cabinet"],
    ["Cab_BT1121C", "BT-112.1C", "Cabinet"],
    ["Cab_BT410C", "BT-410C", "Cabinet"],
    ["Cab_CA112C", "CA-112C", "Cabinet"],
    ["Cab_CA215C", "CA-215C", "Cabinet"],
    ["Cab_CA412C", "CA-412C", "Cabinet"],
    ["Cab_CabinetRadio", "Console Radio", "Speaker"],
    ["Cab_CS1120C", "CSS-1120C", "Cabinet"],
    ["Cab_CS1515C", "CSS-1515C", "Cabinet"],
    ["Cab_CS212C", "CSS-212C", "Cabinet"],
    ["Cab_EN212C", "EN-212C", "Cabinet"],
    ["Cab_EN4120C", "EN-4120C", "Cabinet"],
    ["Cab_GB412CMKIII", "GB-412 MKIII", "Cabinet"],
    ["Cab_GB412CMKII", "GB-412 MKII", "Cabinet"],
    ["Cab_GB412CMKI", "GB-412 MKI", "Cabinet"],
    ["Cab_Gramophone", "Gramophone", "Speaker"],
    ["Cab_HG2120C", "HG-2120C", "Cabinet"],
    ["Cab_HG212C", "HG-212C", "Cabinet"],
    ["Cab_HG215C", "HG-215C", "Cabinet"],
    ["Cab_JukeBox", "Jukebox", "Speaker"],
    ["Cab_Marshall1936", "Marshall 1936", "Cabinet"],
    ["Cab_Marshall1960AX", "Marshall 1960 AX", "Cabinet"],
    ["Cab_Marshall1960a", "Marshall 1960a", "Cabinet"],
    ["Cab_Marshall1960TV", "Marshall 1960 TV", "Cabinet"],
    ["Cab_OrangeJimmyBean", "Orange 'Jimmy Bean' Cab", "Cabinet"],
    ["Cab_OrangePPC212OB", "Orange PPC212OB", "Cabinet"],
    ["Cab_OrangePPC412", "Orange PPC412", "Cabinet"],
    ["Cab_PA1152C", "PS-115.2C", "Speaker"],
    ["Cab_PA600C", "PS-600", "Speaker"],
    ["Cab_PA999C", "PA-999C", "Speaker"],
    ["Cab_TW110C", "TW-110C", "Cabinet"],
    ["Cab_TW112C", "TW-112C", "Cabinet"],
    ["Cab_TW410C", "TW-410C", "Cabinet"],
    ["Cab_VintageHiFi", "Vintage Hi-Fi setup", "Speaker"],
    ["DI_Amp_BassDriver", "DI. Bass Driver", "Amp", [["Gain", "Gain", 50, 1, 100, 1, "number"], ["Bass", "Bass", 66, 1, 100, 1, "number"], ["Pres", "Presence", 45, 1, 100, 1, "number"], ["Treble", "Treble", 65, 1, 100, 1, "number"], ["Blend", "Blend", 71, 0, 100, 1, "%"]], "Cab_PA1152C"],
    ["DI_Amp_MixerPre", "DI. Mixer", "Amp", [["Gain", "Gain", 10, 1, 100, 1, "number"], ["Bass", "Bass", 50, 1, 100, 1, "number"], ["Mid", "Mid", 50, 1, 100, 1, "number"], ["Treble", "Treble", 50, 1, 100, 1, "number"], ["Tone", "Tone", 76, 1, 100, 1, "number"]], "Cab_PA600C"],
    ["DI_Amp_TubePre", "DI. Pre Tube", "Amp", [["Gain", "Gain", 10, 1, 100, 1, "number"], ["Bass", "Bass", 50, 1, 100, 1, "number"], ["Mid", "Mid", 50, 1, 100, 1, "number"], ["Treble", "Treble", 50, 1, 100, 1, "number"], ["MidFreq", "Mid. Freq. Select", 1, 0, 2, 1, "number"]], "Cab_PA999C"],
    ["Pedal_80sFlanger", "80's Flanger", "Modulation", [["Rate", "Rate", 22, 1, 100, 1, "number"], ["Depth", "Depth", 54, 1, 100, 1, "%"], ["Mix", "Mix", 20, 1, 100, 1, "%"]]],
    ["Pedal_AcousticEmulator", "Acoustic Emulator", "EQ & filters", [["Body", "Body", 68, 1, 100, 1, "number"], ["Mid", "Mid-range", 22, 1, 100, 1, "number"], ["MidShift", "Mid Frequency", 775, 50, 5e3, 25, "hz"], ["Tone", "Tone", 82, 1, 100, 1, "number"]]],
    ["Pedal_AmpEQ", "Amp EQ", "EQ & filters", [["Bass", "Bass", 44, 1, 100, 1, "number"], ["BassFreq", "Bass Freq.", 1, 0, 1, 1, "enum", { One: "0", Two: "1" }], ["Mid", "Midrange", 50, 1, 100, 1, "number"], ["MidShift", "Mid Freq. Shift", 1, 0, 2, 1, "enum", { One: "0", Two: "1", Three: "2" }], ["Treble", "Treble", 50, 1, 100, 1, "number"], ["TrebleFreq", "Treble Freq.", 1, 0, 1, 1, "enum", { One: "0", Two: "1" }]]],
    ["Pedal_AmpTrem", "Amp Trem", "Tremolo & vibrato", [["Speed", "Speed", 33, 1, 100, 1, "number"], ["Depth", "Mix", 50, 1, 100, 1, "number"]]],
    ["Pedal_AmpVibe", "Amp Vibe", "Tremolo & vibrato", [["Speed", "Speed", 57, 1, 100, 1, "number"], ["Mix", "Mix", 73, 1, 100, 1, "%"]]],
    ["Pedal_AnalogueDelay", "Analog Delay", "Delay", [["Time", "Time", 270, 10, 1e3, 10, "ms"], ["Feedback", "Feedback", 92, 0, 100, 1, "%"], ["Mix", "Mix", 55, 1, 100, 1, "%"]]],
    ["Pedal_AutoFilter", "Auto Filter", "EQ & filters", [["Sens", "Sensitivity", 62, 1, 100, 1, "number"], ["Attack", "Attack Speed", 16, 1, 250, 1, "ms"], ["Release", "Release Speed", 110, 10, 1e3, 10, "ms"], ["FilterType", "Filter Type", 0, 0, 2, 1, "enum", { LP: "0", BP: "1", HP: "2" }], ["Res", "Mix", 95, 1, 100, 1, "%"]]],
    ["Pedal_AutoVibe", "Auto Vibe", "Tremolo & vibrato", [["Sens", "Sensitivity", 67, 1, 100, 1, "number"], ["Mix", "Mix", 47, 1, 100, 1, "%"], ["Attack", "Attack Speed", 24, 1, 250, 1, "ms"], ["Release", "Release Speed", 260, 10, 1e3, 10, "ms"]]],
    ["Pedal_BakedRotatoe", "Baked Rotatoe", "Modulation", [["Rate", "Rate", 100, 1, 100, 1, "number"], ["Depth", "Depth", 75, 1, 100, 1, "%"], ["Mix", "Mix", 52, 1, 100, 1, "%"], ["Balance", "Balance", 45, 1, 100, 1, "%"]]],
    ["Pedal_BassEmulator", "Guitar>Bass Emulator", "EQ & filters", [["Body", "Body", 44, 1, 100, 1, "number"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_BitCruncher", "Bit Cruncher", "EQ & filters", [["Mix", "Mix", 81, 1, 100, 1, "%"], ["Attack", "Filter", 45, 1, 100, 1, "number"], ["Release", "Downsample", 15, 0, 32, 1, "number"], ["FilterType", "Bit Depth", 4, 2, 8, 1, "number"], ["Sens", "Rectify", 80, 1, 100, 1, "number"]]],
    ["Pedal_BobFilter", "Analog Filter", "EQ & filters", [["Sens", "Sensitivity", 86, 1, 100, 1, "number"], ["Attack", "Attack Speed", 16, 1, 250, 1, "ms"], ["Release", "Release Speed", 400, 10, 1e3, 10, "ms"], ["Filter", "Filter Type", 1, 0, 2, 1, "enum", { LP: "0", BP: "1", HP: "2" }], ["Mix", "Mix", 95, 1, 100, 1, "%"]]],
    ["Pedal_BuzzOne", "Buzz 1", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_BuzzToo", "Buzz 2", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_CaptFuzzle", "Captain Fuzzle", "Drive", [["Gain", "Gain", 100, 1, 150, 1, "number"], ["Tone", "Tone", 14, 1, 100, 1, "number"]]],
    ["Pedal_Chorus", "Chorus", "Modulation", [["Rate", "Rate", 2, 0.1, 10, 0.1, "hz"], ["Depth", "Depth", 30, 1, 100, 1, "%"], ["Mix", "Mix", 85, 0, 100, 1, "%"]]],
    ["Pedal_Chorus20", "Chorus 2.0", "Modulation", [["Rate", "Rate", 0.5, 0.1, 10, 0.1, "hz"], ["Depth", "Depth", 30, 1, 100, 1, "%"], ["Mix", "Mix", 35, 0, 100, 1, "%"]]],
    ["Pedal_ClassicFlanger", "Classic Flange", "Modulation", [["Rate", "Rate", 25, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "%"], ["Mix", "Mix", 50, 1, 100, 1, "%"]]],
    ["Pedal_Compression", "Compression", "Dynamics", [["Comp", "Compression", 66, 1, 100, 1, "number"], ["Attack", "Attack", 30, 1, 100, 1, "ms"], ["Release", "Release", 200, 10, 1e3, 10, "ms"]]],
    ["Pedal_CosmicEcho", "Cosmonaut Echo", "Delay", [["Time", "Time", 490, 10, 1e3, 10, "ms"], ["Feedback", "Feedback", 82, 0, 100, 1, "%"], ["Mix", "Mix", 22, 1, 100, 1, "%"]]],
    ["Pedal_CustomDrive", "Custom Drive", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 50, 1, 100, 1, "number"], ["Voice", "Voicing", 1, 0, 1, 1, "enum", { UK: "0", CA: "1" }]]],
    ["Pedal_DigitalChorus", "Digital Chorus", "Modulation", [["Rate", "Rate", 0.5, 0.1, 10, 0.1, "hz"], ["Mix", "Mix", 42, 0, 100, 1, "%"], ["Depth", "Depth", 65, 1, 100, 1, "%"], ["LoFilter", "LoFilter", 22, 1, 100, 1, "%"], ["HiFilter", "HiFilter", 22, 1, 100, 1, "%"]]],
    ["Pedal_DigitalVerb", "Digital Verb", "Reverb", [["Time", "Time", 73, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "number"], ["Mix", "Mix", 50, 1, 100, 1, "%"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_Distortion", "Distortion", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 60, 1, 100, 1, "number"]]],
    ["Pedal_Enbiggenator", "Enbiggenator", "Modulation", [["Rate", "Rate", 25, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "%"], ["Mix", "Mix", 50, 1, 100, 1, "%"]]],
    ["Pedal_EQ5", "5-Band Graphic EQ", "EQ & filters", [["63", "63hz", -6, -15, 15, 1, "db"], ["250", "250hz", 3, -15, 15, 1, "db"], ["750", "750hz", 10, -15, 15, 1, "db"], ["2200", "2.2khz", 6, -15, 15, 1, "db"], ["5700", "5.7khz", -7, -15, 15, 1, "db"]]],
    ["Pedal_EQ8", "8-Band Graphic EQ", "EQ & filters", [["50", "50HZ", 4, -15, 15, 1, "db"], ["100", "100HZ", 1, -15, 15, 1, "db"], ["200", "200HZ", -8, -15, 15, 1, "db"], ["400", "400HZ", -2, -15, 15, 1, "db"], ["800", "800HZ", -1, -15, 15, 1, "db"], ["1600", "1.6KHZ", -5, -12, 12, 1, "db"], ["3200", "3.2KHZ", -1, -12, 12, 1, "db"], ["6400", "6.4KHZ", 6, -12, 12, 1, "db"]]],
    ["Pedal_FuzzWasHe", "Fuzz Was He?", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_GermaniumDrive", "Germanium Drive", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_Limiter", "Limiter", "Dynamics", [["Limit", "Limit", 25, 1, 100, 1, "number"], ["Rate", "Speed", 60, 1, 100, 1, "number"]]],
    ["Pedal_LineDrive", "Line Drive", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_LoFiFilter", "Lo-Fi Filter", "EQ & filters", [["FilterType", "Hi Cut", 30, 1, 100, 1, "number"], ["Mix", "Lo Cut", 88, 1, 100, 1, "number"]]],
    ["Pedal_MarshallGuvnorPlus", "Marshall Guv'nor Plus", "Drive", [["Gain", "Gain", 12, 1, 100, 1, "number"], ["Deep", "Deep", 30, 1, 100, 1, "%"], ["Bass", "Bass", 75, 1, 100, 1, "number"], ["Mid", "Mid", 66, 1, 100, 1, "number"], ["Treble", "Treble", 50, 1, 100, 1, "number"]]],
    ["Pedal_MarshallSupervibe", "Marshall Supervibe", "Modulation", [["Rate", "Speed", 12, 1, 100, 1, "number"], ["Depth", "Depth", 30, 1, 100, 1, "%"], ["Wave", "Wave", 40, 1, 100, 1, "number"], ["Mix", "Filter", 40, 0, 100, 1, "number"]]],
    ["Pedal_MetalDistortion", "Alloy Distortion", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 71, 1, 100, 1, "number"]]],
    ["Pedal_ModDelay", "Mod Delay", "Delay", [["Time", "Time", 360, 10, 1e3, 10, "ms"], ["Feedback", "Feedback", 60, 0, 100, 1, "%"], ["Mix", "Mix", 70, 1, 100, 1, "%"], ["Depth", "Mod Depth", 45, 1, 100, 1, "%"], ["Rate", "Mod Rate", 2.5, 0.1, 10, 0.1, "hz"]]],
    ["Pedal_ModernFlanger", "Modern Flange", "Modulation", [["Rate", "Rate", 25, 1, 100, 1, "number"], ["Depth", "Depth", 65, 1, 100, 1, "%"], ["Mix", "Mix", 33, 1, 100, 1, "%"], ["Regen", "Regen.", 90, 1, 100, 1, "%"]]],
    ["Pedal_ModernWah", "Modern Wah", "EQ & filters", [["Auto", "Auto-Mode", 1, 0, 1, 1, "enum", { OFF: "0", ON: "1" }], ["Sens", "Sensitivity", 68, 1, 100, 1, "number"], ["Speed", "Speed", 97, 1, 100, 1, "number"], ["Pedal", "Pedal (Auto=OFF)", 50, 1, 100, 1, "number"]]],
    ["Pedal_MultiPitch", "MultiPitch", "Pitch", [["Pitch1", "Pitch 1", -12, -24, 24, 0.5, "number"], ["Mix", "Mix", 50, 1, 100, 1, "%"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_MultiTrem", "Multi-Trem", "Tremolo & vibrato", [["Speed", "Speed", 62, 1, 100, 1, "number"], ["Mix", "Mix", 89, 1, 100, 1, "%"], ["Waveform", "Waveform", 2, 0, 4, 1, "enum", { Sine: "0", Triangle: "1", Square: "2", "Square Short": "3", "Square Long": "4" }]]],
    ["Pedal_MultiVibe", "Multi-Vibe", "Tremolo & vibrato", [["Speed", "Speed", 74, 1, 100, 1, "number"], ["Mix", "Mix", 93, 1, 100, 1, "%"], ["Waveform", "Waveform", 3, 0, 4, 1, "enum", { Sine: "0", Triangle: "1", Square: "2", "Square Short": "3", "Square Long": "4" }]]],
    ["Pedal_NoFiEcho", "No-Fi Echo", "Delay", [["Time", "Time", 360, 10, 1e3, 10, "ms"], ["Feedback", "Feedback", 68, 0, 100, 1, "%"], ["Mix", "Mix", 76, 1, 100, 1, "%"]]],
    ["Pedal_NoiseGate", "Noise Gate", "Dynamics", [["Thresh", "Threshold", -55, -90, -40, 0.5, "db"], ["Rate", "Rate", 81, 1, 100, 1, "number"]]],
    ["Pedal_NPNDelay", "Classic NPN Delay", "Delay", [["Time", "Time", 360, 10, 1e3, 10, "ms"], ["Feedback", "Feedback", 69, 0, 100, 1, "%"], ["Mix", "Mix", 40, 1, 100, 1, "%"]]],
    ["Pedal_OctaveUp", "OctaveUp!", "Pitch", [["Mix", "Octave-UP!", 66, 1, 100, 1, "%"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_Octavius", "Octavius", "Pitch", [["Mix", "Mix", 66, 1, 100, 1, "%"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_OilCanEcho", "Oil-Can Echo", "Delay", [["Time", "Time", 360, 10, 1e3, 10, "ms"], ["Feedback", "Feedback", 70, 0, 100, 1, "%"], ["Mix", "Mix", 50, 1, 100, 1, "%"]]],
    ["Pedal_OmniMod", "Omni-Mod", "Modulation", [["Rate", "Rate", 68, 1, 100, 1, "number"], ["Depth", "Depth", 72, 1, 100, 1, "%"], ["Mix", "Mix", 71, 1, 100, 1, "%"]]],
    ["Pedal_Phaser", "Phaser-363", "Modulation", [["Rate", "Rate", 25, 1, 100, 1, "number"]]],
    ["Pedal_PlanePhase", "Plane Phase", "Modulation", [["Rate", "Rate", 25, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "%"], ["Mix", "Mix", 50, 1, 100, 1, "%"]]],
    ["Pedal_PlateVerb", "Plate Reverb", "Reverb", [["Time", "Time", 40, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "number"], ["Mix", "Mix", 50, 1, 100, 1, "%"], ["Voice", "Voice", 1, 0, 1, 1, "enum", { "1": "0", "2": "1" }]]],
    ["Pedal_RangeBooster", "Range Booster", "EQ & filters", [["Boost", "Boost!", 85, 1, 100, 1, "%"]]],
    ["Pedal_RingMod", "Ring Mod", "Modulation", [["Attack", "Rate", 25, 1, 250, 5, "ms"], ["Depth", "Depth", 50, 1, 100, 1, "%"], ["Sensitivity", "Mix", 50, 1, 100, 1, "%"], ["Waveform", "Funk", 0, 0, 1, 1, "enum", { Sine: "0", Saw: "1" }]]],
    ["Pedal_SendInTheClones", "Send In The Clones!", "Modulation", [["Clones", "CLONES!", 50, 1, 100, 1, "%"], ["Depth", "Depth", 50, 1, 100, 1, "%"], ["Mix", "Mix", 50, 1, 100, 1, "%"]]],
    ["Pedal_ShaverPhaser", "Shaver Phaser", "Modulation", [["Rate", "Rate", 25, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "%"]]],
    ["Pedal_ShredZone", "Shred Zone", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Bass", "Bass", 0, -9, 9, 0.5, "db"], ["Mid", "Mid", 0, -9, 9, 0.5, "db"], ["Treble", "Treble", 0, -9, 9, 0.5, "db"]]],
    ["Pedal_SpringReverb", "Spring Reverb", "Reverb", [["Time", "Time", 60, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "number"], ["Mix", "Mix", 50, 1, 100, 1, "%"]]],
    ["Pedal_SuperDrive", "Super Drive", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 50, 1, 100, 1, "number"]]],
    ["Pedal_Swole", "Swole", "Dynamics", [["Smash", "Smash", 66, 1, 100, 1, "%"], ["Rate", "Rate", 81, 1, 100, 1, "number"]]],
    ["Pedal_TremOle", "TremOle'", "Tremolo & vibrato", [["Sens", "Sensitivity", 75, 1, 100, 1, "number"], ["Mix", "Mix", 50, 1, 100, 1, "%"], ["Attack", "Attack Speed", 10, 1, 250, 1, "ms"], ["Release", "Release Speed", 200, 10, 1e3, 10, "ms"]]],
    ["Pedal_Tremolo", "Tremolo", "Tremolo & vibrato", [["Speed", "Speed", 81, 1, 100, 1, "number"], ["Mix", "Mix", 39, 1, 100, 1, "%"]]],
    ["Pedal_TubeSpring", "Tube Spring Reverb", "Reverb", [["Mix", "Mix", 40, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "number"]]],
    ["Pedal_UKWah", "UK Wah", "EQ & filters", [["Auto", "Auto-Mode", 1, 0, 1, 1, "enum", { OFF: "0", ON: "1" }], ["Sens", "Sensitivity", 72, 1, 100, 1, "number"], ["Speed", "Speed", 85, 1, 100, 1, "number"], ["Pedal", "Pedal (Auto=OFF)", 15, 1, 100, 1, "number"]]],
    ["Pedal_USWah", "US Wah", "EQ & filters", [["Auto", "Auto-Mode", 1, 0, 1, 1, "enum", { OFF: "0", ON: "1" }], ["Sens", "Sensitivity", 75, 1, 100, 1, "number"], ["Speed", "Speed", 90, 1, 100, 1, "number"], ["Pedal", "Pedal (Auto=OFF)", 88, 1, 100, 1, "number"]]],
    ["Pedal_ValveEcho", "Valve Echo", "Delay", [["Time", "Time", 630, 10, 1e3, 10, "ms"], ["Feedback", "Feedback", 70, 0, 100, 1, "%"], ["Mix", "Mix", 46, 1, 100, 1, "%"]]],
    ["Pedal_VintageChorus", "Vintage Chorus", "Modulation", [["Rate", "Rate", 0.5, 0.1, 10, 0.1, "hz"], ["Mix", "Mix", 40, 0, 100, 1, "%"], ["Depth", "Depth", 65, 1, 100, 1, "%"]]],
    ["Pedal_VintageDistortion", "Vintage Distortion", "Drive", [["Gain", "Gain", 80, 1, 100, 1, "number"], ["Tone", "Tone", 60, 1, 100, 1, "number"]]],
    ["Pedal_VintageFlanger", "Vintage Flanger", "Modulation", [["Rate", "Rate", 25, 1, 100, 1, "number"], ["Depth", "Depth", 50, 1, 100, 1, "%"], ["Mix", "Mix", 50, 1, 100, 1, "%"]]],
    ["Rack_RotaVibe", "RotaVibe", "Modulation", [["Rate", "Rate", 100, 1, 100, 1, "number"], ["Mix", "Mix", 70, 0, 100, 1, "%"], ["Depth", "Depth", 48, 1, 100, 1, "%"], ["Balance", "Balance", 40, 1, 100, 1, "%"]]],
    ["Rack_StereoAnalogVibe", "Stereo Analog Vibrato", "Tremolo & vibrato", [["Speed", "Speed", 66, 1, 100, 1, "number"], ["Mix", "Mix", 44, 1, 100, 1, "%"], ["Waveform", "Waveform", 1, 0, 2, 1, "enum", { Sine: "0", Triangle: "1", Square: "2" }]]],
    ["Rack_StereoPhaser", "Stereo Phaser", "Modulation", [["Rate", "Rate", 0.5, 0.1, 10, 0.1, "hz"], ["Mix", "Mix", 40, 0, 100, 1, "%"], ["Depth", "Depth", 55, 1, 100, 1, "%"]]],
    ["Rack_StereoTubeTrem", "Stereo Tube Trem", "Tremolo & vibrato", [["Speed", "Speed", 77, 1, 100, 1, "number"], ["Mix", "Mix", 80, 1, 100, 1, "%"], ["Waveform", "Waveform", 2, 0, 2, 1, "enum", { Sine: "0", Triangle: "1", Square: "2" }]]],
    ["Rack_StudioChamber", "Studio Chamber Reverb", "Reverb", [["Time", "Decay", 66, 1, 100, 1, "number"], ["Depth", "Diffusion", 80, 1, 100, 1, "number"], ["Mix", "Mix", 50, 1, 100, 1, "%"], ["Tone", "Tone", 60, 1, 100, 1, "number"]]],
    ["Rack_StudioChorus", "Studio Chorus", "Modulation", [["Rate", "Rate", 0.5, 0.1, 10, 0.1, "hz"], ["Mix", "Mix", 65, 0, 100, 1, "%"], ["Depth", "Depth", 67, 1, 100, 1, "%"], ["Stereo", "Stereo", 44, 1, 100, 1, "%"], ["Delay", "Delay", 20, 1, 100, 1, "number"], ["LoFilter", "LoFilter", 22, 1, 100, 1, "%"], ["HiFilter", "HiFilter", 22, 1, 100, 1, "%"]]],
    ["Rack_StudioCompressor", "Studio Compressor", "Dynamics", [["Threshold", "Threshold", -22.5, -50, 0, 0.5, "db"], ["Ratio", "Ratio", 2, 0, 4, 1, "enum", { "1.5:1": "0", "2:1": "1", "4:1": "2", "8:1": "3", "20:1": "4" }], ["Attack", "Attack", 75, 0, 250, 1, "ms"], ["Release", "Release", 170, 10, 1e3, 10, "ms"]]],
    ["Rack_StudioDelay", "Studio Delay", "Delay", [["TimeL", "Time Left", 360, 20, 1e3, 10, "ms"], ["TimeR", "Time Right", 220, 20, 1e3, 10, "ms"], ["Feedback", "Feedback", 38, 0, 100, 1, "%"], ["Mix", "Mix", 40, 1, 100, 1, "%"], ["Filter", "Filter", 30, 1, 100, 1, "%"]]],
    ["Rack_StudioEQ", "Studio Parametric EQ", "EQ & filters", [["Bass", "Bass", 0, -12, 12, 0.5, "db"], ["BassFreq", "Bass Freq.", 120, 20, 500, 5, "hz"], ["LoMid", "Low-Mid", 0, -12, 12, 0.5, "db"], ["LoMidFreq", "Low-Mid Freq.", 1600, 100, 2e3, 20, "hz"], ["LoMidQ", 'Low-Mid "Q"', 0, 0, 1, 1, "enum", { Wide: "0", Narrow: "1" }], ["HiMid", "High-Mid", 0, -12, 12, 0.5, "db"], ["HiMidFreq", "High-Mid Freq.", 5, 0.8, 8, 0.1, "khz"], ["HiMidQ", 'High-Mid "Q"', 0, 0, 1, 1, "enum", { Wide: "0", Narrow: "1" }], ["Treble", "Treble", 0, -12, 12, 0.5, "db"], ["TrebleFreq", "Treble Freq.", 5.6, 2, 20, 0.2, "khz"]]],
    ["Rack_StudioFlanger", "Studio Flanger", "Modulation", [["Rate", "Rate", 0.5, 0.1, 10, 0.1, "hz"], ["Mix", "Mix", 25, 0, 100, 1, "%"], ["Regen", "Regen", 35, 1, 100, 1, "%"], ["Depth", "Depth", 30, 1, 100, 1, "%"], ["Tone", "Tone", 60, 1, 100, 1, "number"]]],
    ["Rack_StudioGraphicEQ", "Studio ParaGraphic EQ", "EQ & filters", [["Bass", "Bass", 0, -12, 12, 0.5, "db"], ["BassFreq", "Bass Freq.", 125, 20, 500, 5, "hz"], ["LoMid", "Low-Mid", 0, -12, 12, 0.5, "db"], ["LoMidFreq", "Low-Mid Freq.", 800, 200, 2e3, 20, "hz"], ["Mid", "Mid", 0, -12, 12, 0.5, "db"], ["MidFreq", "Mid Freq.", 0.6, 0.5, 5, 0.05, "khz"], ["HiMid", "High-Mid", 0, -12, 12, 0.5, "db"], ["HiMidFreq", "High-Mid Freq.", 1.8, 1, 10, 0.1, "khz"], ["Treble", "Treble", 0, -12, 12, 0.5, "db"], ["TrebleFreq", "Treble Freq.", 5.6, 2, 20, 0.2, "khz"]]],
    ["Rack_StudioPitch", "Studio Pitch", "Pitch", [["Pitch", "Pitch", -5, -24, 24, 0.5, "number"], ["Mix", "Mix", 70, 0, 100, 1, "%"], ["Tone", "Tone", 60, 1, 100, 1, "number"], ["Pan", "Pan", 50, 1, 100, 1, "%"]]],
    ["Rack_StudioPlate", "Studio Plate Reverb", "Reverb", [["Time", "Decay", 66, 1, 100, 1, "number"], ["Depth", "Diffusion", 80, 1, 100, 1, "number"], ["Mix", "Mix", 50, 1, 100, 1, "%"], ["Tone", "Tone", 60, 1, 100, 1, "number"]]],
    ["Rack_StudioVerb", "Studio Hall Reverb", "Reverb", [["Time", "Decay", 66, 1, 100, 1, "number"], ["Depth", "Diffusion", 80, 1, 100, 1, "number"], ["Mix", "Mix", 50, 1, 100, 1, "%"], ["Tone", "Tone", 60, 1, 100, 1, "number"]]],
    ["Rack_StudioWahFilter", "Studio Wah Filter", "EQ & filters", [["Auto", "Auto-Mode", 1, 0, 1, 1, "enum", { OFF: "0", ON: "1" }], ["Sens", "Sensitivity", 65, 1, 100, 1, "number"], ["Attack", "Attack", 75, 0, 1e3, 10, "ms"], ["Release", "Release", 170, 10, 1e3, 10, "ms"], ["Pedal", "Pedal", 50, 1, 100, 1, "number"]]],
    ["Rack_SynthFilter", "Synth Filter", "EQ & filters", [["Sens", "Sensitivity", 75, 1, 100, 1, "number"], ["Attack", "Attack Speed", 50, 10, 1e3, 10, "ms"], ["Release", "Release Speed", 160, 10, 1e3, 10, "ms"], ["FilterType", "Filter Type", 1, 0, 2, 1, "enum", { LP: "0", BP: "1", HP: "2" }], ["Res", "Mix", 36, 1, 100, 1, "%"]]],
    ["Rack_TapeEcho", "Tape Echo", "Delay", [["Time", "Time", 550, 20, 2e3, 10, "ms"], ["Feedback", "Feedback", 44, 0, 100, 1, "%"], ["Mix", "Mix", 62, 1, 100, 1, "%"], ["Stereo", "Hi Filter", 68, 1, 100, 1, "%"], ["Filter", "Lo Filter", 1, 0, 2, 1, "enum", { OFF: "0", HI: "1", LO: "2" }]]]
  ];

  // src/amp-models.json
  var amp_models_default = [{ name: "AMTW-22", knobs: [["Gain", 25, 1, 100, 1, "Amp_TW22_Gain"], ["Bass", 40, 1, 100, 1, "Amp_TW22_Bass"], ["Mid", 56, 1, 100, 1, "Amp_TW22_Mid"], ["Treble", 65, 1, 100, 1, "Amp_TW22_Treble"]], curves: [[0, 593971, 12, 2, [[0, -0.85744, 8], [100, 0.76853, 4]]], [0, 593971, 13, 0, [[0, 2.05357, 4], [100, 4.97767, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.25893, 4]]], [0, 593971, 16, 2, [[0, 0.2341, 1], [100, -0.94787, 4]]], [0, 7213059, 41, 0, [[0, 15.54947, 4], [100, -2.42473, 4]]], [0, 7213059, 2, 0, [[0, 0.52048, 7], [100, 14.1875, 4]]], [1, 8257539, 31, 2, [[0, -0.93148, 4], [100, 0, 4]]], [1, 8257539, 1, 0, [[0, 6.64286, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.79732, 4], [100, 0, 4]]], [3, 8257539, 21, 2, [[0, 0.51598, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.49881, 4], [100, 0, 4]]], [0, 8257539, 61, 0, [[0, 0, 7], [100, 100, 4]]], [0, 8257539, 63, 0, [[0, 0, 8], [100, 11.46341, 4]]], [0, 8257539, 64, 2, [[0, 0, 4], [100, -0.9369, 4]]]], key: "Amp_TW22" }, { name: "AMTW-26", knobs: [["Gain", 64, 1, 100, 1, "Amp_TW26_Gain"], ["Bass", 44, 1, 100, 1, "Amp_TW26_Bass"], ["Mid", 55, 1, 100, 1, "Amp_TW26_Mid"], ["Treble", 76, 1, 100, 1, "Amp_TW26_Treble"], ["Presence", 69, 1, 100, 1, "Amp_TW26_Pres"]], curves: [[0, 593971, 16, 2, [[0, 0.63795, 4], [100, -0.65434, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.51786, 4]]], [0, 593971, 12, 2, [[0, -0.8642, 7], [100, 0.70067, 4]]], [0, 593971, 13, 0, [[0, 1.31696, 4], [100, 5.93749, 4]]], [0, 7213059, 2, 0, [[0, 0.723, 7], [100, 22, 4]]], [0, 7213059, 41, 0, [[0, 8.34125, 2], [100, -11.01703, 4]]], [1, 8257539, 11, 2, [[0, -0.33416, 4], [100, -0.71816, 4]]], [3, 8257539, 12, 3, [[0, 2.53795, 4], [100, 2.39094, 4]]], [4, 8257539, 21, 2, [[0, 0, 6], [100, 0.64519, 4]]], [3, 8257539, 51, 2, [[0, -0.61465, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.49881, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.87802, 4], [100, 0, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]]], key: "Amp_TW26" }, { name: "AMTW-40", knobs: [["Gain", 80, 1, 100, 1, "Amp_TW40_Gain"], ["Bass", 80, 1, 100, 1, "Amp_TW40_Bass"], ["Mid", 80, 1, 100, 1, "Amp_TW40_Mid"], ["Treble", 80, 1, 100, 1, "Amp_TW40_Treble"], ["Presence", 69, 1, 100, 1, "Amp_TW40_Pres"]], curves: [[0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 593971, 12, 2, [[0, -0.64519, 7], [100, 0.76853, 4]]], [0, 593971, 13, 0, [[0, 0.51339, 6], [100, 7.03124, 4]]], [0, 593971, 14, 0, [[0, 0.08482, 8], [100, 0.25, 4]]], [0, 593971, 16, 2, [[0, 0.49881, 0], [100, 335e-5, 4]]], [0, 7213059, 41, 0, [[0, 12.33324, 4], [100, -13.62747, 4]]], [0, 7213059, 2, 0, [[0, 0.76438, 7], [100, 15.92313, 4]]], [3, 8257539, 51, 2, [[0, -0.7795, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.75327, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.71732, 4], [100, 0, 4]]], [4, 8257539, 21, 2, [[0, 0, 0], [100, 0.9, 4]]], [4, 8257539, 64, 2, [[0, 0.43766, 0], [100, 0, 4]]]], key: "Amp_TW40" }, { name: "AT-120", knobs: [["Gain", 50, 1, 100, 1, "Amp_AT120_Gain"], ["Bass", 44, 1, 100, 1, "Amp_AT120_Bass"], ["Mid", 66, 1, 100, 1, "Amp_AT120_Mid"], ["Treble", 66, 1, 100, 1, "Amp_AT120_Treble"]], curves: [[0, 7213059, 41, 0, [[0, -0.82528, 2], [100, -8.00383, 4]]], [0, 7213059, 2, 0, [[0, 3.34822, 4], [100, 7.93749, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.3058, 4]]], [0, 593971, 13, 0, [[0, 1, 1], [50, 4.1554, 7], [100, 9.17949, 4]]], [0, 593971, 12, 2, [[0, -0.84678, 4], [100, 0.57344, 4]]], [0, 593971, 16, 2, [[0, 0.89048, 2], [100, -0.83484, 4]]], [3, 8257539, 51, 2, [[0, -0.97488, 6], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.94485, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.80624, 4], [100, 0, 4]]], [0, 8257539, 64, 2, [[0, 0.88494, 0], [100, -0.45352, 4]]], [0, 8257539, 61, 0, [[0, 0, 4], [100, 52.19513, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 3], [100, 0.81788, 4]]]], key: "Amp_AT120" }, { name: "AT-20", knobs: [["Gain", 32, 1, 100, 1, "Amp_AT20_Gain"], ["Bass", 50, 1, 100, 1, "Amp_AT20_Bass"], ["Treble", 85, 1, 100, 1, "Amp_AT20_Treble"]], curves: [[0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 0.51645, 1], [100, -0.21731, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 14.39024, 4]]], [2, 8257539, 12, 3, [[0, 2.77085, 4], [100, 2.39794, 4]]], [1, 8257539, 31, 2, [[0, -0.74881, 4], [100, 0, 4]]], [2, 8257539, 51, 2, [[0, -0.49881, 4], [100, 0, 4]]], [0, 593971, 13, 0, [[0, 0.46254, 7], [100, 2.96874, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.06473, 4]]], [0, 593971, 12, 2, [[0, -0.87701, 8], [100, 0.55647, 4]]], [0, 593971, 16, 2, [[0, -688e-5, 0], [100, -342e-5, 4]]], [0, 7213059, 41, 0, [[0, 8.12306, 1], [100, -14.27693, 4]]], [0, 7213059, 2, 0, [[0, 1.02564, 7], [100, 30, 4]]]], key: "Amp_AT20" }, { name: "BTQ-15", knobs: [["Gain", 88, 1, 100, 1, "Amp_BT15_Gain"], ["Bass", 65, 1, 100, 1, "Amp_BT15_Bass"], ["Mid", 66, 1, 100, 1, "Amp_BT15_Mid"], ["Treble", 80, 1, 100, 1, "Amp_BT15_Treble"]], curves: [[0, 593971, 13, 0, [[0, 2.05357, 4], [100, 5.49106, 4]]], [0, 593971, 16, 2, [[0, 0.9, 5], [100, -0.22158, 4]]], [0, 593971, 12, 2, [[0, -0.9, 7], [100, 0.76853, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.06473, 4]]], [3, 8257539, 51, 2, [[0, -0.69931, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.70871, 4], [100, 0, 4]]], [1, 8257539, 11, 2, [[0, -0.82425, 4], [100, -0.8878, 4]]], [2, 8257539, 41, 2, [[0, -0.67257, 4], [100, 0, 4]]], [0, 7213059, 2, 0, [[0, 4.24108, 7], [100, 10.39286, 4]]], [0, 7213059, 41, 0, [[0, -7.75331, 1], [100, -15.53297, 4]]], [0, 8257539, 64, 2, [[0, 0.9369, 2], [100, 0.55332, 4]]], [0, 8257539, 61, 0, [[0, 0, 4], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.79066, 8], [100, 0.81788, 4]]]], key: "Amp_BT15" }, { name: "BTQ-30", knobs: [["Gain", 72, 1, 100, 1, "Amp_BT30_Gain"], ["Bass", 65, 1, 100, 1, "Amp_BT30_Bass"], ["Mid", 66, 1, 100, 1, "Amp_BT30_Pres"], ["Treble", 74, 1, 100, 1, "Amp_BT30_Treble"]], curves: [[0, 7213059, 41, 0, [[0, -0.76869, 2], [100, -14.03131, 4]]], [0, 7213059, 2, 0, [[0, 6.0268, 7], [100, 11.0625, 4]]], [1, 8257539, 31, 2, [[0, -0.84683, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.99602, 3], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.99602, 7], [100, 0, 4]]], [0, 593971, 12, 2, [[0, -0.85206, 7], [100, 0.76853, 4]]], [0, 593971, 13, 0, [[0, 2.29911, 2], [100, 9.28571, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.12722, 4]]], [0, 593971, 16, 2, [[0, 0.9, 2], [100, -0.0911, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 8], [100, 0.81788, 4]]], [0, 8257539, 61, 0, [[0, 0, 6], [100, 82.68293, 4]]], [0, 8257539, 64, 2, [[0, 0.88021, 6], [50.158390045166016, 0.69084, 1], [74.65680694580078, 0.55332, 7], [100, 0.75587, 4]]]], key: "Amp_BT30" }, { name: "BTQ-45", knobs: [["Gain", 40, 1, 100, 1, "Amp_BT45_Gain"], ["Bass", 65, 1, 100, 1, "Amp_BT45_Bass"], ["Mid", 66, 1, 100, 1, "Amp_BT45_Mid"], ["Treble", 56, 1, 100, 1, "Amp_BT45_Treble"]], curves: [[0, 8257539, 61, 0, [[0, 16.09756, 4], [100, 70, 4]]], [0, 8257539, 64, 2, [[0, 0.9369, 0], [100, -0.18424, 4]]], [0, 8257539, 21, 2, [[0, -0.66895, 8], [100, 0.81788, 4]]], [0, 7213059, 41, 0, [[0, -6.25934, 6], [100, -9.15934, 4]]], [0, 7213059, 2, 0, [[0, 2.00893, 7], [100, 5.13393, 4]]], [2, 8257539, 41, 2, [[0, -0.64139, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.49931, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.49881, 4], [100, 0, 4]]], [0, 593971, 16, 2, [[0, 0.88556, 1], [100, -0.73827, 4]]], [0, 593971, 13, 0, [[0, 1.32555, 2], [100, 7.05356, 4]]], [0, 593971, 12, 2, [[0, -0.87205, 6], [100, 0.76853, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.35491, 4]]]], key: "Amp_BT45" }, { name: "Cali-100", knobs: [["Gain", 100, 1, 100, 1, "Amp_CA100_Gain"], ["Bass", 55, 1, 100, 1, "Amp_CA100_Bass"], ["Mid", 85, 1, 100, 1, "Amp_CA100_Mid"], ["Treble", 100, 1, 100, 1, "Amp_CA100_Treble"], ["Presence", 30, 1, 100, 1, "Amp_CA100_Pres"]], curves: [[0, 8257539, 64, 2, [[0, 0.9369, 9], [100, 0.9369, 4]]], [0, 8257539, 61, 0, [[0, 10.2439, 4], [100, 84.39025, 4]]], [0, 8257539, 21, 2, [[0, 0.21222, 7], [100, 0.81788, 4]]], [3, 8257539, 51, 2, [[0, -0.51218, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.84237, 4], [100, -0.2495, 4]]], [4, 8257539, 21, 2, [[0, -0.87411, 8], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.68148, 4], [100, 0, 4]]], [0, 593971, 13, 0, [[0, 3.01339, 4], [100, 10, 4]]], [0, 593971, 12, 2, [[0, 0.39866, 8], [100, 0.66674, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.50318, 4]]], [0, 593971, 16, 2, [[0, 0.60802, 2], [100, 0.60728, 4]]], [3, 8257539, 51, 2, [[0, -0.43513, 3], [100, -0.2568, 4]]], [1, 8257539, 31, 2, [[0, -0.44124, 3], [100, -0.2495, 4]]], [2, 8257539, 41, 2, [[0, -0.44089, 3], [100, -0.2568, 4]]], [0, 7213059, 2, 0, [[0, 0, 7], [100, 0.5, 4]]], [0, 7213059, 41, 0, [[0, -24, 4], [100, -21.44975, 4]]]], key: "Amp_CA100" }, { name: "Cali-38", knobs: [["Gain", 65, 1, 100, 1, "Amp_CA38_Gain"], ["Bass", 80, 1, 100, 1, "Amp_CA38_Bass"], ["Mid", 80, 1, 100, 1, "Amp_CA38_Mid"], ["Treble", 70, 1, 100, 1, "Amp_CA38_Treble"]], curves: [[2, 8257539, 41, 2, [[0, -0.49881, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.91812, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.81515, 4], [100, 0, 4]]], [1, 8257539, 11, 2, [[0, -0.9, 4], [100, -0.9369, 4]]], [0, 593971, 13, 0, [[0, 1.09374, 6], [100, 8.32589, 4]]], [0, 593971, 12, 2, [[0, -0.81911, 6], [100, 0.76853, 4]]], [0, 593971, 16, 2, [[0, 0.9, 6], [100, -0.41029, 4]]], [0, 593971, 14, 0, [[0, 0.04464, 8], [100, 0.24767, 4]]], [0, 7213059, 2, 0, [[0, 0.89286, 7], [100, 3.02679, 4]]], [0, 7213059, 41, 0, [[0, -7.05549, 2], [100, -13.91263, 4]]], [0, 8257539, 61, 0, [[0, 0, 1], [100, 89.5122, 4]]], [0, 8257539, 64, 2, [[0, 0.9369, 0], [100, 0.66611, 4]]], [0, 8257539, 21, 2, [[0, -0.77613, 8], [100, 0.81788, 4]]]], key: "Amp_CA38" }, { name: "Cali-85", knobs: [["Gain", 12, 1, 100, 1, "Amp_CA85_Gain"], ["Bass", 71, 1, 100, 1, "Amp_CA85_Bass"], ["Mid", 42, 1, 100, 1, "Amp_CA85_Mid"], ["Treble", 74, 1, 100, 1, "Amp_CA85_Treble"]], curves: [[0, 8257539, 61, 0, [[0, 4.87805, 4], [100, 93.17073, 4]]], [0, 8257539, 64, 2, [[0, 0.8878, 6], [50.052799224853516, 0.51478, 4], [100, 0.76059, 4]]], [0, 8257539, 21, 2, [[0, -0.82474, 8], [100, 0.81788, 4]]], [2, 8257539, 41, 2, [[0, -0.49881, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.74881, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.49881, 4], [100, 0, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.10268, 4]]], [0, 593971, 16, 2, [[0, -0.28415, 2], [100, -0.28929, 4]]], [0, 593971, 12, 2, [[0, 0.32656, 8], [100, 0.76853, 4]]], [0, 593971, 13, 0, [[0, 2.05357, 4], [100, 7.96874, 4]]], [0, 7213059, 41, 0, [[0, -9.4401, 1], [100, -16.96923, 4]]], [0, 7213059, 2, 0, [[0, 2.00893, 7], [100, 4.14286, 4]]]], key: "Amp_CA85" }, { name: "CL-SS 100", knobs: [["Gain", 12, 1, 100, 1, "Amp_CS100_Gain"], ["Bass", 60, 1, 100, 1, "Amp_CS100_Bass"], ["Mid", 60, 1, 100, 1, "Amp_CS100_Mid"], ["Treble", 75, 1, 100, 1, "Amp_CS100_Treble"]], curves: [[2, 8257539, 41, 2, [[0, -0.62356, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.67307, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.61465, 4], [100, 0, 4]]], [0, 7213059, 41, 0, [[0, -6.86923, 4], [100, -15.04065, 4]]], [0, 7213059, 2, 0, [[0, 2.23215, 7], [100, 3.91964, 4]]], [0, 593971, 12, 2, [[0, -0.64519, 6], [100, 0.9, 4]]], [0, 593971, 13, 0, [[0, 0, 8], [100, 7.43303, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 1, 4]]], [0, 593971, 16, 2, [[0, 0.55332, 1], [100, -0.20567, 4]]], [0, 8257539, 61, 0, [[0, 0, 1], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.9075, 8], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 0.80935, 0], [49.1024284362793, 0.31773, 1], [100, 0.68973, 4]]]], key: "Amp_CS100" }, { name: "CL-SS 120", knobs: [["Gain", 5, 1, 100, 1, "Amp_CS120_Gain"], ["Bass", 60, 1, 100, 1, "Amp_CS120_Bass"], ["Mid", 60, 1, 100, 1, "Amp_CS120_Mid"], ["Treble", 70, 1, 100, 1, "Amp_CS120_Treble"]], curves: [[0, 8257539, 64, 2, [[0, 0.9369, 5], [50.052799224853516, 0.37818, 8], [100, 0.75587, 4]]], [0, 8257539, 61, 0, [[0, 0, 4], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 8], [100, 0.81788, 4]]], [0, 593971, 12, 2, [[0, -0.64519, 8], [100, 0.76853, 4]]], [0, 593971, 13, 0, [[0, 0.08928, 7], [100, 6.38392, 4]]], [0, 593971, 16, 2, [[0, 0.64519, 0], [100, -0.0433, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.49107, 4]]], [2, 8257539, 41, 2, [[0, -0.499, 4], [100, 0.29205, 4]]], [1, 8257539, 31, 2, [[0, -0.64519, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.87411, 4], [100, 0, 4]]], [0, 7213059, 41, 0, [[0, -10.97362, 8], [100, -13.5945, 4]]], [0, 7213059, 2, 0, [[0, 11.16072, 2], [100, 22, 4]]], [0, 7213059, 4, 0, [[0, 0, 6], [100, 42.85714, 4]]]], key: "Amp_CS120" }, { name: "CL-SS 90", knobs: [["Gain", 2, 1, 100, 1, "Amp_CS90_Gain"], ["Bass", 60, 1, 100, 1, "Amp_CS90_Bass"], ["Mid", 60, 1, 100, 1, "Amp_CS90_Mid"], ["Treble", 70, 1, 100, 1, "Amp_CS90_Treble"]], curves: [[0, 593971, 16, 2, [[0, 0.5722, 1], [71.15941619873047, -0.52585, 6], [100, 0.03384, 4]]], [0, 593971, 12, 2, [[0, -0.84151, 7], [100, 0.5692, 4]]], [0, 593971, 14, 0, [[0, 0, 7], [100, 0.39509, 4]]], [0, 593971, 13, 0, [[0, 0.24554, 4], [100, 5.17857, 4]]], [1, 8257539, 31, 2, [[0, -0.69535, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.49881, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.68594, 4], [100, 0, 4]]], [0, 7213059, 41, 0, [[0, 2.76155, 6], [100, -20.40384, 4]]], [0, 8257539, 21, 2, [[0, -0.93671, 8], [100, 0.81788, 4]]], [0, 8257539, 61, 0, [[0, 0, 1], [100, 70, 4]]], [0, 8257539, 64, 2, [[0, 0.83297, 6], [49.947200775146484, -0.03781, 7], [100, 0.55273, 4]]]], key: "Amp_CS90" }, { name: "EN-30", knobs: [["Gain", 60, 1, 100, 1, "Amp_EN30_Gain"], ["Bass", 32, 1, 100, 1, "Amp_EN30_Bass"], ["Treble", 88, 1, 100, 1, "Amp_EN30_Treble"], ["Mid", 68, 1, 100, 1, "Amp_EN30_Mid"], ["Bright", 1, 0, 1, 1, "Amp_EN30_Bright"], ["Presence", 30, 1, 100, 1, "Amp_EN30_Pres"]], curves: [[0, 8257539, 64, 2, [[0, 0.91328, 5], [100, 0.48186, 4]]], [0, 8257539, 61, 0, [[0, 0, 6], [100, 55.12195, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 8], [100, 0.81788, 4]]], [0, 593971, 12, 2, [[0, -0.86057, 6], [100, 0.76853, 4]]], [0, 593971, 16, 2, [[0, 0.9, 4], [100, -0.50586, 4]]], [0, 593971, 13, 0, [[0, 2.05357, 4], [100, 8.72766, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.20536, 4]]], [2, 8257539, 51, 2, [[0, -0.31169, 4], [100, 0.52128, 4]]], [3, 8257539, 41, 2, [[0, -0.68377, 4], [100, -0.36904, 4]]], [1, 8257539, 31, 2, [[0, -0.92921, 7], [100, -0.60518, 4]]], [1, 8257539, 11, 2, [[0, 0, 4], [100, -0.80047, 4]]], [4, 8257539, 1, 0, [[0, 0, 6], [1, 12.64286, 4]]], [0, 7213059, 2, 0, [[0, 3.34822, 7], [100, 5.92857, 4]]], [0, 7213059, 41, 0, [[0, 1.18516, 2], [100, -9.77858, 4]]], [5, 8257539, 21, 2, [[0, -0.74881, 3], [100, 0.74881, 4]]], [5, 8257539, 64, 2, [[0, -0.55332, 5], [100, -0.74881, 4]]]], key: "Amp_EN30" }, { name: "EN-50", knobs: [["Gain", 85, 1, 100, 1, "Amp_EN50_Gain"], ["Bass", 80, 1, 100, 1, "Amp_EN50_Bass"], ["Mid", 24, 1, 100, 1, "Amp_EN50_Mid"], ["Treble", 76, 1, 100, 1, "Amp_EN50_Treble"], ["Bright", 1, 0, 1, 1, "Amp_EN50_Bright"]], curves: [[4, 7213059, 52, 0, [[0, 12559.01758, 7], [1, 19516.33984, 4]]], [0, 7213059, 41, 0, [[0, -0.689, 1], [100, -7.11922, 4]]], [0, 7213059, 2, 0, [[0, 1.78572, 7], [100, 8.38393, 4]]], [2, 8257539, 41, 2, [[0, -0.20567, 4], [100, 0.20567, 4]]], [3, 8257539, 51, 2, [[0, -0.37871, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.37871, 4], [100, 0, 4]]], [0, 593971, 12, 2, [[0, -0.73342, 2], [100, 0.71339, 4]]], [0, 593971, 13, 0, [[0, 0.90488, 4], [100, 6.10531, 4]]], [0, 593971, 16, 2, [[0, 0.9, 4], [100, -0.60872, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.13169, 4]]], [3, 8257539, 53, 0, [[0, 0.15603, 4], [100, 0.3221, 4]]], [3, 8257539, 52, 3, [[0, 4.30103, 4], [100, 3.87506, 4]]], [2, 8257539, 41, 2, [[0, -0.49881, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.74881, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.81515, 4], [100, 0.52574, 4]]], [4, 8257539, 1, 0, [[0, -3, 6], [1, 4.2857, 4]]], [0, 8257539, 64, 2, [[0, 0.93218, 7], [100, -0.16534, 4]]], [0, 8257539, 61, 0, [[0, 0, 2], [100, 55, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 8], [100, 0.81788, 4]]]], key: "Amp_EN50" }, { name: "Epiphone\xAE Electar Century", knobs: [["Volume", 88, 1, 100, 1, "Amp_EpiphoneElectarCentury_Gain"]], curves: [[0, 593971, 16, 2, [[0, 0.3779, 2], [100, -0.70915, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.81752, 4]]], [0, 593971, 12, 2, [[0, -0.71719, 8], [100, 0.28565, 4]]], [0, 593971, 13, 0, [[0, 0.17512, 4], [100, 2.58372, 4]]], [0, 7213059, 2, 0, [[0, 8.971, 6], [100, 11.75609, 4]]], [0, 7213059, 41, 0, [[0, 2.7344, 1], [100, -6.90947, 4]]], [0, 8257539, 61, 0, [[0, 0, 4], [100, 22.19513, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 0.9369, 8], [100, -0.47242, 4]]]], key: "Amp_EpiphoneElectarCentury" }, { name: "Epiphone\xAE Electar Model M", knobs: [["Gain", 88, 1, 100, 1, "Amp_EpiphoneElectarM_Gain"]], curves: [[0, 8257539, 21, 2, [[0, -0.06041, 8], [100, 0.81788, 4]]], [0, 8257539, 61, 0, [[0, 0, 4], [100, 36.58537, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 2], [100, -0.76531, 4]]], [0, 593971, 16, 2, [[0, 0.3779, 2], [100, -0.70915, 4]]], [0, 593971, 13, 0, [[0, 0.17512, 4], [100, 2.58372, 4]]], [0, 593971, 12, 2, [[0, -0.71719, 8], [100, 0.28565, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.59788, 4]]], [0, 7213059, 41, 0, [[0, 5.7783, 1], [100, -6.3241, 4]]], [0, 7213059, 2, 0, [[0, 2.87343, 6], [100, 22, 4]]]], key: "Amp_EpiphoneElectarM" }, { name: "Epiphone\xAE Electric Hawaiian", knobs: [["Gain", 88, 1, 100, 1, "Amp_EpiphoneElectricHawaiian_Gain"], ["Tone", 75, 1, 100, 1, "Amp_EpiphoneElectricHawaiian_Tone"]], curves: [[1, 8257539, 31, 2, [[0, -0.98415, 4], [100, 0.49881, 4]]], [1, 8257539, 32, 3, [[0, 4.00775, 4], [100, 4.30103, 4]]], [1, 8257539, 42, 3, [[0, 3, 4], [100, 4.30103, 4]]], [1, 8257539, 64, 2, [[0, 0.64519, 2], [100, -0.20567, 4]]], [0, 7213059, 2, 0, [[0, 1.06464, 6], [100, 20.19121, 4]]], [0, 7213059, 41, 0, [[0, 7.96911, 1], [100, -9.51866, 4]]], [0, 593971, 12, 2, [[0, -0.71719, 8], [100, 0.28565, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.83819, 4]]], [0, 593971, 16, 2, [[0, 0.3779, 2], [100, -0.77298, 4]]], [0, 593971, 13, 0, [[0, 0.17512, 4], [100, 5.99457, 4]]], [0, 8257539, 64, 2, [[0, 0.17631, 0], [100, 0.1559, 4]]], [0, 8257539, 21, 2, [[0, -0.06041, 8], [100, 0.81788, 4]]], [0, 8257539, 61, 0, [[0, 0, 4], [100, 55.60975, 4]]]], key: "Amp_EpiphoneElectricHawaiian" }, { name: "Epiphone\xAE Zephyr", knobs: [["Speaker", 88, 1, 100, 1, "Amp_EpiphoneZephyr_Gain"], ["Bass", 75, 1, 100, 1, "Amp_EpiphoneZephyr_Bass"], ["Treble", 66, 1, 100, 1, "Amp_EpiphoneZephyr_Treble"]], curves: [[0, 7213059, 2, 0, [[0, 7.26619, 6], [100, 39.31266, 4]]], [0, 7213059, 41, 0, [[0, 3.93176, 1], [100, -8.04541, 4]]], [0, 593971, 16, 2, [[0, 0.3779, 2], [100, -0.70915, 4]]], [0, 593971, 13, 0, [[0, 0.17512, 4], [100, 2.58372, 4]]], [0, 593971, 12, 2, [[0, -0.71719, 8], [100, 0.28565, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.59788, 4]]], [0, 8257539, 21, 2, [[0, 0.13919, 8], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, -0.32445, 7], [100, -0.10866, 4]]], [0, 8257539, 61, 0, [[0, 3.41463, 8], [100, 33.90244, 4]]]], key: "Amp_EpiphoneZephyr" }, { name: "GBC-1H", knobs: [["Gain", 100, 1, 100, 1, "Amp_GB100_Gain"], ["Bass", 100, 1, 100, 1, "Amp_GB100_Bass"], ["Mid", 100, 1, 100, 1, "Amp_GB100_Mid"], ["Treble", 100, 1, 100, 1, "Amp_GB100_Treble"], ["Presence", 52, 1, 100, 1, "Amp_GB100_Pres"]], curves: [[0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [1, 8257539, 31, 2, [[0, -0.74881, 4], [100, 0, 4]]], [4, 8257539, 1, 0, [[0, 0, 6], [100, 12.85714, 4]]], [2, 8257539, 41, 2, [[0, -0.79287, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.63693, 4], [100, 0, 4]]], [0, 7213059, 2, 0, [[0, 0, 7], [100, 10.83928, 4]]], [0, 7213059, 41, 0, [[0, -11.87582, 6], [100, -14.10732, 4]]], [0, 7213059, 52, 0, [[0, 2e4, 4], [100, 16974.24023, 4]]], [0, 593971, 13, 0, [[0, 4.01786, 4], [100, 9.88838, 4]]], [0, 593971, 12, 2, [[0, 0.15268, 7], [100, 0.52679, 4]]], [0, 593971, 16, 2, [[0, -0.64464, 8], [100, -0.28929, 4]]], [0, 593971, 14, 0, [[0, 0.03349, 8], [100, 0.51339, 4]]]], key: "Amp_GB100" }, { name: "GBC-38", knobs: [["Gain", 65, 1, 100, 1, "Amp_GB38_Gain"], ["Bass", 55, 1, 100, 1, "Amp_GB38_Bass"], ["Mid", 85, 1, 100, 1, "Amp_GB38_Mid"], ["Treble", 80, 1, 100, 1, "Amp_GB38_Treble"], ["Presence", 30, 1, 100, 1, "Amp_GB38_Pres"]], curves: [[0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 7213059, 52, 0, [[0, 2e4, 4], [100, 16974.24023, 4]]], [0, 7213059, 41, 0, [[0, 1.87253, 2], [100, -10.82032, 4]]], [0, 7213059, 64, 0, [[0, 0, 2], [100, -10.07143, 4]]], [0, 7213059, 2, 0, [[0, 24.55358, 7], [100, 38.51786, 4]]], [0, 593971, 14, 0, [[0, 0.22098, 8], [100, 0.49331, 4]]], [0, 593971, 16, 2, [[0, 0.14107, 0], [100, -0.08243, 4]]], [0, 593971, 12, 2, [[0, -0.86655, 8], [100, 0.38683, 4]]], [0, 593971, 13, 0, [[0, 1, 4], [100, 4.88003, 4]]], [2, 8257539, 41, 2, [[0, -0.49881, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.74881, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.49881, 4], [100, 0, 4]]], [4, 8257539, 1, 0, [[0, 0, 6], [100, 9, 4]]]], key: "Amp_GB38" }, { name: "GBC-50", knobs: [["Gain", 55, 1, 100, 1, "Amp_GB50_Gain"], ["Bass", 65, 1, 100, 1, "Amp_GB50_Bass"], ["Mid", 62, 1, 100, 1, "Amp_GB50_Mid"], ["Treble", 80, 1, 100, 1, "Amp_GB50_Treble"], ["Presence", 76, 1, 100, 1, "Amp_GB50_Pres"]], curves: [[0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 593971, 13, 0, [[0, 2.05357, 6], [100, 7.63392, 4]]], [0, 593971, 12, 2, [[0, -0.30112, 8], [100, 0.40804, 4]]], [0, 593971, 14, 0, [[0, 0.14509, 8], [100, 0.30357, 4]]], [0, 593971, 16, 2, [[0, -0.20567, 0], [100, -0.43766, 4]]], [1, 8257539, 31, 2, [[0, -0.74881, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.49881, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.49881, 4], [100, 0, 4]]], [4, 8257539, 1, 0, [[0, 0, 6], [100, 9, 4]]], [0, 7213059, 64, 0, [[0, -4.98214, 2], [100, -5.89286, 4]]], [0, 7213059, 41, 0, [[0, -3.88901, 1], [100, -12.52583, 4]]], [0, 7213059, 52, 0, [[0, 2e4, 4], [100, 16974.24023, 4]]], [0, 7213059, 2, 0, [[0, 17.63393, 7], [100, 26.91071, 4]]]], key: "Amp_GB50" }, { name: "Gibson\xAE GA-79", knobs: [["Volume 1", 88, 1, 100, 1, "Amp_GibsonGA79_Gain"], ["Bass", 75, 1, 100, 1, "Amp_GibsonGA79_Bass"], ["Treble", 66, 1, 100, 1, "Amp_GibsonGA79_Treble"]], curves: [[0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 7213059, 41, 0, [[0, 15.86015, 1], [100, -3.14049, 4]]], [0, 7213059, 2, 0, [[0, 1.49221, 6], [100, 20.61878, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.24608, 4]]], [0, 593971, 16, 2, [[0, 0.3779, 2], [100, -0.70915, 4]]], [0, 593971, 13, 0, [[0, 0.17512, 4], [100, 3.41474, 4]]], [0, 593971, 12, 2, [[0, -0.71719, 8], [100, 0.28565, 4]]], [2, 8257539, 41, 2, [[0, -0.82217, 1], [100, 0.25788, 4]]], [1, 8257539, 31, 2, [[0, -0.9, 1], [100, 0, 4]]]], key: "Amp_GibsonGA79" }, { name: "Gibson\xAE GA-8", knobs: [["Loudness", 88, 1, 100, 1, "Amp_GibsonGA8_Gain"], ["Bass", 75, 1, 100, 1, "Amp_GibsonGA8_Bass"], ["Treble", 66, 1, 100, 1, "Amp_GibsonGA8_Treble"]], curves: [[0, 7213059, 41, 0, [[0, 15.36523, 1], [100, -5.95025, 4]]], [0, 7213059, 2, 0, [[0, 1.49221, 6], [100, 29.40431, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.20215, 4]]], [0, 593971, 16, 2, [[0, 0.45645, 2], [100, -0.70915, 4]]], [0, 593971, 12, 2, [[0, -0.71719, 8], [100, 0.28565, 4]]], [0, 593971, 13, 0, [[0, 0.17512, 4], [100, 3.41474, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]]], key: "Amp_GibsonGA8" }, { name: "Gibson\xAE GA-88", knobs: [["Volume", 88, 1, 100, 1, "Amp_GibsonGA88_Gain"], ["Bass", 75, 1, 100, 1, "Amp_GibsonGA88_Bass"], ["Treble", 66, 1, 100, 1, "Amp_GibsonGA88_Treble"]], curves: [[0, 7213059, 41, 0, [[0, 16.44552, 1], [100, -4.66244, 4]]], [0, 7213059, 2, 0, [[0, 1.49221, 6], [100, 20.61878, 4]]], [0, 593971, 13, 0, [[0, 0.17512, 4], [100, 3.41474, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.24608, 4]]], [0, 593971, 16, 2, [[0, 0.3779, 2], [100, -0.70915, 4]]], [0, 593971, 12, 2, [[0, -0.71719, 8], [100, 0.28565, 4]]], [1, 8257539, 31, 2, [[0, -0.9, 1], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.82217, 1], [100, 0, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]]], key: "Amp_GibsonGA88" }, { name: "HG-100", knobs: [["Gain", 100, 1, 100, 1, "Amp_HG100_Gain"], ["Bass", 80, 1, 100, 1, "Amp_HG100_Bass"], ["Mid", 69, 1, 100, 1, "Amp_HG100_Mid"], ["Treble", 85, 1, 100, 1, "Amp_HG100_Treble"]], curves: [[0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 593971, 13, 0, [[0, 2.05357, 7], [100, 10, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.09598, 4]]], [0, 593971, 16, 2, [[0, -0.83973, 8], [100, -0.81094, 4]]], [0, 593971, 12, 2, [[0, 0.70826, 7], [100, 0.9, 4]]], [3, 8257539, 51, 2, [[0, -0.71267, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.62406, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.65921, 4], [100, 0, 4]]], [0, 7213059, 41, 0, [[0, -3.65385, 2], [100, -16.07693, 4]]], [0, 7213059, 2, 0, [[0, 1.56251, 7], [100, 4.36607, 4]]]], key: "Amp_HG100" }, { name: "HG-180", knobs: [["Gain", 100, 1, 100, 1, "Amp_HG180_Gain"], ["Bass", 88, 1, 100, 1, "Amp_HG180_Bass"], ["Mid", 80, 1, 100, 1, "Amp_HG180_Mid"], ["Treble", 68, 1, 100, 1, "Amp_HG180_Treble"]], curves: [[0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 593971, 16, 2, [[0, -0.5471, 2], [100, -0.62857, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.06473, 4]]], [0, 593971, 13, 0, [[0, 2.05357, 4], [100, 10, 4]]], [0, 593971, 12, 2, [[0, 0.61071, 8], [100, 0.9, 4]]], [2, 8257539, 41, 2, [[0, -0.63693, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.62802, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.62852, 4], [100, 0, 4]]], [0, 7213059, 41, 0, [[0, -0.68901, 1], [100, -11.46538, 4]]], [0, 7213059, 2, 0, [[0, 3.12501, 7], [100, 5.70536, 4]]]], key: "Amp_HG180" }, { name: "HG-500", knobs: [["Gain", 100, 1, 100, 1, "Amp_HG500_Gain"], ["Bass", 65, 1, 100, 1, "Amp_HG500_Bass"], ["Mid", 44, 1, 100, 1, "Amp_HG500_Mid"], ["Mid-Frequency", 38, 1, 100, 1, "Amp_HG500_MidFreq"], ["Treble", 86, 1, 100, 1, "Amp_HG500_Treble"]], curves: [[0, 593971, 12, 2, [[0, 0, 8], [100, 0.9, 4]]], [0, 593971, 13, 0, [[0, 0.58036, 4], [100, 9.84078, 4]]], [0, 593971, 16, 2, [[0, -0.57254, 2], [100, -0.56496, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.0558, 4]]], [1, 8257539, 31, 2, [[0, -0.96838, 4], [100, -0.92057, 4]]], [3, 8257539, 42, 3, [[0, 2.30103, 4], [100, 3.44248, 4]]], [4, 8257539, 51, 2, [[0, -0.49881, 4], [100, 0.49881, 4]]], [2, 8257539, 41, 2, [[0, -0.29205, 4], [100, 0.29205, 4]]], [0, 7213059, 2, 0, [[0, 2.67858, 7], [100, 5.25893, 4]]], [0, 7213059, 41, 0, [[0, -2.43846, 1], [100, -16.23681, 4]]], [4, 8257539, 51, 2, [[0, -0.49881, 4], [100, 0.49881, 4]]], [1, 8257539, 31, 2, [[0, 0.60778, 4], [100, 0.90148, 4]]], [3, 8257539, 42, 3, [[0, 2.30103, 4], [100, 3.44248, 4]]], [2, 8257539, 41, 2, [[0, -0.49881, 4], [100, 0.49881, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]]], key: "Amp_HG500" }, { name: 'Marshall 1962 "Bluesbreaker"', knobs: [["Volume", 88, 1, 100, 1, "Amp_Marshall1962Bluesbreaker_Gain"], ["Bass", 75, 1, 100, 1, "Amp_Marshall1962Bluesbreaker_Bass"], ["Mid", 66, 1, 100, 1, "Amp_Marshall1962Bluesbreaker_Mid"], ["Treble", 66, 1, 100, 1, "Amp_Marshall1962Bluesbreaker_Treble"], ["Presence", 30, 1, 100, 1, "Amp_Marshall1962Bluesbreaker_Pres"]], curves: [[4, 8257539, 1, 0, [[0, 0, 6], [100, 10.87264, 4]]], [3, 8257539, 51, 2, [[0, -0.59051, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.82217, 4], [100, -0.29205, 4]]], [2, 8257539, 41, 2, [[0, -0.66393, 4], [100, 0, 4]]], [1, 8257539, 11, 2, [[0, -0.33166, 4], [100, -0.43766, 4]]], [4, 8257539, 64, 2, [[0, 0.19019, 4], [100, -0.20567, 4]]], [0, 593971, 14, 0, [[0, 0.06967, 8], [100, 0.5051, 4]]], [0, 593971, 12, 2, [[0, -0.88815, 7], [100, 0.60052, 4]]], [0, 593971, 16, 2, [[0, 0.85768, 2], [100, -0.32843, 4]]], [0, 593971, 13, 0, [[0, 0.81372, 7], [100, 8.99225, 4]]], [0, 7213059, 2, 0, [[0, 1.85839, 6], [100, 15.54005, 4]]], [0, 7213059, 41, 0, [[0, -1.84932, 2], [100, -17.82845, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]]], key: "Amp_Marshall1962Bluesbreaker" }, { name: "Marshall DSL100H", knobs: [["Gain", 88, 1, 100, 1, "Amp_MarshallDSL100H_Gain"], ["Bass", 75, 1, 100, 1, "Amp_MarshallDSL100H_Bass"], ["Mid", 66, 1, 100, 1, "Amp_MarshallDSL100H_Mid"], ["Treble", 66, 1, 100, 1, "Amp_MarshallDSL100H_Treble"], ["Presence", 30, 1, 100, 1, "Amp_MarshallDSL100H_Pres"], ["Resonance", 30, 1, 100, 1, "Amp_MarshallDSL100H_Res"]], curves: [[0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 593971, 12, 2, [[0, -0.85378, 7], [100, 0.84599, 4]]], [0, 593971, 16, 2, [[0, 0.61221, 7], [100, -0.66719, 4]]], [0, 593971, 13, 0, [[0, 1.09796, 4], [100, 10, 4]]], [0, 593971, 14, 0, [[0, 0.03349, 8], [100, 0.48443, 4]]], [4, 8257539, 1, 0, [[0, 0, 6], [100, 12.85714, 4]]], [1, 8257539, 31, 2, [[0, -0.74881, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.87539, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.88966, 4], [100, 0, 4]]], [0, 7213059, 41, 0, [[0, -8, 0], [100, -13.67521, 4]]], [0, 7213059, 2, 0, [[0, 11.16072, 7], [100, 22, 4]]], [5, 8257539, 1, 0, [[0, 0, 4], [100, 15, 4]]]], key: "Amp_MarshallDSL100H" }, { name: "Marshall DSL15H", knobs: [["Gain", 88, 1, 100, 1, "Amp_MarshallDSL15H_Gain"], ["Bass", 75, 1, 100, 1, "Amp_MarshallDSL15H_Bass"], ["Mid", 66, 1, 100, 1, "Amp_MarshallDSL15H_Mid"], ["Treble", 66, 1, 100, 1, "Amp_MarshallDSL15H_Treble"], ["Presence", 30, 1, 100, 1, "Amp_MarshallDSL15H_Pres"]], curves: [[0, 7213059, 41, 0, [[0, -8, 0], [100, -13.67521, 4]]], [0, 7213059, 2, 0, [[0, 11.16072, 7], [100, 22, 4]]], [4, 8257539, 1, 0, [[0, 0, 6], [100, 12.85714, 4]]], [3, 8257539, 51, 2, [[0, -0.88966, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.87539, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.74881, 4], [100, 0, 4]]], [0, 593971, 16, 2, [[0, 0.61221, 7], [100, -0.66719, 4]]], [0, 593971, 13, 0, [[0, 1.09796, 4], [100, 10, 4]]], [0, 593971, 14, 0, [[0, 0.03349, 8], [100, 0.48443, 4]]], [0, 593971, 12, 2, [[0, -0.85378, 7], [100, 0.84599, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]]], key: "Amp_MarshallDSL15H" }, { name: "Marshall JCM800", knobs: [["PreAmp", 88, 1, 100, 1, "Amp_MarshallJCM800_Gain"], ["Bass", 75, 1, 100, 1, "Amp_MarshallJCM800_Bass"], ["Mid", 66, 1, 100, 1, "Amp_MarshallJCM800_Mid"], ["Treble", 66, 1, 100, 1, "Amp_MarshallJCM800_Treble"], ["Presence", 30, 1, 100, 1, "Amp_MarshallJCM800_Pres"]], curves: [[0, 593971, 13, 0, [[0, 4.01786, 4], [100, 10, 4]]], [0, 593971, 16, 2, [[0, -0.64464, 7], [100, -0.66719, 4]]], [0, 593971, 14, 0, [[0, 0.03349, 8], [100, 0.5051, 4]]], [0, 593971, 12, 2, [[0, 0.15268, 7], [100, 0.9, 4]]], [2, 8257539, 41, 2, [[0, -0.79287, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.63693, 4], [100, 0, 4]]], [4, 8257539, 1, 0, [[0, 0, 6], [100, 12.85714, 4]]], [1, 8257539, 31, 2, [[0, -0.74881, 4], [100, 0, 4]]], [0, 7213059, 2, 0, [[0, 11.16072, 7], [100, 22, 4]]], [0, 7213059, 52, 0, [[0, 2e4, 4], [100, 16974.24023, 4]]], [0, 7213059, 41, 0, [[0, -10.89995, 0], [100, -15, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]]], key: "Amp_MarshallJCM800" }, { name: "Marshall JTM45", knobs: [["Vol 1", 88, 1, 100, 1, "Amp_MarshallJTM45_Gain"], ["Bass", 75, 1, 100, 1, "Amp_MarshallJTM45_Bass"], ["Mid", 66, 1, 100, 1, "Amp_MarshallJTM45_Mid"], ["Treble", 66, 1, 100, 1, "Amp_MarshallJTM45_Treble"], ["Presence", 30, 1, 100, 1, "Amp_MarshallJTM45_Pres"]], curves: [[0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 593971, 12, 2, [[0, -0.88815, 7], [100, 0.60052, 4]]], [0, 593971, 13, 0, [[0, 0.81372, 7], [100, 8.99225, 4]]], [0, 593971, 16, 2, [[0, 0.85768, 2], [100, -0.32843, 4]]], [0, 593971, 14, 0, [[0, 0.06967, 8], [100, 0.5051, 4]]], [3, 8257539, 51, 2, [[0, -0.59051, 4], [100, 0, 4]]], [4, 8257539, 64, 2, [[0, 0.19019, 4], [100, -0.20567, 4]]], [2, 8257539, 41, 2, [[0, -0.66393, 4], [100, 0, 4]]], [4, 8257539, 1, 0, [[0, 0, 6], [100, 10.87264, 4]]], [1, 8257539, 11, 2, [[0, -0.33166, 4], [100, -0.43766, 4]]], [1, 8257539, 31, 2, [[0, -0.82217, 4], [100, -0.29205, 4]]], [0, 7213059, 2, 0, [[0, 1, 8], [100, 15.54005, 4]]], [0, 7213059, 41, 0, [[0, -4, 5], [100, -15.5, 4]]]], key: "Amp_MarshallJTM45" }, { name: "Marshall JVM410H", knobs: [["Gain", 88, 1, 100, 1, "Amp_MarshallJVM410H_Gain"], ["Bass", 75, 1, 100, 1, "Amp_MarshallJVM410H_Bass"], ["Mid", 66, 1, 100, 1, "Amp_MarshallJVM410H_Mid"], ["Treble", 66, 1, 100, 1, "Amp_MarshallJVM410H_Treble"], ["Presence", 30, 1, 100, 1, "Amp_MarshallJVM410H_Pres"]], curves: [[0, 7213059, 41, 0, [[0, -6, 0], [100, -13.67521, 4]]], [0, 7213059, 2, 0, [[0, 11.16072, 7], [100, 22, 4]]], [0, 593971, 13, 0, [[0, 1.09796, 4], [100, 10, 4]]], [0, 593971, 12, 2, [[0, -0.85378, 7], [100, 0.9, 4]]], [0, 593971, 14, 0, [[0, 0.03349, 8], [100, 0.5051, 4]]], [0, 593971, 16, 2, [[0, 0.61221, 7], [100, -0.66719, 4]]], [3, 8257539, 51, 2, [[0, -0.88966, 4], [100, 0, 4]]], [4, 8257539, 1, 0, [[0, 0, 6], [100, 12.85714, 4]]], [2, 8257539, 41, 2, [[0, -0.87539, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.74881, 4], [100, 0, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]]], key: "Amp_MarshallJVM410H" }, { name: "Marshall Plexi", knobs: [["Loudness 1", 88, 1, 100, 1, "Amp_MarshallPlexi_Loudness1"], ["Loudness 2", 88, 1, 100, 1, "Amp_MarshallPlexi_Loudness2"], ["Bass", 75, 1, 100, 1, "Amp_MarshallPlexi_Bass"], ["Mid", 66, 1, 100, 1, "Amp_MarshallPlexi_Mid"], ["Treble", 66, 1, 100, 1, "Amp_MarshallPlexi_Treble"], ["Presence", 30, 1, 100, 1, "Amp_MarshallPlexi_Pres"]], curves: [[0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 7213059, 41, 0, [[0, -7, 5], [100, -15.5, 4]]], [0, 7213059, 2, 0, [[0, 1, 8], [100, 15.54005, 4]]], [1, 8257539, 64, 2, [[0, 0.60189, 1], [100, 0.20567, 4]]], [0, 593971, 13, 0, [[0, 0.81372, 7], [100, 8.99225, 4]]], [0, 593971, 14, 0, [[0, 0.06967, 8], [100, 0.5051, 4]]], [0, 593971, 16, 2, [[0, 0.85768, 2], [100, -0.32843, 4]]], [0, 593971, 12, 2, [[0, -0.88815, 7], [100, 0.60052, 4]]], [4, 8257539, 51, 2, [[0, -0.59051, 4], [100, 0, 4]]], [1, 8257539, 21, 2, [[0, -0.49881, 4], [100, 0.87411, 4]]], [5, 8257539, 64, 2, [[0, 0.19019, 4], [100, -0.20567, 4]]], [2, 8257539, 31, 2, [[0, -0.77613, 4], [100, -0.10875, 4]]], [2, 8257539, 11, 2, [[0, -0.33166, 4], [100, -0.43766, 4]]], [3, 8257539, 41, 2, [[0, -0.66393, 4], [100, 0, 4]]], [5, 8257539, 1, 0, [[0, 3, 6], [100, 15, 4]]]], key: "Amp_MarshallPlexi" }, { name: "Orange 'Jimmy Bean' Amp", knobs: [["Volume", 88, 1, 100, 1, "Amp_OrangeJimmyBean_Gain"], ["Bass", 75, 1, 100, 1, "Amp_OrangeJimmyBean_Bass"], ["Mid", 66, 1, 100, 1, "Amp_OrangeJimmyBean_Mid"], ["Treble", 66, 1, 100, 1, "Amp_OrangeJimmyBean_Treble"]], curves: [[0, 7213059, 41, 0, [[0, -6.86923, 7], [100, -16.5, 4]]], [0, 7213059, 2, 0, [[0, 2.23215, 7], [100, 2.32, 4]]], [1, 8257539, 31, 2, [[0, -0.67307, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.61465, 4], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.62356, 4], [100, 0, 4]]], [0, 593971, 16, 2, [[0, 0.55332, 1], [100, -0.20567, 4]]], [0, 593971, 13, 0, [[0, 0, 8], [100, 7.43303, 4]]], [0, 593971, 12, 2, [[0, -0.64519, 6], [100, 0.9, 4]]], [0, 593971, 14, 0, [[0, 0, 8], [100, 0.50646, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]]], key: "Amp_OrangeJimmyBean" }, { name: "Orange AD50", knobs: [["Gain", 88, 1, 100, 1, "Amp_OrangeAD50_Gain"], ["Bass", 75, 1, 100, 1, "Amp_OrangeAD50_Bass"], ["Treble", 66, 1, 100, 1, "Amp_OrangeAD50_Treble"], ["Presence", 66, 1, 100, 1, "Amp_OrangeAD50_Mid"]], curves: [[0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 7213059, 41, 0, [[0, 10, 2], [100, -10, 4]]], [0, 7213059, 2, 0, [[0, 1, 8], [100, 18.61792, 4]]], [0, 593971, 12, 2, [[0, -0.9, 4], [100, 0.55263, 4]]], [0, 593971, 16, 2, [[0, -0.74737, 0], [100, -0.75205, 4]]], [0, 593971, 13, 0, [[0, 0.96457, 7], [100, 9.33518, 4]]], [2, 8257539, 51, 2, [[0, -0.70938, 7], [100, 0, 4]]], [3, 8257539, 11, 2, [[0, 0, 7], [100, 0.9, 4]]], [3, 8257539, 64, 2, [[0, 0, 8], [100, -0.49881, 4]]], [1, 8257539, 31, 2, [[0, -0.83133, 4], [100, 0, 4]]]], key: "Amp_OrangeAD50" }, { name: "Orange OR100", knobs: [["Gain", 88, 1, 100, 1, "Amp_OrangeOR100_Gain"], ["Bass", 75, 1, 100, 1, "Amp_OrangeOR100_Bass"], ["Mid", 66, 1, 100, 1, "Amp_OrangeOR100_Mid"], ["Treble", 66, 1, 100, 1, "Amp_OrangeOR100_Treble"]], curves: [[0, 7213059, 41, 0, [[0, 10, 1], [100, -15.5, 4]]], [0, 7213059, 2, 0, [[0, 2, 8], [100, 35, 4]]], [3, 8257539, 51, 2, [[0, 0, 7], [100, 0.9369, 4]]], [3, 8257539, 64, 2, [[0, 0, 7], [100, -0.71816, 4]]], [1, 8257539, 31, 2, [[0, -0.97575, 4], [100, 0, 4]]], [0, 593971, 16, 2, [[0, -0.68354, 0], [100, -0.68822, 4]]], [0, 593971, 12, 2, [[0, -0.90447, 4], [100, 0.55263, 4]]], [0, 593971, 13, 0, [[0, 1.01625, 7], [100, 9.33518, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]]], key: "Amp_OrangeOR100" }, { name: "Orange OR50H", knobs: [["Gain", 88, 1, 100, 1, "Amp_OrangeOR50H_Gain"], ["Bass", 75, 1, 100, 1, "Amp_OrangeOR50H_Bass"], ["Mid", 66, 1, 100, 1, "Amp_OrangeOR50H_Mid"], ["Treble", 66, 1, 100, 1, "Amp_OrangeOR50H_Treble"], ["Punch", 66, 1, 100, 1, "Amp_OrangeOR50H_Punch"]], curves: [[0, 7213059, 2, 0, [[0, 1, 8], [100, 13.96676, 4]]], [0, 7213059, 41, 0, [[0, 5, 4], [100, -6.5, 4]]], [1, 8257539, 31, 2, [[0, -0.89323, 4], [100, 0, 4]]], [3, 8257539, 51, 2, [[0, -0.89505, 7], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.80312, 4], [100, 0, 4]]], [0, 593971, 12, 2, [[0, -0.88484, 4], [100, 0.85211, 4]]], [0, 593971, 13, 0, [[0, 0.99041, 7], [100, 9.33518, 4]]], [0, 593971, 16, 2, [[0, -0.40861, 0], [100, -0.96316, 4]]], [4, 8257539, 51, 2, [[0, 0, 6], [100, 0.9369, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]]], key: "Amp_OrangeOR50H" }, { name: "Orange Rockerverb 50 MkII", knobs: [["Gain", 88, 1, 100, 1, "Amp_OrangeRockerverb_Gain"], ["Bass", 75, 1, 100, 1, "Amp_OrangeRockerverb_Bass"], ["Mid", 66, 1, 100, 1, "Amp_OrangeRockerverb_Mid"], ["Treble", 66, 1, 100, 1, "Amp_OrangeRockerverb_Treble"]], curves: [[3, 8257539, 51, 2, [[0, -0.75064, 7], [100, 0, 4]]], [2, 8257539, 41, 2, [[0, -0.71028, 4], [100, 0, 4]]], [3, 8257539, 21, 2, [[0, -0.67507, 4], [100, 0, 4]]], [3, 8257539, 64, 2, [[0, 0.51649, 4], [100, 0, 4]]], [1, 8257539, 31, 2, [[0, -0.84151, 4], [100, 0, 4]]], [2, 8257539, 11, 2, [[0, 0.29205, 1], [100, 0, 4]]], [0, 7213059, 41, 0, [[0, -2, 2], [100, -20, 4]]], [0, 7213059, 2, 0, [[0, 1.46543, 7], [100, 19.90991, 4]]], [3, 8257539, 51, 2, [[0, 0.10315, 6], [100, 0.40434, 4]]], [0, 593971, 16, 2, [[0, -0.12876, 0], [100, -0.73241, 4]]], [0, 593971, 12, 2, [[0, -0.87502, 7], [100, 0.82266, 4]]], [0, 593971, 13, 0, [[0, 1.01625, 7], [100, 9.33518, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]]], key: "Amp_OrangeRockerverb" }, { name: "Orange Tiny Terror", knobs: [["Gain", 88, 1, 100, 1, "Amp_OrangeTinyTerror_Gain"], ["Tone", 75, 1, 100, 1, "Amp_OrangeTinyTerror_Tone"]], curves: [[0, 7213059, 41, 0, [[0, 5, 0], [100, -5, 4]]], [0, 7213059, 2, 0, [[0, 1.46543, 7], [100, 41.87374, 4]]], [1, 8257539, 51, 2, [[0, -0.99, 7], [100, 0, 4]]], [1, 8257539, 64, 2, [[0, 0.68377, 1], [100, 0.36904, 4]]], [0, 593971, 12, 2, [[0, -0.8652, 4], [100, 0.65573, 4]]], [0, 593971, 16, 2, [[0, -0.60499, 0], [100, -0.96316, 4]]], [0, 593971, 13, 0, [[0, 0.99041, 7], [100, 9.5419, 4]]], [0, 8257539, 61, 0, [[0, 0, 8], [100, 70, 4]]], [0, 8257539, 64, 2, [[0, 152e-5, 8], [100, 0.52911, 4]]], [0, 8257539, 21, 2, [[0, -0.86369, 7], [100, 0.81788, 4]]]], key: "Amp_OrangeTinyTerror" }];

  // src/rig.js
  var four = (prefix) => [1, 2, 3, 4].map((n) => prefix + n);
  var groups = [
    { name: "Before amp", slots: four("PrePedal") },
    { name: "Amp & cabinet", slots: ["Amp", "Cabinet"] },
    { name: "After amp", slots: four("PostPedal") },
    { name: "Rack", slots: four("Rack") }
  ];
  var slots = groups.flatMap((g) => g.slots);
  var slotLabel = (slot) => slot.replace("PrePedal", "Pre ").replace("PostPedal", "Post ").replace("Rack", "Rack ");
  var lower = (x) => String(x || "").toLowerCase();
  var norm = (x, min, max, d) => Number.isFinite(+x) ? Math.max(min, Math.min(max, +x)) : d;
  var legacyRanges = {
    Rack_StudioDelay: { TimeL: [10, 1e3], TimeR: [10, 1e3] },
    Rack_StudioEQ: { HiMidFreq: [0.1, 8], TrebleFreq: [1, 20] },
    Rack_StudioCompressor: { Threshold: [-50, 0.5] },
    Pedal_Chorus: { Rate: [0, 10] },
    Pedal_Chorus20: { Rate: [0, 10] },
    Bass_Amp_EdenWT550: { LoFreq: [30, 340] }
  };
  var byKey = /* @__PURE__ */ new Map();
  var inventory = [];
  function register(device) {
    inventory.push(device);
    byKey.set(lower(device.key), device);
  }
  var gearFor = (key) => byKey.get(lower(key));
  var cabinets = [];
  for (const [key, name, kind, controls = [], cabinet] of gear_specs_default) {
    if (kind === "Cabinet" || kind === "Speaker") {
      const family = { key, name, variants: [] };
      cabinets.push(family);
      const mics = kind === "Speaker" ? [""] : ["57", "Condenser", key.startsWith("Bass_") ? "Tube" : "Ribbon"];
      for (const mic of mics) for (const position2 of mic ? ["Cone", "Edge", "OffAxis"] : [""]) {
        const variant2 = mic ? [key, mic, position2].join("_") : key;
        const model = { key: variant2, name, kind: "Cabinet", family, mic, position: position2, controls: [] };
        family.variants.push(model);
        register(model);
      }
    } else {
      const knobs = controls.map(([id2, label3, initial, min, max, step, unit2, choices]) => {
        [min, max] = legacyRanges[key]?.[id2] ?? [min, max];
        return { id: id2, label: label3, initial, min, max, step, unit: unit2, choices };
      });
      if (key === "Bass_Amp_HT100B") for (const id2 of ["LoShift", "HiShift"]) {
        knobs.push({ id: id2, label: id2 === "LoShift" ? "Low shift" : "High shift", initial: 0, min: 0, max: 1, step: 1, unit: "enum", choices: { Off: "0", On: "1" } });
      }
      register({ key, name, kind, controls: knobs, cabinet, category: kind === "Amp" ? "Amp" : key.startsWith("Rack_") ? "Rack" : "Pedal" });
    }
  }
  var pedals = inventory.filter((d) => d.category === "Pedal");
  var racks = inventory.filter((d) => d.category === "Rack");
  var models = [...amp_models_default];
  for (const d of inventory.filter((d2) => d2.kind === "Amp" && !models.some((m) => m.key === d2.key))) {
    models.push({ key: d.key, name: d.name, curves: [], knobs: d.controls.map((k) => [k.label, k.initial, k.min, k.max, k.step, d.key + "_" + k.id]) });
  }
  var ampIndex = (key) => models.findIndex((m) => lower(m.key) === lower(key));
  var ampDevices = models.map((m) => gearFor(m.key));
  function makeDevice(key, raw = {}, bypass = false) {
    const d = gearFor(key);
    if (!d) return { key: String(key), values: { ...raw }, bypass: true };
    const entries = Object.entries(raw || {});
    const lookup = new Map(entries.map(([k, v]) => [lower(k), v]));
    const values = {}, retained = new Set(lookup.keys());
    for (const k of d.controls) {
      const full = lower(d.key + "_" + k.id), short = lower(k.id);
      const alias = full === "bass_amp_bt600b_340" ? "bass_amp_bt600b_320" : null;
      const id2 = [full, short, alias].find((s) => s && lookup.has(s));
      const value = lookup.get(id2);
      const clean = norm(value, k.min, k.max, k.initial);
      values[k.id] = k.choices ? Math.round(clean) : clean;
      if (id2 !== alias && values[k.id] === Number(value)) retained.delete(id2);
    }
    const device = { key: d.key, values, bypass: !!bypass };
    if (retained.size) device.sourceValues = Object.fromEntries(entries.filter(([id2]) => retained.has(lower(id2))));
    return device;
  }
  var studioDelayMs = (x) => 100 + (x - 10) * 900 / 990;
  function makeRig(tone) {
    const gear = {};
    for (const slot of slots) {
      const g = tone?.GearList?.[slot];
      if (!g?.Key) continue;
      const d = gear[slot] = makeDevice(g.Key, g.KnobValues, g.Bypass);
      if (d.key === "Rack_StudioDelay") {
        d.authoredTimes = {};
        for (const id2 of ["TimeL", "TimeR"]) {
          if (Object.keys(g.KnobValues || {}).some((k) => lower(k) === lower(id2) || lower(k) === lower(d.key + "_" + id2)))
            d.authoredTimes[id2] = d.values[id2];
        }
      }
    }
    return { gear, volume: norm(tone?.Volume, -60, 0, -15), name: String(tone?.Name || tone?.Key || "Manual tone") };
  }
  function restoreRig(saved) {
    const rig = makeRig();
    rig.name = saved.name;
    if (saved.rig?.gear) {
      rig.volume = norm(saved.rig.volume, -60, 0, -15);
      for (const slot of slots) {
        const g = saved.rig.gear[slot];
        if (!g?.key) continue;
        const device = makeDevice(g.key, g.values, g.bypass);
        if (g.authoredTimes && device.key === "Rack_StudioDelay") device.authoredTimes = { ...g.authoredTimes };
        if (g.sourceValues) device.sourceValues = { ...g.sourceValues };
        rig.gear[slot] = device;
      }
    } else {
      const model = models[saved.amp];
      if (model) {
        const raw = Object.fromEntries(model.knobs.map((k, i) => [k[5], saved.values?.[i] ?? k[1]]));
        rig.gear.Amp = makeDevice(model.key, raw);
      }
    }
    return rig;
  }
  var extraControls = {
    Amp_EpiphoneZephyr: ["Tone"],
    Amp_OrangeOR100: ["FAC", "HFDrive"],
    Bass_Amp_BT880B: ["Enhance"],
    Bass_Amp_CH600B: ["15000"],
    Pedal_BobFilter: ["Res"]
  };
  function compileRig(rig, drive = 0, trim = 0) {
    const stages = [];
    for (const slot of slots) {
      const g = rig.gear[slot], d = gearFor(g?.key);
      if (!d || g.bypass) continue;
      const stage = { slot, key: d.key, kind: d.kind, v: { ...g.values } };
      if (g.authoredTimes) stage.authoredTimes = { ...g.authoredTimes };
      if (g.sourceValues && extraControls[d.key]) {
        const raw = new Map(Object.entries(g.sourceValues).map(([k, v]) => [lower(k), v]));
        for (const id2 of extraControls[d.key]) {
          const x = raw.get(lower(d.key + "_" + id2)) ?? raw.get(lower(id2));
          if ((typeof x === "number" || typeof x === "string" && x.trim()) && Number.isFinite(+x))
            (stage.extra ??= {})[id2] = +x;
        }
      }
      if (d.kind === "Cabinet") {
        stage.family = d.family.key;
        stage.mic = d.mic;
        stage.position = d.position;
      }
      stages.push(stage);
    }
    return { stages, drive: norm(drive, 0, 100, 0), trim: norm(trim, -18, 18, 0), volume: norm(rig.volume, -60, 0, -15) };
  }

  // src/preferences.js
  var portable = {
    "preferred-arrangement": ["Lead", "Rhythm", "Bass"],
    "tape-order": ["title", "artist"],
    "deck-sounds": ["on", "off"]
  };
  var tonesKey = storageKey("tones-v1");
  function readTones(store) {
    const tones = JSON.parse(store.getItem(tonesKey) || "[]");
    if (!Array.isArray(tones)) throw Error("Cannot read saved tones.");
    return tones.filter((t) => t && typeof t.name === "string" && Array.isArray(t.fx));
  }
  function exportPreferences(store) {
    const settings = {};
    for (const [key, values] of Object.entries(portable)) {
      const value = store.getItem(storageKey(key));
      settings[key] = values.includes(value) ? value : values[0];
    }
    return { format: "rockfree-settings", version: 1, settings, tones: readTones(store) };
  }
  function importPreferences(data, store) {
    if (!["rockfree-settings", "fretlab-settings"].includes(data?.format) || data.version !== 1 || !data.settings || !Array.isArray(data.tones)) throw Error("Invalid settings");
    const writes = /* @__PURE__ */ new Map();
    for (const [key, values] of Object.entries(portable)) {
      const value = data.settings[key];
      if (!values.includes(value)) throw Error("Invalid choice");
      writes.set(storageKey(key), value);
    }
    const existing = readTones(store);
    const names2 = new Set(existing.map((t) => t.name));
    const ranges = [[0, 100], [0, 100], [0, 60], [80, 700]];
    const additions = [];
    for (const t of data.tones) {
      if (typeof t?.name !== "string" || !t.name.trim() || !Array.isArray(t.fx) || t.fx.length !== 4 || !t.fx.every((n, i) => ["number", "string"].includes(typeof n) && +n >= ranges[i][0] && +n <= ranges[i][1]) || !(t.rig?.gear || Number.isInteger(t.amp))) throw Error("Invalid tone");
      if (names2.has(t.name)) continue;
      names2.add(t.name);
      additions.push({ name: t.name, rig: restoreRig(t), fx: t.fx.map(String) });
    }
    if (additions.length) writes.set(tonesKey, JSON.stringify([...existing, ...additions]));
    const undo = [];
    try {
      for (const [key, value] of writes) {
        const prior = store.getItem(key);
        store.setItem(key, value);
        undo.push([key, prior]);
      }
    } catch (error) {
      for (const [key, prior] of undo.reverse()) {
        if (prior === null) store.removeItem(key);
        else store.setItem(key, prior);
      }
      throw error;
    }
    return additions.length;
  }
  function rememberAudio($2, host = window) {
    const ids = ["output", "backingVolume", "offset", "monitor", "channel", "externalRig"];
    for (const id2 of ids) {
      const field = $2(id2), key = storageKey("audio-" + id2);
      if (!field) continue;
      const toggle = id2 === "monitor" || id2 === "externalRig";
      try {
        const saved = host.localStorage.getItem(key);
        if (toggle) {
          if (saved === "on" || saved === "off") field.checked = saved === "on";
        } else if (id2 === "channel") {
          if (saved === "0" || saved === "1") field.value = saved;
        } else if (saved !== null && saved !== "" && +saved >= +field.min && +saved <= +field.max) field.value = saved;
      } catch {
      }
      field.addEventListener("change", () => {
        try {
          host.localStorage.setItem(key, toggle ? field.checked ? "on" : "off" : field.value);
        } catch {
        }
      });
    }
  }

  // src/deck-audio.js
  function previewRegion(clip, backing, song) {
    if (clip?.duration > 0) return { buffer: clip, start: 0, length: clip.duration, embedded: true };
    if (!backing?.duration) return null;
    const total = Math.min(song.duration || Infinity, backing.duration);
    const length = Math.min(24, total * 0.55);
    const entry = song.sections?.find((s) => /chorus|hook|refrain/i.test(s.name) && s.time + length <= total);
    const start = Math.max(0, Math.min(total - length, entry?.time ?? song.notes?.[0]?.time ?? 0));
    return { buffer: backing, start, length, embedded: false };
  }
  function createAudition(context2, output, report) {
    let region, active;
    function stop() {
      const old = active;
      active = null;
      if (old) {
        const now = context2().currentTime;
        const gain = old.fade.gain;
        if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now);
        else {
          const level = gain.value;
          gain.cancelScheduledValues(now);
          gain.setValueAtTime(level, now);
        }
        gain.linearRampToValueAtTime(0, now + 0.025);
        old.node.stop(now + 0.03);
      }
      report(false, region);
    }
    function set(clip, backing, song) {
      stop();
      region = previewRegion(clip, backing, song);
      report(false, region);
    }
    function early(clip) {
      const prior = region;
      set(clip);
      play();
      return () => {
        stop();
        region = prior;
        report(false, region);
      };
    }
    function play() {
      if (!region || active) return;
      const ctx2 = context2(), now = ctx2.currentTime;
      const { buffer, start, length } = region;
      const node2 = ctx2.createBufferSource(), fade2 = ctx2.createGain();
      node2.buffer = buffer;
      node2.connect(fade2);
      fade2.connect(output());
      const peak = 0.72;
      fade2.gain.setValueAtTime(0, now);
      fade2.gain.linearRampToValueAtTime(peak, now + Math.min(0.16, length * 0.2));
      fade2.gain.setValueAtTime(peak, now + length - Math.min(0.55, length * 0.25));
      fade2.gain.linearRampToValueAtTime(0, now + length);
      node2.onended = () => {
        node2.disconnect();
        fade2.disconnect();
        if (active?.node === node2) {
          active = null;
          report(false, region);
        }
      };
      node2.start(now, start, length);
      active = { node: node2, fade: fade2, now };
      report(true, region);
    }
    function remaining() {
      return active ? Math.max(0, region.length - (context2().currentTime - active.now)) : 0;
    }
    return { set, play, stop, early, remaining, toggle() {
      if (active) stop();
      else play();
    } };
  }
  function tapeSounds(ctx2, enabled) {
    const clips = {};
    let lastTick = -1;
    for (const kind of ["tick", "latch"]) {
      fetch(assetURL("tape-" + kind + ".wav")).then((r) => r.arrayBuffer()).then((bytes) => ctx2.decodeAudioData(bytes)).then((buffer) => {
        clips[kind] = buffer;
      }).catch(() => {
      });
    }
    function play(kind, level, rate2) {
      if (!enabled() || !clips[kind] || ctx2.state !== "running") return;
      const node2 = ctx2.createBufferSource(), volume = ctx2.createGain();
      node2.buffer = clips[kind];
      node2.playbackRate.value = rate2;
      volume.gain.value = level;
      node2.connect(volume);
      volume.connect(ctx2.destination);
      node2.onended = () => {
        node2.disconnect();
        volume.disconnect();
      };
      node2.start();
    }
    return {
      hover() {
        if (ctx2.currentTime - lastTick < 0.075) return;
        lastTick = ctx2.currentTime;
        play("tick", 0.32, 0.97 + Math.random() * 0.06);
      },
      latch() {
        play("latch", 0.53, 1);
      }
    };
  }

  // src/cover.js
  function putCover(canvas, art) {
    canvas.hidden = !art;
    if (!art) return;
    canvas.width = art.width;
    canvas.height = art.height;
    canvas.getContext("2d").putImageData(new ImageData(art.pixels, art.width, art.height), 0, 0);
  }

  // src/tape-motion.js
  function insertTape(stage, song, button2, mouth, latch, origin) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = stage.getBoundingClientRect(), to = mouth.getBoundingClientRect();
    const source2 = origin || button2?.getBoundingClientRect() || to;
    const width = 400, thick = 53, depth = 252;
    const w = base.width, h = base.height;
    const scene = document.createElement("div");
    scene.className = "tape-flight";
    scene.setAttribute("aria-hidden", "true");
    scene.innerHTML = '<div class="tape-body"><div class="tape-spine"></div><div class="tape-face"><div class="face-sticker"><div class="cover-square"><b>\u224B</b><canvas></canvas></div><div class="liner"><strong></strong><small></small><span></span><div class="hubs"><i></i><b></b><i></i></div></div></div><div class="tape-base"><i></i><i></i><i></i><i></i></div></div><div class="tape-end left"></div><div class="tape-end right"></div></div>';
    const body = scene.firstElementChild, spine = body.firstElementChild;
    body.style.setProperty("--w", width + "px");
    body.style.setProperty("--thick", thick + "px");
    body.style.setProperty("--depth", depth + "px");
    const ink = button2?.style.getPropertyValue("--ink") || "#c74425";
    body.style.setProperty("--ink", ink);
    spine.innerHTML = "<i></i><span><strong></strong><small></small></span><b></b><i></i>";
    const canvas = body.querySelector("canvas");
    canvas.hidden = true;
    let ended = false;
    function update({ title: title2, artist, album, art }) {
      if (ended) return;
      for (const [selector2, value] of [["strong", title2], ["small", artist], ["span", album]]) {
        if (value == null) continue;
        body.querySelector(".liner " + selector2).textContent = value;
        if (selector2 !== "span") spine.querySelector(selector2).textContent = value;
      }
      if (art) putCover(canvas, art);
    }
    update({ ...song, album: song.album || "Rockfree" });
    const cx = (r) => r.left - base.left + r.width / 2, cy = (r) => r.top - base.top + r.height / 2;
    const sx = button2 ? cx(source2) : w * 0.2, sy = button2 ? cy(source2) : h * 0.48, ex = cx(to), ey = cy(to);
    const big = Math.min(1.23, w / 505, h / 370), small = Math.min(to.width * 0.965 / width, to.height * 0.98 / thick);
    const start = button2 ? source2.width / width : big * 0.63;
    const midX = w * 0.51, midY = h * 0.49;
    const pose = (x, y, scale2, rx = 0, ry = 0, rz = 0) => "translate3d(" + (x - width / 2) + "px," + (y - thick / 2) + "px,0) perspective(1450px) scale(" + scale2 + ") translateZ(" + -depth / 2 + "px) rotateZ(" + rz + "deg) rotateY(" + ry + "deg) rotateX(" + rx + "deg)";
    stage.append(scene);
    if (button2) button2.style.visibility = "hidden";
    const total = reduced ? 240 : 1750;
    const frames = reduced ? [
      { transform: pose(midX, midY, big, -87) },
      { transform: pose(midX, midY, big, -87) }
    ] : [
      { transform: pose(sx, sy, start), easing: "ease-out" },
      { transform: pose(sx + (midX - sx) * 0.15, sy + (midY - sy) * 0.18, start * 1.08, -16, 9, -2), offset: 0.1, easing: "cubic-bezier(.34,.03,.12,1)" },
      { transform: pose(midX - 12, midY, big, -77, 12, -5), offset: 0.36, easing: "ease-in-out" },
      { transform: pose(midX + 6, midY - 4, big * 1.025, -84, -6, 2), offset: 0.63, easing: "cubic-bezier(.55,.05,.22,1)" },
      { transform: pose(ex, ey, small * 1.08, -6, -2, 0), offset: 0.86, easing: "ease-in" },
      { transform: pose(ex, ey, small), offset: 0.92, easing: "ease-in" },
      { transform: pose(ex, ey, small * 0.97) + " scaleY(.06)" }
    ];
    const motion = body.animate(frames, { duration: total, fill: "forwards" });
    const fade2 = scene.animate(reduced ? [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }] : [{ opacity: 1 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], { duration: total });
    const shade = scene.animate([{ backgroundColor: "#05070d00" }, { backgroundColor: "#05070d9c", offset: 0.29 }, { backgroundColor: "#05070d9c", offset: 0.67 }, { backgroundColor: "#05070d00" }], { duration: total });
    const timer = setTimeout(latch, reduced ? 0 : total * 0.74);
    function cleanup() {
      if (ended) return;
      ended = true;
      clearTimeout(timer);
      fade2.cancel();
      shade.cancel();
      motion.cancel();
      scene.remove();
      if (button2) button2.style.visibility = "";
    }
    const finished2 = motion.finished.then(cleanup, cleanup);
    return { update, finished: finished2, cancel: cleanup };
  }

  // src/tape-order.js
  var names = ["C", "D\u266D", "D", "E\u266D", "E", "F", "G\u266D", "G", "A\u266D", "A", "B\u266D", "B"];
  var pitch = (x) => names[(x % 12 + 12) % 12];
  function tuningName(tuning, bass = false) {
    const offsets = Array.from({ length: bass ? 4 : 6 }, (_, i) => Number(tuning?.["string" + i] ?? tuning?.[i]));
    if (!offsets.every(Number.isInteger)) return "Unknown tuning";
    const [low, base] = offsets;
    if (offsets.slice(1).every((v) => v === base)) {
      if (low === base) return pitch(4 + low) + " standard";
      if (low === base - 2) return "Drop " + pitch(4 + low);
    }
    return offsets.map((v, i) => pitch([4, 9, 2, 7, 11, 4][i] + v)).join(" ");
  }
  var collator = new Intl.Collator("en", { numeric: true, sensitivity: "base", ignorePunctuation: true });
  function orderTapes(rows, by) {
    const compare = collator.compare;
    const rank2 = (x) => x === "E standard" ? 0 : x === "Unknown tuning" ? 2 : 1;
    const other = by === "artist" ? "title" : "artist";
    return rows.slice().sort((a, b) => rank2(a.tuning) - rank2(b.tuning) || compare(a.tuning, b.tuning) || compare(a[by], b[by]) || compare(a[other], b[other]));
  }

  // src/library-store.js
  function libraryStore(factory) {
    function transaction(write, operation) {
      return new Promise((resolve, reject) => {
        const request = (factory || globalThis.indexedDB).open(storageKey("library"), 1);
        request.onupgradeneeded = () => request.result.createObjectStore("folders");
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(Error("Library storage is busy."));
        request.onsuccess = () => {
          const db = request.result;
          try {
            const tx = db.transaction("folders", write ? "readwrite" : "readonly");
            const result = operation(tx.objectStore("folders"));
            tx.oncomplete = () => resolve(result.result);
            tx.onabort = () => reject(tx.error);
          } catch (e) {
            reject(e);
          } finally {
            db.close();
          }
        };
      });
    }
    return {
      async all() {
        const list = await transaction(false, (s) => s.getAll());
        return list.flatMap((value) => {
          if (value?.kind === "directory" && !value.id && value.name) {
            return [{ id: "music", kind: "directory", name: value.name, handle: value, rows: [] }];
          }
          return value?.id && Array.isArray(value.rows) ? [value] : [];
        });
      },
      put: (record) => transaction(true, (s) => s.put(record, record.id)),
      remove: (id2) => transaction(true, (s) => s.delete(id2))
    };
  }
  var tapeKey = (s) => JSON.stringify([s.artist || "", s.title, s.tuning]).toLowerCase();
  function snapshot(source2) {
    const { id: id2, kind, name, handle, rows } = source2;
    return { id: id2, kind, name, handle, rows: rows.map(({ key, title: title2, artist, album, tuning, asset, duration, fileStamp }) => ({ key, title: title2, artist, album, tuning, asset, duration, fileStamp })) };
  }
  function combineTapes(sources) {
    const songs = /* @__PURE__ */ new Map();
    for (const source2 of sources) {
      for (const row of source2.rows) {
        const id2 = tapeKey(row), previous = songs.get(id2);
        if (!previous || !previous.file && row.file || row.file && previous.file && row.file.name === previous.file.name && row.file.size === previous.file.size && !previous.directory && !previous.configFile && (row.directory || row.configFile)) songs.set(id2, row);
      }
    }
    return [...songs.values()];
  }
  async function findSource(sources, kind, name, handle) {
    for (const existing of sources) {
      if (existing.kind !== kind || existing.name !== name) continue;
      if (!existing.handle || !handle) return existing;
      try {
        if (await handle.isSameEntry(existing.handle)) return existing;
      } catch {
      }
    }
  }
  async function permission(handle, ask = false) {
    if (!handle) return false;
    const mode = { mode: "read" };
    try {
      if (ask) return await handle.requestPermission(mode) === "granted";
      return await handle.queryPermission(mode) === "granted";
    } catch {
      return false;
    }
  }

  // src/library-index.js
  var isSong = (name) => /\.psarc$/i.test(name);
  async function collect(dir, files, skipped, prefix = "") {
    for await (const entry of dir.values()) {
      try {
        const path2 = prefix + entry.name;
        if (entry.kind === "directory") await collect(entry, files, skipped, path2 + "/");
        else if (isSong(entry.name)) files.push({ file: await entry.getFile(), path: path2, directory: dir, fileHandle: entry });
      } catch {
        skipped();
      }
    }
  }
  function stamp(file, path2 = file.name) {
    if (!Number.isFinite(file.lastModified)) return;
    return JSON.stringify([1, path2, file.size, file.lastModified]);
  }
  async function indexSongs(source2, selection, progress, force = false) {
    const files = Array.from(selection || [], (file) => ({ file, path: file.webkitRelativePath?.split("/").slice(1).join("/") || file.name }));
    let skipped = 0;
    if (!selection) {
      if (source2.kind === "directory") await collect(source2.handle, files, () => skipped++);
      else files.push({ file: await source2.handle.getFile(), fileHandle: source2.handle, path: source2.name });
    }
    const configs = new Map(files.filter(({ file }) => /\.psarc\.(?:rockfree|fretlab)\.json$/i.test(file.name)).map(({ file, path: path2 }) => [path2, file]));
    const queue = files.filter(({ file }) => isSong(file.name) && file.size <= 160 * 1024 * 1024);
    queue.sort((a, b) => Number(/_m\.psarc$/i.test(a.file.name)) - Number(/_m\.psarc$/i.test(b.file.name)));
    const cache = /* @__PURE__ */ new Map(), songs = [];
    if (!force) for (const row of source2.rows || []) {
      if (!row.fileStamp) continue;
      if (!cache.has(row.fileStamp)) cache.set(row.fileStamp, []);
      cache.get(row.fileStamp).push(row);
    }
    let worker;
    try {
      let i = 0;
      for (const { file, path: path2, directory, fileHandle } of queue) {
        progress(++i, queue.length);
        const fileStamp = stamp(file, path2);
        const location2 = { file, directory, fileHandle, configFile: configs.get(path2 + ".rockfree.json") || configs.get(path2 + ".fretlab.json") };
        if (cache.has(fileStamp)) {
          for (const row of cache.get(fileStamp)) songs.push({ ...row, ...location2, needsCover: !row.cover });
          continue;
        }
        worker ??= new Worker(assetURL("library-worker.js"));
        const rows = await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(Error("The library worker timed out.")), 6e4);
          worker.onmessage = (e) => {
            clearTimeout(timeout);
            resolve(e.data);
          };
          worker.onmessageerror = worker.onerror = (e) => {
            clearTimeout(timeout);
            reject(e);
          };
          try {
            worker.postMessage(file);
          } catch (e) {
            clearTimeout(timeout);
            reject(e);
          }
        });
        if (rows?.unreadable) {
          skipped++;
          continue;
        }
        for (const row of rows) songs.push({ ...row, ...location2, fileStamp });
      }
    } finally {
      worker?.terminate();
    }
    return { rows: songs, skipped };
  }

  // src/library.js
  var id = () => globalThis.crypto.randomUUID();
  var folder = "directory";
  var titleFor = (count) => count + (count === 1 ? " song" : " songs");
  var countSongs = (rows) => new Set(rows.map((r) => JSON.stringify([r.artist, r.title]).toLowerCase())).size;
  function library($2, display, { openFile, store = libraryStore(), manage } = {}) {
    const info = $2("libraryInfo"), pick = $2("pickFolder"), restore = $2("restoreFolder"), input = $2("folderFiles");
    const single = $2("single"), songFile = $2("songFile");
    const sources = /* @__PURE__ */ new Map();
    let busy2 = true, storageOK = true;
    function controls() {
      const list = [...sources.values()];
      const offline = list.find((s) => !s.ready);
      restore.hidden = !offline && !list.some((s) => s.handle);
      restore.textContent = offline ? "Reconnect" : "Rescan";
      restore.title = offline ? "Reconnect " + offline.name : "Refresh all saved songs";
      single.disabled = pick.disabled = restore.disabled = busy2;
      manage?.(list, { busy: busy2, storageOK, reconnect, forget });
    }
    function render(message) {
      const rows = combineTapes(sources.values());
      const offline = [...sources.values()].filter((s) => !s.ready);
      const count = countSongs(rows);
      const source2 = sources.size === 1 ? [...sources.values()][0] : null;
      let text = message || (count ? (source2?.name ? source2.name + " \xB7 " : "") + titleFor(count) : sources.size ? "No songs with backing audio found. Choose a different PSARC folder." : "Choose your PSARC folder to fill the rack.");
      if (!message && offline.length) text = (count ? titleFor(count) + " \xB7 " : "") + "Reconnect " + offline[0].name + (offline.length > 1 ? " + " + (offline.length - 1) + " more" : "");
      const skipped = [...sources.values()].reduce((sum, s) => sum + (s.skipped || 0), 0);
      if (skipped) text += " \xB7 " + skipped + " unreadable";
      if (!storageOK && sources.size) text += " \xB7 Storage unavailable. Changes last until reload.";
      info.textContent = text;
      display(rows);
      controls();
    }
    async function save(source2) {
      const data = snapshot(source2);
      try {
        await store.put(data);
      } catch {
        if (data.handle) {
          try {
            await store.put({ ...data, handle: void 0 });
            source2.labelsOnly = true;
            return;
          } catch {
          }
        }
        storageOK = false;
      }
    }
    async function install(source2, rows) {
      source2.rows = rows.map((row) => ({ ...row, sourceId: source2.id }));
      source2.ready = true;
      sources.set(source2.id, source2);
      await save(source2);
    }
    async function scan(source2, files, force = false) {
      const { rows, skipped } = await indexSongs(source2, files, (i, n) => info.textContent = source2.name + " \xB7 Reading " + i + " / " + n, force);
      if (skipped && !rows.length) throw Error("No readable files");
      source2.skipped = skipped;
      await install(source2, rows);
    }
    async function identify(kind, name, handle) {
      const prior = await findSource(sources.values(), kind, name, handle);
      return { id: prior?.id || id(), kind, name, handle, rows: prior?.rows };
    }
    async function exclusive(work) {
      if (busy2) return;
      busy2 = true;
      controls();
      let message;
      try {
        await work();
      } catch (e) {
        if (e.name !== "AbortError") message = "Could not read this location. Choose it again.";
      } finally {
        busy2 = false;
        render(message);
      }
    }
    function pickDirectory() {
      if (!window.showDirectoryPicker) return input.click();
      return exclusive(async () => {
        let handle;
        try {
          handle = await window.showDirectoryPicker({ mode: "read" });
        } catch (e) {
          if (e.name !== "AbortError") input.click();
          return;
        }
        await scan(await identify(folder, handle.name, handle));
      });
    }
    async function pickFile() {
      if (busy2) return;
      if (!window.showOpenFilePicker) return songFile.click();
      let handle;
      try {
        [handle] = await window.showOpenFilePicker({ multiple: false, types: [{ description: "PSARC song", accept: { "application/octet-stream": [".psarc"] } }] });
      } catch (e) {
        if (e.name !== "AbortError") songFile.click();
        return;
      }
      try {
        await openFile(await handle.getFile(), handle);
      } catch {
        info.textContent = "Could not read this file. Open it again.";
      }
    }
    async function rememberFile(entry, handle) {
      const source2 = await identify("file", entry.file.name, handle);
      await install(source2, [{ ...entry, fileStamp: stamp(entry.file) }]);
      render();
    }
    async function refresh(source2, ask, force = false) {
      if (await permission(source2.handle, ask)) {
        try {
          return await scan(source2, null, force);
        } catch {
        }
      }
      source2.ready = false;
      source2.rows = snapshot(source2).rows.map((row) => ({ ...row, sourceId: source2.id }));
    }
    async function reconnect(source2) {
      if (busy2) return;
      if (!source2.handle) return source2.kind === folder ? pickDirectory() : pickFile();
      await exclusive(() => refresh(source2, true, source2.ready));
      if (!source2.ready) info.textContent = "Choose " + source2.name + " again to restore access.";
    }
    async function resolveTape(row) {
      if (row.file) return row;
      if (busy2) {
        info.textContent = "Finishing the library scan. Try this tape again shortly.";
        return;
      }
      const source2 = sources.get(row.sourceId);
      if (!source2) return;
      await reconnect(source2);
      if (source2.ready) return source2.rows.find((r) => tapeKey(r) === tapeKey(row));
    }
    async function forget(source2) {
      if (busy2) return;
      try {
        await store.remove(source2.id);
      } catch {
        storageOK = false;
      }
      sources.delete(source2.id);
      render(storageOK ? void 0 : "Could not update browser storage. This link may return after reload.");
    }
    input.onchange = () => {
      const files = Array.from(input.files);
      input.value = "";
      if (!files.length) return;
      const name = files[0].webkitRelativePath?.split("/")[0] || "Local folder";
      return exclusive(async () => scan(await identify(folder, name), files));
    };
    songFile.onchange = () => {
      const file = songFile.files[0];
      songFile.value = "";
      if (file) return openFile(file);
    };
    pick.onclick = pickDirectory;
    single.onclick = pickFile;
    $2("load").onclick = pickFile;
    restore.onclick = () => {
      const offline = [...sources.values()].find((s) => !s.ready);
      if (offline) return reconnect(offline);
      return exclusive(async () => {
        for (const source2 of sources.values()) if (source2.handle) await refresh(source2, false, true);
      });
    };
    controls();
    const ready = (async () => {
      let list;
      try {
        list = await store.all();
      } catch {
        storageOK = false;
        list = [];
      }
      busy2 = false;
      if (!list.length) {
        controls();
        return;
      }
      for (const record of list) {
        if (sources.has(record.id)) continue;
        const source2 = { ...record, ready: false };
        source2.rows = record.rows.map((r) => ({ ...r, sourceId: source2.id }));
        sources.set(source2.id, source2);
      }
      render();
      await exclusive(async () => {
        for (const source2 of sources.values()) {
          if (!source2.ready && source2.handle) await refresh(source2, false);
        }
      });
    })();
    return { rememberFile, resolveTape, ready };
  }

  // src/local-data.js
  function mountLocalData(panel, $2) {
    const details = document.createElement("details");
    details.className = "local-data";
    details.innerHTML = '<summary>Library &amp; settings</summary><p>Your tapes and settings stay in this browser profile. Reconnect if your browser asks for access again.</p><div id="localSources"></div><p id="localStatus" role="status"></p><h3>Move settings</h3><p>Transfer manual tones, preferred arrangement, sort order and tape sounds. Import keeps existing tones with the same name. Keep each song\u2019s .rockfree.json file with its PSARC and choose the folder on the new site.</p><div class="data-actions"><button type="button" id="exportSettings">Export settings</button><button type="button" id="importSettings">Import settings</button></div><input id="settingsFile" type="file" accept=".json,application/json" hidden><p id="transferStatus" role="status"></p>';
    panel.append(details);
    const list = $2("localSources"), status2 = $2("localStatus"), message = $2("transferStatus"), file = $2("settingsFile");
    $2("exportSettings").onclick = () => {
      try {
        const json = JSON.stringify(exportPreferences(localStorage), null, 2);
        const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "Rockfree-settings.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 3e4);
        message.textContent = "Exported settings and tones. Song files and device details stay here.";
      } catch {
        message.textContent = "Could not read settings. Check browser storage.";
      }
    };
    $2("importSettings").onclick = () => file.click();
    file.onchange = async () => {
      const selected = file.files[0];
      file.value = "";
      if (!selected) return;
      try {
        if (selected.size > 8 * 1024 * 1024) throw Error();
        const count = importPreferences(JSON.parse(await selected.text()), localStorage);
        message.textContent = "Imported settings and " + count + (count === 1 ? " new tone." : " new tones.") + " Reload Rockfree when ready to apply them.";
      } catch {
        message.textContent = "Could not import. Choose a Rockfree settings export and make sure browser storage is available.";
      }
    };
    return (sources, { busy: busy2, storageOK, reconnect, forget }) => {
      list.replaceChildren();
      status2.textContent = !storageOK ? "Browser storage is unavailable. New links may only last for this session." : sources.length ? "Forget removes the link here. Your original files stay on disk." : "No saved files or folders yet.";
      for (const source2 of sources) {
        const line2 = document.createElement("div"), label3 = document.createElement("div");
        const name = document.createElement("strong"), meta = document.createElement("small");
        name.textContent = source2.name;
        name.title = source2.name;
        const kind = source2.kind === "file" ? "File" : "Folder";
        const state = !source2.ready ? "Needs access" : !source2.handle || source2.labelsOnly ? "Choose again after reload" : "Connected";
        meta.textContent = kind + " \xB7 " + state;
        label3.append(name, meta);
        line2.append(label3);
        if (!source2.ready || source2.handle) {
          const link = document.createElement("button");
          link.type = "button";
          link.textContent = source2.ready ? "Rescan" : "Reconnect";
          link.disabled = busy2;
          link.setAttribute("aria-label", link.textContent + " " + source2.name);
          link.onclick = () => reconnect(source2);
          line2.append(link);
        }
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Forget";
        remove.disabled = busy2;
        remove.setAttribute("aria-label", "Forget " + source2.name);
        remove.onclick = () => forget(source2);
        line2.append(remove);
        list.append(line2);
      }
    };
  }

  // src/focus.js
  function buildFocus(song) {
    const groups2 = [];
    let ai = 0;
    const anchors = song.anchors || [];
    for (const n of song.notes) {
      while (ai + 1 < anchors.length && anchors[ai + 1].time <= n.time) ai++;
      let g = groups2.at(-1);
      if (!g || Math.abs(g.time - n.time) > 1e-4) {
        const a = anchors[ai];
        const prior = groups2.at(-1);
        const fallback = prior && (!n.fret || n.fret > prior.left && n.fret < prior.right) ? prior.left + 0.5 : Math.max(1, n.fret);
        const fret = n.anchorFret > 0 ? n.anchorFret : a?.fret || fallback;
        const width = n.anchorWidth >= 4 ? n.anchorWidth : a?.width || 4;
        g = { time: n.time, left: fret - 0.5, right: fret - 0.5 + Math.max(4, width) };
        groups2.push(g);
      }
      if (n.fret > 0) {
        g.left = Math.min(g.left, n.fret - 0.5);
        g.right = Math.max(g.right, n.fret + 0.5);
      }
    }
    if (!groups2.length) return [{ time: 0, lastTime: 0, left: 0.5, right: 4.5 }];
    const events = [];
    for (const g of groups2) {
      const prev = events.at(-1);
      if (prev && prev.left === g.left && prev.right === g.right) prev.lastTime = g.time;
      else events.push({ ...g, lastTime: g.time });
    }
    return events;
  }
  function handLift(a, b) {
    if (!a || !b || a.right > b.left && b.right > a.left) return null;
    return (a.lastTime + b.time) * 0.5;
  }
  function focusAt(events, time) {
    let l = 0, r = events.length;
    while (l < r) {
      const m = l + r >> 1;
      if (events[m].time <= time) l = m + 1;
      else r = m;
    }
    const i = Math.max(0, l - 1), a = events[i], b = events[i + 1];
    if (!b) return { left: a.left, right: a.right };
    const lift = handLift(a, b);
    if (lift !== null) {
      const near = time < lift ? a : b, other = near === a ? b : a;
      const radius = Math.min(0.23, (b.time - a.lastTime) * 0.5);
      const x2 = radius > 0 ? Math.max(0, 1 - Math.abs(time - lift) / radius) : 0;
      return { left: near.left, right: near.right, other, mix: x2 * x2 * (3 - 2 * x2) * 0.5 };
    }
    const duration = Math.min(0.75, Math.max(0, b.time - a.lastTime) * 0.9), start = b.time - duration;
    const x = duration > 0 ? Math.max(0, Math.min(1, (time - start) / duration)) : 0, s = x * x * (3 - 2 * x);
    return { left: a.left + (b.left - a.left) * s, right: a.right + (b.right - a.right) * s };
  }

  // src/camera-plan.js
  var CAMERA_WINDOW = 6;
  var STEP = 1 / 60;
  var MIN_SPAN = 10;
  var LEFT_LIMIT = 0.35;
  var HOLD = 1.25;
  var clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function advance(axis, target, seconds) {
    const omega = 2 / seconds, error = axis.value - target;
    const c = axis.velocity + omega * error, decay = Math.exp(-omega * STEP);
    axis.value = target + (error + c * STEP) * decay;
    axis.velocity = (axis.velocity - omega * c * STEP) * decay;
  }
  function buildCameraPlan(song, compact = false) {
    const notes = (song.notes || []).filter((n) => Number.isFinite(n.time)).slice().sort((a, b) => a.time - b.time);
    const anchors = (song.anchors || []).slice().sort((a, b) => a.time - b.time);
    let ai = 0;
    const events = notes.map((n) => {
      while (ai + 1 < anchors.length && anchors[ai + 1].time <= n.time) ai++;
      const anchor = anchors[ai]?.time <= n.time ? anchors[ai] : null;
      const fret = n.anchorFret > 0 ? n.anchorFret : anchor?.fret || Math.max(1, n.fret || 1);
      const width = Math.max(4, n.anchorWidth || anchor?.width || 4);
      const fretted = [n.fret, n.slide, n.slideUnpitchTo].filter((f) => Number.isFinite(f) && f > 0);
      return {
        time: n.time,
        end: n.time + Math.max(0, n.sustain || 0) + HOLD,
        left: Math.min(fret - 0.5, ...fretted.map((f) => f - 0.5)),
        right: Math.max(fret - 0.5 + width, ...fretted.map((f) => f + 0.5))
      };
    });
    const duration = Math.max(0, song.duration || 0, notes.at(-1)?.time || 0) + 1;
    const frames = Math.ceil(duration / STEP) + 1;
    const samples = compact ? new Float32Array(frames * 2) : [];
    let active = [], cursor = 0, last = { left: 0.5, right: 4.5 };
    let rail, depth, targetLeft = LEFT_LIMIT, targetSpan = MIN_SPAN;
    for (let frame = 0; frame < frames; frame++) {
      const time = frame * STEP;
      while (cursor < events.length && events[cursor].time <= time + CAMERA_WINDOW) active.push(events[cursor++]);
      active = active.filter((n) => n.end >= time);
      if (active.length) {
        last = { left: Infinity, right: -Infinity };
        for (const n of active) {
          last.left = Math.min(last.left, n.left);
          last.right = Math.max(last.right, n.right);
        }
      }
      const width = Math.max(MIN_SPAN, last.right - last.left + 4);
      const feasibleLeft = Math.max(LEFT_LIMIT, last.right + 2 - width);
      const feasibleRight = Math.max(feasibleLeft, last.left - 2);
      targetLeft = clamp(targetLeft, feasibleLeft, feasibleRight);
      const needed = Math.max(width, last.right + 2 - targetLeft);
      if (needed > targetSpan || targetSpan - needed > 2) targetSpan = needed;
      if (!rail) {
        rail = { value: targetLeft, velocity: 0 };
        depth = { value: targetSpan, velocity: 0 };
      } else {
        advance(rail, targetLeft, 1.5);
        advance(depth, targetSpan, targetSpan > depth.value ? 1 : 2.4);
      }
      const left = Math.max(LEFT_LIMIT, rail.value), span = Math.max(MIN_SPAN, depth.value);
      if (compact) {
        samples[frame * 2] = left + span * 0.5;
        samples[frame * 2 + 1] = span;
      } else samples.push({ time, left, right: left + span, center: left + span / 2, span });
    }
    return samples;
  }
  function cameraAt(samples, time) {
    if (!samples.length) return { center: LEFT_LIMIT + MIN_SPAN / 2, span: MIN_SPAN };
    const packed = samples instanceof Float32Array, last = (packed ? samples.length / 2 : samples.length) - 1;
    const position2 = clamp((Number.isFinite(time) ? time : 0) / STEP, 0, last);
    const i = Math.floor(position2), j = Math.min(i + 1, last), u = position2 - i;
    if (packed) {
      const a2 = i * 2, b2 = j * 2;
      return { center: samples[a2] + (samples[b2] - samples[a2]) * u, span: samples[a2 + 1] + (samples[b2 + 1] - samples[a2 + 1]) * u };
    }
    const a = samples[i], b = samples[j];
    return { center: a.center + (b.center - a.center) * u, span: a.span + (b.span - a.span) * u };
  }

  // src/arrangements.js
  function songKey(a) {
    const key = a.source?.attributes?.SongKey;
    return String(key || [a.artist, a.title].join("\n")).trim().toLowerCase();
  }
  var arrangementRoles = ["Lead", "Rhythm", "Bass"];
  function arrangementPaths(a) {
    const attr = a.source?.attributes || {}, p = attr.ArrangementProperties || {};
    const flags = arrangementRoles.filter((path2) => Number(p["path" + path2]) === 1);
    if (flags.length) return flags;
    const mask = Number(p.routeMask) || Number(attr.RouteMask);
    const routes = arrangementRoles.filter((_, i) => mask & 1 << i);
    if (routes.length) return routes;
    const name = String(a.name || attr.ArrangementName || "");
    const named = arrangementRoles.filter((path2) => new RegExp("\\b" + path2 + "\\b", "i").test(name));
    if (named.length) return named;
    const type = { 0: "Lead", 1: "Rhythm", 3: "Bass" }[attr.ArrangementType];
    return type ? [type] : [];
  }
  function variant(a) {
    const attr = a.source?.attributes || {}, p = attr.ArrangementProperties || {};
    if (+p.bonusArr === 1) return "Bonus";
    const primary = p.represent ?? attr.Representative;
    return primary != null && +primary === 0 ? "Alternate" : "";
  }
  function arrangementLabel(a) {
    const roles = arrangementPaths(a);
    let label3 = a.name || a.source?.attributes?.ArrangementName || "Guitar";
    if (roles.length && /^combo$/i.test(label3)) label3 = roles.join(" / ") + " (Combo)";
    else if (roles.length && arrangementRoles.includes(label3)) label3 = roles.join(" / ");
    const extra = variant(a);
    return extra ? label3 + " \xB7 " + extra : label3;
  }
  function arrangementTuning(a) {
    return tuningName(a.source?.attributes?.Tuning ?? a.tuning, arrangementPaths(a).includes("Bass"));
  }
  function defaultArrangement(arrangements2, preference = "Lead", entry = {}) {
    if (!arrangements2.length) return -1;
    const key = entry.key?.trim().toLowerCase() || songKey(arrangements2[0]);
    let candidates2 = arrangements2.map((a, i) => ({ a, i })).filter(({ a }) => songKey(a) === key);
    if (entry.tuning && entry.tuning !== "Unknown tuning") {
      const same = candidates2.filter(({ a }) => arrangementTuning(a) === entry.tuning);
      if (same.length) candidates2 = same;
    }
    const order = [.../* @__PURE__ */ new Set([preference, ...arrangementRoles])];
    for (const role of order) {
      const matches2 = candidates2.filter(({ a }) => arrangementPaths(a).includes(role));
      for (const kind of ["", "Alternate", "Bonus"]) {
        const pick = matches2.find(({ a }) => variant(a) === kind);
        if (pick) return pick.i;
      }
    }
    const original = entry.asset && candidates2.find(({ a }) => a.source?.attributes?.SongAsset === entry.asset);
    return original?.i ?? candidates2[0]?.i ?? 0;
  }
  function choiceLabels(arrangements2) {
    const titles = new Set(arrangements2.map(songKey));
    const labels = arrangements2.map((a) => (titles.size > 1 ? a.title + " \xB7 " : "") + arrangementLabel(a));
    const counts = /* @__PURE__ */ new Map(), seen = /* @__PURE__ */ new Map();
    for (const label3 of labels) counts.set(label3, (counts.get(label3) || 0) + 1);
    return labels.map((label3) => {
      if (counts.get(label3) === 1) return label3;
      const n = (seen.get(label3) || 0) + 1;
      seen.set(label3, n);
      return label3 + " \xB7 " + n;
    });
  }
  function alignDurations(arrangements2, audioDuration = Infinity) {
    const lengths = /* @__PURE__ */ new Map();
    for (const a of arrangements2) {
      const key = songKey(a);
      lengths.set(key, Math.max(lengths.get(key) || 0, a.duration || 0));
    }
    for (const a of arrangements2) a.duration = Math.min(lengths.get(songKey(a)), audioDuration);
  }
  function fretCues(notes, focus = []) {
    const cues = new Uint8Array(notes.length), last = /* @__PURE__ */ new Map();
    let recent = [], position2 = 0;
    for (let i = 0; i < notes.length; ) {
      const time = notes[i].time, played = /* @__PURE__ */ new Set();
      while (position2 + 1 < focus.length && focus[position2 + 1].time <= time) {
        position2++;
        last.clear();
        recent = [];
      }
      do {
        const n = notes[i], f = n.fret;
        if (f > 0 && !n.tech?.linked) {
          const age = time - (last.get(f) ?? -Infinity);
          const familiar = recent.some((a) => time - a.time < 1.5 && a.played.has(f));
          if (!n.chordRepeat && age >= (familiar ? 5 : 3)) {
            cues[i] = 1;
            last.set(f, time);
          }
          played.add(f);
        }
        i++;
      } while (i < notes.length && notes[i].time === time);
      if (played.size) recent = [{ time, played }, ...recent].slice(0, 3);
    }
    return cues;
  }
  function prepareView(song) {
    const focus = buildFocus(song);
    return {
      cues: fretCues(song.notes, focus),
      focus,
      plan: buildCameraPlan(song, true),
      maxSustain: song.notes.reduce((m, n) => Math.max(m, n.sustain || 0), 0.24)
    };
  }

  // src/deck.js
  function mountArrangementPreference(field, host = window) {
    const key = storageKey("preferred-arrangement");
    const inputs = field.querySelectorAll("input");
    const hint = field.querySelector("small"), help = hint.textContent;
    let preferred;
    function select(value) {
      preferred = arrangementRoles.includes(value) ? value : "Lead";
      for (const input of inputs) input.checked = input.value === preferred;
      hint.textContent = help;
    }
    try {
      select(host.localStorage.getItem(key));
    } catch {
      select(null);
    }
    for (const input of inputs) input.onchange = () => {
      if (!input.checked) return;
      select(input.value);
      try {
        host.localStorage.setItem(key, preferred);
      } catch {
        hint.textContent = "Storage unavailable. This choice lasts until you reload.";
      }
    };
    host.addEventListener("storage", (e) => {
      if (e.key === key || e.key === null) select(e.newValue);
    });
    return () => preferred;
  }
  function mountDeck($2, actions) {
    const panel = document.querySelector(".player-panel"), stage = $2("highwayView");
    const bar = document.createElement("nav"), deck2 = document.createElement("section"), drawer = document.createElement("dialog");
    bar.className = "deckNav";
    deck2.id = "deck";
    deck2.setAttribute("aria-label", "Tape library, tuner and amplifier");
    drawer.id = "controls";
    bar.innerHTML = `<strong class="wordmark"><svg aria-hidden="true" viewBox="0 0 34 32"><path d="M2 16h5l4-10 5 20 5-17 4 7h7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Rockfree</strong>
  <button id="browse">\u25A4 &nbsp; Tapes</button><span id="nowSong"></span>
  <span id="capoBadge" hidden></span>
  <div id="practiceScore">
   <span id="practiceTally" role="group" aria-label="Current pass"><i>\u2713</i><b id="hitTotal">0</b> <i>\xD7</i><b id="missTotal">0</b></span>
   <span id="masteryBadge" role="group" tabindex="0"><span>Mastery</span> <b id="mastery">0%</b></span>
  </div>
  <button id="options">Settings</button>`;
    panel.prepend(bar);
    stage.append(deck2);
    panel.append(drawer);
    bar.append($2("fullscreenHighway"));
    drawer.innerHTML = '<button class="quiet" id="done">Close \xD7</button><h2>Practice settings</h2><div class="panes"></div>';
    const panes = drawer.querySelector(".panes");
    const practice = document.createElement("section");
    practice.className = "panel";
    practice.innerHTML = `<div class="panel-heading"><span class="eyebrow">01 / PRACTICE</span></div><h2>Highway</h2>
  <fieldset class="path-choice" aria-describedby="pathHint">
   <legend>Preferred arrangement</legend>
   <div>${arrangementRoles.map((path2) => `<label><input type="radio" name="preferredArrangement" autocomplete="off" value="${path2}"><span>${path2}</span></label>`).join("")}</div>
   <small id="pathHint">Saved in this browser. Rockfree tries this part first when you load a song.</small>
  </fieldset>`;
    const preferredArrangement = mountArrangementPreference(practice.querySelector(".path-choice"));
    panes.append(practice, document.querySelector(".input-panel"), document.querySelector(".effects-panel"));
    practice.append(document.querySelector(".highway-toolbar"), document.querySelector(".practice-controls"), $2("help"), $2("about"));
    $2("expandHighway").hidden = true;
    const effectsSound = document.createElement("label");
    effectsSound.className = "monitor check";
    effectsSound.innerHTML = '<input type="checkbox" id="deckSounds" checked> Tape sounds';
    practice.append(effectsSound);
    try {
      $2("deckSounds").checked = localStorage.getItem(storageKey("deck-sounds")) !== "off";
    } catch {
    }
    $2("deckSounds").onchange = () => {
      try {
        localStorage.setItem(storageKey("deck-sounds"), $2("deckSounds").checked ? "on" : "off");
      } catch {
      }
    };
    deck2.innerHTML = `<div class="collection">
 <div class="deckHeading"><h1>Tapes</h1><button id="restoreFolder" hidden>Reconnect</button><button id="pickFolder">\uFF0B Choose folder</button></div>
 <input type="file" webkitdirectory multiple id="folderFiles" hidden>
 <div class="searchRow"><input type="search" id="tapeSearch" placeholder="Search by artist or song" aria-label="Search songs"><button id="single">Open file</button></div>
 <div class="sortRow"><label for="sortTapes">Sort by</label><select id="sortTapes"><option value="title">Song name A\u2013Z</option><option value="artist">Artist name A\u2013Z</option></select><select aria-label="Filter by tuning" id="tapeTuning"><option value="">All tunings</option></select></div>
 <div id="libraryInfo" role="status">Choose your PSARC folder to fill the rack.</div>
 <div id="rack" aria-label="Song tapes"></div></div>
 <section class="console" aria-label="Cassette amplifier">
 <div class="chassis">
 <div class="hardware">
  <div class="machine">
   <div class="faceplate"><b>RF\u201301</b><span>STEREO CASSETTE</span><i></i></div>
   <div class="bay"><div id="mouth"><span id="loadedTape"></span></div></div>
   <button type="button" id="preview" aria-pressed="false"><span>Preview</span><time></time></button>
  </div>
  <div id="liveTuner"><div class="tunerTitle">TUNER <span id="tunerState"></span></div></div>
 </div>
 <div class="deckLine"></div>
 <div class="mix-strip" aria-label="Master volumes" role="group">
  <label for="output">Mic<input id="output" aria-label="Mic volume" type="range" min="0" max="100" value="100"><output id="outputValue" for="output">100%</output></label>
  <label for="backingVolume">Song<input id="backingVolume" aria-label="Song volume" type="range" min="0" max="1" step=".01" value=".6"><output id="backingVolumeValue" for="backingVolume">60%</output></label>
 </div>
 <div id="directNotice" hidden><strong>External rig</strong><span>Direct input \xB7 Rockfree effects bypassed</span></div>
 <div class="amp-panel">
  <div class="amp-heading"><button type="button" id="ampPower" aria-label="Amp power"></button>
   <label class="amp-select" for="amp">Amp</label>
   <div class="cab-select"><span>Cab</span><button type="button" id="cabinetFace"></button></div>
  </div>
 </div>
 <div class="fx-panel">
  <div class="effects-heading"><strong>Effects</strong></div>
  <div id="effectStrip"></div>
 </div>
 </div>
 <div id="deckInfo" role="status"></div>
 </section>
 <section class="song-tones" id="songTones" aria-label="Song tones">
  <div class="tone-heading"><h2>Song tones</h2><span id="toneCount"></span></div>
  <div class="tone-modes" role="group" aria-label="Tone source">
   <label><input type="radio" id="followTone" name="toneMode" checked autocomplete="off"><span>Follow song</span></label>
   <label><input type="radio" id="manualTone" name="toneMode" autocomplete="off"><span>Manual</span></label>
  </div>
  <div class="tone-list" id="toneList" aria-label="Tone changes"></div>
  <div id="toneTools">
   <div class="tone-summary"><span id="toneStatus" role="status"></span>
    <button type="button" id="exportToneFile" title="Download tone overrides for this PSARC" aria-label="Download tone overrides" hidden>
     <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v10m-4-4 4 4 4-4M3 12v5h14v-5"/></svg></button>
   </div>
   <button id="editSongTone" type="button">Edit tone</button>
  </div>
 </section>`;
    deck2.querySelector(".deckLine").append($2("arrangement").closest(".arr-row"), $2("deckKeys"));
    deck2.querySelector(".amp-select").append($2("amp"));
    deck2.querySelector(".amp-panel").append($2("ampControls"));
    deck2.querySelector(".effects-heading").append($2("showRig"));
    $2("rigParts").remove();
    $2("preview").onclick = () => actions.audition();
    $2("liveTuner").append(document.querySelector(".tuner-heading"), $2("note"), document.querySelector(".tuner-scale"), $2("cents"));
    const search = $2("tapeSearch"), rack = $2("rack");
    const browse = $2("browse");
    browse.setAttribute("aria-controls", "deck");
    browse.setAttribute("aria-keyshortcuts", "Escape");
    let songs = [], selected = null, loading = false, hovered = null;
    rack.onpointermove = (e) => {
      if (e.pointerType !== "mouse" || loading) return;
      const tape = e.target.closest(".cassette");
      if (tape && tape !== hovered) actions.hover();
      hovered = tape;
    };
    rack.onpointerleave = () => {
      hovered = null;
    };
    for (const id2 of ["followTone", "manualTone"]) $2(id2).addEventListener("click", (e) => {
      if (e.detail) e.currentTarget.blur();
    });
    const demo2 = { tuning: "E standard", title: "First light", artist: "Rockfree \u2022 Warm-up", duration: 17 };
    const sort = $2("sortTapes"), filter = $2("tapeTuning");
    const tapeButtons = /* @__PURE__ */ new Map();
    try {
      if (localStorage.getItem(storageKey("tape-order")) === "artist") sort.value = "artist";
    } catch {
    }
    sort.onchange = () => {
      try {
        localStorage.setItem(storageKey("tape-order"), sort.value);
      } catch {
      }
      render();
      rack.scrollTop = 0;
    };
    filter.onchange = () => {
      render();
      rack.scrollTop = 0;
    };
    function render() {
      const query = search.value.trim().toLowerCase();
      const scroll = rack.scrollTop;
      rack.replaceChildren();
      tapeButtons.clear();
      const fragment = document.createDocumentFragment();
      const rows = orderTapes([...songs, demo2], sort.value);
      const groups2 = [...new Set(rows.map((s) => s.tuning))];
      const prior = filter.value;
      filter.replaceChildren(new Option("All tunings", ""), ...groups2.map((t) => new Option(t, t)));
      if (groups2.includes(prior)) filter.value = prior;
      let section;
      for (const [i, s] of rows.entries()) {
        if (filter.value && filter.value !== s.tuning) continue;
        if (!(s.artist + " " + s.title).toLowerCase().includes(query)) continue;
        if (section !== s.tuning) {
          section = s.tuning;
          const h = document.createElement("h2");
          h.textContent = section;
          fragment.append(h);
        }
        const b = document.createElement("button");
        b.className = "cassette";
        b.style.setProperty("--ink", ["#c74425", "#277872", "#b17a1c", "#974660", "#335e82"][i % 5]);
        b.innerHTML = "<i></i><span><strong></strong><small></small></span><em></em><i></i>";
        b.querySelector("strong").textContent = s.title;
        b.querySelector("small").textContent = s.artist;
        b.querySelector("em").textContent = s.duration ? Math.floor(s.duration / 60) + ":" + String(Math.floor(s.duration % 60)).padStart(2, "0") : "\u25B6";
        const linked = s === demo2 || !!s.file;
        b.title = (linked ? "" : "Reconnect to play \xB7 ") + s.artist + " \u2014 " + s.title;
        if (!linked) {
          b.querySelector("em").textContent = "Link";
          b.setAttribute("aria-label", "Reconnect " + s.title + " by " + s.artist);
        }
        tapeButtons.set(s, b);
        b.onclick = async () => {
          if (loading || actions.blocked()) return;
          if (linked) return insert(s, b);
          const resolved = await catalog.resolveTape(s);
          if (resolved && !deck2.hidden) {
            const current = tapeButtons.get(resolved);
            if (current) return insert(resolved, current);
          }
        };
        b.onfocus = () => {
          if (b.matches(":focus-visible") && !loading) actions.hover();
        };
        b.classList.toggle("current", selected === s);
        if (selected === s) b.setAttribute("aria-current", "true");
        fragment.append(b);
      }
      rack.append(fragment);
      rack.scrollTop = scroll;
      if (!rack.childElementCount) rack.textContent = "No matching tapes.";
    }
    function sync() {
      $2("nowSong").textContent = $2("songTitle").textContent;
      if (!loading) {
        $2("loadedTape").textContent = $2("nowSong").textContent;
        $2("mouth").title = $2("nowSong").textContent;
      }
      $2("tunerState").textContent = $2("inputBadge").textContent;
    }
    function show() {
      if (loading || actions.blocked()) return;
      actions.pause();
      sync();
      deck2.hidden = false;
      panel.classList.add("browsing");
      actions.onShow?.();
      browse.setAttribute("aria-expanded", "true");
      browse.title = "Hide tapes (Esc)";
      browse.textContent = "\xD7  Tapes";
      document.activeElement?.blur();
    }
    function hide() {
      if (deck2.hidden) return;
      actions.stopPreview();
      deck2.hidden = true;
      panel.classList.remove("browsing");
      actions.onHide?.();
      browse.setAttribute("aria-expanded", "false");
      browse.title = "Pause and browse tapes";
      browse.textContent = "\u25A4  Tapes";
      if (document.activeElement === browse || deck2.contains(document.activeElement)) document.activeElement.blur();
    }
    function setLoading(active) {
      loading = active;
      deck2.classList.toggle("loading", active);
      if (active) deck2.setAttribute("aria-busy", "true");
      else deck2.removeAttribute("aria-busy");
      for (const node2 of deck2.querySelectorAll(".collection,.deckLine,.song-tones")) node2.inert = active;
      for (const node2 of deck2.querySelectorAll(".amp-panel,.fx-panel")) node2.inert = active || $2("externalRig").checked;
      $2("preview").disabled = active;
    }
    async function insert(s, b, handle) {
      if (loading || actions.blocked()) return;
      const origin = b?.getBoundingClientRect();
      setLoading(true);
      actions.stopPreview();
      $2("deckInfo").textContent = "Loading " + s.title + "\u2026";
      $2("loadedTape").textContent = "Loading\u2026";
      deck2.querySelector(".chassis").scrollTop = 0;
      deck2.scrollTop = 0;
      const mouth = $2("mouth").getBoundingClientRect(), frame = deck2.getBoundingClientRect();
      if (mouth.bottom > frame.bottom) deck2.scrollTop = mouth.bottom - frame.bottom + 12;
      let flight;
      try {
        flight = insertTape(stage, s, b, $2("mouth"), actions.latch, origin);
        const result = await actions.load(s, flight);
        if (!result) throw Error($2("songStatus").textContent);
        await flight.finished;
        selected = s;
        if (!b) {
          search.value = "";
          filter.value = "";
          await catalog.rememberFile(s, handle);
        }
        render();
        if (!b) rack.querySelector(".current")?.scrollIntoView({ block: "nearest" });
        $2("deckInfo").textContent = "";
        if (!result.previewed) actions.startPreview();
      } catch (e) {
        $2("deckInfo").textContent = e.message;
      } finally {
        flight?.cancel();
        setLoading(false);
        sync();
        if (document.activeElement === search) search.blur();
      }
    }
    browse.onclick = () => {
      if (!loading && !actions.blocked()) deck2.hidden ? show() : hide();
    };
    window.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || deck2.hidden || loading || actions.blocked() || document.querySelector("dialog[open]")) return;
      if (e.target === search && search.value) return;
      hide();
    });
    $2("options").onclick = () => {
      if (actions.counting()) show();
      drawer.showModal();
    };
    $2("done").onclick = () => drawer.close();
    for (const b of practice.querySelectorAll("button:not(#spacingReset)")) b.addEventListener("click", () => drawer.close(), true);
    for (const id2 of ["helpDialog", "aboutDialog"]) panel.append($2(id2));
    search.oninput = () => {
      render();
      rack.scrollTop = 0;
    };
    rack.onkeydown = (e) => {
      if (["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        const items = [...rack.querySelectorAll("button")];
        items[items.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1)]?.focus();
      }
    };
    search.onkeydown = (e) => {
      if (e.key === "Enter") rack.querySelector("button")?.click();
    };
    const observer = new MutationObserver(sync);
    observer.observe($2("inputBadge"), { childList: true });
    observer.observe($2("songTitle"), { childList: true });
    const manage = mountLocalData(practice, $2);
    render();
    show();
    const catalog = library($2, (list) => {
      songs = list;
      if (selected && selected !== demo2) selected = songs.find((s) => tapeKey(s) === tapeKey(selected));
      render();
    }, {
      manage,
      async openFile(file, handle) {
        if (loading || actions.blocked()) return;
        if (deck2.hidden) show();
        const entry = { file, fileHandle: handle, title: file.name.replace(/\.psarc$/i, ""), artist: "" };
        await insert(entry, null, handle);
      }
    });
    return {
      show,
      hide,
      preferredArrangement,
      loading: () => loading,
      notice: (text) => $2("deckInfo").textContent = text,
      playing(active) {
        if (deck2.hidden) {
          browse.textContent = active ? "\u2161  Pause" : "\u25A4  Tapes";
          browse.title = active ? "Pause and browse tapes (Space)" : "Show tapes";
        }
      }
    };
  }

  // src/phrase-map.js
  function indexAt(rows, time) {
    let lo = 0, hi = rows.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (rows[mid].time <= time) lo = mid + 1;
      else hi = mid;
    }
    return lo - 1;
  }
  function buildPhrases(song) {
    const duration = song.duration;
    const sections = song.sections || [];
    const authored = song.phrases?.length ? song.phrases : sections;
    const segments = [];
    let noteIndex = 0;
    const insert = (time, end, difficulty, rest = false) => {
      if (end <= time) return;
      let count = 0;
      while (noteIndex < song.notes.length && song.notes[noteIndex].time < end) {
        const i = noteIndex++;
        if (song.notes[i].time >= time && (!i || song.notes[i].time !== song.notes[i - 1].time)) count++;
      }
      segments.push({ time, end, count, difficulty: difficulty || 0, rest: rest && !count });
    };
    let cursor = 0;
    for (let i = 0; i < authored.length; i++) {
      const p = authored[i], next = authored[i + 1]?.time ?? duration;
      const time = Math.max(cursor, Math.min(duration, p.time));
      const end = Math.min(duration, p.end ?? next, next);
      if (!Number.isFinite(time) || !(end > time)) continue;
      insert(cursor, time, 0, true);
      insert(time, end, p.difficulty);
      cursor = end;
    }
    insert(cursor, duration, 0, true);
    for (const s of segments) {
      s.kept = s.count;
      s.height = s.count ? 1 : 0;
    }
    return segments;
  }

  // src/count-in.js
  function countIn(viewport, play, now = () => performance.now()) {
    const ring = document.createElement("button");
    ring.type = "button";
    ring.className = "resume-count";
    ring.hidden = true;
    ring.setAttribute("aria-label", "Cancel countdown and return to pause menu");
    ring.setAttribute("aria-keyshortcuts", "Escape Space");
    ring.title = "Cancel countdown";
    const digit = document.createElement("span");
    digit.setAttribute("role", "status");
    ring.append(digit);
    viewport.append(ring);
    let deadline = null;
    function cancel() {
      deadline = null;
      ring.hidden = true;
    }
    function tick() {
      if (deadline === null) return;
      const left = deadline - now();
      if (left <= 0) {
        cancel();
        play();
        return;
      }
      const text = String(Math.ceil(left / 1e3));
      if (digit.textContent !== text) digit.textContent = text;
      ring.style.setProperty("--remaining", left * 0.12 + "deg");
    }
    function begin() {
      if (deadline !== null) return;
      deadline = now() + 3e3;
      ring.hidden = false;
      tick();
    }
    return { active: () => deadline !== null, begin, cancel, tick, onCancel: (fn) => ring.onclick = fn };
  }

  // src/loop-edges.js
  var validLoop = (a, b, duration) => a >= 0 && b <= duration && b > a + 0.25;
  function activeLoop($2, duration) {
    if (!$2("loop").checked) return null;
    const a = +$2("loopA").value, b = +$2("loopB").value;
    return validLoop(a, b, duration) ? { a, b } : null;
  }
  function loopTime(t, range) {
    if (!range) return t;
    const { a, b } = range;
    if (t < a) return a;
    return t < b ? t : a + (t - b) % (b - a);
  }
  var loopStamp = (t) => {
    const cs = Math.round(t * 100);
    return Math.floor(cs / 6e3) + ":" + (cs % 6e3 / 100).toFixed(2).padStart(5, "0");
  };
  function bindLoopEdges($2, rail, actions, scrub, paint, tooltip, hide) {
    let drag = null;
    const read = () => [+$2("loopA").value, +$2("loopB").value];
    const limits = (i, [a, b]) => i ? [Math.min(b, a + 0.251), actions.duration()] : [0, Math.max(a, b - 0.251)];
    const ready = () => actions.ready() && !scrub.active() && $2("loop").checked;
    function constrain(i, pair, t) {
      const [lo, hi] = limits(i, pair);
      const next = pair.slice();
      next[i] = Math.max(lo, Math.min(hi, t));
      return next;
    }
    function describe(i, [a, b]) {
      tooltip(i ? b : a, "Loop " + loopStamp(a) + " \u2013 " + loopStamp(b) + "  \xB7  " + (b - a).toFixed(2) + " s");
    }
    function commit(pair) {
      const [a, b] = pair, [oldA, oldB] = read();
      if (a === oldA && b === oldB) return;
      $2("loopA").value = a;
      $2("loopB").value = b;
      const t = actions.clock();
      if (t < a || t >= b) actions.seek(a);
      else actions.loopChanged?.();
      paint();
    }
    function move(e) {
      if (drag?.id !== e.pointerId) return;
      const { i, original, x, width } = drag;
      const t = original[i] + (e.clientX - x) * actions.duration() / Math.max(1, width);
      drag.pair = constrain(i, original, t);
      paint();
      describe(i, drag.pair);
    }
    function finish(save) {
      if (!drag) return;
      const { el, id: id2, pair } = drag;
      drag = null;
      el.classList.remove("adjusting");
      if (el.hasPointerCapture(id2)) el.releasePointerCapture(id2);
      if (save && ready()) commit(pair);
      paint();
      hide();
    }
    const handles = ["start", "end"].map((name, i) => {
      const el = document.createElement("div");
      el.className = "loop-edge loop-" + name;
      el.tabIndex = 0;
      el.hidden = true;
      el.setAttribute("role", "slider");
      el.setAttribute("aria-label", "Loop " + name);
      el.setAttribute("aria-describedby", "phraseHelp");
      rail.append(el);
      el.onpointerdown = (e) => {
        if (!ready() || drag || e.button !== 0 || !e.isPrimary) return;
        e.preventDefault();
        const original = read();
        drag = { el, i, id: e.pointerId, original, pair: original, x: e.clientX, width: rail.getBoundingClientRect().width };
        el.focus({ preventScroll: true });
        el.setPointerCapture(e.pointerId);
        el.classList.add("adjusting");
        describe(i, original);
      };
      el.onpointermove = (e) => {
        if (drag) move(e);
        else if (ready()) describe(i, read());
      };
      el.onpointerup = (e) => {
        if (drag?.id === e.pointerId) {
          move(e);
          finish(true);
        }
      };
      el.onpointercancel = el.onlostpointercapture = (e) => {
        if (drag?.id === e.pointerId) finish(false);
      };
      el.onpointerenter = () => {
        if (!drag && ready()) describe(i, read());
      };
      el.onpointerleave = el.onblur = () => {
        if (!drag) hide();
      };
      el.onkeydown = (e) => {
        if (drag || !ready()) return;
        const pair = read(), step = e.shiftKey ? 1 : 0.1, t = pair[i];
        const keys = { ArrowLeft: t - step, ArrowDown: t - step, ArrowRight: t + step, ArrowUp: t + step, Home: 0, End: actions.duration() };
        if (!Object.hasOwn(keys, e.key)) return;
        e.preventDefault();
        const next = constrain(i, pair, keys[e.key]);
        commit(next);
        describe(i, next);
      };
      el.onkeyup = () => {
        if (!drag) hide();
      };
      return el;
    });
    window.addEventListener("blur", () => finish(false));
    window.addEventListener("keydown", (e) => {
      if (!drag || e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      finish(false);
    }, true);
    function draw2(enabled, pair) {
      handles.forEach((el, i) => {
        el.hidden = !enabled;
        if (!enabled) return;
        const [lo, hi] = limits(i, pair);
        el.style.left = 100 * pair[i] / actions.duration() + "%";
        el.setAttribute("aria-valuemin", String(lo));
        el.setAttribute("aria-valuemax", String(hi));
        el.setAttribute("aria-valuenow", String(pair[i]));
        el.setAttribute("aria-valuetext", loopStamp(pair[i]));
      });
    }
    return { active: () => !!drag, cancel: () => finish(false), range: () => drag?.pair ?? read(), draw: draw2 };
  }

  // src/scrub.js
  function bindScrubber($2, track, actions, pointAt, showTip, hideTip) {
    let drag;
    function seek2(time) {
      if (time < +$2("loopA").value || time >= +$2("loopB").value) $2("loop").checked = false;
      actions.seek(time);
    }
    function preview2(e) {
      if (drag && drag.id !== e.pointerId) return;
      const t = pointAt(e, !drag || Math.abs(e.clientX - drag.start) < 3);
      showTip(t);
      if (drag) actions.preview(t);
    }
    function finish(restore, resume = true) {
      if (!drag) return;
      const { id: id2, origin, wasPlaying } = drag;
      drag = null;
      if (track.hasPointerCapture(id2)) track.releasePointerCapture(id2);
      hideTip();
      if (restore) actions.preview(origin);
      else seek2(actions.clock());
      if (resume && wasPlaying && actions.clock() < actions.duration()) actions.start();
    }
    track.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0 || drag || !actions.ready()) return;
      e.preventDefault();
      track.focus({ preventScroll: true });
      track.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, start: e.clientX, origin: actions.clock(), wasPlaying: actions.playing() };
      actions.pause();
      preview2(e);
    };
    track.onpointermove = (e) => {
      if (actions.ready()) preview2(e);
    };
    track.onpointerup = (e) => {
      if (drag?.id !== e.pointerId) return;
      preview2(e);
      finish(false);
    };
    track.onpointercancel = track.onlostpointercapture = (e) => {
      if (drag?.id === e.pointerId) finish(true);
    };
    track.onpointerleave = () => {
      if (!drag) hideTip();
    };
    window.addEventListener("blur", () => finish(true));
    window.addEventListener("keydown", (e) => {
      if (!drag) return;
      if (e.key === "Escape") finish(true);
      if (["Escape", " ", "Home", "End", "PageUp", "PageDown", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
    return { seek: seek2, active: () => !!drag, cancel: () => finish(true, false) };
  }

  // src/techniques.js
  var MASK = { FRET_MUTE: 8, TREMOLO: 16, HARMONIC: 32, PALM_MUTE: 64, SLAP: 128, POP: 256, HAMMER: 512, PULL: 1024, SLIDE: 2048, BEND: 4096, SUSTAIN: 8192, TAP: 16384, PINCH: 32768, VIBRATO: 65536, MUTE: 131072, IGNORE: 262144, DENSE: 2097152, UNPITCHED: 4194304, CHORD_NOTES: 16777216, ACCENT: 67108864, PARENT: 134217728, CHILD: 268435456, ARPEGGIO: 536870912, STRUM: 2147483648 };
  var has = (mask, flag) => (mask >>> 0 & flag) !== 0;
  function techniques(n) {
    const mask = n.mask >>> 0;
    return { hammer: has(mask, MASK.HAMMER), pull: has(mask, MASK.PULL), palmMute: has(mask, MASK.PALM_MUTE), fretMute: has(mask, MASK.FRET_MUTE | MASK.MUTE), harmonic: has(mask, MASK.HARMONIC), pinch: has(mask, MASK.PINCH), tap: has(mask, MASK.TAP), slap: has(mask, MASK.SLAP), pop: has(mask, MASK.POP), accent: has(mask, MASK.ACCENT), tremolo: has(mask, MASK.TREMOLO), vibrato: has(mask, MASK.VIBRATO) || n.vibrato > 0, ignore: has(mask, MASK.IGNORE), linked: has(mask, MASK.CHILD) };
  }
  function bendAt(n, age) {
    const points = n.bends || [], t = n.time + age;
    if (!points.length) return (n.bend || 0) * Math.min(1, age / Math.max(1e-3, (n.sustain ?? 0) * 0.65));
    let prev = { time: n.time, step: 0 };
    for (const p of points) {
      if (p.time > t) {
        const u = Math.max(0, Math.min(1, (t - prev.time) / Math.max(1e-5, p.time - prev.time)));
        return prev.step + (p.step - prev.step) * u;
      }
      prev = p;
    }
    return prev.step;
  }
  function tailPoint(n, age, gap = 1) {
    const u = Math.max(0, Math.min(1, age / Math.max(1e-3, n.sustain ?? 0))), smooth = u * u * (3 - 2 * u), tech = n.tech || techniques(n);
    const end = n.slide >= 0 ? n.slide : n.slideUnpitchTo;
    let x = end >= 0 ? (end - n.fret) * smooth : 0;
    let y = bendAt(n, age) * gap * 1.04 * (n.string < 2 ? -1 : 1);
    if (tech.tremolo) x += Math.asin(Math.sin(age * Math.PI * 24)) * 2 / Math.PI * 0.15;
    if (tech.vibrato) y += Math.sin(age * Math.PI * 12) * gap * 0.12;
    return { x, y, taper: n.slideUnpitchTo >= 0 && n.slide < 0 ? Math.max(0.015, 1 - u * u) : 1 };
  }

  // src/chord-display.js
  function markChordRepeats(notes) {
    let previous = null;
    for (let start = 0; start < notes.length; ) {
      let end = start + 1;
      while (end < notes.length && Math.abs(notes[end].time - notes[start].time) < 1e-4) end++;
      const group = notes.slice(start, end), first = group[0];
      if (!first.chord || group.some((n) => !n.chord || n.chord !== first.chord)) {
        previous = null;
        start = end;
        continue;
      }
      const shape = group.map((n) => `${n.string}:${n.fret}`).join(","), flags = group.map((n) => {
        const t = n.tech || techniques(n);
        return `${+t.palmMute}:${+t.fretMute}:${+t.accent}`;
      });
      const signature = flags.join(","), uniform = flags.every((f) => f === flags[0]);
      const expressive = group.some((n) => {
        const t = n.tech || techniques(n);
        return n.bend > 0 || n.slide >= 0 || n.slideUnpitchTo >= 0 || n.sustain > 0.45 || t.hammer || t.pull || t.harmonic || t.pinch || t.tap || t.slap || t.pop || t.vibrato || t.tremolo || t.linked || has(n.chordMask, MASK.ARPEGGIO);
      });
      const repeat = !!previous && previous.shape === shape && previous.name === first.chord && previous.signature === signature && uniform && !expressive && (first.time - previous.time <= 3 || has(first.chordMask, MASK.DENSE));
      for (const note of group) note.chordRepeat = repeat;
      previous = { shape, name: first.chord, signature, time: first.time };
      start = end;
    }
    return notes;
  }

  // src/difficulty.js
  var clamp2 = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
  var percentage = (p) => p.count ? Math.round(100 * p.kept / p.count) : 0;
  function collect2(song, phrases) {
    const groups2 = [], prior = [], map = new Array(song.notes.length);
    for (let start = 0; start < song.notes.length; ) {
      const time = song.notes[start].time;
      let end = start + 1;
      while (end < song.notes.length && song.notes[end].time === time) end++;
      const part2 = indexAt(phrases, time), p = phrases[part2];
      let group;
      for (let i = start; i < end; i++) {
        const n = song.notes[i];
        if (n.tech?.linked && prior[n.string]) {
          map[i] = prior[n.string];
          continue;
        }
        if (!p || time >= p.end) continue;
        if (!group) {
          group = { time, part: part2, id: groups2.length, indices: [], level: Infinity, accent: false };
          groups2.push(group);
          p.attacks.push(group);
        }
        group.accent ||= !!n.tech?.accent;
        group.indices.push(i);
        map[i] = prior[n.string] = group;
      }
      start = end;
    }
    return { groups: groups2, map };
  }
  function rank(song, groups2, phrases) {
    const byTime = new Map(groups2.map((g) => [g.time, g]));
    const levels = song.source?.sng?.levels || [];
    for (const level of levels) {
      for (const n of level.notes || []) {
        const g = byTime.get(n.time);
        if (g && level.difficulty < g.level) g.level = level.difficulty;
      }
    }
    const beats = song.beats || [];
    for (const p of phrases) {
      const attacks = p.attacks;
      p.count = p.kept = attacks.length;
      p.height = p.count ? 1 : 0;
      const weights = attacks.map((g) => {
        const i = indexAt(beats, g.time + 0.035), beat = beats[i];
        const aligned = beat && Math.abs(g.time - beat.time) < 0.036;
        return (aligned ? beat.beat === 0 ? 2.25 : 1.65 : 1) * (g.accent ? 1.35 : 1);
      });
      if (attacks.length > 512) {
        const spread = (i) => {
          let k = 0;
          for (let v = i + 512; v % 2 === 0; v /= 2) k++;
          return k + weights[i];
        };
        const ids = attacks.map((_, i) => i).sort((a, b) => attacks[a].level - attacks[b].level || spread(b) - spread(a));
        ids.forEach((id2, i) => attacks[id2].rank = i);
        continue;
      }
      const distances = attacks.map((g, i) => i === 0 ? Infinity : 1);
      for (let order = 0; order < attacks.length; order++) {
        let best = -1;
        for (let i = 0; i < attacks.length; i++) {
          if (distances[i] === 0) continue;
          if (best < 0 || attacks[i].level < attacks[best].level || attacks[i].level === attacks[best].level && distances[i] * weights[i] > distances[best] * weights[best]) best = i;
        }
        const pick = attacks[best];
        pick.rank = order;
        for (let i = 0; i < attacks.length; i++) {
          const dt = Math.abs(attacks[i].time - pick.time);
          distances[i] = order === 0 ? dt : Math.min(distances[i], dt);
        }
      }
    }
  }
  function practiceChart(song, remembered = []) {
    const phrases = buildPhrases(song);
    for (const p of phrases) p.attacks = [];
    const { groups: groups2, map } = collect2(song, phrases);
    rank(song, groups2, phrases);
    const state = { song, phrases, groups: groups2, map, view: song, visible: groups2, revision: 0 };
    const keep = (g) => !g || g.rank < phrases[g.part].kept;
    function refresh() {
      const changed = phrases.some((p) => p.kept !== p.count);
      state.visible = changed ? groups2.filter(keep) : groups2;
      if (!changed) {
        state.view = song;
        state.revision++;
        return;
      }
      const notes = [];
      for (let i = 0; i < song.notes.length; i++) {
        if (keep(map[i])) notes.push({ ...song.notes[i], originalIndex: i });
      }
      markChordRepeats(notes);
      const handShapes = (song.handShapes || []).filter((shape) => {
        let i = Math.max(0, indexAt(notes, shape.time - 1e-3));
        for (; i < notes.length && notes[i].time < shape.end; i++) {
          const n = notes[i];
          if (n.time >= shape.time - 1e-4 && (shape.arpeggio || n.chordId === shape.chordId)) return true;
        }
        return false;
      });
      state.view = { ...song, notes, handShapes, originalChart: song };
      state.revision++;
    }
    function change(p, count) {
      const kept = clamp2(count, p.count);
      if (!p.count || kept === p.kept || !Number.isFinite(kept)) return false;
      p.kept = kept;
      p.height = kept / p.count;
      return true;
    }
    for (const [i, p] of phrases.entries()) if (Number.isFinite(remembered[i])) change(p, remembered[i]);
    if (remembered.length) refresh();
    state.edit = (index, count) => {
      if (index === -1) {
        if (!phrases.some((p) => p.kept !== p.count)) return false;
        for (const p of phrases) change(p, p.count);
      } else if (!phrases[index] || !change(phrases[index], count)) return false;
      refresh();
      return true;
    };
    return state;
  }
  function practiceView(song, base) {
    return { ...base, cues: fretCues(song.notes, base.focus) };
  }

  // src/phrase-controls.js
  var stamp2 = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  var upDown = "Drag the top of a purple bar to change the notes for that phrase.";
  function phraseControls(rail, row, actions, help, tip, hideTip) {
    const controls = document.createElement("div");
    controls.className = "practice-pop notes-control";
    controls.innerHTML = '<button id="phraseNotes" type="button" aria-expanded="false" aria-controls="phraseEditor" title="' + upDown + '">Notes <b>100%</b><span aria-hidden="true">\u2304</span></button><div class="practice-card" id="phraseEditor" hidden><div class="practice-line"><button type="button" data-prev aria-label="Previous playable phrase">\u2039</button><strong></strong><button type="button" data-next aria-label="Next playable phrase">\u203A</button></div><div class="practice-line"><label for="noteDensity">Notes shown</label><output for="noteDensity"></output></div><input type="range" min="0" step="1" aria-label="Notes in selected phrase" id="noteDensity"><p>' + upDown + ' A chord counts as one attack.</p><div class="practice-line"><button type="button" data-one>Full phrase</button><button type="button" data-all>Reset all</button></div></div>';
    row.append(controls);
    const get = (s) => controls.querySelector(s);
    const button2 = get("#phraseNotes"), editor = get("#phraseEditor"), slider = get("#noteDensity"), label3 = get("strong");
    const back = get("[data-prev]"), next = get("[data-next]"), one = get("[data-one]"), all = get("[data-all]");
    const layer = document.createElement("div");
    layer.className = "density-handles";
    rail.append(layer);
    layer.setAttribute("role", "group");
    layer.setAttribute("aria-label", "Phrase difficulty");
    let chart2, phrases = [], playable = [], handles = [], drag = null, selection = -1, current = -1;
    const text = (p) => percentage(p) + "% \xB7 " + p.kept + " of " + p.count;
    const describe = (i, p) => "Phrase " + (i + 1) + " \xB7 " + stamp2(p.time) + " \xB7 " + text(p);
    function mark(i) {
      const p = phrases[i], h = handles[i];
      if (!h) return;
      const ratio = 100 * p.kept / p.count + "%";
      p.node.style.setProperty("--level", ratio);
      p.node.classList.toggle("reduced", p.kept !== p.count);
      p.node.classList.toggle("empty", p.kept === 0);
      h.style.setProperty("--fill", ratio);
      h.setAttribute("aria-valuenow", String(p.kept));
      h.setAttribute("aria-valuetext", text(p));
    }
    function paint() {
      const p = phrases[selection], index = playable.indexOf(selection);
      button2.disabled = !p;
      button2.querySelector("b").textContent = p ? percentage(p) + "%" : "\u2014";
      if (!p) return;
      button2.setAttribute("aria-label", "Adjust notes for " + describe(selection, p));
      label3.textContent = "Phrase " + (selection + 1) + " \xB7 " + stamp2(p.time);
      slider.max = p.count;
      slider.value = p.kept;
      slider.setAttribute("aria-valuetext", text(p));
      get("output").textContent = text(p);
      back.disabled = index <= 0;
      next.disabled = index >= playable.length - 1;
      one.disabled = p.kept === p.count;
      all.disabled = !phrases.some((p2) => p2.kept !== p2.count);
      for (const i of playable) {
        handles[i].tabIndex = i === selection ? 0 : -1;
        handles[i].classList.toggle("selected", i === selection && !editor.hidden);
      }
    }
    function select(i) {
      if (!handles[i]) return;
      selection = i;
      paint();
    }
    function adjust(i, count) {
      if (!chart2 || !actions.ready()) return;
      if (chart2.edit(i, count)) {
        if (i === -1) playable.forEach(mark);
        else mark(i);
        actions.edited(chart2);
      }
      paint();
    }
    function reveal(i) {
      const p = phrases[i];
      tip((p.time + p.end) * 0.5, "\u2195 " + describe(i, p) + " notes");
    }
    function finish(cancel = false) {
      if (!drag) return;
      const { el, id: id2, index, original } = drag;
      drag = null;
      if (el.hasPointerCapture(id2)) el.releasePointerCapture(id2);
      el.classList.remove("dragging");
      if (cancel) adjust(index, original);
      hideTip();
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const { index, original, y, height } = drag;
      const p = phrases[index], dy = y - e.clientY;
      adjust(index, original + dy / height * p.count);
      reveal(index);
    }
    function create(i) {
      const p = phrases[i], el = document.createElement("div");
      el.className = "density-handle";
      el.style.left = 100 * p.time / chart2.song.duration + "%";
      el.style.width = 100 * (p.end - p.time) / chart2.song.duration + "%";
      el.setAttribute("role", "slider");
      el.setAttribute("aria-orientation", "vertical");
      el.setAttribute("aria-label", "Notes for phrase " + (i + 1) + " at " + stamp2(p.time));
      el.setAttribute("aria-describedby", help.id);
      el.setAttribute("aria-valuemin", "0");
      el.setAttribute("aria-valuemax", String(p.count));
      el.onpointerenter = () => {
        if (!actions.blocked()) reveal(i);
      };
      el.onpointerleave = el.onblur = () => {
        if (!drag) hideTip();
      };
      el.onfocus = () => {
        select(i);
        reveal(i);
      };
      el.onpointerdown = (e) => {
        if (!actions.ready() || actions.blocked() || e.button !== 0 || !e.isPrimary) return;
        e.preventDefault();
        select(i);
        el.focus({ preventScroll: true });
        const height = Math.max(1, rail.getBoundingClientRect().height - 4);
        drag = { el, id: e.pointerId, index: i, original: p.kept, y: e.clientY, height };
        el.setPointerCapture(e.pointerId);
        el.classList.add("dragging");
        reveal(i);
      };
      el.onpointermove = move;
      el.onpointerup = (e) => {
        if (drag?.id === e.pointerId) {
          move(e);
          finish();
        }
      };
      el.onpointercancel = el.onlostpointercapture = (e) => {
        if (drag?.id === e.pointerId) finish(true);
      };
      el.onkeydown = (e) => {
        if (actions.blocked() || !actions.ready()) return;
        const step = e.shiftKey ? Math.max(1, Math.round(p.count * 0.1)) : 1;
        if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
          e.preventDefault();
          const to = playable[playable.indexOf(i) + (e.key === "ArrowLeft" ? -1 : 1)];
          handles[to]?.focus();
          return;
        }
        const keys = {
          ArrowUp: p.kept + step,
          ArrowDown: p.kept - step,
          Home: 0,
          End: p.count,
          PageUp: p.kept + Math.max(1, Math.round(p.count / 10)),
          PageDown: p.kept - Math.max(1, Math.round(p.count / 10))
        };
        if (Object.hasOwn(keys, e.key)) {
          e.preventDefault();
          adjust(i, keys[e.key]);
          reveal(i);
        }
      };
      handles[i] = el;
      layer.append(el);
      mark(i);
    }
    function close() {
      editor.hidden = true;
      button2.setAttribute("aria-expanded", "false");
      handles[selection]?.classList.remove("selected");
    }
    button2.onclick = () => {
      if (!editor.hidden) {
        close();
        return;
      }
      if (!actions.ready() || actions.blocked()) return;
      editor.hidden = false;
      button2.setAttribute("aria-expanded", "true");
      paint();
      positionCard();
      slider.focus({ preventScroll: true });
    };
    function positionCard() {
      if (editor.hidden) return;
      const left = button2.getBoundingClientRect().left;
      editor.style.setProperty("--nudge", Math.min(0, innerWidth - left - editor.getBoundingClientRect().width - 10) + "px");
    }
    window.addEventListener("resize", positionCard);
    slider.oninput = () => adjust(selection, +slider.value);
    back.onclick = () => select(playable[playable.indexOf(selection) - 1]);
    next.onclick = () => select(playable[playable.indexOf(selection) + 1]);
    one.onclick = () => adjust(selection, phrases[selection].count);
    all.onclick = () => adjust(-1);
    document.addEventListener("pointerdown", (e) => {
      if (!controls.contains(e.target)) close();
    });
    controls.addEventListener("focusout", (e) => {
      if (e.relatedTarget && !controls.contains(e.relatedTarget)) close();
    });
    window.addEventListener("blur", () => finish(true));
    window.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !drag && editor.hidden) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (drag) finish(true);
      else {
        close();
        button2.focus();
      }
    }, true);
    return {
      close,
      active: () => !!drag,
      cancel() {
        finish(true);
        close();
      },
      mount(next2) {
        finish(true);
        close();
        chart2 = next2;
        phrases = chart2.phrases;
        playable = [];
        handles = [];
        layer.replaceChildren();
        for (const [i, p] of phrases.entries()) if (p.count) {
          playable.push(i);
          create(i);
        }
        selection = playable[0] ?? -1;
        current = -1;
        paint();
      },
      follow(index) {
        if (current === index) return;
        current = index;
        if (!editor.hidden || drag || layer.contains(document.activeElement) && !actions.playing()) return;
        select(playable.find((i) => i >= index) ?? playable.at(-1));
      }
    };
  }

  // src/phrase-strip.js
  var limit = (t, end) => Math.max(0, Math.min(end, t));
  var percent = (x) => 100 * x + "%";
  var label = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  var title = (s) => s.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  var toneLabel = (e) => e.name + (e.amp ? " \xB7 " + e.amp : "");
  function sectionAt(song, t) {
    const sections = song.sections || [], section = sections[indexAt(sections, t)];
    return title(section?.name || "Intro");
  }
  function element(tag, css, parent) {
    const node2 = document.createElement(tag);
    node2.className = css;
    parent.append(node2);
    return node2;
  }
  function mountPhraseStrip($2, actions) {
    const viewport = $2("highwayView");
    const hud = element("div", "song-hud", viewport);
    const timing = element("div", "phrase-timing", hud);
    const clock3 = element("span", "phrase-clock", timing);
    const range = element("span", "phrase-range", timing);
    range.hidden = true;
    range.innerHTML = '<span class="sr-only">Loop </span><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10V8a3 3 0 0 1 3-3h12m-3-3 3 3-3 3m4 2v2a3 3 0 0 1-3 3H3m3 3-3-3 3-3"/></svg>';
    const bounds = element("span", "loop-bounds", range);
    const rail = element("div", "phrase-rail", hud);
    const track = element("div", "phrase-track", rail);
    track.id = "phraseTrack";
    track.setAttribute("role", "slider");
    track.tabIndex = 0;
    track.setAttribute("aria-label", "Song phrases and position");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-describedby", "phraseHelp");
    const help = element("span", "sr-only", hud);
    help.id = "phraseHelp";
    help.textContent = "Drag the upper edge of a purple bar to adjust notes. On the edge, Up and Down change note count, Left and Right select a phrase. Drag the body to scrub. Arrow keys on the timeline seek one second. Page Up and Page Down move between phrases. Double-click or press L to loop. Drag the blue handles to resize.";
    let bars = element("div", "phrase-bars", track);
    const loop = element("div", "phrase-loop", track);
    let markers = element("div", "tone-marks", rail);
    const cursor = element("div", "phrase-needle", track);
    const tip = element("div", "phrase-tip", track);
    tip.hidden = true;
    for (const node2 of [bars, loop, cursor, tip]) node2.setAttribute("aria-hidden", "true");
    const row = element("div", "phrase-info", hud);
    const name = element("span", "phrase-title", row);
    const repeat = element("button", "loop-phrase", row);
    repeat.type = "button";
    repeat.id = "loopPhrase";
    repeat.title = "Loop the phrase under the playhead";
    const density = actions.chart ? phraseControls(rail, row, { ...actions, blocked: () => editing() }, help, showTip, () => hideTip()) : null;
    actions.speedControls?.(row);
    const tone = element("div", "tone-cue", row);
    tone.id = "toneCue";
    tone.setAttribute("role", "status");
    const amp = element("span", "tone-amp", tone);
    const preset = element("span", "tone-preset", tone);
    let song, phrases = [], events = [], duration = 0, current = -1, active, time = -1, loopKey = "", flash, highlight = -1;
    const hideTip = () => {
      tip.hidden = true;
    };
    const scrub = bindScrubber($2, track, { ...actions, ready: () => actions.ready() && !edges.active() && !density?.active() }, target, preview2, hideTip);
    const edges = bindLoopEdges($2, rail, actions, { active: () => scrub.active() || density?.active() }, updateLoop, showTip, hideTip);
    const editing = () => scrub.active() || edges.active() || !!density?.active();
    const prepared = /* @__PURE__ */ new WeakMap();
    function prepare(song2, events2) {
      const duration2 = song2.duration, prior = prepared.get(song2);
      if (prior?.duration === duration2 && prior.events === events2) return prior;
      const phrases2 = actions.chart?.(song2).phrases ?? buildPhrases(song2);
      const bars2 = document.createElement("div"), markers2 = document.createElement("div");
      bars2.className = "phrase-bars";
      markers2.className = "tone-marks";
      bars2.setAttribute("aria-hidden", "true");
      markers2.setAttribute("role", "group");
      markers2.setAttribute("aria-label", "Tone changes");
      for (const p of phrases2) {
        const node2 = element("i", "phrase-segment", bars2);
        p.node = node2;
        node2.style.left = percent(p.time / duration2);
        node2.style.width = percent((p.end - p.time) / duration2);
        node2.style.setProperty("--level", percent(p.height));
        if (!p.count) node2.classList.add("silent");
      }
      for (const s of song2.sections || []) {
        if (s.time <= 0 || s.time >= duration2) continue;
        element("i", "section-divider", bars2).style.left = percent(s.time / duration2);
      }
      for (const [i, e] of events2.entries()) {
        const marker = element("button", "tone-mark", markers2);
        marker.type = "button";
        marker.setAttribute("aria-pressed", "false");
        const gap = Math.min(e.time - (events2[i - 1]?.time ?? -Infinity), (events2[i + 1]?.time ?? Infinity) - e.time);
        if (Number.isFinite(gap)) marker.style.maxWidth = percent(gap / duration2);
        const description = [label(e.time), sectionAt(song2, e.time), toneLabel(e), e.preset ? "Edited" : ""].filter(Boolean).join(" \xB7 ");
        marker.setAttribute("aria-label", "Select tone " + description);
        if (e.preset) marker.classList.add("custom");
        marker.onpointerenter = marker.onfocus = () => showTip(e.time, description);
        marker.onpointerleave = marker.onblur = hideTip;
        marker.onclick = () => {
          if (!actions.ready() || editing()) return;
          hideTip();
          if (actions.playing?.()) scrub.seek(e.time);
          else actions.selectTone?.(i);
        };
        marker.style.left = percent(e.time / duration2);
      }
      const data = { duration: duration2, events: events2, phrases: phrases2, bars: bars2, markers: markers2 };
      prepared.set(song2, data);
      return data;
    }
    function reset(next, timeline) {
      if (phrases[current]) phrases[current].node.style.removeProperty("--passed");
      markers.children[highlight]?.setAttribute("aria-pressed", "false");
      time = -1;
      highlight = -1;
      flash?.cancel();
      tip.hidden = true;
      song = next;
      duration = song.duration;
      current = -1;
      active = null;
      loopKey = "";
      const data = prepare(next, timeline);
      bars.replaceWith(data.bars);
      markers.replaceWith(data.markers);
      ({ bars, markers, phrases, events } = data);
      if (density) density.mount(actions.chart(song));
      track.setAttribute("aria-valuemax", String(duration));
    }
    function showTone(t) {
      const index = actions.selectedTone?.() ?? -1;
      const live = indexAt(events, t);
      const previewing = index >= 0 && index !== live;
      const e = events[previewing ? index : live];
      if (highlight !== index) {
        markers.children[highlight]?.setAttribute("aria-pressed", "false");
        markers.children[index]?.setAttribute("aria-pressed", "true");
        highlight = index;
      }
      const manual = !$2("followTone").checked;
      const direct = $2("externalRig")?.checked;
      const selected = $2("amp").selectedOptions[0]?.textContent;
      const unavailable = !direct && !manual && e?.id < 0 && !e.preset;
      const text = direct ? "External rig" : manual || !e ? selected : unavailable ? (e.amp || "Amp") + " \xB7 unavailable" : e.amp;
      const sub = direct ? "Direct input" : manual ? "Manual tone" : (previewing ? "Preview \xB7 " : "") + (e?.name || "") + (e?.preset ? " \xB7 Edited" : "");
      if (amp.textContent === text && preset.textContent === sub && active === e) return;
      amp.textContent = text;
      preset.textContent = sub;
      tone.title = unavailable ? "Keeping " + selected + " \xB7 requested " + toneLabel(e) : manual && e ? "Song preset \xB7 " + toneLabel(e) : [text, sub].filter(Boolean).join(" \xB7 ");
      flash?.cancel();
      if (active && active !== e && !direct && !manual && e && e.id >= 0 && !scrub.active() && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        flash = tone.animate([{ color: "#fff", textShadow: "0 0 9px #ffce61", transform: "translateY(-3px)" }, { color: "#ffd180", transform: "translateY(0)" }], { duration: 950 });
      }
      active = e;
    }
    function updateLoop() {
      const [a, b] = edges.range();
      const enabled = $2("loop").checked && validLoop(a, b, duration);
      const key = [a, b, enabled, current].join("/");
      if (key === loopKey) return;
      if (!enabled && !loop.hidden) hideTip();
      loopKey = key;
      loop.hidden = !enabled;
      range.hidden = !enabled;
      if (enabled) bounds.textContent = loopStamp(a) + " \u2013 " + loopStamp(b);
      edges.draw(enabled, [a, b]);
      repeat.title = enabled ? "Turn off looping" : "Loop the phrase under the playhead";
      loop.style.left = percent(a / duration);
      loop.style.width = percent(Math.max(0, b - a) / duration);
      repeat.setAttribute("aria-pressed", String(enabled));
      repeat.textContent = enabled ? "End loop" : "Loop phrase";
      repeat.disabled = !enabled && (!phrases[current] || phrases[current].end - phrases[current].time <= 0.25);
    }
    function draw2(next, t, timeline) {
      if (!(next.duration > 0)) return;
      if (song !== next || duration !== next.duration || timeline !== events) reset(next, timeline);
      const sample = limit(t, duration);
      if (sample === time) {
        showTone(time);
        updateLoop();
        return;
      }
      time = sample;
      const index = indexAt(phrases, time);
      if (index !== current) {
        density?.follow(index);
        if (phrases[current]) phrases[current].node.style.removeProperty("--passed");
        current = index;
        phrases.forEach((p2, i) => {
          p2.node.classList.toggle("played", i < current);
          p2.node.classList.toggle("now", i === current);
        });
      }
      const p = phrases[current];
      if (p) p.node.style.setProperty("--passed", percent(limit((time - p.time) / (p.end - p.time), 1)));
      cursor.style.left = percent(time / duration);
      const section = sectionAt(song, time);
      if (name.textContent !== section) name.textContent = section;
      track.setAttribute("aria-valuenow", String(+time.toFixed(3)));
      const stamp3 = label(time) + " / " + label(duration);
      if (clock3.textContent !== stamp3) clock3.textContent = stamp3;
      const description = section + " " + label(time) + " of " + label(duration);
      if (track.getAttribute("aria-valuetext") !== description) track.setAttribute("aria-valuetext", description);
      showTone(time);
      updateLoop();
    }
    function target(e, snap) {
      const rect = track.getBoundingClientRect(), ratio = limit((e.clientX - rect.left) / rect.width, 1);
      let t = duration * ratio;
      if (snap && e.clientY >= rect.bottom - 10) {
        const tolerance = duration * 6 / rect.width;
        const i = indexAt(events, t);
        const closest = events.slice(Math.max(0, i), i + 2).sort((a, b) => Math.abs(t - a.time) - Math.abs(t - b.time))[0];
        if (closest && Math.abs(t - closest.time) <= tolerance) t = closest.time;
      }
      return t;
    }
    function preview2(t) {
      const item = events[indexAt(events, t)];
      showTip(t, [label(t), sectionAt(song, t), item && toneLabel(item)].filter(Boolean).join(" \xB7 "));
    }
    function showTip(t, text) {
      tip.textContent = text;
      tip.hidden = false;
      tip.style.left = percent(t / duration);
      tip.style.transform = "translateX(-" + percent(t / duration) + ")";
    }
    function toggleLoop(t, force = false) {
      if (!actions.ready() || editing()) return;
      if ($2("loop").checked && !force) {
        $2("loop").checked = false;
        actions.loopChanged?.();
        updateLoop();
        return;
      }
      const p = phrases[indexAt(phrases, t)];
      if (!p || p.end - p.time <= 0.25) return;
      $2("loopA").value = p.time;
      $2("loopB").value = p.end;
      $2("loop").checked = true;
      actions.seek(p.time);
      updateLoop();
    }
    repeat.onclick = () => toggleLoop(actions.clock());
    track.ondblclick = (e) => toggleLoop(target(e, false), true);
    track.onkeydown = (e) => {
      if (!song || !actions.ready() || editing()) return;
      const step = e.shiftKey ? 5 : 1, position2 = actions.clock();
      const keys = {
        Home: 0,
        End: duration,
        ArrowLeft: position2 - step,
        ArrowRight: position2 + step,
        ArrowUp: position2 + step,
        ArrowDown: position2 - step,
        PageUp: phrases[current - 1]?.time ?? 0,
        PageDown: phrases[current + 1]?.time ?? duration
      };
      if (e.key.toLowerCase() === "l") {
        e.preventDefault();
        toggleLoop(time);
      }
      if (Object.hasOwn(keys, e.key)) {
        e.preventDefault();
        scrub.seek(limit(keys[e.key], duration));
      }
    };
    return { prepare, draw: draw2, closeControls() {
      density?.close();
    }, cancel() {
      density?.cancel();
      edges.cancel();
      scrub.cancel();
    }, scrubbing: editing };
  }

  // src/tone-events.js
  var lower2 = (x) => String(x ?? "").trim().toLowerCase();
  function toneEvents(song, models2) {
    const attr = song.source?.attributes;
    if (!attr?.Tones?.length) return [];
    const resolve = (time, key) => {
      const tone = attr.Tones.find((t) => key && [t.Key, t.Name].some((k) => lower2(k) === lower2(key)));
      const amp = tone?.GearList?.Amp;
      const id2 = amp?.Key ? models2.findIndex((m) => lower2(m.key) === lower2(amp.Key)) : -1;
      const name = String(tone?.Name || key || "Unknown tone").replace(/^\$\[\d+\]/, "").replaceAll("_", " ");
      return { time, key, tone, id: id2, name, amp: models2[id2]?.name || amp?.Key || "" };
    };
    const base = attr.Tone_Base || attr.Tone_A || attr.Tones[0].Key || attr.Tones[0].Name;
    const events = [resolve(0, base)];
    for (const e of [...song.source.sng?.tone || []].sort((a, b) => a.time - b.time)) {
      if (!Number.isFinite(e.time) || e.time < 0 || e.time >= song.duration) continue;
      const key = attr["Tone_" + "ABCD"[e.id]] || base;
      if (events.at(-1)?.time === e.time) events.pop();
      if (!events.length || lower2(events.at(-1).key) !== lower2(key)) events.push(resolve(e.time, key));
    }
    return events;
  }

  // src/follow.js
  function songFollower($2, models2, select, onMode = () => {
  }) {
    const box = $2("followTone"), status2 = $2("toneStatus");
    const cache = /* @__PURE__ */ new WeakMap();
    let current, last = -2, bypassed = false;
    function manual() {
      box.checked = false;
      last = -2;
      status2.textContent = "Manual tone";
      onMode(false);
    }
    box.onchange = () => {
      if (!box.checked) manual();
      else {
        last = -2;
        onMode(true);
      }
    };
    function getEvents(song) {
      let data = cache.get(song);
      if (!data || data.duration !== song.duration) {
        data = { duration: song.duration, events: toneEvents(song, models2) };
        cache.set(song, data);
      }
      return data.events;
    }
    function follow(song, time, timeline = getEvents(song)) {
      if (bypassed) return timeline;
      if (timeline !== current) {
        current = timeline;
        last = -2;
      }
      const index = indexAt(timeline, time);
      if (!box.checked || index === last) return timeline;
      last = index;
      if (index < 0) {
        status2.textContent = "No song presets available";
        return timeline;
      }
      const { tone, key, id: id2, amp: displayName, preset } = timeline[index];
      const gear = tone?.GearList, amp = gear?.Amp;
      const lower4 = (x) => String(x || "").toLowerCase();
      if (id2 < 0 && !preset) {
        status2.textContent = (displayName || key || "Tone") + " unavailable \xB7 keeping " + $2("amp").selectedOptions?.[0]?.textContent;
        return timeline;
      }
      const knobs = new Map(Object.entries(amp?.KnobValues || {}).map(([k, v]) => [lower4(k), Number(v)]));
      const settings = (models2[id2]?.knobs || []).map(([, d, min, max, , k]) => {
        const x = knobs.get(lower4(k));
        return Number.isFinite(x) ? Math.max(min, Math.min(max, x)) : d;
      });
      $2("drive").value = 0;
      $2("tone").value = 55;
      $2("echo").value = 0;
      $2("delay").value = 280;
      $2("preset").value = "clean";
      $2("amp").value = String(id2);
      select(settings, tone, timeline[index]);
      status2.textContent = preset ? "Saved override" : "Following song";
      return timeline;
    }
    return {
      follow,
      timeline: getEvents,
      manual,
      reset() {
        last = -2;
      },
      bypass(on) {
        bypassed = on;
        last = -2;
      }
    };
  }

  // src/tone-overrides.js
  var format = "rockfree-song-tones";
  var maxSize = 8 * 1024 * 1024;
  var lower3 = (s) => String(s ?? "").trim().toLowerCase();
  var object = (x) => x && typeof x === "object" && !Array.isArray(x);
  var eventId = (e) => JSON.stringify([e.part, e.tone, e.time]);
  var toneKey = (e) => lower3(e.tone?.Key || e.key || e.tone?.Name);
  var sidecarName = (file) => file.name + ".rockfree.json";
  var defaultFx = ["0", "55", "0", "280"];
  function partId(song, arrangements2) {
    const identity = (a) => {
      const attr = a.source?.attributes || {};
      return JSON.stringify([songKey(a), lower3(attr.PersistentID), lower3(attr.SongAsset), lower3(a.name)]);
    };
    const key = identity(song);
    const ordinal = arrangements2.filter((a) => identity(a) === key).indexOf(song);
    return key + "#" + Math.max(0, ordinal);
  }
  var location = (part2, event) => ({ part: part2, tone: toneKey(event), time: event.time });
  function matchingEvents(events, event) {
    return events.filter((other) => toneKey(other) === toneKey(event));
  }
  function applyOverrides(records, part2, events) {
    return events.map((e) => {
      const preset = records.get(eventId(location(part2, e)));
      if (!preset) return e;
      const amp = preset.rig.gear.Amp;
      return { ...e, preset, amp: amp ? (gearFor(amp.key)?.name || amp.key) + (amp.bypass ? " \xB7 off" : "") : "No amp" };
    });
  }
  function validate(row) {
    if (!object(row) || typeof row.part !== "string" || !row.part || typeof row.tone !== "string" || !Number.isFinite(row.time) || row.time < 0 || !Array.isArray(row.fx) || row.fx.length !== 4 || !row.fx.every((v, i) => ["string", "number"].includes(typeof v) && String(v).trim() !== "" && Number.isFinite(+v) && +v >= (i === 3 ? 80 : 0) && +v <= [100, 100, 60, 700][i]) || !object(row.rig?.gear) || !Number.isFinite(row.rig.volume) || row.rig.volume > 0 || row.rig.volume < -60)
      throw Error("Invalid preset");
    for (const [slot, device] of Object.entries(row.rig.gear)) {
      if (!slots.includes(slot) || typeof device?.key !== "string" || !object(device.values) || !Object.values(device.values).every((v) => typeof v === "number" && Number.isFinite(v) || typeof v === "string")) throw Error("Invalid device");
      const model = gearFor(device.key);
      if (model && !(slot === "Cabinet" ? model.kind === "Cabinet" : model.category === (slot === "Amp" ? "Amp" : slot.startsWith("Rack") ? "Rack" : "Pedal")))
        throw Error("Invalid slot");
    }
    const name = String(row.rig.name || row.tone);
    return { part: row.part, tone: row.tone, time: row.time, rig: restoreRig({ rig: row.rig, name }), fx: row.fx.map(String) };
  }
  function decodeOverrides(text, archive) {
    if (typeof text !== "string" || text.length > maxSize) throw Error("Invalid size");
    const data = JSON.parse(text);
    if (![format, "fretlab-song-tones"].includes(data?.format) || data.version !== 1 || data.archive !== archive || !Array.isArray(data.overrides))
      throw Error("Unrecognized tone file");
    const rows = /* @__PURE__ */ new Map();
    for (const item of data.overrides) {
      const row = validate(item), id2 = eventId(row);
      if (rows.has(id2)) throw Error("Duplicate tone change");
      rows.set(id2, row);
    }
    return rows;
  }
  function encode(records, archive) {
    const text = JSON.stringify({ format, version: 1, archive, overrides: [...records.values()] }, null, 2) + "\n";
    if (new Blob([text]).size > maxSize) throw Error("Tone file too large.");
    return text;
  }
  function toneCache(factory) {
    function request(archive, value) {
      return new Promise((resolve, reject) => {
        const db = (factory || globalThis.indexedDB).open(storageKey("tone-overrides"), 1);
        db.onupgradeneeded = () => db.result.createObjectStore("files");
        db.onerror = db.onblocked = () => reject(Error("Tone storage unavailable"));
        db.onsuccess = () => {
          try {
            const tx = db.result.transaction("files", value ? "readwrite" : "readonly"), store = tx.objectStore("files");
            const op = value ? store.put(value, archive) : store.get(archive);
            tx.oncomplete = () => resolve(op.result);
            tx.onabort = () => reject(tx.error);
          } catch (e) {
            reject(e);
          } finally {
            db.result.close();
          }
        };
      });
    }
    return { read: (key) => request(key), put: request };
  }
  async function parse(file, archive) {
    if (file.size > maxSize) throw Error("Tone file too large");
    return decodeOverrides(await file.text(), archive);
  }
  async function findFile(directory, name) {
    try {
      return await directory.getFileHandle(name);
    } catch (e) {
      if (e.name !== "NotFoundError") throw e;
    }
  }
  async function permitted(handle, mode, ask) {
    const method = ask ? "requestPermission" : "queryPermission";
    return !handle?.[method] || await handle[method]({ mode }) === "granted";
  }
  async function openToneFile(entry, archive, { cache = toneCache(), host = globalThis } = {}) {
    const { directory, file, configFile, fileHandle } = entry, name = sidecarName(file);
    let handle, records = /* @__PURE__ */ new Map(), pending = /* @__PURE__ */ new Set(), message = "", cached, warning = "";
    try {
      cached = await cache.read(archive);
      if (cached) {
        records = decodeOverrides(cached.text, archive);
        pending = new Set(cached.pending);
        if (!directory && fileHandle && cached.input && cached.handle?.name === name) {
          try {
            if (await fileHandle.isSameEntry(cached.input)) handle = cached.handle;
          } catch {
          }
        }
      }
    } catch {
      warning = "Could not read the browser backup.";
    }
    function merge(disk) {
      for (const id2 of pending) {
        if (records.has(id2)) disk.set(id2, records.get(id2));
        else disk.delete(id2);
      }
      return disk;
    }
    async function backup(text, dirty) {
      const data = { text, pending: [...dirty] };
      if (handle && fileHandle) {
        try {
          return await cache.put(archive, { ...data, handle, input: fileHandle });
        } catch {
        }
      }
      return cache.put(archive, data);
    }
    try {
      if (directory) handle = await findFile(directory, name);
      const legacy = directory && !handle ? await findFile(directory, file.name + ".fretlab.json") : null;
      const readable = handle || legacy;
      const sidecar = configFile || (readable && await permitted(readable, "read", false) ? await readable.getFile() : null);
      if (sidecar) {
        records = merge(await parse(sidecar, archive));
        const text = encode(records, archive);
        if (cached?.text !== text) try {
          await backup(text, pending);
        } catch {
        }
      } else if (directory && !handle) {
        records = merge(/* @__PURE__ */ new Map());
      }
      if (pending.size) message = "Using edits saved in this browser.";
    } catch {
      warning = "Cannot read the tone file. Rockfree will leave it intact.";
    }
    async function target() {
      let dir = directory;
      if (dir) {
        if (!await permitted(dir, "readwrite", true)) return;
      } else if (handle) {
        if (!await permitted(handle, "readwrite", true)) return;
        try {
          await handle.getFile();
          return handle;
        } catch (e) {
          if (e.name !== "NotFoundError") throw e;
        }
      }
      if (!dir) {
        if (!fileHandle || !host.showDirectoryPicker || configFile) return;
        dir = await host.showDirectoryPicker({ mode: "readwrite", startIn: fileHandle, id: "rockfree-tones" });
        const source2 = await dir.getFileHandle(file.name);
        if (!await fileHandle.isSameEntry(source2)) throw Error("Choose the folder containing this PSARC.");
      }
      return await findFile(dir, name) || dir.getFileHandle(name, { create: true });
    }
    async function save(part2, events, preset) {
      let next = new Map(records), written = false, note = "", dest;
      const dirty = new Set(pending);
      try {
        dest = await target();
        if (dest) {
          if (dest.name !== name || !dest.name.toLowerCase().endsWith(".psarc.rockfree.json") || fileHandle && await dest.isSameEntry?.(fileHandle)) throw Error("Incorrect file");
          const existing = await dest.getFile();
          if (existing.size) next = merge(await parse(existing, archive));
        }
      } catch (error) {
        if (error.name === "AbortError") throw error;
        note = "The file was left unchanged.";
        dest = null;
      }
      for (const e of events) {
        const point = location(part2, e), id2 = eventId(point);
        if (preset) next.set(id2, validate({ ...point, ...preset }));
        else next.delete(id2);
        dirty.add(id2);
      }
      const text = encode(next, archive);
      if (dest) {
        let writer;
        try {
          writer = await dest.createWritable();
          await writer.write(text);
          await writer.close();
          written = true;
          handle = dest;
          dirty.clear();
        } catch {
          try {
            await writer?.abort();
          } catch {
          }
          note = "Could not write the tone file.";
        }
      }
      let backedUp = false;
      try {
        await backup(text, dirty);
        backedUp = true;
      } catch {
      }
      if (!written && !backedUp) throw Error("Could not save. Allow folder access or browser storage and try again.");
      records = next;
      pending = dirty;
      if (written) warning = "";
      message = written ? "Saved beside the PSARC." : "Saved in this browser. " + note;
      return { written, message: message.trim() };
    }
    return {
      name,
      save,
      get records() {
        return records;
      },
      get message() {
        return message.trim();
      },
      get warning() {
        return warning;
      },
      get hint() {
        if (directory || handle) return name;
        if (fileHandle && host.showDirectoryPicker) return "On save, choose the folder containing " + file.name + ".";
        return "Saved in this browser. Download a JSON copy from Song tones.";
      },
      get localOnly() {
        return pending.size > 0;
      },
      json: () => encode(records, archive)
    };
  }

  // src/tone-panel.js
  var clock = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  function sectionName(song, event) {
    const sections = song.sections || [];
    const name = sections[indexAt(sections, event.time)]?.name || "Intro";
    return name.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }
  function tonePanel($2, base, choose) {
    const host = $2("songTones"), list = $2("toneList"), edit = $2("editSongTone"), status2 = $2("toneStatus");
    const download = $2("exportToneFile");
    const parts = /* @__PURE__ */ new WeakMap();
    let file, songs = [], current, selected = -1, playing2 = -1, visible = false, direct = false;
    const eventsFor = (song) => parts.get(song)?.events || base(song);
    function reload() {
      for (const song of songs) {
        const part2 = partId(song, songs);
        parts.set(song, { part: part2, events: applyOverrides(file.records, part2, base(song)) });
      }
    }
    function attach(items, source2) {
      file = source2;
      songs = items;
      reload();
    }
    function render(song, events) {
      const fragment = document.createDocumentFragment();
      const hasEvents = !!events.length;
      host.classList.toggle("no-tones", !hasEvents);
      $2("toneCount").textContent = hasEvents ? events.length + " " + (events.length === 1 ? "section" : "sections") : "Manual";
      $2("followTone").disabled = !hasEvents || direct;
      if (!hasEvents) {
        const empty = document.createElement("div");
        empty.className = "tones-empty";
        empty.innerHTML = '<span aria-hidden="true">\u25C7</span><strong></strong><p></p>';
        empty.querySelector("strong").textContent = song.source ? "No song presets" : "Warm-up";
        empty.querySelector("p").textContent = song.source ? "Use a manual tone for this arrangement." : "Choose a tape to see its tone changes here.";
        fragment.append(empty);
      }
      for (const [i, event] of events.entries()) {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "tone-row";
        row.innerHTML = '<i aria-hidden="true"></i><time></time><span><strong></strong><small></small></span>';
        const section = sectionName(song, event);
        row.querySelector("time").textContent = clock(event.time);
        row.querySelector("strong").textContent = event.name;
        row.querySelector("small").textContent = [section, event.amp].filter(Boolean).join(" \xB7 ");
        row.title = [clock(event.time) + " \u2013 " + clock(events[i + 1]?.time ?? song.duration), section, event.name, event.amp].filter(Boolean).join(" \xB7 ");
        if (event.preset) {
          row.classList.add("custom");
          const tag = document.createElement("b");
          tag.textContent = "Edited";
          row.append(tag);
        }
        row.onclick = () => choose(i);
        row.onkeydown = (e) => {
          const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: events.length - 1 }[e.key];
          if (next == null) return;
          e.preventDefault();
          list.children[next]?.focus();
        };
        fragment.append(row);
      }
      list.replaceChildren(fragment);
      list.scrollTop = 0;
      download.hidden = !parts.has(song) || !file?.records.size && !file?.localOnly;
      download.title = "Download " + (file?.name || "tone overrides");
    }
    function reveal(explicit = false) {
      const row = list.children[selected];
      if (!row || !visible) return;
      if (explicit && matchMedia("(max-width:740px)").matches) host.scrollIntoView({ block: "nearest" });
      const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (top < 0 || top + row.offsetHeight > list.clientHeight) list.scrollTop += top - (list.clientHeight - row.offsetHeight) / 2;
    }
    function update(song, events, index, active, external) {
      const changed = current !== events || direct !== external;
      const shown = !$2("deck").hidden;
      if (!changed && selected === index && playing2 === active && visible === shown) return;
      const moved = selected !== index || changed || !visible && shown;
      direct = external;
      visible = shown;
      if (changed) {
        current = events;
        render(song, events);
      }
      selected = index;
      playing2 = active;
      if (events.length) {
        for (const [i, row] of Array.from(list.children).entries()) {
          row.setAttribute("aria-pressed", String(i === selected));
          if (i === playing2) row.setAttribute("aria-current", "time");
          else row.removeAttribute("aria-current");
        }
        if (moved) reveal();
      }
      host.classList.toggle("external", external);
      edit.textContent = external ? "External rig enabled" : index < 0 ? "Edit manual tone" : "Edit tone";
      edit.disabled = external;
      if (external) status2.textContent = "Direct input \xB7 effects off";
      else if (!events.length || index < 0) status2.textContent = "Manual tone";
      else if (changed && file?.warning) status2.textContent = file.warning;
      else if (changed && file?.localOnly && file.message) status2.textContent = file.message;
      else if (index !== playing2) status2.textContent = "Preview \xB7 " + clock(events[index].time) + " \xB7 position unchanged";
      else if (events[index]?.preset) status2.textContent = file?.localOnly ? "Saved in this browser" : "Saved override";
      else if (events[index]?.id >= 0) status2.textContent = "Following song";
    }
    function context2(song, event) {
      const data = parts.get(song);
      if (!data || !event) return;
      const matches2 = matchingEvents(data.events, event);
      const index = data.events.indexOf(event);
      const range = clock(event.time) + " \u2013 " + clock(data.events[index + 1]?.time ?? song.duration);
      return {
        event,
        matches: matches2,
        range,
        section: sectionName(song, event),
        part: $2("arrangement").selectedOptions[0]?.textContent || song.name,
        hint: file.hint,
        async save(all, preset) {
          const result = await file.save(data.part, all ? matches2 : [event], preset);
          reload();
          return result;
        }
      };
    }
    download.onclick = () => {
      const url = URL.createObjectURL(new Blob([file.json()], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5e3);
    };
    return { attach, update, context: context2, eventsFor, reveal };
  }

  // src/amp-dials.js
  var clamp3 = (n, a, b) => Math.min(b, Math.max(a, n));
  var dialValue = (k, value) => clamp3(10 * (value - k.min) / (k.max - k.min), 0, 10);
  function actualValue(k, dial) {
    const raw = k.min + (k.max - k.min) * clamp3(dial, 0, 10) / 10;
    const next = k.min + Math.round((raw - k.min) / k.step) * k.step;
    return +clamp3(next, k.min, k.max).toFixed(6);
  }
  var unit = { hz: " Hz", khz: " kHz", db: " dB", "%": "%" };
  var scaled = (k, x) => Number(dialValue(k, x).toFixed(1)).toString();
  var suffix = (k, x) => unit[k.unit] ? " \xB7 " + x + unit[k.unit] : "";
  function part(parent, tag, css, text) {
    const n = document.createElement(tag);
    n.className = css;
    if (text != null) n.textContent = text;
    parent.append(n);
    return n;
  }
  function scale(face2) {
    for (let i = 0; i <= 10; i++) {
      const mark = part(face2, "i", "", i);
      const a = (i * 27 - 135) * Math.PI / 180;
      mark.style.left = 50 + 44 * Math.sin(a) + "%";
      mark.style.top = 50 - 44 * Math.cos(a) + "%";
    }
  }
  function rotary(wrap, k, id2, value, edit) {
    const face2 = part(wrap, "div", "dial-scale");
    face2.setAttribute("aria-hidden", "true");
    scale(face2);
    const cap = part(face2, "div", "dial-cap");
    part(cap, "i", "dial-line");
    const input = part(wrap, "input", "dial-input");
    Object.assign(input, { id: id2, type: "range", min: 0, max: 10, step: "any" });
    input.setAttribute("aria-label", k.label);
    input.dataset.param = k.id;
    const readout = part(face2, "span", "dial-readout");
    function draw2(raw) {
      input.value = dialValue(k, raw);
      const label3 = scaled(k, raw);
      readout.textContent = label3;
      wrap.style.setProperty("--turn", dialValue(k, raw) * 27 - 135 + "deg");
      input.setAttribute("aria-valuetext", label3 + " of 10" + suffix(k, raw));
      input.title = k.label + " \xB7 " + label3 + " / 10" + suffix(k, raw) + " \xB7 Drag up or down. Double-click to reset.";
    }
    draw2(value);
    const set = (raw) => {
      draw2(raw);
      if (raw === value) return;
      value = raw;
      edit(raw);
    };
    const change = (dial) => set(actualValue(k, dial));
    input.oninput = () => change(+input.value);
    input.ondblclick = () => set(k.initial);
    let drag;
    input.onpointerdown = (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      e.preventDefault();
      input.focus({ preventScroll: true });
      input.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, raw: value };
      wrap.classList.add("turning");
    };
    input.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      const delta = drag.y - e.clientY + (e.clientX - drag.x) * 0.65;
      change(dialValue(k, drag.raw) + delta / (e.shiftKey ? 65 : 13));
    };
    input.onpointerup = input.onpointercancel = input.onlostpointercapture = (e) => {
      if (drag?.id !== e.pointerId) return;
      drag = null;
      wrap.classList.remove("turning");
      if (input.hasPointerCapture(e.pointerId)) input.releasePointerCapture(e.pointerId);
    };
    input.onkeydown = (e) => {
      const dir = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 1, PageDown: -1 }[e.key];
      if (dir) {
        const step = e.key.startsWith("Page") || e.shiftKey ? 1 : 0.1;
        change(dialValue(k, value) + dir * Math.max(step, k.step * 10 / (k.max - k.min)));
      } else if (e.key === "Home") change(0);
      else if (e.key === "End") change(10);
      else if (e.key === "Escape" && drag) {
        set(drag.raw);
        input.releasePointerCapture(drag.id);
        e.stopPropagation();
      } else return;
      e.preventDefault();
    };
    input.addEventListener("wheel", (e) => {
      if (!e.deltaY || document.activeElement !== input) return;
      e.preventDefault();
      const step = Math.max(e.shiftKey ? 0.05 : 0.2, 10 * k.step / (k.max - k.min));
      change(dialValue(k, value) - Math.sign(e.deltaY) * step);
    }, { passive: false });
  }
  function selector(wrap, k, id2, value, edit) {
    const opts = k.choices ? Object.entries(k.choices) : k.max === 1 ? [["Off", 0], ["On", 1]] : [["1", 0], ["2", 1], ["3", 2]];
    const control = part(wrap, "button", "dial-toggle");
    control.type = "button";
    control.id = id2;
    control.dataset.param = k.id;
    const text = part(control, "span", "");
    function draw2() {
      text.textContent = opts.find(([, v]) => +v === value)?.[0] || String(value);
      control.setAttribute("aria-label", k.label + " \xB7 " + text.textContent);
      if (opts.length === 2) control.setAttribute("aria-pressed", String(value !== 0));
      control.classList.toggle("on", value !== 0);
    }
    draw2();
    control.onclick = () => {
      value = +opts[(opts.findIndex(([, v]) => +v === value) + 1) % opts.length][1];
      draw2();
      edit(value);
    };
  }
  function renderDials(parent, model, device, onChange, prefix = "knob") {
    parent.replaceChildren();
    const controls = model?.controls || [];
    if (!controls.length) {
      part(parent, "span", "no-amp", "Choose an amp to adjust its controls.");
      return;
    }
    parent.style.setProperty("--knobs", controls.length);
    parent.classList.toggle("dense", controls.length > 6);
    controls.forEach((k, i) => {
      const id2 = prefix + i, wrap = part(parent, "div", "face-knob");
      const control = k.choices || k.max - k.min <= 2 ? selector : rotary;
      control(wrap, k, id2, device.values[k.id], (v) => {
        device.values[k.id] = v;
        onChange();
      });
      const label3 = part(wrap, "label", "dial-name", k.label);
      label3.htmlFor = id2;
      label3.title = k.label;
    });
  }

  // src/rig-editor.js
  function node(tag, cls, text, parent) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    parent?.append(el);
    return el;
  }
  function button(parent, cls, text, click) {
    const b = node("button", cls, text, parent);
    b.type = "button";
    b.onclick = click;
    return b;
  }
  function picker(parent, label3, id2, options, value, change) {
    const wrap = node("label", "rig-field", label3, parent);
    const select = node("select", "", null, wrap);
    select.id = id2;
    select.setAttribute("aria-label", label3);
    const grouped = /* @__PURE__ */ new Map();
    for (const [key, name, group] of options) {
      let dest = select;
      if (group) {
        if (!grouped.has(group)) {
          const holder = node("optgroup", "", null, select);
          holder.label = group;
          grouped.set(group, holder);
        }
        dest = grouped.get(group);
      }
      dest.append(new Option(name, key));
    }
    select.value = String(value);
    select.onchange = () => change(select.value);
    return select;
  }
  var units = { hz: " Hz", khz: " kHz", db: " dB", ms: " ms", "%": "%" };
  function renderKnobs(parent, device, prefix, edit) {
    parent.replaceChildren();
    const model = gearFor(device?.key);
    if (!model) return;
    model.controls.forEach((k, i) => {
      const wrap = node("div", "rig-knob", null, parent);
      const label3 = node("label", "slider-label", k.label, wrap);
      const control = node(k.choices ? "select" : "input", "", null, wrap);
      const original = device.values[k.id];
      const value = device.authoredTimes?.[k.id] === original ? studioDelayMs(original) : original;
      control.id = prefix + i;
      control.dataset.param = k.id;
      label3.htmlFor = control.id;
      let out;
      const display = () => {
        if (out) out.value = Number((+control.value).toFixed(3)) + (units[k.unit] || "");
      };
      if (k.choices) {
        for (const [text, v] of Object.entries(k.choices)) control.append(new Option(text, v));
      } else {
        let step = k.step;
        for (const n of [value, k.initial]) {
          const ticks = (n - k.min) / step;
          if (Math.abs(ticks - Math.round(ticks)) > 1e-4) step = Math.min(step, Number.isInteger(n) ? 1 : 1e-3);
        }
        Object.assign(control, { type: "range", min: k.min, max: k.max, step });
        out = node("output", "", null, label3);
        out.htmlFor.add(control.id);
      }
      control.value = value;
      display();
      control.oninput = () => {
        if (device.authoredTimes) delete device.authoredTimes[k.id];
        device.values[k.id] = Number(control.value);
        display();
        edit(k.id);
      };
      control.ondblclick = () => {
        control.value = k.initial;
        control.oninput();
      };
    });
  }
  var palette = {
    "Drive": "#ffc076",
    "Dynamics": "#81decf",
    "Delay": "#82c5ff",
    "Reverb": "#cba0ff",
    "Pitch": "#f3a7d7",
    "EQ & filters": "#e3d579",
    "Modulation": "#8ec2fc",
    "Tremolo & vibrato": "#c6a9ff",
    "Amp": "#f6c38a",
    "Cabinet": "#e9b67d"
  };
  var detail = (d) => d.mic ? (d.mic === "57" ? "Dynamic 57" : d.mic) + " \xB7 " + (d.position === "OffAxis" ? "Off-axis" : d.position) : "Direct speaker";
  var manualMessage = "Manual tone \xB7 Save tone keeps a copy in this browser.";
  function mountRigEditor($2, getRig, commit) {
    const dialog = $2("rigDialog"), inspector = $2("rigInspector"), board = $2("rigBoard");
    let selected = "Amp", songEdit = false;
    const selectedDevice = () => getRig().gear[selected];
    const selectedModel = () => gearFor(selectedDevice()?.key);
    const updateLevel = () => {
      $2("rigVolumeValue").value = (+$2("rigVolume").value).toFixed(1) + " dB";
    };
    const setMessage = (text) => {
      $2("rigMessage").textContent = text;
    };
    function summary() {
      const rig = getRig();
      const busy2 = Object.values(rig.gear).filter((g) => !g.bypass), active = busy2.length;
      $2("rigCount").textContent = active + " active";
      $2("rigLevel").textContent = (+$2("inputTrim").value > 0 ? "+" : "") + $2("inputTrim").value + " dB";
    }
    function paintBoard() {
      board.replaceChildren();
      const gear = getRig().gear;
      for (const { name, slots: slots2 } of groups) {
        const block = node("section", "rig-bank", null, board);
        node("h3", "", name, block);
        const row = node("div", "rig-slots", null, block);
        for (const slot of slots2) {
          const g = gear[slot], d = gearFor(g?.key);
          const b = button(row, "rig-slot", "", () => {
            selected = slot;
            paintBoard();
            paintInspector();
            board.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
            if (matchMedia("(max-width:620px)").matches && inspector.getBoundingClientRect().top > innerHeight * 0.65)
              inspector.scrollIntoView({ block: "start" });
          });
          b.dataset.slot = slot;
          b.setAttribute("aria-pressed", String(slot === selected));
          b.style.setProperty("--accent", palette[d?.kind] || "#abbeae");
          b.classList.toggle("empty", !g);
          b.classList.toggle("bypassed", !!g?.bypass);
          node("small", "", slotLabel(slot), b);
          node("strong", "", d?.name || g?.key || "\uFF0B Add", b);
          if (g) node("span", "", g.bypass ? "Bypassed" : slot === "Cabinet" && d ? detail(d) : d?.kind || "Unknown", b);
        }
        const current = row.querySelector("[aria-pressed=true]");
        if (current && row.scrollWidth > row.clientWidth)
          row.scrollLeft = current.getBoundingClientRect().right - row.getBoundingClientRect().right + 4;
      }
    }
    function changed(redraw = true) {
      commit(selected);
      setMessage(songEdit ? "Previewing your changes. Close to discard them." : manualMessage);
      if (redraw) {
        paintBoard();
        paintInspector();
      }
    }
    function assign(key) {
      const rig = getRig(), prior = selectedDevice();
      if (key) rig.gear[selected] = makeDevice(key);
      else delete rig.gear[selected];
      if (selected === "Amp" && key && !prior && !rig.gear.Cabinet && gearFor(key).cabinet)
        rig.gear.Cabinet = makeDevice(gearFor(key).cabinet);
      changed();
    }
    function paintCabinet(parent, d) {
      picker(parent, "Cabinet model", "rigModel", [
        ["", "Choose a cabinet"],
        ...cabinets.map((f) => [f.key, f.name, f.key.startsWith("Bass_") ? "Bass" : f.variants.length === 1 ? "PA & playback" : "Guitar"])
      ], d?.family?.key || "", (key) => {
        const family = cabinets.find((c) => c.key === key);
        const match = family?.variants.find((g) => g.mic === d?.mic && g.position === d?.position);
        assign((match || family?.variants[0])?.key);
      });
      if (!d?.mic) return;
      const options = d.family.variants;
      const entry = (mic, position2) => {
        const next = options.find((g) => g.mic === mic && g.position === position2);
        if (next) {
          selectedDevice().key = next.key;
          changed();
        }
      };
      const row = node("div", "rig-pair", null, parent);
      const mics = [...new Set(options.map((g) => g.mic))].map((m) => [m, m === "57" ? "Dynamic 57" : m]);
      picker(row, "Microphone", "rigMic", mics, d.mic, (m) => entry(m, d.position));
      picker(row, "Position", "rigPosition", [["Cone", "Cone"], ["Edge", "Edge"], ["OffAxis", "Off-axis"]], d.position, (p) => entry(d.mic, p));
    }
    function paintInspector() {
      const g = selectedDevice(), d = selectedModel();
      inspector.replaceChildren();
      inspector.style.setProperty("--accent", palette[d?.kind] || "#c4f581");
      const heading = node("div", "rig-part", null, inspector);
      node("span", "rig-kicker", slotLabel(selected), heading);
      if (g) {
        const bypass = button(heading, "rig-bypass", g.bypass ? "Bypassed" : "Active", () => {
          g.bypass = !g.bypass;
          changed();
        });
        bypass.id = "rigBypass";
        bypass.setAttribute("aria-pressed", String(g.bypass));
        bypass.disabled = !d;
        bypass.title = g.bypass ? "Enable device" : "Bypass device";
      }
      node("h3", "rig-device", d?.name || g?.key || "Empty slot", inspector);
      if (selected === "Cabinet") paintCabinet(inspector, d);
      else {
        const isAmp = selected === "Amp", isRack = selected.startsWith("Rack");
        const kind = isAmp ? "amp" : isRack ? "rack effect" : "pedal";
        const options = (isAmp ? ampDevices : isRack ? racks : pedals).map((m) => [m.key, m.name, isAmp ? m.key.startsWith("Bass_") ? "Bass" : m.key.startsWith("DI_") ? "Direct input" : "Guitar" : m.kind]);
        picker(inspector, "Model", "rigModel", [["", "Choose " + (isAmp ? "an " : "a ") + kind], ...options], d?.key || "", assign);
      }
      if (!g) {
        node("p", "rig-hint", "Choose a model to add it here. Other devices stay in their slots.", inspector);
        return;
      }
      if (!d) node("p", "rig-hint", "Unknown gear. Its original settings remain in the imported song.", inspector);
      if (selected === "Amp" && d) {
        const knobs = node("div", "rig-dials", null, inspector);
        renderDials(knobs, d, g, () => changed(false), "rigParam");
      } else {
        const knobs = node("div", "rig-knobs", null, inspector);
        renderKnobs(knobs, g, "rigParam", () => changed(false));
      }
      const actions = node("div", "rig-actions", null, inspector);
      if (d?.controls.length) button(actions, "quiet", "Reset knobs", () => {
        g.values = makeDevice(g.key).values;
        delete g.authoredTimes;
        changed();
      }).id = "rigReset";
      button(actions, "quiet rig-delete", "Remove", () => assign("")).id = "rigRemove";
      if (/Pedal|Rack/.test(selected)) {
        const slotList = groups.flatMap((g2) => g2.slots).filter((k) => k !== selected && (/Rack/.test(selected) ? /Rack/ : /Pedal/).test(k));
        picker(inspector, "Move or swap", "rigMove", [["", "Choose a slot"], ...slotList.map((k) => {
          const target = getRig().gear[k];
          return [k, slotLabel(k) + " \xB7 " + (gearFor(target?.key)?.name || "Empty")];
        })], "", (slot) => {
          if (!slot) return;
          const gear = getRig().gear;
          if (gear[slot]) gear[selected] = gear[slot];
          else delete gear[selected];
          gear[slot] = g;
          selected = slot;
          changed();
        });
      }
    }
    function refresh() {
      summary();
      if (!dialog.open) return;
      const rig = getRig();
      $2("rigTitle").textContent = rig.name.replaceAll("_", " ");
      $2("rigVolume").value = rig.volume;
      updateLevel();
      setMessage(songEdit ? "Play your guitar to hear edits. Close to discard them." : manualMessage);
      paintBoard();
      paintInspector();
    }
    function open(slot, section = false) {
      songEdit = section;
      dialog.classList.toggle("editing-song", section);
      $2("manualSave").hidden = section;
      $2("songSave").hidden = !section;
      $2("toneExtras").open = false;
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector(".rig-body").scrollTop = 0;
      if (typeof slot === "string") selected = slot;
      else if (!selectedDevice()) selected = getRig().gear.Amp ? "Amp" : "PrePedal1";
      refresh();
    }
    $2("rigVolume").oninput = () => {
      getRig().volume = +$2("rigVolume").value;
      updateLevel();
      commit("Volume");
      setMessage(songEdit ? "Previewing your level. Save to keep it." : manualMessage);
    };
    $2("rigClose").onclick = () => dialog.close();
    $2("rigName").onkeydown = (e) => {
      if (e.key === "Enter") $2("rigSave").click();
    };
    return { refresh, summary, setMessage, open };
  }

  // src/face-effects.js
  function renderEffects(parent, gear, open, bypass) {
    parent.replaceChildren();
    for (const { name, slots: slots2 } of groups) {
      if (slots2.includes("Amp")) continue;
      const group = document.createElement("div");
      const label3 = document.createElement("b");
      label3.textContent = name;
      group.className = "fx-bank";
      const first = slots2.find((s) => !gear[s]);
      const row = document.createElement("div");
      row.className = "fx-row";
      for (const slot of slots2) {
        const device = gear[slot], spec = gearFor(device?.key);
        if (!device && slot !== first) continue;
        const box = document.createElement("div");
        box.className = "fx-unit";
        box.dataset.slot = slot;
        const edit = document.createElement("button");
        edit.className = "fx-name";
        const title2 = spec?.name || device?.key;
        if (device) {
          const switcher = document.createElement("button");
          switcher.className = "fx-footswitch";
          switcher.title = (device.bypass ? "Enable " : "Bypass ") + title2;
          switcher.setAttribute("aria-label", switcher.title);
          switcher.setAttribute("aria-pressed", String(!device.bypass));
          switcher.disabled = !spec;
          switcher.onclick = () => {
            bypass(slot);
            parent.querySelector('[data-slot="' + slot + '"] .fx-footswitch')?.focus({ preventScroll: true });
          };
          box.append(switcher);
          edit.textContent = title2;
          edit.title = "Edit " + title2 + " \xB7 " + slotLabel(slot);
          box.classList.toggle("off", !!device.bypass);
          box.dataset.kind = spec?.kind || "";
        } else {
          edit.textContent = slots2.some((s) => gear[s]) ? "\uFF0B" : "\uFF0B Add";
          edit.title = "Add to " + slotLabel(slot);
          box.classList.add("empty");
        }
        edit.onclick = () => open(slot);
        edit.setAttribute("aria-label", edit.title);
        box.append(edit);
        row.append(box);
      }
      group.append(label3, row);
      parent.append(group);
    }
  }

  // src/amps.js
  function mountAmps($2, update, stopPreview) {
    const menu = $2("amp"), rack = $2("ampControls"), saved = $2("rigSaved"), dialog = $2("rigDialog");
    const tonesKey2 = storageKey("tones-v1");
    const ids = ["drive", "tone", "echo", "delay"];
    const followBox = $2("followTone"), manualBox = $2("manualTone");
    const status2 = $2("toneStatus");
    let presets = [], rig = makeRig(), node2, signature = "";
    let song, clock3 = 0, preview2 = null, playingIndex = -1, selected = -1, external = false;
    let manualPreset, editing, saving = false, dirty = false, beforeEdit;
    const start = gearFor("Amp_AT20");
    rig.gear.Amp = makeDevice(start.key);
    rig.gear.Cabinet = makeDevice(start.cabinet);
    try {
      presets = readTones(localStorage);
      const trim = localStorage.getItem(storageKey("input-trim"));
      if (trim != null && Number.isFinite(+trim)) $2("inputTrim").value = trim;
    } catch {
    }
    for (const [i, m] of models.entries()) menu.add(new Option(m.name, String(i)));
    const snapshot2 = () => ({ name: rig.name, rig: structuredClone(rig), fx: ids.map((id2) => $2(id2).value) });
    const setFx = (fx) => {
      ids.forEach((id2, i) => $2(id2).value = fx[i]);
      $2("preset").value = { "0,55,0,280": "clean", "30,38,8,210": "crunch", "60,45,25,360": "lead" }[fx.join(",")] || "";
    };
    function loadEvent(event) {
      rig = event.preset ? restoreRig({ name: event.name, rig: event.preset.rig }) : makeRig(event.tone);
      rig.name = event.name;
      setFx(event.preset?.fx || defaultFx);
      saved.value = "";
      $2("rigName").value = "";
      dirty = false;
      refresh();
    }
    const follower = songFollower($2, models, (_, tone, event) => loadEvent(event));
    const panel = tonePanel($2, follower.timeline, choose);
    const timeline = panel.eventsFor;
    const following = () => followBox.checked && !!song && !!timeline(song).length;
    const activeEvent = () => song && timeline(song)[selected];
    function sync(next, time) {
      const events = timeline(next);
      if (song !== next) {
        if (song && !timeline(song).length && !external) manualPreset = snapshot2();
        song = next;
        preview2 = null;
        dirty = false;
        follower.reset();
        if (!events.length && manualPreset && followBox.checked && !external) restoreManual();
      }
      clock3 = time;
      playingIndex = indexAt(events, time);
      selected = following() || external ? preview2 ?? playingIndex : -1;
      if (!editing && !external && following()) follower.follow(song, events[selected]?.time ?? time, events);
      panel.update(song, events, selected, playingIndex, external);
      return events;
    }
    function setMode(on) {
      if (external || editing) return;
      if (on && manualBox.checked) manualPreset = snapshot2();
      preview2 = null;
      dirty = false;
      followBox.checked = on;
      manualBox.checked = !on;
      follower.reset();
      if (!on) {
        if (!manualPreset) manualPreset = snapshot2();
        restoreManual();
      }
      if (song) sync(song, clock3);
    }
    function restoreManual() {
      rig = restoreRig(manualPreset);
      setFx(manualPreset.fx);
      $2("rigName").value = rig.name === "Manual tone" ? "" : rig.name;
      saved.value = "";
      refresh();
    }
    function choose(i) {
      if (!song || !timeline(song)[i] || editing || $2("deck").hidden || $2("deck").classList.contains("loading")) return;
      stopPreview();
      if (!external && !followBox.checked) setMode(true);
      preview2 = i;
      if (i !== selected) follower.reset();
      sync(song, clock3);
      panel.reveal(true);
    }
    function resetPreview() {
      if (preview2 === null && !dirty) return;
      preview2 = null;
      dirty = false;
      follower.reset();
      if (song) sync(song, clock3);
    }
    function setExternal() {
      external = $2("externalRig").checked;
      follower.bypass(external);
      preview2 = null;
      dirty = false;
      $2("monitorText").textContent = external ? "Hear direct input" : "Hear processed guitar";
      $2("trimGroup").hidden = external;
      $2("directNotice").hidden = !external;
      $2("deck").classList.toggle("direct-input", external);
      for (const el of document.querySelectorAll("#deck .amp-panel,#deck .fx-panel")) el.inert = external || $2("deck").classList.contains("loading");
      manualBox.disabled = external;
      if (song) {
        if (!external && !timeline(song).length && manualPreset) restoreManual();
        sync(song, clock3);
      }
      update();
    }
    function edited() {
      if (following()) {
        dirty = true;
        if (!editing) status2.textContent = "Unsaved changes \xB7 Edit tone to save";
      } else manualPreset = snapshot2();
    }
    function ampControls() {
      const g = rig.gear.Amp;
      const current = ampIndex(g?.key);
      menu.value = current >= 0 ? String(current) : "";
      renderDials(rack, gearFor(g?.key), g, () => {
        g.bypass = false;
        edited();
        updateOnOff();
        editor.refresh();
        update();
      });
    }
    function updateOnOff() {
      const button2 = $2("ampPower"), amp = rig.gear.Amp;
      button2.disabled = !gearFor(amp?.key);
      button2.title = amp && !amp.bypass ? "Bypass amp" : "Enable amp";
      button2.setAttribute("aria-pressed", String(!!amp && !amp.bypass));
      rack.classList.toggle("bypassed", !!amp?.bypass);
    }
    function face2() {
      updateOnOff();
      const cabinet = rig.gear.Cabinet;
      const label3 = gearFor(cabinet?.key)?.name || cabinet?.key || "Add cabinet";
      $2("cabinetFace").textContent = label3;
      $2("cabinetFace").title = "Cabinet \xB7 " + label3 + (cabinet?.bypass ? " (bypassed)" : "");
      $2("cabinetFace").classList.toggle("bypassed", !!cabinet?.bypass);
      renderEffects($2("effectStrip"), rig.gear, open, bypass);
    }
    function bypass(slot) {
      const g = rig.gear[slot];
      if (!g || !gearFor(g.key)) return;
      g.bypass = !g.bypass;
      edited();
      face2();
      editor.refresh();
      update();
    }
    const editor = mountRigEditor($2, () => rig, (slot) => {
      edited();
      if (slot === "Amp") ampControls();
      face2();
      editor.summary();
      update();
    });
    function refresh() {
      ampControls();
      face2();
      editor.refresh();
      update();
    }
    function list() {
      saved.replaceChildren(new Option("Load a saved tone", ""));
      presets.forEach((p, i) => saved.add(new Option(p.name, String(i))));
      saved.disabled = !presets.length;
    }
    function saveManual() {
      const name = $2("rigName").value.trim();
      if (!name) {
        $2("rigName").focus();
        editor.setMessage("Enter a name for your tone.");
        return;
      }
      try {
        const item = { ...snapshot2(), name };
        item.rig.name = name;
        const next = [item, ...readTones(localStorage).filter((p) => p.name !== name)];
        localStorage.setItem(tonesKey2, JSON.stringify(next));
        presets = next;
        list();
        rig.name = name;
        manualPreset = item;
        $2("rigTitle").textContent = name;
        saved.value = "0";
        editor.setMessage("Saved \u201C" + name + "\u201D on this device.");
      } catch {
        editor.setMessage("Could not save. Check browser storage.");
      }
    }
    function load(index) {
      const p = presets[index];
      if (!p || editing) return;
      rig = restoreRig(p);
      setFx(p.fx);
      $2("rigName").value = p.name;
      manualPreset = snapshot2();
      refresh();
      editor.setMessage("Loaded \u201C" + p.name + "\u201D.");
    }
    function open(slot) {
      if (external || dialog.open) return;
      stopPreview();
      editing = following() ? panel.context(song, activeEvent()) : null;
      if (editing) {
        beforeEdit = snapshot2();
        if (!dirty) loadEvent(editing.event);
        const { matches: matches2, event, range, section, part: part2, hint } = editing;
        $2("rigContext").textContent = "Song tone \xB7 " + part2;
        $2("rigScope").textContent = section + " \xB7 " + range;
        $2("matchLabel").hidden = matches2.length < 2;
        $2("matchText").textContent = "Apply to all " + matches2.length + " sections using this tone in this arrangement";
        $2("sameTone").checked = false;
        $2("restoreTone").textContent = "Restore original";
        $2("restoreTone").hidden = !event.preset;
        $2("saveLocation").textContent = hint;
      } else {
        $2("rigContext").textContent = "Manual tone chain";
        $2("rigScope").textContent = "One tone for the entire song";
        $2("saveLocation").textContent = "Saved on this device";
      }
      editor.open(slot, !!editing);
    }
    function finishEdit() {
      if (!editing) return;
      editing = null;
      dirty = false;
      follower.reset();
      if (activeEvent()?.id < 0 && !activeEvent()?.preset) {
        rig = restoreRig(beforeEdit);
        setFx(beforeEdit.fx);
        refresh();
      }
      beforeEdit = null;
      sync(song, clock3);
    }
    async function persist(restore = false) {
      if (!editing || saving) return;
      const all = $2("sameTone").checked;
      const count = all ? editing.matches.length : 1;
      const preset = restore ? null : snapshot2();
      saving = true;
      dialog.setAttribute("aria-busy", "true");
      for (const el of dialog.children) el.inert = true;
      editor.setMessage("Saving tone\u2026");
      try {
        const result = await editing.save(all, preset);
        dialog.close();
        finishEdit();
        status2.textContent = (restore ? "Restored " : "Updated ") + count + " section" + (count === 1 ? "" : "s") + " \xB7 " + result.message;
      } catch (error) {
        editor.setMessage(error.name === "AbortError" ? "Save cancelled. Your edits are still here." : error.message);
      } finally {
        saving = false;
        dialog.removeAttribute("aria-busy");
        for (const el of dialog.children) el.inert = false;
      }
    }
    dialog.addEventListener("cancel", (e) => {
      if (saving) e.preventDefault();
    });
    dialog.addEventListener("close", finishEdit);
    $2("sameTone").onchange = () => {
      if (!editing) return;
      $2("restoreTone").hidden = !editing.event.preset && !($2("sameTone").checked && editing.matches.some((e) => e.preset));
      $2("restoreTone").textContent = $2("sameTone").checked ? "Restore all matches" : "Restore original";
    };
    $2("saveOverride").onclick = () => persist();
    $2("restoreTone").onclick = () => persist(true);
    $2("rigSave").onclick = saveManual;
    saved.onchange = () => load(saved.value);
    $2("ampPower").onclick = () => bypass("Amp");
    $2("cabinetFace").onclick = () => open("Cabinet");
    $2("editSongTone").onclick = () => open("Amp");
    $2("showRig").onclick = () => open();
    followBox.onchange = () => setMode(true);
    manualBox.onchange = () => setMode(false);
    $2("externalRig").onchange = setExternal;
    menu.onchange = () => {
      const model = models[menu.value];
      if (model) {
        const associated = gearFor(rig.gear.Amp?.key)?.cabinet;
        rig.gear.Amp = makeDevice(model.key);
        const cab = gearFor(model.key).cabinet;
        if (cab && (!rig.gear.Cabinet || rig.gear.Cabinet.key === associated)) rig.gear.Cabinet = makeDevice(cab);
      } else {
        delete rig.gear.Amp;
        delete rig.gear.Cabinet;
      }
      edited();
      refresh();
    };
    for (const id2 of ids) $2(id2).oninput = () => {
      $2("preset").value = "";
      edited();
      update();
    };
    $2("preset").onchange = () => {
      const values = { clean: defaultFx, crunch: [30, 38, 8, 210], lead: [60, 45, 25, 360] }[$2("preset").value];
      if (values) {
        setFx(values);
        edited();
        update();
      }
    };
    $2("inputTrim").oninput = () => {
      editor.summary();
      update();
    };
    $2("inputTrim").onchange = () => {
      try {
        localStorage.setItem(storageKey("input-trim"), $2("inputTrim").value);
      } catch {
      }
    };
    const patch = () => compileRig(rig, +$2("drive").value, +$2("inputTrim").value);
    function disconnect() {
      if (node2) {
        node2.onprocessorerror = null;
        node2.port.onmessage = null;
        node2.port.postMessage({ dispose: true });
        node2.port.close();
        node2.disconnect();
        node2 = null;
      }
    }
    list();
    refresh();
    setExternal();
    return {
      disconnect,
      timeline,
      attach: panel.attach,
      follow: sync,
      choose,
      resetPreview,
      selected: () => selected,
      reveal: () => panel.reveal(),
      connect(ctx2, input, output) {
        const config = patch();
        signature = JSON.stringify(config);
        node2 = new AudioWorkletNode(ctx2, "rockfree-rig", {
          numberOfInputs: 1,
          numberOfOutputs: 1,
          outputChannelCount: [2],
          channelCount: 1,
          channelCountMode: "explicit",
          processorOptions: { patch: config }
        });
        const report = (message) => {
          $2("toneStatus").textContent = message;
          editor.setMessage(message);
        };
        node2.port.onmessage = (e) => {
          if (e.data.error) report(e.data.error);
        };
        node2.onprocessorerror = () => report("Audio processor stopped. Reconnect your guitar.");
        input.connect(node2);
        node2.connect(output);
      },
      apply() {
        if (!node2) return;
        const config = patch(), next = JSON.stringify(config);
        if (signature === next) return;
        signature = next;
        node2.port.postMessage(config);
      }
    };
  }

  // src/recognition.js
  var guitar = [40, 45, 50, 55, 59, 64];
  var hzFor = (midi) => 440 * 2 ** ((midi - 69) / 12);
  var pitchFor = (hz) => 69 + 12 * Math.log2(hz / 440);
  function instrument(song) {
    const a = song.source?.attributes;
    const bass = arrangementPaths(song).includes("Bass");
    const cents = Number(a?.CentOffset) || 0;
    const capo = song.capo > 0 ? song.capo : 0;
    return (n) => {
      let midi = guitar[n.string] - (bass ? 12 : 0) + (song.tuning?.[n.string] || 0) + (n.fret || capo) + cents / 100;
      if (n.tech?.harmonic) {
        const harmonic = { 4: 5, 5: 4, 7: 3, 9: 5, 12: 2, 16: 5, 19: 3, 24: 4 }[n.fret - capo];
        if (harmonic) midi += 12 * Math.log2(harmonic) - n.fret + capo;
      }
      return midi;
    };
  }
  function amplitude(x, sr, hz) {
    if (!x || !sr || hz >= sr * 0.48) return 0;
    const coeff = 2 * Math.cos(2 * Math.PI * hz / sr);
    let prev = 0, older = 0;
    for (let i = 0; i < x.length; i++) {
      const sample = x[i] * windowTable[i] + coeff * prev - older;
      older = prev;
      prev = sample;
    }
    return 4 * Math.sqrt(Math.max(0, prev * prev + older * older - coeff * older * prev)) / x.length;
  }
  var windowTable = Float32Array.from({ length: 1024 }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / 1023));
  function hasPitch(frame, midi) {
    if (!frame.samples || frame.samples.length !== 1024 || !(frame.rate > 0)) return false;
    const f = hzFor(midi), amp = (hz) => amplitude(frame.samples, frame.rate, hz);
    const strength = amp(f), floor = Math.max(7e-4, frame.rms * 0.085);
    if (strength < floor) return false;
    const peak = (hz, v) => {
      const d = Math.max(frame.rate / 1024 * 0.39, hz * 0.051);
      return v > amp(hz - d) * 1.02 && v > amp(hz + d) * 1.02;
    };
    const base = peak(f, strength), second = amp(f * 2), third = amp(f * 3);
    const octave = second > floor * 1.18 && peak(f * 2, second);
    const fifth = third > floor && peak(f * 3, third);
    if (!base && (!(octave || fifth) || strength < floor * 1.45)) return false;
    for (let harmonic = 2; harmonic <= 5 && f / harmonic > 28; harmonic++) {
      const lower4 = f / harmonic, level = amp(lower4);
      if (level < Math.max(floor * 1.85, strength * 0.34) || !peak(lower4, level)) continue;
      if (harmonic === 2) {
        if (!(octave && second > level * 0.47 || fifth && third > level * 0.42 || octave && fifth && second > level * 0.29 && third > level * 0.23 && strength < level)) return false;
      } else if (!(octave && second > level * 0.34 && fifth || fifth && third > level * 0.32 && second > floor)) return false;
    }
    return base || octave && second > floor * 2 && third > floor || fifth && third > floor * 2 && second > floor;
  }
  function candidates(target, age) {
    const { n, midi } = target;
    const semis = n.bend ? bendAt(n, Math.max(0, age)) : 0;
    if (n.tech?.pinch) return [midi, midi + 12, midi + 19, midi + 24, midi + 28, midi + 31];
    if (semis) return [midi + semis, midi];
    return [midi];
  }
  var PICK_WINDOW = 0.14;
  function inputTracker() {
    let lastPitch = null, candidate = null, trigger = -Infinity, silent = 0, sequence = 0;
    return {
      reset() {
        lastPitch = candidate = null;
        trigger = -Infinity;
        silent = 0;
        sequence++;
      },
      listen(frame, now) {
        const midi = frame.hz > 0 && frame.confidence >= 0.82 ? pitchFor(frame.hz) : null;
        if (frame.rms < 26e-4) {
          silent++;
          return null;
        }
        const newAttack = frame.attack || silent >= 2;
        const moving = midi !== null && lastPitch !== null && Math.abs(midi - lastPitch) > 0.7;
        const changed = moving && candidate !== null && Math.abs(midi - candidate) < 0.45 && (!frame.samples || amplitude(frame.samples, frame.rate, hzFor(midi)) >= frame.rms * 0.11);
        candidate = moving && !changed ? midi : null;
        const onset = newAttack ? now - (frame.onsetAge || 0) : now;
        if ((newAttack || changed) && onset - trigger > 0.039) {
          trigger = onset;
          sequence++;
        }
        if (newAttack || !moving && midi !== null || changed) lastPitch = midi;
        silent = 0;
        if (now - trigger > PICK_WINDOW) return null;
        return { midi, sequence, age: now - trigger, percussive: newAttack };
      }
    };
  }
  function matches(target, frame, signal, age, chord) {
    if (target.n.tech?.fretMute) return signal.percussive;
    const pitches = candidates(target, age);
    if (signal.midi !== null && pitches.some((v) => Math.abs(signal.midi - v) < 0.54)) {
      if (!chord || !frame.samples || amplitude(frame.samples, frame.rate, hzFor(signal.midi)) >= frame.rms * 0.11) return true;
    }
    if (!chord || signal.age < 0.075) return false;
    if (signal.midi !== null && frame.confidence > 0.975 && frame.samples && amplitude(frame.samples, frame.rate, frame.hz) > frame.rms * 0.26) return false;
    return pitches.some((v) => hasPitch(frame, v));
  }

  // src/mastery.js
  function masteryRecord(key, totals, store = globalThis) {
    const storage = storageKey("mastery-v1-" + key);
    const total = totals.reduce((a, b) => a + b, 0);
    const best = totals.map(() => 0);
    let changed = false, available = true, timer;
    function merge() {
      try {
        const raw = store.localStorage.getItem(storage);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (!Array.isArray(data.best) || data.best.length !== best.length || data.total !== total) return;
        data.best.forEach((value, i) => {
          if (Number.isFinite(value) && value > best[i] && value <= totals[i]) best[i] = value;
        });
      } catch {
        available = false;
      }
    }
    function flush() {
      clearTimeout(timer);
      timer = null;
      if (!changed) return;
      merge();
      try {
        store.localStorage.setItem(storage, JSON.stringify({ total, best, percentage: percent2() }));
        changed = false;
        available = true;
      } catch {
        available = false;
      }
    }
    function percent2() {
      if (!total) return 0;
      const value = 100 * best.reduce((a, b) => a + b, 0) / total;
      return value >= 99.999999 ? 100 : Math.min(99.9, Math.round(value * 10) / 10);
    }
    merge();
    return {
      total,
      percent: percent2,
      flush,
      get available() {
        return available;
      },
      improve(part2, credit) {
        if (!Number.isFinite(credit) || credit <= best[part2] || totals[part2] === 0) return;
        best[part2] = Math.min(totals[part2], credit);
        changed = true;
        if (!timer) timer = setTimeout(flush, 850);
      }
    };
  }

  // src/performance.js
  var EARLY = 0.115;
  var ON_TIME = 0.155;
  var LATE = 0.28;
  var REPORT = 0.02;
  var HIT_MS = 185;
  var LABEL_MS = 520;
  var inside = (pick, g) => pick.time >= g.time - EARLY * pick.rate && pick.time <= g.time + LATE * pick.rate;
  function assess(chart2, key, store = globalThis) {
    const { song, phrases, groups: groups2 } = chart2, midi = instrument(song);
    const totals = phrases.map(() => 0), tracker = inputTracker();
    for (const g of groups2) {
      g.targets = g.indices.flatMap((i) => {
        const n = song.notes[i];
        return n.tech?.ignore || n.tech?.linked ? [] : [{ n, i, midi: midi(n) }];
      });
      if (g.targets.length) totals[g.part]++;
    }
    const record = masteryRecord(key, totals, store);
    const feedback = { resolved: /* @__PURE__ */ new Set(), held: /* @__PURE__ */ new Set(), effects: [], serial: 0 };
    let cursor = 0, from = 0, until = Infinity, last = -Infinity, pick, pass = /* @__PURE__ */ new Map(), tries = 0, hits = 0, late = 0;
    const latest = Array(6).fill(-Infinity);
    const keep = (g) => g.rank < phrases[g.part].kept;
    const pending = (t) => t.n.time >= latest[t.n.string] && !feedback.resolved.has(t.i);
    function reset(time, end = Infinity, { wrap = false } = {}) {
      tries = hits = late = 0;
      from = Math.max(0, time - 1e-3);
      until = end;
      last = time;
      cursor = Math.max(0, indexAt(groups2, from));
      while (cursor < groups2.length && groups2[cursor].time < from) cursor++;
      pass = /* @__PURE__ */ new Map();
      pick = null;
      latest.fill(-Infinity);
      feedback.resolved.clear();
      feedback.held.clear();
      if (!wrap) feedback.effects.length = 0;
      feedback.serial++;
      tracker.reset();
    }
    function resolve(g, target, result, rate2, now, animate = true) {
      const { i, n } = target;
      if (feedback.resolved.has(i)) return;
      feedback.resolved.add(i);
      feedback.serial++;
      tries++;
      if (animate && g.time >= latest[n.string]) {
        latest[n.string] = g.time;
        const effects = feedback.effects;
        const prior = effects.findIndex((e) => e.result !== "hit" && e.n.string === n.string);
        if (prior >= 0) effects.splice(prior, 1);
        effects.push({ n, result, at: now, duration: result === "hit" ? HIT_MS : LABEL_MS });
      }
      if (result === "miss") return;
      if (result === "late") late++;
      if (n.sustain) feedback.held.add(i);
      hits++;
      const credit = (pass.get(g.part) || 0) + Math.min(1, rate2) / g.targets.length;
      pass.set(g.part, credit);
      record.improve(g.part, credit);
    }
    function advance2(time, rate2, now, final = false) {
      last = time;
      while (cursor < groups2.length) {
        const g = groups2[cursor];
        if (g.time >= until || g.time > time) break;
        if (!final) {
          if (time < g.time + (LATE + REPORT) * rate2) break;
          if (pick && (!pick.group || pick.group === g) && inside(pick, g) && now - pick.at < (PICK_WINDOW + REPORT) * 1e3 && g.targets.some(pending)) break;
        }
        cursor++;
        if (!keep(g)) continue;
        const recent = time - g.time < rate2 * (LATE + LABEL_MS / 1e3);
        for (const t of g.targets) resolve(g, t, "miss", rate2, now, recent);
      }
    }
    function hear(frame, time, rate2, now) {
      const signal = tracker.listen(frame, now / 1e3);
      if (!signal) return;
      if (pick?.id !== signal.sequence) {
        pick = { id: signal.sequence, time: time - signal.age * rate2, at: now - signal.age * 1e3, rate: rate2 };
      }
      if (!pick.group) {
        let best = Infinity;
        for (let i = cursor; i < groups2.length; i++) {
          const g = groups2[i];
          if (pick.time < g.time - EARLY * pick.rate || g.time >= until) break;
          if (!keep(g) || g.time < from || !inside(pick, g) || !g.targets.length) continue;
          const dt = Math.abs(pick.time - g.time);
          if (dt >= best) continue;
          if (!g.targets.some((t) => pending(t) && matches(t, frame, signal, time - g.time, g.targets.length > 1))) continue;
          best = dt;
          pick.group = g;
        }
      }
      const group = pick.group;
      if (!group || !keep(group) || group.time < from || group.time >= until) return;
      const result = pick.time > group.time + ON_TIME * pick.rate ? "late" : "hit";
      for (const t of group.targets) {
        if (pending(t) && matches(t, frame, signal, time - group.time, group.targets.length > 1))
          resolve(group, t, result, pick.rate, now);
      }
    }
    function reindex(time, end = Infinity) {
      until = end;
      last = time;
      feedback.effects = feedback.effects.filter((f) => f.n.time < time);
      feedback.serial++;
    }
    function sample(now, rate2 = 1) {
      const effects = feedback.effects;
      for (let i = effects.length - 1; i >= 0; i--) {
        if (now - effects[i].at >= effects[i].duration) effects.splice(i, 1);
      }
      feedback.now = now;
      feedback.late = ON_TIME * rate2;
      return feedback;
    }
    reset(0);
    return {
      reset,
      advance: advance2,
      hear,
      reindex,
      sample,
      record,
      get last() {
        return last;
      },
      stats: () => ({ hits, late, misses: tries - hits, mastery: record.percent(), available: record.available }),
      flush: record.flush
    };
  }

  // src/practice-speed.js
  var speedPercent = (x) => Number.isFinite(+x) ? Math.min(200, Math.max(5, Math.round(+x / 5) * 5)) : 100;
  var atRate = (position2, started2, now, rate2) => position2 + (now - started2) * rate2;
  function stretchPlayer(onFailure) {
    let ready, loaded, worklet, mode, queue = Promise.resolve(), pending;
    function discard(node2) {
      if (node2 && worklet !== node2) return;
      ready = null;
      loaded = null;
      worklet = null;
      mode = null;
    }
    async function respond(task) {
      let timer;
      try {
        return await Promise.race([task, new Promise((_, reject) => {
          timer = setTimeout(() => reject(Error("Time stretching could not start.")), 6e3);
        })]);
      } finally {
        clearTimeout(timer);
      }
    }
    async function create(ctx2) {
      const url = assetURL("stretch.js");
      const { default: factory } = await import(url);
      factory.moduleUrl = url;
      const node2 = await factory(ctx2);
      node2.onprocessorerror = () => {
        discard(node2);
        onFailure?.(node2);
      };
      return node2;
    }
    function prepare(ctx2, buffer) {
      if (buffer === loaded && worklet) return Promise.resolve(worklet);
      if (pending?.buffer === buffer) return pending.task;
      const task = queue.then(async () => {
        if (buffer === loaded && worklet) return worklet;
        try {
          ready ??= create(ctx2);
          worklet = await respond(ready);
          if (loaded) await respond(worklet.dropBuffers());
          loaded = null;
          const channels = Array.from({ length: Math.min(2, buffer.numberOfChannels) }, (_, c) => buffer.getChannelData(c).slice());
          await respond(worklet.addBuffers(channels, channels.map((c) => c.buffer)));
          loaded = buffer;
          return worklet;
        } catch (e) {
          discard();
          throw e;
        }
      });
      pending = { buffer, task };
      queue = task.catch(() => {
      }).then(() => {
        if (pending?.task === task) pending = null;
      });
      return task;
    }
    function release() {
      pending = null;
      queue = queue.then(async () => {
        if (loaded && worklet) await respond(worklet.dropBuffers());
        loaded = null;
      }).catch(() => discard());
    }
    return {
      prepare,
      release,
      available: (buffer) => loaded === buffer && !!worklet,
      start(output, when, input, rate2, range) {
        worklet.connect(output);
        schedule(when, input, rate2, range, true);
        return worklet;
      },
      owns: (node2) => !!node2 && node2 === worklet,
      schedule
    };
    function schedule(when, input, rate2, range, restart = false) {
      const blockMs = rate2 <= 0.15 ? 320 : rate2 <= 0.3 ? 160 : 96;
      if (restart || mode !== blockMs) {
        mode = blockMs;
        worklet.configure({ blockMs, intervalMs: Math.min(40, blockMs / 4), splitComputation: true });
      }
      worklet.schedule({
        active: true,
        output: when,
        input,
        rate: rate2,
        semitones: 0,
        loopStart: range?.a ?? 0,
        loopEnd: range?.b ?? 0
      });
    }
  }
  function mountSpeed(row, change) {
    const group = document.createElement("div");
    group.className = "practice-pop speed-control";
    group.innerHTML = '<button type="button" id="speedButton" aria-expanded="false" aria-controls="speedEditor" title="Practice speed \xB7 pitch stays the same">Speed <b>100%</b><span aria-hidden="true">\u2304</span></button><div class="practice-card" id="speedEditor" hidden><div class="practice-line"><label for="songSpeed">Song speed</label><output for="songSpeed">100%</output></div><div class="speed-adjust"><button type="button" data-step="-5" aria-label="Decrease speed by 5 percent">\u2212</button><input id="songSpeed" type="range" min="5" max="200" step="5" value="100"><button type="button" data-step="5" aria-label="Increase speed by 5 percent">+</button></div><div class="quick-rates">' + [5, 25, 50, 75, 100, 125, 150, 200].map((v) => '<button type="button" data-rate="' + v + '">' + v + "%</button>").join("") + '</div><p id="speedInfo" role="status">Pitch stays the same. Select 100% for normal speed.</p></div>';
    row.append(group);
    const button2 = group.querySelector("#speedButton"), editor = group.querySelector("#speedEditor");
    const input = group.querySelector("input"), out = group.querySelector("output"), info = group.querySelector("p");
    const normal = info.textContent;
    const rates = group.querySelectorAll("[data-rate]");
    function show(value, message = normal) {
      input.value = value;
      input.setAttribute("aria-valuetext", value + "%");
      out.value = button2.querySelector("b").textContent = value + "%";
      button2.setAttribute("aria-label", "Practice speed " + value + "%");
      button2.classList.toggle("adjusted", value !== 100);
      for (const b of rates) b.setAttribute("aria-pressed", String(+b.dataset.rate === value));
      info.textContent = message;
    }
    function set(v) {
      const value = speedPercent(v);
      show(value);
      change(value);
    }
    const close = () => {
      editor.hidden = true;
      button2.setAttribute("aria-expanded", "false");
    };
    function positionCard() {
      if (editor.hidden) return;
      const left = button2.getBoundingClientRect().left;
      editor.style.setProperty("--nudge", Math.min(0, innerWidth - left - editor.getBoundingClientRect().width - 10) + "px");
    }
    window.addEventListener("resize", positionCard);
    button2.onclick = () => {
      if (!editor.hidden) {
        close();
        return;
      }
      editor.hidden = false;
      button2.setAttribute("aria-expanded", "true");
      positionCard();
      input.focus({ preventScroll: true });
    };
    input.oninput = () => set(input.value);
    input.ondblclick = () => set(100);
    for (const b of rates) b.onclick = () => set(b.dataset.rate);
    for (const b of group.querySelectorAll("[data-step]")) b.onclick = () => set(+input.value + +b.dataset.step);
    document.addEventListener("pointerdown", (e) => {
      if (!group.contains(e.target)) close();
    });
    group.addEventListener("focusout", (e) => {
      if (e.relatedTarget && !group.contains(e.relatedTarget)) close();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !editor.hidden) {
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
        button2.focus();
      }
    }, true);
    show(100);
    return { show, close };
  }

  // src/monitor-route.js
  function monitorRoute(ctx2, meter2, master2, amps2) {
    let rack, external;
    function clear() {
      meter2.disconnect();
      if (rack) {
        amps2.disconnect();
        for (const node2 of Object.values(rack)) node2.disconnect();
        rack = null;
      }
    }
    function route(direct) {
      if (external === direct) return;
      clear();
      if (direct) {
        meter2.connect(master2);
      } else {
        const filter = ctx2.createBiquadFilter(), echo = ctx2.createDelay(1);
        const feedback = ctx2.createGain(), wet = ctx2.createGain(), limiter = ctx2.createWaveShaper();
        rack = { filter, echo, feedback, wet, limiter };
        filter.type = "lowpass";
        filter.Q.value = -3;
        feedback.gain.value = 0.28;
        wet.gain.value = 0;
        const curve = new Float32Array(4097);
        for (let i = 0; i < curve.length; i++) {
          const v = i / 2048 - 1;
          curve[i] = Math.abs(v) < 0.8 ? v : Math.sign(v) * (0.8 + 0.18 * Math.tanh((Math.abs(v) - 0.8) / 0.18));
        }
        limiter.curve = curve;
        limiter.oversample = "none";
        amps2.connect(ctx2, meter2, filter);
        filter.connect(limiter);
        filter.connect(echo);
        echo.connect(feedback);
        feedback.connect(echo);
        echo.connect(wet);
        wet.connect(limiter);
        limiter.connect(master2);
      }
      external = direct;
    }
    function apply($2) {
      const now = ctx2.currentTime;
      route($2("externalRig").checked);
      master2.gain.setTargetAtTime($2("monitor").checked ? +$2("output").value / 100 : 0, now, 0.015);
      if (external) return;
      amps2.apply();
      const { filter, echo, wet } = rack;
      const brightness = +$2("tone").value;
      filter.frequency.setTargetAtTime(Math.min(ctx2.sampleRate * 0.47, brightness <= 55 ? 1e3 * 15 ** (brightness / 55) : 15e3 + (brightness - 55) * 160), now, 0.02);
      echo.delayTime.setTargetAtTime(+$2("delay").value / 1e3, now, 0.04);
      wet.gain.setTargetAtTime(+$2("echo").value / 100, now, 0.02);
    }
    return { apply, disconnect: clear };
  }

  // src/song-data.js
  function mountSongData() {
    let loaded = null;
    const button2 = document.createElement("button");
    button2.className = "quiet";
    button2.id = "showSongData";
    button2.textContent = "Song data";
    button2.disabled = true;
    document.querySelector(".highway-toolbar").append(button2);
    const dialog = document.createElement("dialog");
    dialog.className = "song-data-dialog";
    const title2 = document.createElement("h2");
    title2.textContent = "Song data";
    const summary = document.createElement("p"), coverage = document.createElement("p"), warnings = document.createElement("p");
    coverage.textContent = "The highway uses the chart\u2019s timing, notes, techniques, hand shapes, anchors, capo and scroll density. Practice mode uses the available difficulty levels to prioritize notes. Song presets control the amp and effects. Export retains all levels, lyrics, events and additional metadata.";
    const original = document.createElement("button");
    original.textContent = "Download original PSARC";
    const decoded = document.createElement("button");
    decoded.textContent = "Export decoded song data";
    decoded.className = "secondary";
    const close = document.createElement("button");
    close.className = "close";
    close.textContent = "\xD7";
    close.setAttribute("aria-label", "Close song data");
    close.onclick = () => dialog.close();
    dialog.append(close, title2, summary, coverage, warnings, original, decoded);
    document.querySelector(".player-panel").append(dialog);
    const save = (blob, name) => {
      const url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
    };
    original.onclick = () => save(loaded.file, loaded.file.name);
    decoded.onclick = () => save(new Blob([JSON.stringify({ file: loaded.file.name, source: loaded.source, warnings: loaded.warnings }, null, 2)], { type: "application/json" }), loaded.file.name.replace(/\.psarc$/i, "") + "-song-data.json");
    button2.onclick = () => {
      const s = loaded.source;
      summary.textContent = `${loaded.file.name}: ${s.members.length} archive members, ${s.manifests.length} JSON documents, ${Object.keys(s.charts).length} decoded charts. The original archive is retained unchanged in this browser session, including assets and unrecognized data.`;
      warnings.textContent = loaded.warnings.length ? "Import warnings: " + loaded.warnings.join(" \xB7 ") : "All discovered JSON documents and SNG charts decoded successfully.";
      dialog.showModal();
    };
    return (file, song) => {
      loaded = { file, source: song.source, warnings: song.warnings };
      button2.disabled = false;
    };
  }

  // src/note-spacing.js
  function authoredDensity(values) {
    if (!Array.isArray(values)) return null;
    for (let i = values.length - 1; i >= 0; i--) if (typeof values[i] === "number" && Number.isFinite(values[i]) && values[i] >= 0.5 && values[i] <= 5) return values[i];
    return null;
  }
  var defaultSpeed = (density) => 40.3 / (density ?? 1.3);
  function spacingRange(density) {
    const value = Math.round(defaultSpeed(density) * 10 + 1e-9) / 100;
    return { min: Math.min(0.5, value), max: Math.max(5.7, value), value, density };
  }
  function noteSpacing(song, mode = "song") {
    const density = authoredDensity(song.dynamicVisualDensity);
    const { min, max } = spacingRange(density);
    const speed = mode === "song" ? defaultSpeed(density) : 10 * Math.max(min, Math.min(max, Number(mode) || 3.1));
    return { speed, horizon: 80 / speed, density, authored: mode === "song" && density !== null };
  }

  // src/spacing-control.js
  var format2 = (value) => value.toFixed(2) + "\xD7";
  function mountSpacing($2, apply) {
    const slider = $2("noteSpacing"), marker = $2("spacingMarker"), reset = $2("spacingReset"), out = $2("spacingValue");
    let chart2, range;
    function setValue() {
      const value = slider.valueAsNumber;
      const atDefault = value === range.value;
      out.value = format2(value);
      slider.setAttribute("aria-valuetext", out.value + (atDefault ? " (default)" : ""));
      reset.classList.toggle("at-default", atDefault);
      apply(atDefault ? "song" : value);
    }
    function sync(next, density) {
      if (chart2 === next && range?.density === density) return;
      chart2 = next;
      range = spacingRange(density);
      const { min, max, value } = range;
      slider.min = min;
      slider.max = max;
      slider.value = value;
      const percent2 = (value - min) / (max - min);
      marker.style.left = "calc(" + percent2 * 100 + "% + " + (1 - 2 * percent2) * 7 + "px)";
      const description = (density == null ? "Fallback default" : "Song default") + " \xB7 " + format2(value);
      reset.title = reset.ariaLabel = "Reset note spacing to " + description.toLowerCase();
      slider.title = description + " \xB7 " + format2(min) + " to " + format2(max);
      marker.title = description;
      setValue();
    }
    slider.oninput = setValue;
    reset.onclick = () => {
      slider.value = range.value;
      setValue();
    };
    slider.ondblclick = reset.onclick;
    return sync;
  }

  // src/technique-graphics.js
  function drawTechnique(ctx2, kind, color = "#16b7ff") {
    const path2 = (points, fill = false, stroke = "#fff", width = 9) => {
      ctx2.beginPath();
      points.forEach(([x, y], i) => i ? ctx2.lineTo(x, y) : ctx2.moveTo(x, y));
      ctx2.lineJoin = "round";
      ctx2.lineCap = "round";
      ctx2.strokeStyle = stroke;
      ctx2.lineWidth = width;
      if (fill) {
        ctx2.closePath();
        ctx2.fillStyle = stroke;
        ctx2.fill();
      } else ctx2.stroke();
    };
    if (kind === "hammer" || kind === "pull") {
      const a = kind === "hammer" ? 24 : 76;
      const pts = [[25, a], [75, a], [50, 100 - a]];
      path2([...pts, pts[0]], false, "#140e20", 9);
      path2([...pts, pts[0]], false, color, 5);
      path2(pts, true);
    }
    if (kind === "palmMute" || kind === "fretMute") {
      const c = kind === "fretMute" ? "#fff" : color;
      path2([[18, 25], [82, 75]], false, "#090b10", 19);
      path2([[18, 75], [82, 25]], false, "#090b10", 19);
      path2([[18, 25], [82, 75]], false, c, 8);
      path2([[18, 75], [82, 25]], false, c, 8);
    }
    if (kind === "harmonic" || kind === "pinch") {
      ctx2.strokeStyle = kind === "harmonic" ? "#fff" : color;
      ctx2.lineWidth = 7;
      ctx2.beginPath();
      ctx2.ellipse(50, 50, 27, 30, 0, 0, Math.PI * 2);
      ctx2.stroke();
      ctx2.beginPath();
      ctx2.ellipse(50, 50, 11, 13, 0, 0, Math.PI * 2);
      ctx2.stroke();
    }
    if (kind === "tap") {
      path2([[15, 25], [50, 75], [85, 25]], false, "#090b10", 19);
      path2([[15, 25], [50, 75], [85, 25]], false, color, 8);
    }
    if (kind === "slap") {
      path2([[12, 42], [44, 68], [87, 30]], false, "#090b10", 19);
      path2([[12, 42], [44, 68], [87, 30]], false, color, 8);
    }
    if (kind === "pop") {
      path2([[12, 66], [50, 31], [87, 66]], false, "#090b10", 19);
      path2([[12, 66], [50, 31], [87, 66]], false, color, 8);
    }
  }

  // src/notation-guide.js
  function mountNotationGuide() {
    const dialog = document.createElement("dialog");
    dialog.id = "notationDialog";
    dialog.innerHTML = '<button class="close" aria-label="Close notation guide">\xD7</button><div class="eyebrow">READ THE HIGHWAY</div><h2>Every mark has a meaning.</h2><div class="notation-grid"></div><p>Slides follow a curved path to the destination fret. Unpitched slides taper away. Bends rise or fall from the string; chevrons show their size. Wavy tails mean vibrato; zigzag tails mean tremolo picking. These cues can combine.</p><p>An empty teal chord panel repeats the previous chord. Its crossed version means mute the strum; white crosses indicate fret-hand muting. Purple ghost shapes show arpeggio fingering. Bright outer borders mark accents.</p><p>A silver clamp marks the capo fret. Play open strings against the capo. On-time hits flash. A correct note played a little behind the beat shows \u201Clate\u201D and still counts as a hit. Wrong or unplayed notes show \u201Cmiss\u201D. Chords get partial credit. Technique symbols guide your playing, but execution of each technique is not graded.</p>';
    const items = [["hammer", "Hammer-on"], ["pull", "Pull-off"], ["palmMute", "Palm mute"], ["fretMute", "Fret-hand mute"], ["harmonic", "Natural harmonic"], ["pinch", "Pinch harmonic"], ["tap", "Tap"], ["slap", "Slap"], ["pop", "Pop"]];
    for (const [kind, label3] of items) {
      const item = document.createElement("div"), c = document.createElement("canvas");
      c.width = c.height = 100;
      c.setAttribute("aria-hidden", "true");
      drawTechnique(c.getContext("2d"), kind);
      const name = document.createElement("span");
      name.textContent = label3;
      item.append(c, name);
      dialog.querySelector(".notation-grid").append(item);
    }
    document.querySelector(".player-panel").append(dialog);
    dialog.querySelector(".close").onclick = () => dialog.close();
    document.getElementById("notationGuide").onclick = () => dialog.showModal();
  }

  // node_modules/.pnpm/three@0.180.0/node_modules/three/build/three.core.js
  var REVISION = "180";
  var NeverDepth = 0;
  var AlwaysDepth = 1;
  var LessDepth = 2;
  var LessEqualDepth = 3;
  var EqualDepth = 4;
  var GreaterEqualDepth = 5;
  var GreaterDepth = 6;
  var NotEqualDepth = 7;
  var UVMapping = 300;
  var RepeatWrapping = 1e3;
  var ClampToEdgeWrapping = 1001;
  var MirroredRepeatWrapping = 1002;
  var LinearFilter = 1006;
  var LinearMipmapLinearFilter = 1008;
  var UnsignedByteType = 1009;
  var RGBAFormat = 1023;
  var InterpolateDiscrete = 2300;
  var InterpolateLinear = 2301;
  var InterpolateSmooth = 2302;
  var ZeroCurvatureEnding = 2400;
  var ZeroSlopeEnding = 2401;
  var WrapAroundEnding = 2402;
  var NoColorSpace = "";
  var SRGBColorSpace = "srgb";
  var LinearSRGBColorSpace = "srgb-linear";
  var LinearTransfer = "linear";
  var SRGBTransfer = "srgb";
  var WebGLCoordinateSystem = 2e3;
  var WebGPUCoordinateSystem = 2001;
  var EventDispatcher = class {
    /**
     * Adds the given event listener to the given event type.
     *
     * @param {string} type - The type of event to listen to.
     * @param {Function} listener - The function that gets called when the event is fired.
     */
    addEventListener(type, listener) {
      if (this._listeners === void 0) this._listeners = {};
      const listeners = this._listeners;
      if (listeners[type] === void 0) {
        listeners[type] = [];
      }
      if (listeners[type].indexOf(listener) === -1) {
        listeners[type].push(listener);
      }
    }
    /**
     * Returns `true` if the given event listener has been added to the given event type.
     *
     * @param {string} type - The type of event.
     * @param {Function} listener - The listener to check.
     * @return {boolean} Whether the given event listener has been added to the given event type.
     */
    hasEventListener(type, listener) {
      const listeners = this._listeners;
      if (listeners === void 0) return false;
      return listeners[type] !== void 0 && listeners[type].indexOf(listener) !== -1;
    }
    /**
     * Removes the given event listener from the given event type.
     *
     * @param {string} type - The type of event.
     * @param {Function} listener - The listener to remove.
     */
    removeEventListener(type, listener) {
      const listeners = this._listeners;
      if (listeners === void 0) return;
      const listenerArray = listeners[type];
      if (listenerArray !== void 0) {
        const index = listenerArray.indexOf(listener);
        if (index !== -1) {
          listenerArray.splice(index, 1);
        }
      }
    }
    /**
     * Dispatches an event object.
     *
     * @param {Object} event - The event that gets fired.
     */
    dispatchEvent(event) {
      const listeners = this._listeners;
      if (listeners === void 0) return;
      const listenerArray = listeners[event.type];
      if (listenerArray !== void 0) {
        event.target = this;
        const array = listenerArray.slice(0);
        for (let i = 0, l = array.length; i < l; i++) {
          array[i].call(this, event);
        }
        event.target = null;
      }
    }
  };
  var _lut = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "0a", "0b", "0c", "0d", "0e", "0f", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "1a", "1b", "1c", "1d", "1e", "1f", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "2a", "2b", "2c", "2d", "2e", "2f", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "3a", "3b", "3c", "3d", "3e", "3f", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "4a", "4b", "4c", "4d", "4e", "4f", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "5a", "5b", "5c", "5d", "5e", "5f", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "6a", "6b", "6c", "6d", "6e", "6f", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "7a", "7b", "7c", "7d", "7e", "7f", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "8a", "8b", "8c", "8d", "8e", "8f", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "9a", "9b", "9c", "9d", "9e", "9f", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "aa", "ab", "ac", "ad", "ae", "af", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "ba", "bb", "bc", "bd", "be", "bf", "c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "ca", "cb", "cc", "cd", "ce", "cf", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "da", "db", "dc", "dd", "de", "df", "e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "ea", "eb", "ec", "ed", "ee", "ef", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "fa", "fb", "fc", "fd", "fe", "ff"];
  var _seed = 1234567;
  var DEG2RAD = Math.PI / 180;
  var RAD2DEG = 180 / Math.PI;
  function generateUUID() {
    const d0 = Math.random() * 4294967295 | 0;
    const d1 = Math.random() * 4294967295 | 0;
    const d2 = Math.random() * 4294967295 | 0;
    const d3 = Math.random() * 4294967295 | 0;
    const uuid = _lut[d0 & 255] + _lut[d0 >> 8 & 255] + _lut[d0 >> 16 & 255] + _lut[d0 >> 24 & 255] + "-" + _lut[d1 & 255] + _lut[d1 >> 8 & 255] + "-" + _lut[d1 >> 16 & 15 | 64] + _lut[d1 >> 24 & 255] + "-" + _lut[d2 & 63 | 128] + _lut[d2 >> 8 & 255] + "-" + _lut[d2 >> 16 & 255] + _lut[d2 >> 24 & 255] + _lut[d3 & 255] + _lut[d3 >> 8 & 255] + _lut[d3 >> 16 & 255] + _lut[d3 >> 24 & 255];
    return uuid.toLowerCase();
  }
  function clamp4(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }
  function euclideanModulo(n, m) {
    return (n % m + m) % m;
  }
  function mapLinear(x, a1, a2, b1, b2) {
    return b1 + (x - a1) * (b2 - b1) / (a2 - a1);
  }
  function inverseLerp(x, y, value) {
    if (x !== y) {
      return (value - x) / (y - x);
    } else {
      return 0;
    }
  }
  function lerp(x, y, t) {
    return (1 - t) * x + t * y;
  }
  function damp(x, y, lambda, dt) {
    return lerp(x, y, 1 - Math.exp(-lambda * dt));
  }
  function pingpong(x, length = 1) {
    return length - Math.abs(euclideanModulo(x, length * 2) - length);
  }
  function smoothstep(x, min, max) {
    if (x <= min) return 0;
    if (x >= max) return 1;
    x = (x - min) / (max - min);
    return x * x * (3 - 2 * x);
  }
  function smootherstep(x, min, max) {
    if (x <= min) return 0;
    if (x >= max) return 1;
    x = (x - min) / (max - min);
    return x * x * x * (x * (x * 6 - 15) + 10);
  }
  function randInt(low, high) {
    return low + Math.floor(Math.random() * (high - low + 1));
  }
  function randFloat(low, high) {
    return low + Math.random() * (high - low);
  }
  function randFloatSpread(range) {
    return range * (0.5 - Math.random());
  }
  function seededRandom(s) {
    if (s !== void 0) _seed = s;
    let t = _seed += 1831565813;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  function degToRad(degrees) {
    return degrees * DEG2RAD;
  }
  function radToDeg(radians) {
    return radians * RAD2DEG;
  }
  function isPowerOfTwo(value) {
    return (value & value - 1) === 0 && value !== 0;
  }
  function ceilPowerOfTwo(value) {
    return Math.pow(2, Math.ceil(Math.log(value) / Math.LN2));
  }
  function floorPowerOfTwo(value) {
    return Math.pow(2, Math.floor(Math.log(value) / Math.LN2));
  }
  function setQuaternionFromProperEuler(q, a, b, c, order) {
    const cos = Math.cos;
    const sin = Math.sin;
    const c2 = cos(b / 2);
    const s2 = sin(b / 2);
    const c13 = cos((a + c) / 2);
    const s13 = sin((a + c) / 2);
    const c1_3 = cos((a - c) / 2);
    const s1_3 = sin((a - c) / 2);
    const c3_1 = cos((c - a) / 2);
    const s3_1 = sin((c - a) / 2);
    switch (order) {
      case "XYX":
        q.set(c2 * s13, s2 * c1_3, s2 * s1_3, c2 * c13);
        break;
      case "YZY":
        q.set(s2 * s1_3, c2 * s13, s2 * c1_3, c2 * c13);
        break;
      case "ZXZ":
        q.set(s2 * c1_3, s2 * s1_3, c2 * s13, c2 * c13);
        break;
      case "XZX":
        q.set(c2 * s13, s2 * s3_1, s2 * c3_1, c2 * c13);
        break;
      case "YXY":
        q.set(s2 * c3_1, c2 * s13, s2 * s3_1, c2 * c13);
        break;
      case "ZYZ":
        q.set(s2 * s3_1, s2 * c3_1, c2 * s13, c2 * c13);
        break;
      default:
        console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: " + order);
    }
  }
  function denormalize(value, array) {
    switch (array.constructor) {
      case Float32Array:
        return value;
      case Uint32Array:
        return value / 4294967295;
      case Uint16Array:
        return value / 65535;
      case Uint8Array:
        return value / 255;
      case Int32Array:
        return Math.max(value / 2147483647, -1);
      case Int16Array:
        return Math.max(value / 32767, -1);
      case Int8Array:
        return Math.max(value / 127, -1);
      default:
        throw new Error("Invalid component type.");
    }
  }
  function normalize(value, array) {
    switch (array.constructor) {
      case Float32Array:
        return value;
      case Uint32Array:
        return Math.round(value * 4294967295);
      case Uint16Array:
        return Math.round(value * 65535);
      case Uint8Array:
        return Math.round(value * 255);
      case Int32Array:
        return Math.round(value * 2147483647);
      case Int16Array:
        return Math.round(value * 32767);
      case Int8Array:
        return Math.round(value * 127);
      default:
        throw new Error("Invalid component type.");
    }
  }
  var MathUtils = {
    DEG2RAD,
    RAD2DEG,
    /**
     * Generate a [UUID]{@link https://en.wikipedia.org/wiki/Universally_unique_identifier}
     * (universally unique identifier).
     *
     * @static
     * @method
     * @return {string} The UUID.
     */
    generateUUID,
    /**
     * Clamps the given value between min and max.
     *
     * @static
     * @method
     * @param {number} value - The value to clamp.
     * @param {number} min - The min value.
     * @param {number} max - The max value.
     * @return {number} The clamped value.
     */
    clamp: clamp4,
    /**
     * Computes the Euclidean modulo of the given parameters that
     * is `( ( n % m ) + m ) % m`.
     *
     * @static
     * @method
     * @param {number} n - The first parameter.
     * @param {number} m - The second parameter.
     * @return {number} The Euclidean modulo.
     */
    euclideanModulo,
    /**
     * Performs a linear mapping from range `<a1, a2>` to range `<b1, b2>`
     * for the given value.
     *
     * @static
     * @method
     * @param {number} x - The value to be mapped.
     * @param {number} a1 - Minimum value for range A.
     * @param {number} a2 - Maximum value for range A.
     * @param {number} b1 - Minimum value for range B.
     * @param {number} b2 - Maximum value for range B.
     * @return {number} The mapped value.
     */
    mapLinear,
    /**
     * Returns the percentage in the closed interval `[0, 1]` of the given value
     * between the start and end point.
     *
     * @static
     * @method
     * @param {number} x - The start point
     * @param {number} y - The end point.
     * @param {number} value - A value between start and end.
     * @return {number} The interpolation factor.
     */
    inverseLerp,
    /**
     * Returns a value linearly interpolated from two known points based on the given interval -
     * `t = 0` will return `x` and `t = 1` will return `y`.
     *
     * @static
     * @method
     * @param {number} x - The start point
     * @param {number} y - The end point.
     * @param {number} t - The interpolation factor in the closed interval `[0, 1]`.
     * @return {number} The interpolated value.
     */
    lerp,
    /**
     * Smoothly interpolate a number from `x` to `y` in  a spring-like manner using a delta
     * time to maintain frame rate independent movement. For details, see
     * [Frame rate independent damping using lerp]{@link http://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/}.
     *
     * @static
     * @method
     * @param {number} x - The current point.
     * @param {number} y - The target point.
     * @param {number} lambda - A higher lambda value will make the movement more sudden,
     * and a lower value will make the movement more gradual.
     * @param {number} dt - Delta time in seconds.
     * @return {number} The interpolated value.
     */
    damp,
    /**
     * Returns a value that alternates between `0` and the given `length` parameter.
     *
     * @static
     * @method
     * @param {number} x - The value to pingpong.
     * @param {number} [length=1] - The positive value the function will pingpong to.
     * @return {number} The alternated value.
     */
    pingpong,
    /**
     * Returns a value in the range `[0,1]` that represents the percentage that `x` has
     * moved between `min` and `max`, but smoothed or slowed down the closer `x` is to
     * the `min` and `max`.
     *
     * See [Smoothstep]{@link http://en.wikipedia.org/wiki/Smoothstep} for more details.
     *
     * @static
     * @method
     * @param {number} x - The value to evaluate based on its position between min and max.
     * @param {number} min - The min value. Any x value below min will be `0`.
     * @param {number} max - The max value. Any x value above max will be `1`.
     * @return {number} The alternated value.
     */
    smoothstep,
    /**
     * A [variation on smoothstep]{@link https://en.wikipedia.org/wiki/Smoothstep#Variations}
     * that has zero 1st and 2nd order derivatives at x=0 and x=1.
     *
     * @static
     * @method
     * @param {number} x - The value to evaluate based on its position between min and max.
     * @param {number} min - The min value. Any x value below min will be `0`.
     * @param {number} max - The max value. Any x value above max will be `1`.
     * @return {number} The alternated value.
     */
    smootherstep,
    /**
     * Returns a random integer from `<low, high>` interval.
     *
     * @static
     * @method
     * @param {number} low - The lower value boundary.
     * @param {number} high - The upper value boundary
     * @return {number} A random integer.
     */
    randInt,
    /**
     * Returns a random float from `<low, high>` interval.
     *
     * @static
     * @method
     * @param {number} low - The lower value boundary.
     * @param {number} high - The upper value boundary
     * @return {number} A random float.
     */
    randFloat,
    /**
     * Returns a random integer from `<-range/2, range/2>` interval.
     *
     * @static
     * @method
     * @param {number} range - Defines the value range.
     * @return {number} A random float.
     */
    randFloatSpread,
    /**
     * Returns a deterministic pseudo-random float in the interval `[0, 1]`.
     *
     * @static
     * @method
     * @param {number} [s] - The integer seed.
     * @return {number} A random float.
     */
    seededRandom,
    /**
     * Converts degrees to radians.
     *
     * @static
     * @method
     * @param {number} degrees - A value in degrees.
     * @return {number} The converted value in radians.
     */
    degToRad,
    /**
     * Converts radians to degrees.
     *
     * @static
     * @method
     * @param {number} radians - A value in radians.
     * @return {number} The converted value in degrees.
     */
    radToDeg,
    /**
     * Returns `true` if the given number is a power of two.
     *
     * @static
     * @method
     * @param {number} value - The value to check.
     * @return {boolean} Whether the given number is a power of two or not.
     */
    isPowerOfTwo,
    /**
     * Returns the smallest power of two that is greater than or equal to the given number.
     *
     * @static
     * @method
     * @param {number} value - The value to find a POT for.
     * @return {number} The smallest power of two that is greater than or equal to the given number.
     */
    ceilPowerOfTwo,
    /**
     * Returns the largest power of two that is less than or equal to the given number.
     *
     * @static
     * @method
     * @param {number} value - The value to find a POT for.
     * @return {number} The largest power of two that is less than or equal to the given number.
     */
    floorPowerOfTwo,
    /**
     * Sets the given quaternion from the [Intrinsic Proper Euler Angles]{@link https://en.wikipedia.org/wiki/Euler_angles}
     * defined by the given angles and order.
     *
     * Rotations are applied to the axes in the order specified by order:
     * rotation by angle `a` is applied first, then by angle `b`, then by angle `c`.
     *
     * @static
     * @method
     * @param {Quaternion} q - The quaternion to set.
     * @param {number} a - The rotation applied to the first axis, in radians.
     * @param {number} b - The rotation applied to the second axis, in radians.
     * @param {number} c - The rotation applied to the third axis, in radians.
     * @param {('XYX'|'XZX'|'YXY'|'YZY'|'ZXZ'|'ZYZ')} order - A string specifying the axes order.
     */
    setQuaternionFromProperEuler,
    /**
     * Normalizes the given value according to the given typed array.
     *
     * @static
     * @method
     * @param {number} value - The float value in the range `[0,1]` to normalize.
     * @param {TypedArray} array - The typed array that defines the data type of the value.
     * @return {number} The normalize value.
     */
    normalize,
    /**
     * Denormalizes the given value according to the given typed array.
     *
     * @static
     * @method
     * @param {number} value - The value to denormalize.
     * @param {TypedArray} array - The typed array that defines the data type of the value.
     * @return {number} The denormalize (float) value in the range `[0,1]`.
     */
    denormalize
  };
  var Vector2 = class _Vector2 {
    /**
     * Constructs a new 2D vector.
     *
     * @param {number} [x=0] - The x value of this vector.
     * @param {number} [y=0] - The y value of this vector.
     */
    constructor(x = 0, y = 0) {
      _Vector2.prototype.isVector2 = true;
      this.x = x;
      this.y = y;
    }
    /**
     * Alias for {@link Vector2#x}.
     *
     * @type {number}
     */
    get width() {
      return this.x;
    }
    set width(value) {
      this.x = value;
    }
    /**
     * Alias for {@link Vector2#y}.
     *
     * @type {number}
     */
    get height() {
      return this.y;
    }
    set height(value) {
      this.y = value;
    }
    /**
     * Sets the vector components.
     *
     * @param {number} x - The value of the x component.
     * @param {number} y - The value of the y component.
     * @return {Vector2} A reference to this vector.
     */
    set(x, y) {
      this.x = x;
      this.y = y;
      return this;
    }
    /**
     * Sets the vector components to the same value.
     *
     * @param {number} scalar - The value to set for all vector components.
     * @return {Vector2} A reference to this vector.
     */
    setScalar(scalar) {
      this.x = scalar;
      this.y = scalar;
      return this;
    }
    /**
     * Sets the vector's x component to the given value
     *
     * @param {number} x - The value to set.
     * @return {Vector2} A reference to this vector.
     */
    setX(x) {
      this.x = x;
      return this;
    }
    /**
     * Sets the vector's y component to the given value
     *
     * @param {number} y - The value to set.
     * @return {Vector2} A reference to this vector.
     */
    setY(y) {
      this.y = y;
      return this;
    }
    /**
     * Allows to set a vector component with an index.
     *
     * @param {number} index - The component index. `0` equals to x, `1` equals to y.
     * @param {number} value - The value to set.
     * @return {Vector2} A reference to this vector.
     */
    setComponent(index, value) {
      switch (index) {
        case 0:
          this.x = value;
          break;
        case 1:
          this.y = value;
          break;
        default:
          throw new Error("index is out of range: " + index);
      }
      return this;
    }
    /**
     * Returns the value of the vector component which matches the given index.
     *
     * @param {number} index - The component index. `0` equals to x, `1` equals to y.
     * @return {number} A vector component value.
     */
    getComponent(index) {
      switch (index) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        default:
          throw new Error("index is out of range: " + index);
      }
    }
    /**
     * Returns a new vector with copied values from this instance.
     *
     * @return {Vector2} A clone of this instance.
     */
    clone() {
      return new this.constructor(this.x, this.y);
    }
    /**
     * Copies the values of the given vector to this instance.
     *
     * @param {Vector2} v - The vector to copy.
     * @return {Vector2} A reference to this vector.
     */
    copy(v) {
      this.x = v.x;
      this.y = v.y;
      return this;
    }
    /**
     * Adds the given vector to this instance.
     *
     * @param {Vector2} v - The vector to add.
     * @return {Vector2} A reference to this vector.
     */
    add(v) {
      this.x += v.x;
      this.y += v.y;
      return this;
    }
    /**
     * Adds the given scalar value to all components of this instance.
     *
     * @param {number} s - The scalar to add.
     * @return {Vector2} A reference to this vector.
     */
    addScalar(s) {
      this.x += s;
      this.y += s;
      return this;
    }
    /**
     * Adds the given vectors and stores the result in this instance.
     *
     * @param {Vector2} a - The first vector.
     * @param {Vector2} b - The second vector.
     * @return {Vector2} A reference to this vector.
     */
    addVectors(a, b) {
      this.x = a.x + b.x;
      this.y = a.y + b.y;
      return this;
    }
    /**
     * Adds the given vector scaled by the given factor to this instance.
     *
     * @param {Vector2} v - The vector.
     * @param {number} s - The factor that scales `v`.
     * @return {Vector2} A reference to this vector.
     */
    addScaledVector(v, s) {
      this.x += v.x * s;
      this.y += v.y * s;
      return this;
    }
    /**
     * Subtracts the given vector from this instance.
     *
     * @param {Vector2} v - The vector to subtract.
     * @return {Vector2} A reference to this vector.
     */
    sub(v) {
      this.x -= v.x;
      this.y -= v.y;
      return this;
    }
    /**
     * Subtracts the given scalar value from all components of this instance.
     *
     * @param {number} s - The scalar to subtract.
     * @return {Vector2} A reference to this vector.
     */
    subScalar(s) {
      this.x -= s;
      this.y -= s;
      return this;
    }
    /**
     * Subtracts the given vectors and stores the result in this instance.
     *
     * @param {Vector2} a - The first vector.
     * @param {Vector2} b - The second vector.
     * @return {Vector2} A reference to this vector.
     */
    subVectors(a, b) {
      this.x = a.x - b.x;
      this.y = a.y - b.y;
      return this;
    }
    /**
     * Multiplies the given vector with this instance.
     *
     * @param {Vector2} v - The vector to multiply.
     * @return {Vector2} A reference to this vector.
     */
    multiply(v) {
      this.x *= v.x;
      this.y *= v.y;
      return this;
    }
    /**
     * Multiplies the given scalar value with all components of this instance.
     *
     * @param {number} scalar - The scalar to multiply.
     * @return {Vector2} A reference to this vector.
     */
    multiplyScalar(scalar) {
      this.x *= scalar;
      this.y *= scalar;
      return this;
    }
    /**
     * Divides this instance by the given vector.
     *
     * @param {Vector2} v - The vector to divide.
     * @return {Vector2} A reference to this vector.
     */
    divide(v) {
      this.x /= v.x;
      this.y /= v.y;
      return this;
    }
    /**
     * Divides this vector by the given scalar.
     *
     * @param {number} scalar - The scalar to divide.
     * @return {Vector2} A reference to this vector.
     */
    divideScalar(scalar) {
      return this.multiplyScalar(1 / scalar);
    }
    /**
     * Multiplies this vector (with an implicit 1 as the 3rd component) by
     * the given 3x3 matrix.
     *
     * @param {Matrix3} m - The matrix to apply.
     * @return {Vector2} A reference to this vector.
     */
    applyMatrix3(m) {
      const x = this.x, y = this.y;
      const e = m.elements;
      this.x = e[0] * x + e[3] * y + e[6];
      this.y = e[1] * x + e[4] * y + e[7];
      return this;
    }
    /**
     * If this vector's x or y value is greater than the given vector's x or y
     * value, replace that value with the corresponding min value.
     *
     * @param {Vector2} v - The vector.
     * @return {Vector2} A reference to this vector.
     */
    min(v) {
      this.x = Math.min(this.x, v.x);
      this.y = Math.min(this.y, v.y);
      return this;
    }
    /**
     * If this vector's x or y value is less than the given vector's x or y
     * value, replace that value with the corresponding max value.
     *
     * @param {Vector2} v - The vector.
     * @return {Vector2} A reference to this vector.
     */
    max(v) {
      this.x = Math.max(this.x, v.x);
      this.y = Math.max(this.y, v.y);
      return this;
    }
    /**
     * If this vector's x or y value is greater than the max vector's x or y
     * value, it is replaced by the corresponding value.
     * If this vector's x or y value is less than the min vector's x or y value,
     * it is replaced by the corresponding value.
     *
     * @param {Vector2} min - The minimum x and y values.
     * @param {Vector2} max - The maximum x and y values in the desired range.
     * @return {Vector2} A reference to this vector.
     */
    clamp(min, max) {
      this.x = clamp4(this.x, min.x, max.x);
      this.y = clamp4(this.y, min.y, max.y);
      return this;
    }
    /**
     * If this vector's x or y values are greater than the max value, they are
     * replaced by the max value.
     * If this vector's x or y values are less than the min value, they are
     * replaced by the min value.
     *
     * @param {number} minVal - The minimum value the components will be clamped to.
     * @param {number} maxVal - The maximum value the components will be clamped to.
     * @return {Vector2} A reference to this vector.
     */
    clampScalar(minVal, maxVal) {
      this.x = clamp4(this.x, minVal, maxVal);
      this.y = clamp4(this.y, minVal, maxVal);
      return this;
    }
    /**
     * If this vector's length is greater than the max value, it is replaced by
     * the max value.
     * If this vector's length is less than the min value, it is replaced by the
     * min value.
     *
     * @param {number} min - The minimum value the vector length will be clamped to.
     * @param {number} max - The maximum value the vector length will be clamped to.
     * @return {Vector2} A reference to this vector.
     */
    clampLength(min, max) {
      const length = this.length();
      return this.divideScalar(length || 1).multiplyScalar(clamp4(length, min, max));
    }
    /**
     * The components of this vector are rounded down to the nearest integer value.
     *
     * @return {Vector2} A reference to this vector.
     */
    floor() {
      this.x = Math.floor(this.x);
      this.y = Math.floor(this.y);
      return this;
    }
    /**
     * The components of this vector are rounded up to the nearest integer value.
     *
     * @return {Vector2} A reference to this vector.
     */
    ceil() {
      this.x = Math.ceil(this.x);
      this.y = Math.ceil(this.y);
      return this;
    }
    /**
     * The components of this vector are rounded to the nearest integer value
     *
     * @return {Vector2} A reference to this vector.
     */
    round() {
      this.x = Math.round(this.x);
      this.y = Math.round(this.y);
      return this;
    }
    /**
     * The components of this vector are rounded towards zero (up if negative,
     * down if positive) to an integer value.
     *
     * @return {Vector2} A reference to this vector.
     */
    roundToZero() {
      this.x = Math.trunc(this.x);
      this.y = Math.trunc(this.y);
      return this;
    }
    /**
     * Inverts this vector - i.e. sets x = -x and y = -y.
     *
     * @return {Vector2} A reference to this vector.
     */
    negate() {
      this.x = -this.x;
      this.y = -this.y;
      return this;
    }
    /**
     * Calculates the dot product of the given vector with this instance.
     *
     * @param {Vector2} v - The vector to compute the dot product with.
     * @return {number} The result of the dot product.
     */
    dot(v) {
      return this.x * v.x + this.y * v.y;
    }
    /**
     * Calculates the cross product of the given vector with this instance.
     *
     * @param {Vector2} v - The vector to compute the cross product with.
     * @return {number} The result of the cross product.
     */
    cross(v) {
      return this.x * v.y - this.y * v.x;
    }
    /**
     * Computes the square of the Euclidean length (straight-line length) from
     * (0, 0) to (x, y). If you are comparing the lengths of vectors, you should
     * compare the length squared instead as it is slightly more efficient to calculate.
     *
     * @return {number} The square length of this vector.
     */
    lengthSq() {
      return this.x * this.x + this.y * this.y;
    }
    /**
     * Computes the  Euclidean length (straight-line length) from (0, 0) to (x, y).
     *
     * @return {number} The length of this vector.
     */
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    /**
     * Computes the Manhattan length of this vector.
     *
     * @return {number} The length of this vector.
     */
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y);
    }
    /**
     * Converts this vector to a unit vector - that is, sets it equal to a vector
     * with the same direction as this one, but with a vector length of `1`.
     *
     * @return {Vector2} A reference to this vector.
     */
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    /**
     * Computes the angle in radians of this vector with respect to the positive x-axis.
     *
     * @return {number} The angle in radians.
     */
    angle() {
      const angle = Math.atan2(-this.y, -this.x) + Math.PI;
      return angle;
    }
    /**
     * Returns the angle between the given vector and this instance in radians.
     *
     * @param {Vector2} v - The vector to compute the angle with.
     * @return {number} The angle in radians.
     */
    angleTo(v) {
      const denominator = Math.sqrt(this.lengthSq() * v.lengthSq());
      if (denominator === 0) return Math.PI / 2;
      const theta = this.dot(v) / denominator;
      return Math.acos(clamp4(theta, -1, 1));
    }
    /**
     * Computes the distance from the given vector to this instance.
     *
     * @param {Vector2} v - The vector to compute the distance to.
     * @return {number} The distance.
     */
    distanceTo(v) {
      return Math.sqrt(this.distanceToSquared(v));
    }
    /**
     * Computes the squared distance from the given vector to this instance.
     * If you are just comparing the distance with another distance, you should compare
     * the distance squared instead as it is slightly more efficient to calculate.
     *
     * @param {Vector2} v - The vector to compute the squared distance to.
     * @return {number} The squared distance.
     */
    distanceToSquared(v) {
      const dx = this.x - v.x, dy = this.y - v.y;
      return dx * dx + dy * dy;
    }
    /**
     * Computes the Manhattan distance from the given vector to this instance.
     *
     * @param {Vector2} v - The vector to compute the Manhattan distance to.
     * @return {number} The Manhattan distance.
     */
    manhattanDistanceTo(v) {
      return Math.abs(this.x - v.x) + Math.abs(this.y - v.y);
    }
    /**
     * Sets this vector to a vector with the same direction as this one, but
     * with the specified length.
     *
     * @param {number} length - The new length of this vector.
     * @return {Vector2} A reference to this vector.
     */
    setLength(length) {
      return this.normalize().multiplyScalar(length);
    }
    /**
     * Linearly interpolates between the given vector and this instance, where
     * alpha is the percent distance along the line - alpha = 0 will be this
     * vector, and alpha = 1 will be the given one.
     *
     * @param {Vector2} v - The vector to interpolate towards.
     * @param {number} alpha - The interpolation factor, typically in the closed interval `[0, 1]`.
     * @return {Vector2} A reference to this vector.
     */
    lerp(v, alpha) {
      this.x += (v.x - this.x) * alpha;
      this.y += (v.y - this.y) * alpha;
      return this;
    }
    /**
     * Linearly interpolates between the given vectors, where alpha is the percent
     * distance along the line - alpha = 0 will be first vector, and alpha = 1 will
     * be the second one. The result is stored in this instance.
     *
     * @param {Vector2} v1 - The first vector.
     * @param {Vector2} v2 - The second vector.
     * @param {number} alpha - The interpolation factor, typically in the closed interval `[0, 1]`.
     * @return {Vector2} A reference to this vector.
     */
    lerpVectors(v1, v2, alpha) {
      this.x = v1.x + (v2.x - v1.x) * alpha;
      this.y = v1.y + (v2.y - v1.y) * alpha;
      return this;
    }
    /**
     * Returns `true` if this vector is equal with the given one.
     *
     * @param {Vector2} v - The vector to test for equality.
     * @return {boolean} Whether this vector is equal with the given one.
     */
    equals(v) {
      return v.x === this.x && v.y === this.y;
    }
    /**
     * Sets this vector's x value to be `array[ offset ]` and y
     * value to be `array[ offset + 1 ]`.
     *
     * @param {Array<number>} array - An array holding the vector component values.
     * @param {number} [offset=0] - The offset into the array.
     * @return {Vector2} A reference to this vector.
     */
    fromArray(array, offset = 0) {
      this.x = array[offset];
      this.y = array[offset + 1];
      return this;
    }
    /**
     * Writes the components of this vector to the given array. If no array is provided,
     * the method returns a new instance.
     *
     * @param {Array<number>} [array=[]] - The target array holding the vector components.
     * @param {number} [offset=0] - Index of the first element in the array.
     * @return {Array<number>} The vector components.
     */
    toArray(array = [], offset = 0) {
      array[offset] = this.x;
      array[offset + 1] = this.y;
      return array;
    }
    /**
     * Sets the components of this vector from the given buffer attribute.
     *
     * @param {BufferAttribute} attribute - The buffer attribute holding vector data.
     * @param {number} index - The index into the attribute.
     * @return {Vector2} A reference to this vector.
     */
    fromBufferAttribute(attribute, index) {
      this.x = attribute.getX(index);
      this.y = attribute.getY(index);
      return this;
    }
    /**
     * Rotates this vector around the given center by the given angle.
     *
     * @param {Vector2} center - The point around which to rotate.
     * @param {number} angle - The angle to rotate, in radians.
     * @return {Vector2} A reference to this vector.
     */
    rotateAround(center, angle) {
      const c = Math.cos(angle), s = Math.sin(angle);
      const x = this.x - center.x;
      const y = this.y - center.y;
      this.x = x * c - y * s + center.x;
      this.y = x * s + y * c + center.y;
      return this;
    }
    /**
     * Sets each component of this vector to a pseudo-random value between `0` and
     * `1`, excluding `1`.
     *
     * @return {Vector2} A reference to this vector.
     */
    random() {
      this.x = Math.random();
      this.y = Math.random();
      return this;
    }
    *[Symbol.iterator]() {
      yield this.x;
      yield this.y;
    }
  };
  var Quaternion = class {
    /**
     * Constructs a new quaternion.
     *
     * @param {number} [x=0] - The x value of this quaternion.
     * @param {number} [y=0] - The y value of this quaternion.
     * @param {number} [z=0] - The z value of this quaternion.
     * @param {number} [w=1] - The w value of this quaternion.
     */
    constructor(x = 0, y = 0, z = 0, w = 1) {
      this.isQuaternion = true;
      this._x = x;
      this._y = y;
      this._z = z;
      this._w = w;
    }
    /**
     * Interpolates between two quaternions via SLERP. This implementation assumes the
     * quaternion data are managed  in flat arrays.
     *
     * @param {Array<number>} dst - The destination array.
     * @param {number} dstOffset - An offset into the destination array.
     * @param {Array<number>} src0 - The source array of the first quaternion.
     * @param {number} srcOffset0 - An offset into the first source array.
     * @param {Array<number>} src1 -  The source array of the second quaternion.
     * @param {number} srcOffset1 - An offset into the second source array.
     * @param {number} t - The interpolation factor in the range `[0,1]`.
     * @see {@link Quaternion#slerp}
     */
    static slerpFlat(dst, dstOffset, src0, srcOffset0, src1, srcOffset1, t) {
      let x0 = src0[srcOffset0 + 0], y0 = src0[srcOffset0 + 1], z0 = src0[srcOffset0 + 2], w0 = src0[srcOffset0 + 3];
      const x1 = src1[srcOffset1 + 0], y1 = src1[srcOffset1 + 1], z1 = src1[srcOffset1 + 2], w1 = src1[srcOffset1 + 3];
      if (t === 0) {
        dst[dstOffset + 0] = x0;
        dst[dstOffset + 1] = y0;
        dst[dstOffset + 2] = z0;
        dst[dstOffset + 3] = w0;
        return;
      }
      if (t === 1) {
        dst[dstOffset + 0] = x1;
        dst[dstOffset + 1] = y1;
        dst[dstOffset + 2] = z1;
        dst[dstOffset + 3] = w1;
        return;
      }
      if (w0 !== w1 || x0 !== x1 || y0 !== y1 || z0 !== z1) {
        let s = 1 - t;
        const cos = x0 * x1 + y0 * y1 + z0 * z1 + w0 * w1, dir = cos >= 0 ? 1 : -1, sqrSin = 1 - cos * cos;
        if (sqrSin > Number.EPSILON) {
          const sin = Math.sqrt(sqrSin), len = Math.atan2(sin, cos * dir);
          s = Math.sin(s * len) / sin;
          t = Math.sin(t * len) / sin;
        }
        const tDir = t * dir;
        x0 = x0 * s + x1 * tDir;
        y0 = y0 * s + y1 * tDir;
        z0 = z0 * s + z1 * tDir;
        w0 = w0 * s + w1 * tDir;
        if (s === 1 - t) {
          const f = 1 / Math.sqrt(x0 * x0 + y0 * y0 + z0 * z0 + w0 * w0);
          x0 *= f;
          y0 *= f;
          z0 *= f;
          w0 *= f;
        }
      }
      dst[dstOffset] = x0;
      dst[dstOffset + 1] = y0;
      dst[dstOffset + 2] = z0;
      dst[dstOffset + 3] = w0;
    }
    /**
     * Multiplies two quaternions. This implementation assumes the quaternion data are managed
     * in flat arrays.
     *
     * @param {Array<number>} dst - The destination array.
     * @param {number} dstOffset - An offset into the destination array.
     * @param {Array<number>} src0 - The source array of the first quaternion.
     * @param {number} srcOffset0 - An offset into the first source array.
     * @param {Array<number>} src1 -  The source array of the second quaternion.
     * @param {number} srcOffset1 - An offset into the second source array.
     * @return {Array<number>} The destination array.
     * @see {@link Quaternion#multiplyQuaternions}.
     */
    static multiplyQuaternionsFlat(dst, dstOffset, src0, srcOffset0, src1, srcOffset1) {
      const x0 = src0[srcOffset0];
      const y0 = src0[srcOffset0 + 1];
      const z0 = src0[srcOffset0 + 2];
      const w0 = src0[srcOffset0 + 3];
      const x1 = src1[srcOffset1];
      const y1 = src1[srcOffset1 + 1];
      const z1 = src1[srcOffset1 + 2];
      const w1 = src1[srcOffset1 + 3];
      dst[dstOffset] = x0 * w1 + w0 * x1 + y0 * z1 - z0 * y1;
      dst[dstOffset + 1] = y0 * w1 + w0 * y1 + z0 * x1 - x0 * z1;
      dst[dstOffset + 2] = z0 * w1 + w0 * z1 + x0 * y1 - y0 * x1;
      dst[dstOffset + 3] = w0 * w1 - x0 * x1 - y0 * y1 - z0 * z1;
      return dst;
    }
    /**
     * The x value of this quaternion.
     *
     * @type {number}
     * @default 0
     */
    get x() {
      return this._x;
    }
    set x(value) {
      this._x = value;
      this._onChangeCallback();
    }
    /**
     * The y value of this quaternion.
     *
     * @type {number}
     * @default 0
     */
    get y() {
      return this._y;
    }
    set y(value) {
      this._y = value;
      this._onChangeCallback();
    }
    /**
     * The z value of this quaternion.
     *
     * @type {number}
     * @default 0
     */
    get z() {
      return this._z;
    }
    set z(value) {
      this._z = value;
      this._onChangeCallback();
    }
    /**
     * The w value of this quaternion.
     *
     * @type {number}
     * @default 1
     */
    get w() {
      return this._w;
    }
    set w(value) {
      this._w = value;
      this._onChangeCallback();
    }
    /**
     * Sets the quaternion components.
     *
     * @param {number} x - The x value of this quaternion.
     * @param {number} y - The y value of this quaternion.
     * @param {number} z - The z value of this quaternion.
     * @param {number} w - The w value of this quaternion.
     * @return {Quaternion} A reference to this quaternion.
     */
    set(x, y, z, w) {
      this._x = x;
      this._y = y;
      this._z = z;
      this._w = w;
      this._onChangeCallback();
      return this;
    }
    /**
     * Returns a new quaternion with copied values from this instance.
     *
     * @return {Quaternion} A clone of this instance.
     */
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._w);
    }
    /**
     * Copies the values of the given quaternion to this instance.
     *
     * @param {Quaternion} quaternion - The quaternion to copy.
     * @return {Quaternion} A reference to this quaternion.
     */
    copy(quaternion) {
      this._x = quaternion.x;
      this._y = quaternion.y;
      this._z = quaternion.z;
      this._w = quaternion.w;
      this._onChangeCallback();
      return this;
    }
    /**
     * Sets this quaternion from the rotation specified by the given
     * Euler angles.
     *
     * @param {Euler} euler - The Euler angles.
     * @param {boolean} [update=true] - Whether the internal `onChange` callback should be executed or not.
     * @return {Quaternion} A reference to this quaternion.
     */
    setFromEuler(euler, update = true) {
      const x = euler._x, y = euler._y, z = euler._z, order = euler._order;
      const cos = Math.cos;
      const sin = Math.sin;
      const c1 = cos(x / 2);
      const c2 = cos(y / 2);
      const c3 = cos(z / 2);
      const s1 = sin(x / 2);
      const s2 = sin(y / 2);
      const s3 = sin(z / 2);
      switch (order) {
        case "XYZ":
          this._x = s1 * c2 * c3 + c1 * s2 * s3;
          this._y = c1 * s2 * c3 - s1 * c2 * s3;
          this._z = c1 * c2 * s3 + s1 * s2 * c3;
          this._w = c1 * c2 * c3 - s1 * s2 * s3;
          break;
        case "YXZ":
          this._x = s1 * c2 * c3 + c1 * s2 * s3;
          this._y = c1 * s2 * c3 - s1 * c2 * s3;
          this._z = c1 * c2 * s3 - s1 * s2 * c3;
          this._w = c1 * c2 * c3 + s1 * s2 * s3;
          break;
        case "ZXY":
          this._x = s1 * c2 * c3 - c1 * s2 * s3;
          this._y = c1 * s2 * c3 + s1 * c2 * s3;
          this._z = c1 * c2 * s3 + s1 * s2 * c3;
          this._w = c1 * c2 * c3 - s1 * s2 * s3;
          break;
        case "ZYX":
          this._x = s1 * c2 * c3 - c1 * s2 * s3;
          this._y = c1 * s2 * c3 + s1 * c2 * s3;
          this._z = c1 * c2 * s3 - s1 * s2 * c3;
          this._w = c1 * c2 * c3 + s1 * s2 * s3;
          break;
        case "YZX":
          this._x = s1 * c2 * c3 + c1 * s2 * s3;
          this._y = c1 * s2 * c3 + s1 * c2 * s3;
          this._z = c1 * c2 * s3 - s1 * s2 * c3;
          this._w = c1 * c2 * c3 - s1 * s2 * s3;
          break;
        case "XZY":
          this._x = s1 * c2 * c3 - c1 * s2 * s3;
          this._y = c1 * s2 * c3 - s1 * c2 * s3;
          this._z = c1 * c2 * s3 + s1 * s2 * c3;
          this._w = c1 * c2 * c3 + s1 * s2 * s3;
          break;
        default:
          console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: " + order);
      }
      if (update === true) this._onChangeCallback();
      return this;
    }
    /**
     * Sets this quaternion from the given axis and angle.
     *
     * @param {Vector3} axis - The normalized axis.
     * @param {number} angle - The angle in radians.
     * @return {Quaternion} A reference to this quaternion.
     */
    setFromAxisAngle(axis, angle) {
      const halfAngle = angle / 2, s = Math.sin(halfAngle);
      this._x = axis.x * s;
      this._y = axis.y * s;
      this._z = axis.z * s;
      this._w = Math.cos(halfAngle);
      this._onChangeCallback();
      return this;
    }
    /**
     * Sets this quaternion from the given rotation matrix.
     *
     * @param {Matrix4} m - A 4x4 matrix of which the upper 3x3 of matrix is a pure rotation matrix (i.e. unscaled).
     * @return {Quaternion} A reference to this quaternion.
     */
    setFromRotationMatrix(m) {
      const te = m.elements, m11 = te[0], m12 = te[4], m13 = te[8], m21 = te[1], m22 = te[5], m23 = te[9], m31 = te[2], m32 = te[6], m33 = te[10], trace = m11 + m22 + m33;
      if (trace > 0) {
        const s = 0.5 / Math.sqrt(trace + 1);
        this._w = 0.25 / s;
        this._x = (m32 - m23) * s;
        this._y = (m13 - m31) * s;
        this._z = (m21 - m12) * s;
      } else if (m11 > m22 && m11 > m33) {
        const s = 2 * Math.sqrt(1 + m11 - m22 - m33);
        this._w = (m32 - m23) / s;
        this._x = 0.25 * s;
        this._y = (m12 + m21) / s;
        this._z = (m13 + m31) / s;
      } else if (m22 > m33) {
        const s = 2 * Math.sqrt(1 + m22 - m11 - m33);
        this._w = (m13 - m31) / s;
        this._x = (m12 + m21) / s;
        this._y = 0.25 * s;
        this._z = (m23 + m32) / s;
      } else {
        const s = 2 * Math.sqrt(1 + m33 - m11 - m22);
        this._w = (m21 - m12) / s;
        this._x = (m13 + m31) / s;
        this._y = (m23 + m32) / s;
        this._z = 0.25 * s;
      }
      this._onChangeCallback();
      return this;
    }
    /**
     * Sets this quaternion to the rotation required to rotate the direction vector
     * `vFrom` to the direction vector `vTo`.
     *
     * @param {Vector3} vFrom - The first (normalized) direction vector.
     * @param {Vector3} vTo - The second (normalized) direction vector.
     * @return {Quaternion} A reference to this quaternion.
     */
    setFromUnitVectors(vFrom, vTo) {
      let r = vFrom.dot(vTo) + 1;
      if (r < 1e-8) {
        r = 0;
        if (Math.abs(vFrom.x) > Math.abs(vFrom.z)) {
          this._x = -vFrom.y;
          this._y = vFrom.x;
          this._z = 0;
          this._w = r;
        } else {
          this._x = 0;
          this._y = -vFrom.z;
          this._z = vFrom.y;
          this._w = r;
        }
      } else {
        this._x = vFrom.y * vTo.z - vFrom.z * vTo.y;
        this._y = vFrom.z * vTo.x - vFrom.x * vTo.z;
        this._z = vFrom.x * vTo.y - vFrom.y * vTo.x;
        this._w = r;
      }
      return this.normalize();
    }
    /**
     * Returns the angle between this quaternion and the given one in radians.
     *
     * @param {Quaternion} q - The quaternion to compute the angle with.
     * @return {number} The angle in radians.
     */
    angleTo(q) {
      return 2 * Math.acos(Math.abs(clamp4(this.dot(q), -1, 1)));
    }
    /**
     * Rotates this quaternion by a given angular step to the given quaternion.
     * The method ensures that the final quaternion will not overshoot `q`.
     *
     * @param {Quaternion} q - The target quaternion.
     * @param {number} step - The angular step in radians.
     * @return {Quaternion} A reference to this quaternion.
     */
    rotateTowards(q, step) {
      const angle = this.angleTo(q);
      if (angle === 0) return this;
      const t = Math.min(1, step / angle);
      this.slerp(q, t);
      return this;
    }
    /**
     * Sets this quaternion to the identity quaternion; that is, to the
     * quaternion that represents "no rotation".
     *
     * @return {Quaternion} A reference to this quaternion.
     */
    identity() {
      return this.set(0, 0, 0, 1);
    }
    /**
     * Inverts this quaternion via {@link Quaternion#conjugate}. The
     * quaternion is assumed to have unit length.
     *
     * @return {Quaternion} A reference to this quaternion.
     */
    invert() {
      return this.conjugate();
    }
    /**
     * Returns the rotational conjugate of this quaternion. The conjugate of a
     * quaternion represents the same rotation in the opposite direction about
     * the rotational axis.
     *
     * @return {Quaternion} A reference to this quaternion.
     */
    conjugate() {
      this._x *= -1;
      this._y *= -1;
      this._z *= -1;
      this._onChangeCallback();
      return this;
    }
    /**
     * Calculates the dot product of this quaternion and the given one.
     *
     * @param {Quaternion} v - The quaternion to compute the dot product with.
     * @return {number} The result of the dot product.
     */
    dot(v) {
      return this._x * v._x + this._y * v._y + this._z * v._z + this._w * v._w;
    }
    /**
     * Computes the squared Euclidean length (straight-line length) of this quaternion,
     * considered as a 4 dimensional vector. This can be useful if you are comparing the
     * lengths of two quaternions, as this is a slightly more efficient calculation than
     * {@link Quaternion#length}.
     *
     * @return {number} The squared Euclidean length.
     */
    lengthSq() {
      return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
    }
    /**
     * Computes the Euclidean length (straight-line length) of this quaternion,
     * considered as a 4 dimensional vector.
     *
     * @return {number} The Euclidean length.
     */
    length() {
      return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
    }
    /**
     * Normalizes this quaternion - that is, calculated the quaternion that performs
     * the same rotation as this one, but has a length equal to `1`.
     *
     * @return {Quaternion} A reference to this quaternion.
     */
    normalize() {
      let l = this.length();
      if (l === 0) {
        this._x = 0;
        this._y = 0;
        this._z = 0;
        this._w = 1;
      } else {
        l = 1 / l;
        this._x = this._x * l;
        this._y = this._y * l;
        this._z = this._z * l;
        this._w = this._w * l;
      }
      this._onChangeCallback();
      return this;
    }
    /**
     * Multiplies this quaternion by the given one.
     *
     * @param {Quaternion} q - The quaternion.
     * @return {Quaternion} A reference to this quaternion.
     */
    multiply(q) {
      return this.multiplyQuaternions(this, q);
    }
    /**
     * Pre-multiplies this quaternion by the given one.
     *
     * @param {Quaternion} q - The quaternion.
     * @return {Quaternion} A reference to this quaternion.
     */
    premultiply(q) {
      return this.multiplyQuaternions(q, this);
    }
    /**
     * Multiplies the given quaternions and stores the result in this instance.
     *
     * @param {Quaternion} a - The first quaternion.
     * @param {Quaternion} b - The second quaternion.
     * @return {Quaternion} A reference to this quaternion.
     */
    multiplyQuaternions(a, b) {
      const qax = a._x, qay = a._y, qaz = a._z, qaw = a._w;
      const qbx = b._x, qby = b._y, qbz = b._z, qbw = b._w;
      this._x = qax * qbw + qaw * qbx + qay * qbz - qaz * qby;
      this._y = qay * qbw + qaw * qby + qaz * qbx - qax * qbz;
      this._z = qaz * qbw + qaw * qbz + qax * qby - qay * qbx;
      this._w = qaw * qbw - qax * qbx - qay * qby - qaz * qbz;
      this._onChangeCallback();
      return this;
    }
    /**
     * Performs a spherical linear interpolation between quaternions.
     *
     * @param {Quaternion} qb - The target quaternion.
     * @param {number} t - The interpolation factor in the closed interval `[0, 1]`.
     * @return {Quaternion} A reference to this quaternion.
     */
    slerp(qb, t) {
      if (t === 0) return this;
      if (t === 1) return this.copy(qb);
      const x = this._x, y = this._y, z = this._z, w = this._w;
      let cosHalfTheta = w * qb._w + x * qb._x + y * qb._y + z * qb._z;
      if (cosHalfTheta < 0) {
        this._w = -qb._w;
        this._x = -qb._x;
        this._y = -qb._y;
        this._z = -qb._z;
        cosHalfTheta = -cosHalfTheta;
      } else {
        this.copy(qb);
      }
      if (cosHalfTheta >= 1) {
        this._w = w;
        this._x = x;
        this._y = y;
        this._z = z;
        return this;
      }
      const sqrSinHalfTheta = 1 - cosHalfTheta * cosHalfTheta;
      if (sqrSinHalfTheta <= Number.EPSILON) {
        const s = 1 - t;
        this._w = s * w + t * this._w;
        this._x = s * x + t * this._x;
        this._y = s * y + t * this._y;
        this._z = s * z + t * this._z;
        this.normalize();
        return this;
      }
      const sinHalfTheta = Math.sqrt(sqrSinHalfTheta);
      const halfTheta = Math.atan2(sinHalfTheta, cosHalfTheta);
      const ratioA = Math.sin((1 - t) * halfTheta) / sinHalfTheta, ratioB = Math.sin(t * halfTheta) / sinHalfTheta;
      this._w = w * ratioA + this._w * ratioB;
      this._x = x * ratioA + this._x * ratioB;
      this._y = y * ratioA + this._y * ratioB;
      this._z = z * ratioA + this._z * ratioB;
      this._onChangeCallback();
      return this;
    }
    /**
     * Performs a spherical linear interpolation between the given quaternions
     * and stores the result in this quaternion.
     *
     * @param {Quaternion} qa - The source quaternion.
     * @param {Quaternion} qb - The target quaternion.
     * @param {number} t - The interpolation factor in the closed interval `[0, 1]`.
     * @return {Quaternion} A reference to this quaternion.
     */
    slerpQuaternions(qa, qb, t) {
      return this.copy(qa).slerp(qb, t);
    }
    /**
     * Sets this quaternion to a uniformly random, normalized quaternion.
     *
     * @return {Quaternion} A reference to this quaternion.
     */
    random() {
      const theta1 = 2 * Math.PI * Math.random();
      const theta2 = 2 * Math.PI * Math.random();
      const x0 = Math.random();
      const r1 = Math.sqrt(1 - x0);
      const r2 = Math.sqrt(x0);
      return this.set(
        r1 * Math.sin(theta1),
        r1 * Math.cos(theta1),
        r2 * Math.sin(theta2),
        r2 * Math.cos(theta2)
      );
    }
    /**
     * Returns `true` if this quaternion is equal with the given one.
     *
     * @param {Quaternion} quaternion - The quaternion to test for equality.
     * @return {boolean} Whether this quaternion is equal with the given one.
     */
    equals(quaternion) {
      return quaternion._x === this._x && quaternion._y === this._y && quaternion._z === this._z && quaternion._w === this._w;
    }
    /**
     * Sets this quaternion's components from the given array.
     *
     * @param {Array<number>} array - An array holding the quaternion component values.
     * @param {number} [offset=0] - The offset into the array.
     * @return {Quaternion} A reference to this quaternion.
     */
    fromArray(array, offset = 0) {
      this._x = array[offset];
      this._y = array[offset + 1];
      this._z = array[offset + 2];
      this._w = array[offset + 3];
      this._onChangeCallback();
      return this;
    }
    /**
     * Writes the components of this quaternion to the given array. If no array is provided,
     * the method returns a new instance.
     *
     * @param {Array<number>} [array=[]] - The target array holding the quaternion components.
     * @param {number} [offset=0] - Index of the first element in the array.
     * @return {Array<number>} The quaternion components.
     */
    toArray(array = [], offset = 0) {
      array[offset] = this._x;
      array[offset + 1] = this._y;
      array[offset + 2] = this._z;
      array[offset + 3] = this._w;
      return array;
    }
    /**
     * Sets the components of this quaternion from the given buffer attribute.
     *
     * @param {BufferAttribute} attribute - The buffer attribute holding quaternion data.
     * @param {number} index - The index into the attribute.
     * @return {Quaternion} A reference to this quaternion.
     */
    fromBufferAttribute(attribute, index) {
      this._x = attribute.getX(index);
      this._y = attribute.getY(index);
      this._z = attribute.getZ(index);
      this._w = attribute.getW(index);
      this._onChangeCallback();
      return this;
    }
    /**
     * This methods defines the serialization result of this class. Returns the
     * numerical elements of this quaternion in an array of format `[x, y, z, w]`.
     *
     * @return {Array<number>} The serialized quaternion.
     */
    toJSON() {
      return this.toArray();
    }
    _onChange(callback) {
      this._onChangeCallback = callback;
      return this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x;
      yield this._y;
      yield this._z;
      yield this._w;
    }
  };
  var Vector3 = class _Vector3 {
    /**
     * Constructs a new 3D vector.
     *
     * @param {number} [x=0] - The x value of this vector.
     * @param {number} [y=0] - The y value of this vector.
     * @param {number} [z=0] - The z value of this vector.
     */
    constructor(x = 0, y = 0, z = 0) {
      _Vector3.prototype.isVector3 = true;
      this.x = x;
      this.y = y;
      this.z = z;
    }
    /**
     * Sets the vector components.
     *
     * @param {number} x - The value of the x component.
     * @param {number} y - The value of the y component.
     * @param {number} z - The value of the z component.
     * @return {Vector3} A reference to this vector.
     */
    set(x, y, z) {
      if (z === void 0) z = this.z;
      this.x = x;
      this.y = y;
      this.z = z;
      return this;
    }
    /**
     * Sets the vector components to the same value.
     *
     * @param {number} scalar - The value to set for all vector components.
     * @return {Vector3} A reference to this vector.
     */
    setScalar(scalar) {
      this.x = scalar;
      this.y = scalar;
      this.z = scalar;
      return this;
    }
    /**
     * Sets the vector's x component to the given value
     *
     * @param {number} x - The value to set.
     * @return {Vector3} A reference to this vector.
     */
    setX(x) {
      this.x = x;
      return this;
    }
    /**
     * Sets the vector's y component to the given value
     *
     * @param {number} y - The value to set.
     * @return {Vector3} A reference to this vector.
     */
    setY(y) {
      this.y = y;
      return this;
    }
    /**
     * Sets the vector's z component to the given value
     *
     * @param {number} z - The value to set.
     * @return {Vector3} A reference to this vector.
     */
    setZ(z) {
      this.z = z;
      return this;
    }
    /**
     * Allows to set a vector component with an index.
     *
     * @param {number} index - The component index. `0` equals to x, `1` equals to y, `2` equals to z.
     * @param {number} value - The value to set.
     * @return {Vector3} A reference to this vector.
     */
    setComponent(index, value) {
      switch (index) {
        case 0:
          this.x = value;
          break;
        case 1:
          this.y = value;
          break;
        case 2:
          this.z = value;
          break;
        default:
          throw new Error("index is out of range: " + index);
      }
      return this;
    }
    /**
     * Returns the value of the vector component which matches the given index.
     *
     * @param {number} index - The component index. `0` equals to x, `1` equals to y, `2` equals to z.
     * @return {number} A vector component value.
     */
    getComponent(index) {
      switch (index) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        default:
          throw new Error("index is out of range: " + index);
      }
    }
    /**
     * Returns a new vector with copied values from this instance.
     *
     * @return {Vector3} A clone of this instance.
     */
    clone() {
      return new this.constructor(this.x, this.y, this.z);
    }
    /**
     * Copies the values of the given vector to this instance.
     *
     * @param {Vector3} v - The vector to copy.
     * @return {Vector3} A reference to this vector.
     */
    copy(v) {
      this.x = v.x;
      this.y = v.y;
      this.z = v.z;
      return this;
    }
    /**
     * Adds the given vector to this instance.
     *
     * @param {Vector3} v - The vector to add.
     * @return {Vector3} A reference to this vector.
     */
    add(v) {
      this.x += v.x;
      this.y += v.y;
      this.z += v.z;
      return this;
    }
    /**
     * Adds the given scalar value to all components of this instance.
     *
     * @param {number} s - The scalar to add.
     * @return {Vector3} A reference to this vector.
     */
    addScalar(s) {
      this.x += s;
      this.y += s;
      this.z += s;
      return this;
    }
    /**
     * Adds the given vectors and stores the result in this instance.
     *
     * @param {Vector3} a - The first vector.
     * @param {Vector3} b - The second vector.
     * @return {Vector3} A reference to this vector.
     */
    addVectors(a, b) {
      this.x = a.x + b.x;
      this.y = a.y + b.y;
      this.z = a.z + b.z;
      return this;
    }
    /**
     * Adds the given vector scaled by the given factor to this instance.
     *
     * @param {Vector3|Vector4} v - The vector.
     * @param {number} s - The factor that scales `v`.
     * @return {Vector3} A reference to this vector.
     */
    addScaledVector(v, s) {
      this.x += v.x * s;
      this.y += v.y * s;
      this.z += v.z * s;
      return this;
    }
    /**
     * Subtracts the given vector from this instance.
     *
     * @param {Vector3} v - The vector to subtract.
     * @return {Vector3} A reference to this vector.
     */
    sub(v) {
      this.x -= v.x;
      this.y -= v.y;
      this.z -= v.z;
      return this;
    }
    /**
     * Subtracts the given scalar value from all components of this instance.
     *
     * @param {number} s - The scalar to subtract.
     * @return {Vector3} A reference to this vector.
     */
    subScalar(s) {
      this.x -= s;
      this.y -= s;
      this.z -= s;
      return this;
    }
    /**
     * Subtracts the given vectors and stores the result in this instance.
     *
     * @param {Vector3} a - The first vector.
     * @param {Vector3} b - The second vector.
     * @return {Vector3} A reference to this vector.
     */
    subVectors(a, b) {
      this.x = a.x - b.x;
      this.y = a.y - b.y;
      this.z = a.z - b.z;
      return this;
    }
    /**
     * Multiplies the given vector with this instance.
     *
     * @param {Vector3} v - The vector to multiply.
     * @return {Vector3} A reference to this vector.
     */
    multiply(v) {
      this.x *= v.x;
      this.y *= v.y;
      this.z *= v.z;
      return this;
    }
    /**
     * Multiplies the given scalar value with all components of this instance.
     *
     * @param {number} scalar - The scalar to multiply.
     * @return {Vector3} A reference to this vector.
     */
    multiplyScalar(scalar) {
      this.x *= scalar;
      this.y *= scalar;
      this.z *= scalar;
      return this;
    }
    /**
     * Multiplies the given vectors and stores the result in this instance.
     *
     * @param {Vector3} a - The first vector.
     * @param {Vector3} b - The second vector.
     * @return {Vector3} A reference to this vector.
     */
    multiplyVectors(a, b) {
      this.x = a.x * b.x;
      this.y = a.y * b.y;
      this.z = a.z * b.z;
      return this;
    }
    /**
     * Applies the given Euler rotation to this vector.
     *
     * @param {Euler} euler - The Euler angles.
     * @return {Vector3} A reference to this vector.
     */
    applyEuler(euler) {
      return this.applyQuaternion(_quaternion$4.setFromEuler(euler));
    }
    /**
     * Applies a rotation specified by an axis and an angle to this vector.
     *
     * @param {Vector3} axis - A normalized vector representing the rotation axis.
     * @param {number} angle - The angle in radians.
     * @return {Vector3} A reference to this vector.
     */
    applyAxisAngle(axis, angle) {
      return this.applyQuaternion(_quaternion$4.setFromAxisAngle(axis, angle));
    }
    /**
     * Multiplies this vector with the given 3x3 matrix.
     *
     * @param {Matrix3} m - The 3x3 matrix.
     * @return {Vector3} A reference to this vector.
     */
    applyMatrix3(m) {
      const x = this.x, y = this.y, z = this.z;
      const e = m.elements;
      this.x = e[0] * x + e[3] * y + e[6] * z;
      this.y = e[1] * x + e[4] * y + e[7] * z;
      this.z = e[2] * x + e[5] * y + e[8] * z;
      return this;
    }
    /**
     * Multiplies this vector by the given normal matrix and normalizes
     * the result.
     *
     * @param {Matrix3} m - The normal matrix.
     * @return {Vector3} A reference to this vector.
     */
    applyNormalMatrix(m) {
      return this.applyMatrix3(m).normalize();
    }
    /**
     * Multiplies this vector (with an implicit 1 in the 4th dimension) by m, and
     * divides by perspective.
     *
     * @param {Matrix4} m - The matrix to apply.
     * @return {Vector3} A reference to this vector.
     */
    applyMatrix4(m) {
      const x = this.x, y = this.y, z = this.z;
      const e = m.elements;
      const w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
      this.x = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w;
      this.y = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w;
      this.z = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
      return this;
    }
    /**
     * Applies the given Quaternion to this vector.
     *
     * @param {Quaternion} q - The Quaternion.
     * @return {Vector3} A reference to this vector.
     */
    applyQuaternion(q) {
      const vx = this.x, vy = this.y, vz = this.z;
      const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
      const tx = 2 * (qy * vz - qz * vy);
      const ty = 2 * (qz * vx - qx * vz);
      const tz = 2 * (qx * vy - qy * vx);
      this.x = vx + qw * tx + qy * tz - qz * ty;
      this.y = vy + qw * ty + qz * tx - qx * tz;
      this.z = vz + qw * tz + qx * ty - qy * tx;
      return this;
    }
    /**
     * Projects this vector from world space into the camera's normalized
     * device coordinate (NDC) space.
     *
     * @param {Camera} camera - The camera.
     * @return {Vector3} A reference to this vector.
     */
    project(camera) {
      return this.applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
    }
    /**
     * Unprojects this vector from the camera's normalized device coordinate (NDC)
     * space into world space.
     *
     * @param {Camera} camera - The camera.
     * @return {Vector3} A reference to this vector.
     */
    unproject(camera) {
      return this.applyMatrix4(camera.projectionMatrixInverse).applyMatrix4(camera.matrixWorld);
    }
    /**
     * Transforms the direction of this vector by a matrix (the upper left 3 x 3
     * subset of the given 4x4 matrix and then normalizes the result.
     *
     * @param {Matrix4} m - The matrix.
     * @return {Vector3} A reference to this vector.
     */
    transformDirection(m) {
      const x = this.x, y = this.y, z = this.z;
      const e = m.elements;
      this.x = e[0] * x + e[4] * y + e[8] * z;
      this.y = e[1] * x + e[5] * y + e[9] * z;
      this.z = e[2] * x + e[6] * y + e[10] * z;
      return this.normalize();
    }
    /**
     * Divides this instance by the given vector.
     *
     * @param {Vector3} v - The vector to divide.
     * @return {Vector3} A reference to this vector.
     */
    divide(v) {
      this.x /= v.x;
      this.y /= v.y;
      this.z /= v.z;
      return this;
    }
    /**
     * Divides this vector by the given scalar.
     *
     * @param {number} scalar - The scalar to divide.
     * @return {Vector3} A reference to this vector.
     */
    divideScalar(scalar) {
      return this.multiplyScalar(1 / scalar);
    }
    /**
     * If this vector's x, y or z value is greater than the given vector's x, y or z
     * value, replace that value with the corresponding min value.
     *
     * @param {Vector3} v - The vector.
     * @return {Vector3} A reference to this vector.
     */
    min(v) {
      this.x = Math.min(this.x, v.x);
      this.y = Math.min(this.y, v.y);
      this.z = Math.min(this.z, v.z);
      return this;
    }
    /**
     * If this vector's x, y or z value is less than the given vector's x, y or z
     * value, replace that value with the corresponding max value.
     *
     * @param {Vector3} v - The vector.
     * @return {Vector3} A reference to this vector.
     */
    max(v) {
      this.x = Math.max(this.x, v.x);
      this.y = Math.max(this.y, v.y);
      this.z = Math.max(this.z, v.z);
      return this;
    }
    /**
     * If this vector's x, y or z value is greater than the max vector's x, y or z
     * value, it is replaced by the corresponding value.
     * If this vector's x, y or z value is less than the min vector's x, y or z value,
     * it is replaced by the corresponding value.
     *
     * @param {Vector3} min - The minimum x, y and z values.
     * @param {Vector3} max - The maximum x, y and z values in the desired range.
     * @return {Vector3} A reference to this vector.
     */
    clamp(min, max) {
      this.x = clamp4(this.x, min.x, max.x);
      this.y = clamp4(this.y, min.y, max.y);
      this.z = clamp4(this.z, min.z, max.z);
      return this;
    }
    /**
     * If this vector's x, y or z values are greater than the max value, they are
     * replaced by the max value.
     * If this vector's x, y or z values are less than the min value, they are
     * replaced by the min value.
     *
     * @param {number} minVal - The minimum value the components will be clamped to.
     * @param {number} maxVal - The maximum value the components will be clamped to.
     * @return {Vector3} A reference to this vector.
     */
    clampScalar(minVal, maxVal) {
      this.x = clamp4(this.x, minVal, maxVal);
      this.y = clamp4(this.y, minVal, maxVal);
      this.z = clamp4(this.z, minVal, maxVal);
      return this;
    }
    /**
     * If this vector's length is greater than the max value, it is replaced by
     * the max value.
     * If this vector's length is less than the min value, it is replaced by the
     * min value.
     *
     * @param {number} min - The minimum value the vector length will be clamped to.
     * @param {number} max - The maximum value the vector length will be clamped to.
     * @return {Vector3} A reference to this vector.
     */
    clampLength(min, max) {
      const length = this.length();
      return this.divideScalar(length || 1).multiplyScalar(clamp4(length, min, max));
    }
    /**
     * The components of this vector are rounded down to the nearest integer value.
     *
     * @return {Vector3} A reference to this vector.
     */
    floor() {
      this.x = Math.floor(this.x);
      this.y = Math.floor(this.y);
      this.z = Math.floor(this.z);
      return this;
    }
    /**
     * The components of this vector are rounded up to the nearest integer value.
     *
     * @return {Vector3} A reference to this vector.
     */
    ceil() {
      this.x = Math.ceil(this.x);
      this.y = Math.ceil(this.y);
      this.z = Math.ceil(this.z);
      return this;
    }
    /**
     * The components of this vector are rounded to the nearest integer value
     *
     * @return {Vector3} A reference to this vector.
     */
    round() {
      this.x = Math.round(this.x);
      this.y = Math.round(this.y);
      this.z = Math.round(this.z);
      return this;
    }
    /**
     * The components of this vector are rounded towards zero (up if negative,
     * down if positive) to an integer value.
     *
     * @return {Vector3} A reference to this vector.
     */
    roundToZero() {
      this.x = Math.trunc(this.x);
      this.y = Math.trunc(this.y);
      this.z = Math.trunc(this.z);
      return this;
    }
    /**
     * Inverts this vector - i.e. sets x = -x, y = -y and z = -z.
     *
     * @return {Vector3} A reference to this vector.
     */
    negate() {
      this.x = -this.x;
      this.y = -this.y;
      this.z = -this.z;
      return this;
    }
    /**
     * Calculates the dot product of the given vector with this instance.
     *
     * @param {Vector3} v - The vector to compute the dot product with.
     * @return {number} The result of the dot product.
     */
    dot(v) {
      return this.x * v.x + this.y * v.y + this.z * v.z;
    }
    // TODO lengthSquared?
    /**
     * Computes the square of the Euclidean length (straight-line length) from
     * (0, 0, 0) to (x, y, z). If you are comparing the lengths of vectors, you should
     * compare the length squared instead as it is slightly more efficient to calculate.
     *
     * @return {number} The square length of this vector.
     */
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z;
    }
    /**
     * Computes the  Euclidean length (straight-line length) from (0, 0, 0) to (x, y, z).
     *
     * @return {number} The length of this vector.
     */
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }
    /**
     * Computes the Manhattan length of this vector.
     *
     * @return {number} The length of this vector.
     */
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
    }
    /**
     * Converts this vector to a unit vector - that is, sets it equal to a vector
     * with the same direction as this one, but with a vector length of `1`.
     *
     * @return {Vector3} A reference to this vector.
     */
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    /**
     * Sets this vector to a vector with the same direction as this one, but
     * with the specified length.
     *
     * @param {number} length - The new length of this vector.
     * @return {Vector3} A reference to this vector.
     */
    setLength(length) {
      return this.normalize().multiplyScalar(length);
    }
    /**
     * Linearly interpolates between the given vector and this instance, where
     * alpha is the percent distance along the line - alpha = 0 will be this
     * vector, and alpha = 1 will be the given one.
     *
     * @param {Vector3} v - The vector to interpolate towards.
     * @param {number} alpha - The interpolation factor, typically in the closed interval `[0, 1]`.
     * @return {Vector3} A reference to this vector.
     */
    lerp(v, alpha) {
      this.x += (v.x - this.x) * alpha;
      this.y += (v.y - this.y) * alpha;
      this.z += (v.z - this.z) * alpha;
      return this;
    }
    /**
     * Linearly interpolates between the given vectors, where alpha is the percent
     * distance along the line - alpha = 0 will be first vector, and alpha = 1 will
     * be the second one. The result is stored in this instance.
     *
     * @param {Vector3} v1 - The first vector.
     * @param {Vector3} v2 - The second vector.
     * @param {number} alpha - The interpolation factor, typically in the closed interval `[0, 1]`.
     * @return {Vector3} A reference to this vector.
     */
    lerpVectors(v1, v2, alpha) {
      this.x = v1.x + (v2.x - v1.x) * alpha;
      this.y = v1.y + (v2.y - v1.y) * alpha;
      this.z = v1.z + (v2.z - v1.z) * alpha;
      return this;
    }
    /**
     * Calculates the cross product of the given vector with this instance.
     *
     * @param {Vector3} v - The vector to compute the cross product with.
     * @return {Vector3} The result of the cross product.
     */
    cross(v) {
      return this.crossVectors(this, v);
    }
    /**
     * Calculates the cross product of the given vectors and stores the result
     * in this instance.
     *
     * @param {Vector3} a - The first vector.
     * @param {Vector3} b - The second vector.
     * @return {Vector3} A reference to this vector.
     */
    crossVectors(a, b) {
      const ax = a.x, ay = a.y, az = a.z;
      const bx = b.x, by = b.y, bz = b.z;
      this.x = ay * bz - az * by;
      this.y = az * bx - ax * bz;
      this.z = ax * by - ay * bx;
      return this;
    }
    /**
     * Projects this vector onto the given one.
     *
     * @param {Vector3} v - The vector to project to.
     * @return {Vector3} A reference to this vector.
     */
    projectOnVector(v) {
      const denominator = v.lengthSq();
      if (denominator === 0) return this.set(0, 0, 0);
      const scalar = v.dot(this) / denominator;
      return this.copy(v).multiplyScalar(scalar);
    }
    /**
     * Projects this vector onto a plane by subtracting this
     * vector projected onto the plane's normal from this vector.
     *
     * @param {Vector3} planeNormal - The plane normal.
     * @return {Vector3} A reference to this vector.
     */
    projectOnPlane(planeNormal) {
      _vector$c.copy(this).projectOnVector(planeNormal);
      return this.sub(_vector$c);
    }
    /**
     * Reflects this vector off a plane orthogonal to the given normal vector.
     *
     * @param {Vector3} normal - The (normalized) normal vector.
     * @return {Vector3} A reference to this vector.
     */
    reflect(normal) {
      return this.sub(_vector$c.copy(normal).multiplyScalar(2 * this.dot(normal)));
    }
    /**
     * Returns the angle between the given vector and this instance in radians.
     *
     * @param {Vector3} v - The vector to compute the angle with.
     * @return {number} The angle in radians.
     */
    angleTo(v) {
      const denominator = Math.sqrt(this.lengthSq() * v.lengthSq());
      if (denominator === 0) return Math.PI / 2;
      const theta = this.dot(v) / denominator;
      return Math.acos(clamp4(theta, -1, 1));
    }
    /**
     * Computes the distance from the given vector to this instance.
     *
     * @param {Vector3} v - The vector to compute the distance to.
     * @return {number} The distance.
     */
    distanceTo(v) {
      return Math.sqrt(this.distanceToSquared(v));
    }
    /**
     * Computes the squared distance from the given vector to this instance.
     * If you are just comparing the distance with another distance, you should compare
     * the distance squared instead as it is slightly more efficient to calculate.
     *
     * @param {Vector3} v - The vector to compute the squared distance to.
     * @return {number} The squared distance.
     */
    distanceToSquared(v) {
      const dx = this.x - v.x, dy = this.y - v.y, dz = this.z - v.z;
      return dx * dx + dy * dy + dz * dz;
    }
    /**
     * Computes the Manhattan distance from the given vector to this instance.
     *
     * @param {Vector3} v - The vector to compute the Manhattan distance to.
     * @return {number} The Manhattan distance.
     */
    manhattanDistanceTo(v) {
      return Math.abs(this.x - v.x) + Math.abs(this.y - v.y) + Math.abs(this.z - v.z);
    }
    /**
     * Sets the vector components from the given spherical coordinates.
     *
     * @param {Spherical} s - The spherical coordinates.
     * @return {Vector3} A reference to this vector.
     */
    setFromSpherical(s) {
      return this.setFromSphericalCoords(s.radius, s.phi, s.theta);
    }
    /**
     * Sets the vector components from the given spherical coordinates.
     *
     * @param {number} radius - The radius.
     * @param {number} phi - The phi angle in radians.
     * @param {number} theta - The theta angle in radians.
     * @return {Vector3} A reference to this vector.
     */
    setFromSphericalCoords(radius, phi, theta) {
      const sinPhiRadius = Math.sin(phi) * radius;
      this.x = sinPhiRadius * Math.sin(theta);
      this.y = Math.cos(phi) * radius;
      this.z = sinPhiRadius * Math.cos(theta);
      return this;
    }
    /**
     * Sets the vector components from the given cylindrical coordinates.
     *
     * @param {Cylindrical} c - The cylindrical coordinates.
     * @return {Vector3} A reference to this vector.
     */
    setFromCylindrical(c) {
      return this.setFromCylindricalCoords(c.radius, c.theta, c.y);
    }
    /**
     * Sets the vector components from the given cylindrical coordinates.
     *
     * @param {number} radius - The radius.
     * @param {number} theta - The theta angle in radians.
     * @param {number} y - The y value.
     * @return {Vector3} A reference to this vector.
     */
    setFromCylindricalCoords(radius, theta, y) {
      this.x = radius * Math.sin(theta);
      this.y = y;
      this.z = radius * Math.cos(theta);
      return this;
    }
    /**
     * Sets the vector components to the position elements of the
     * given transformation matrix.
     *
     * @param {Matrix4} m - The 4x4 matrix.
     * @return {Vector3} A reference to this vector.
     */
    setFromMatrixPosition(m) {
      const e = m.elements;
      this.x = e[12];
      this.y = e[13];
      this.z = e[14];
      return this;
    }
    /**
     * Sets the vector components to the scale elements of the
     * given transformation matrix.
     *
     * @param {Matrix4} m - The 4x4 matrix.
     * @return {Vector3} A reference to this vector.
     */
    setFromMatrixScale(m) {
      const sx = this.setFromMatrixColumn(m, 0).length();
      const sy = this.setFromMatrixColumn(m, 1).length();
      const sz = this.setFromMatrixColumn(m, 2).length();
      this.x = sx;
      this.y = sy;
      this.z = sz;
      return this;
    }
    /**
     * Sets the vector components from the specified matrix column.
     *
     * @param {Matrix4} m - The 4x4 matrix.
     * @param {number} index - The column index.
     * @return {Vector3} A reference to this vector.
     */
    setFromMatrixColumn(m, index) {
      return this.fromArray(m.elements, index * 4);
    }
    /**
     * Sets the vector components from the specified matrix column.
     *
     * @param {Matrix3} m - The 3x3 matrix.
     * @param {number} index - The column index.
     * @return {Vector3} A reference to this vector.
     */
    setFromMatrix3Column(m, index) {
      return this.fromArray(m.elements, index * 3);
    }
    /**
     * Sets the vector components from the given Euler angles.
     *
     * @param {Euler} e - The Euler angles to set.
     * @return {Vector3} A reference to this vector.
     */
    setFromEuler(e) {
      this.x = e._x;
      this.y = e._y;
      this.z = e._z;
      return this;
    }
    /**
     * Sets the vector components from the RGB components of the
     * given color.
     *
     * @param {Color} c - The color to set.
     * @return {Vector3} A reference to this vector.
     */
    setFromColor(c) {
      this.x = c.r;
      this.y = c.g;
      this.z = c.b;
      return this;
    }
    /**
     * Returns `true` if this vector is equal with the given one.
     *
     * @param {Vector3} v - The vector to test for equality.
     * @return {boolean} Whether this vector is equal with the given one.
     */
    equals(v) {
      return v.x === this.x && v.y === this.y && v.z === this.z;
    }
    /**
     * Sets this vector's x value to be `array[ offset ]`, y value to be `array[ offset + 1 ]`
     * and z value to be `array[ offset + 2 ]`.
     *
     * @param {Array<number>} array - An array holding the vector component values.
     * @param {number} [offset=0] - The offset into the array.
     * @return {Vector3} A reference to this vector.
     */
    fromArray(array, offset = 0) {
      this.x = array[offset];
      this.y = array[offset + 1];
      this.z = array[offset + 2];
      return this;
    }
    /**
     * Writes the components of this vector to the given array. If no array is provided,
     * the method returns a new instance.
     *
     * @param {Array<number>} [array=[]] - The target array holding the vector components.
     * @param {number} [offset=0] - Index of the first element in the array.
     * @return {Array<number>} The vector components.
     */
    toArray(array = [], offset = 0) {
      array[offset] = this.x;
      array[offset + 1] = this.y;
      array[offset + 2] = this.z;
      return array;
    }
    /**
     * Sets the components of this vector from the given buffer attribute.
     *
     * @param {BufferAttribute} attribute - The buffer attribute holding vector data.
     * @param {number} index - The index into the attribute.
     * @return {Vector3} A reference to this vector.
     */
    fromBufferAttribute(attribute, index) {
      this.x = attribute.getX(index);
      this.y = attribute.getY(index);
      this.z = attribute.getZ(index);
      return this;
    }
    /**
     * Sets each component of this vector to a pseudo-random value between `0` and
     * `1`, excluding `1`.
     *
     * @return {Vector3} A reference to this vector.
     */
    random() {
      this.x = Math.random();
      this.y = Math.random();
      this.z = Math.random();
      return this;
    }
    /**
     * Sets this vector to a uniformly random point on a unit sphere.
     *
     * @return {Vector3} A reference to this vector.
     */
    randomDirection() {
      const theta = Math.random() * Math.PI * 2;
      const u = Math.random() * 2 - 1;
      const c = Math.sqrt(1 - u * u);
      this.x = c * Math.cos(theta);
      this.y = u;
      this.z = c * Math.sin(theta);
      return this;
    }
    *[Symbol.iterator]() {
      yield this.x;
      yield this.y;
      yield this.z;
    }
  };
  var _vector$c = /* @__PURE__ */ new Vector3();
  var _quaternion$4 = /* @__PURE__ */ new Quaternion();
  var Matrix3 = class _Matrix3 {
    /**
     * Constructs a new 3x3 matrix. The arguments are supposed to be
     * in row-major order. If no arguments are provided, the constructor
     * initializes the matrix as an identity matrix.
     *
     * @param {number} [n11] - 1-1 matrix element.
     * @param {number} [n12] - 1-2 matrix element.
     * @param {number} [n13] - 1-3 matrix element.
     * @param {number} [n21] - 2-1 matrix element.
     * @param {number} [n22] - 2-2 matrix element.
     * @param {number} [n23] - 2-3 matrix element.
     * @param {number} [n31] - 3-1 matrix element.
     * @param {number} [n32] - 3-2 matrix element.
     * @param {number} [n33] - 3-3 matrix element.
     */
    constructor(n11, n12, n13, n21, n22, n23, n31, n32, n33) {
      _Matrix3.prototype.isMatrix3 = true;
      this.elements = [
        1,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        1
      ];
      if (n11 !== void 0) {
        this.set(n11, n12, n13, n21, n22, n23, n31, n32, n33);
      }
    }
    /**
     * Sets the elements of the matrix.The arguments are supposed to be
     * in row-major order.
     *
     * @param {number} [n11] - 1-1 matrix element.
     * @param {number} [n12] - 1-2 matrix element.
     * @param {number} [n13] - 1-3 matrix element.
     * @param {number} [n21] - 2-1 matrix element.
     * @param {number} [n22] - 2-2 matrix element.
     * @param {number} [n23] - 2-3 matrix element.
     * @param {number} [n31] - 3-1 matrix element.
     * @param {number} [n32] - 3-2 matrix element.
     * @param {number} [n33] - 3-3 matrix element.
     * @return {Matrix3} A reference to this matrix.
     */
    set(n11, n12, n13, n21, n22, n23, n31, n32, n33) {
      const te = this.elements;
      te[0] = n11;
      te[1] = n21;
      te[2] = n31;
      te[3] = n12;
      te[4] = n22;
      te[5] = n32;
      te[6] = n13;
      te[7] = n23;
      te[8] = n33;
      return this;
    }
    /**
     * Sets this matrix to the 3x3 identity matrix.
     *
     * @return {Matrix3} A reference to this matrix.
     */
    identity() {
      this.set(
        1,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Copies the values of the given matrix to this instance.
     *
     * @param {Matrix3} m - The matrix to copy.
     * @return {Matrix3} A reference to this matrix.
     */
    copy(m) {
      const te = this.elements;
      const me = m.elements;
      te[0] = me[0];
      te[1] = me[1];
      te[2] = me[2];
      te[3] = me[3];
      te[4] = me[4];
      te[5] = me[5];
      te[6] = me[6];
      te[7] = me[7];
      te[8] = me[8];
      return this;
    }
    /**
     * Extracts the basis of this matrix into the three axis vectors provided.
     *
     * @param {Vector3} xAxis - The basis's x axis.
     * @param {Vector3} yAxis - The basis's y axis.
     * @param {Vector3} zAxis - The basis's z axis.
     * @return {Matrix3} A reference to this matrix.
     */
    extractBasis(xAxis, yAxis, zAxis) {
      xAxis.setFromMatrix3Column(this, 0);
      yAxis.setFromMatrix3Column(this, 1);
      zAxis.setFromMatrix3Column(this, 2);
      return this;
    }
    /**
     * Set this matrix to the upper 3x3 matrix of the given 4x4 matrix.
     *
     * @param {Matrix4} m - The 4x4 matrix.
     * @return {Matrix3} A reference to this matrix.
     */
    setFromMatrix4(m) {
      const me = m.elements;
      this.set(
        me[0],
        me[4],
        me[8],
        me[1],
        me[5],
        me[9],
        me[2],
        me[6],
        me[10]
      );
      return this;
    }
    /**
     * Post-multiplies this matrix by the given 3x3 matrix.
     *
     * @param {Matrix3} m - The matrix to multiply with.
     * @return {Matrix3} A reference to this matrix.
     */
    multiply(m) {
      return this.multiplyMatrices(this, m);
    }
    /**
     * Pre-multiplies this matrix by the given 3x3 matrix.
     *
     * @param {Matrix3} m - The matrix to multiply with.
     * @return {Matrix3} A reference to this matrix.
     */
    premultiply(m) {
      return this.multiplyMatrices(m, this);
    }
    /**
     * Multiples the given 3x3 matrices and stores the result
     * in this matrix.
     *
     * @param {Matrix3} a - The first matrix.
     * @param {Matrix3} b - The second matrix.
     * @return {Matrix3} A reference to this matrix.
     */
    multiplyMatrices(a, b) {
      const ae = a.elements;
      const be = b.elements;
      const te = this.elements;
      const a11 = ae[0], a12 = ae[3], a13 = ae[6];
      const a21 = ae[1], a22 = ae[4], a23 = ae[7];
      const a31 = ae[2], a32 = ae[5], a33 = ae[8];
      const b11 = be[0], b12 = be[3], b13 = be[6];
      const b21 = be[1], b22 = be[4], b23 = be[7];
      const b31 = be[2], b32 = be[5], b33 = be[8];
      te[0] = a11 * b11 + a12 * b21 + a13 * b31;
      te[3] = a11 * b12 + a12 * b22 + a13 * b32;
      te[6] = a11 * b13 + a12 * b23 + a13 * b33;
      te[1] = a21 * b11 + a22 * b21 + a23 * b31;
      te[4] = a21 * b12 + a22 * b22 + a23 * b32;
      te[7] = a21 * b13 + a22 * b23 + a23 * b33;
      te[2] = a31 * b11 + a32 * b21 + a33 * b31;
      te[5] = a31 * b12 + a32 * b22 + a33 * b32;
      te[8] = a31 * b13 + a32 * b23 + a33 * b33;
      return this;
    }
    /**
     * Multiplies every component of the matrix by the given scalar.
     *
     * @param {number} s - The scalar.
     * @return {Matrix3} A reference to this matrix.
     */
    multiplyScalar(s) {
      const te = this.elements;
      te[0] *= s;
      te[3] *= s;
      te[6] *= s;
      te[1] *= s;
      te[4] *= s;
      te[7] *= s;
      te[2] *= s;
      te[5] *= s;
      te[8] *= s;
      return this;
    }
    /**
     * Computes and returns the determinant of this matrix.
     *
     * @return {number} The determinant.
     */
    determinant() {
      const te = this.elements;
      const a = te[0], b = te[1], c = te[2], d = te[3], e = te[4], f = te[5], g = te[6], h = te[7], i = te[8];
      return a * e * i - a * f * h - b * d * i + b * f * g + c * d * h - c * e * g;
    }
    /**
     * Inverts this matrix, using the [analytic method]{@link https://en.wikipedia.org/wiki/Invertible_matrix#Analytic_solution}.
     * You can not invert with a determinant of zero. If you attempt this, the method produces
     * a zero matrix instead.
     *
     * @return {Matrix3} A reference to this matrix.
     */
    invert() {
      const te = this.elements, n11 = te[0], n21 = te[1], n31 = te[2], n12 = te[3], n22 = te[4], n32 = te[5], n13 = te[6], n23 = te[7], n33 = te[8], t11 = n33 * n22 - n32 * n23, t12 = n32 * n13 - n33 * n12, t13 = n23 * n12 - n22 * n13, det = n11 * t11 + n21 * t12 + n31 * t13;
      if (det === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
      const detInv = 1 / det;
      te[0] = t11 * detInv;
      te[1] = (n31 * n23 - n33 * n21) * detInv;
      te[2] = (n32 * n21 - n31 * n22) * detInv;
      te[3] = t12 * detInv;
      te[4] = (n33 * n11 - n31 * n13) * detInv;
      te[5] = (n31 * n12 - n32 * n11) * detInv;
      te[6] = t13 * detInv;
      te[7] = (n21 * n13 - n23 * n11) * detInv;
      te[8] = (n22 * n11 - n21 * n12) * detInv;
      return this;
    }
    /**
     * Transposes this matrix in place.
     *
     * @return {Matrix3} A reference to this matrix.
     */
    transpose() {
      let tmp;
      const m = this.elements;
      tmp = m[1];
      m[1] = m[3];
      m[3] = tmp;
      tmp = m[2];
      m[2] = m[6];
      m[6] = tmp;
      tmp = m[5];
      m[5] = m[7];
      m[7] = tmp;
      return this;
    }
    /**
     * Computes the normal matrix which is the inverse transpose of the upper
     * left 3x3 portion of the given 4x4 matrix.
     *
     * @param {Matrix4} matrix4 - The 4x4 matrix.
     * @return {Matrix3} A reference to this matrix.
     */
    getNormalMatrix(matrix4) {
      return this.setFromMatrix4(matrix4).invert().transpose();
    }
    /**
     * Transposes this matrix into the supplied array, and returns itself unchanged.
     *
     * @param {Array<number>} r - An array to store the transposed matrix elements.
     * @return {Matrix3} A reference to this matrix.
     */
    transposeIntoArray(r) {
      const m = this.elements;
      r[0] = m[0];
      r[1] = m[3];
      r[2] = m[6];
      r[3] = m[1];
      r[4] = m[4];
      r[5] = m[7];
      r[6] = m[2];
      r[7] = m[5];
      r[8] = m[8];
      return this;
    }
    /**
     * Sets the UV transform matrix from offset, repeat, rotation, and center.
     *
     * @param {number} tx - Offset x.
     * @param {number} ty - Offset y.
     * @param {number} sx - Repeat x.
     * @param {number} sy - Repeat y.
     * @param {number} rotation - Rotation, in radians. Positive values rotate counterclockwise.
     * @param {number} cx - Center x of rotation.
     * @param {number} cy - Center y of rotation
     * @return {Matrix3} A reference to this matrix.
     */
    setUvTransform(tx, ty, sx, sy, rotation, cx, cy) {
      const c = Math.cos(rotation);
      const s = Math.sin(rotation);
      this.set(
        sx * c,
        sx * s,
        -sx * (c * cx + s * cy) + cx + tx,
        -sy * s,
        sy * c,
        -sy * (-s * cx + c * cy) + cy + ty,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Scales this matrix with the given scalar values.
     *
     * @param {number} sx - The amount to scale in the X axis.
     * @param {number} sy - The amount to scale in the Y axis.
     * @return {Matrix3} A reference to this matrix.
     */
    scale(sx, sy) {
      this.premultiply(_m3.makeScale(sx, sy));
      return this;
    }
    /**
     * Rotates this matrix by the given angle.
     *
     * @param {number} theta - The rotation in radians.
     * @return {Matrix3} A reference to this matrix.
     */
    rotate(theta) {
      this.premultiply(_m3.makeRotation(-theta));
      return this;
    }
    /**
     * Translates this matrix by the given scalar values.
     *
     * @param {number} tx - The amount to translate in the X axis.
     * @param {number} ty - The amount to translate in the Y axis.
     * @return {Matrix3} A reference to this matrix.
     */
    translate(tx, ty) {
      this.premultiply(_m3.makeTranslation(tx, ty));
      return this;
    }
    // for 2D Transforms
    /**
     * Sets this matrix as a 2D translation transform.
     *
     * @param {number|Vector2} x - The amount to translate in the X axis or alternatively a translation vector.
     * @param {number} y - The amount to translate in the Y axis.
     * @return {Matrix3} A reference to this matrix.
     */
    makeTranslation(x, y) {
      if (x.isVector2) {
        this.set(
          1,
          0,
          x.x,
          0,
          1,
          x.y,
          0,
          0,
          1
        );
      } else {
        this.set(
          1,
          0,
          x,
          0,
          1,
          y,
          0,
          0,
          1
        );
      }
      return this;
    }
    /**
     * Sets this matrix as a 2D rotational transformation.
     *
     * @param {number} theta - The rotation in radians.
     * @return {Matrix3} A reference to this matrix.
     */
    makeRotation(theta) {
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      this.set(
        c,
        -s,
        0,
        s,
        c,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Sets this matrix as a 2D scale transform.
     *
     * @param {number} x - The amount to scale in the X axis.
     * @param {number} y - The amount to scale in the Y axis.
     * @return {Matrix3} A reference to this matrix.
     */
    makeScale(x, y) {
      this.set(
        x,
        0,
        0,
        0,
        y,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Returns `true` if this matrix is equal with the given one.
     *
     * @param {Matrix3} matrix - The matrix to test for equality.
     * @return {boolean} Whether this matrix is equal with the given one.
     */
    equals(matrix) {
      const te = this.elements;
      const me = matrix.elements;
      for (let i = 0; i < 9; i++) {
        if (te[i] !== me[i]) return false;
      }
      return true;
    }
    /**
     * Sets the elements of the matrix from the given array.
     *
     * @param {Array<number>} array - The matrix elements in column-major order.
     * @param {number} [offset=0] - Index of the first element in the array.
     * @return {Matrix3} A reference to this matrix.
     */
    fromArray(array, offset = 0) {
      for (let i = 0; i < 9; i++) {
        this.elements[i] = array[i + offset];
      }
      return this;
    }
    /**
     * Writes the elements of this matrix to the given array. If no array is provided,
     * the method returns a new instance.
     *
     * @param {Array<number>} [array=[]] - The target array holding the matrix elements in column-major order.
     * @param {number} [offset=0] - Index of the first element in the array.
     * @return {Array<number>} The matrix elements in column-major order.
     */
    toArray(array = [], offset = 0) {
      const te = this.elements;
      array[offset] = te[0];
      array[offset + 1] = te[1];
      array[offset + 2] = te[2];
      array[offset + 3] = te[3];
      array[offset + 4] = te[4];
      array[offset + 5] = te[5];
      array[offset + 6] = te[6];
      array[offset + 7] = te[7];
      array[offset + 8] = te[8];
      return array;
    }
    /**
     * Returns a matrix with copied values from this instance.
     *
     * @return {Matrix3} A clone of this instance.
     */
    clone() {
      return new this.constructor().fromArray(this.elements);
    }
  };
  var _m3 = /* @__PURE__ */ new Matrix3();
  function createElementNS(name) {
    return document.createElementNS("http://www.w3.org/1999/xhtml", name);
  }
  var _cache = {};
  function warnOnce(message) {
    if (message in _cache) return;
    _cache[message] = true;
    console.warn(message);
  }
  var LINEAR_REC709_TO_XYZ = /* @__PURE__ */ new Matrix3().set(
    0.4123908,
    0.3575843,
    0.1804808,
    0.212639,
    0.7151687,
    0.0721923,
    0.0193308,
    0.1191948,
    0.9505322
  );
  var XYZ_TO_LINEAR_REC709 = /* @__PURE__ */ new Matrix3().set(
    3.2409699,
    -1.5373832,
    -0.4986108,
    -0.9692436,
    1.8759675,
    0.0415551,
    0.0556301,
    -0.203977,
    1.0569715
  );
  function createColorManagement() {
    const ColorManagement2 = {
      enabled: true,
      workingColorSpace: LinearSRGBColorSpace,
      /**
       * Implementations of supported color spaces.
       *
       * Required:
       *	- primaries: chromaticity coordinates [ rx ry gx gy bx by ]
       *	- whitePoint: reference white [ x y ]
       *	- transfer: transfer function (pre-defined)
       *	- toXYZ: Matrix3 RGB to XYZ transform
       *	- fromXYZ: Matrix3 XYZ to RGB transform
       *	- luminanceCoefficients: RGB luminance coefficients
       *
       * Optional:
       *  - outputColorSpaceConfig: { drawingBufferColorSpace: ColorSpace, toneMappingMode: 'extended' | 'standard' }
       *  - workingColorSpaceConfig: { unpackColorSpace: ColorSpace }
       *
       * Reference:
       * - https://www.russellcottrell.com/photo/matrixCalculator.htm
       */
      spaces: {},
      convert: function(color, sourceColorSpace, targetColorSpace) {
        if (this.enabled === false || sourceColorSpace === targetColorSpace || !sourceColorSpace || !targetColorSpace) {
          return color;
        }
        if (this.spaces[sourceColorSpace].transfer === SRGBTransfer) {
          color.r = SRGBToLinear(color.r);
          color.g = SRGBToLinear(color.g);
          color.b = SRGBToLinear(color.b);
        }
        if (this.spaces[sourceColorSpace].primaries !== this.spaces[targetColorSpace].primaries) {
          color.applyMatrix3(this.spaces[sourceColorSpace].toXYZ);
          color.applyMatrix3(this.spaces[targetColorSpace].fromXYZ);
        }
        if (this.spaces[targetColorSpace].transfer === SRGBTransfer) {
          color.r = LinearToSRGB(color.r);
          color.g = LinearToSRGB(color.g);
          color.b = LinearToSRGB(color.b);
        }
        return color;
      },
      workingToColorSpace: function(color, targetColorSpace) {
        return this.convert(color, this.workingColorSpace, targetColorSpace);
      },
      colorSpaceToWorking: function(color, sourceColorSpace) {
        return this.convert(color, sourceColorSpace, this.workingColorSpace);
      },
      getPrimaries: function(colorSpace) {
        return this.spaces[colorSpace].primaries;
      },
      getTransfer: function(colorSpace) {
        if (colorSpace === NoColorSpace) return LinearTransfer;
        return this.spaces[colorSpace].transfer;
      },
      getToneMappingMode: function(colorSpace) {
        return this.spaces[colorSpace].outputColorSpaceConfig.toneMappingMode || "standard";
      },
      getLuminanceCoefficients: function(target, colorSpace = this.workingColorSpace) {
        return target.fromArray(this.spaces[colorSpace].luminanceCoefficients);
      },
      define: function(colorSpaces) {
        Object.assign(this.spaces, colorSpaces);
      },
      // Internal APIs
      _getMatrix: function(targetMatrix, sourceColorSpace, targetColorSpace) {
        return targetMatrix.copy(this.spaces[sourceColorSpace].toXYZ).multiply(this.spaces[targetColorSpace].fromXYZ);
      },
      _getDrawingBufferColorSpace: function(colorSpace) {
        return this.spaces[colorSpace].outputColorSpaceConfig.drawingBufferColorSpace;
      },
      _getUnpackColorSpace: function(colorSpace = this.workingColorSpace) {
        return this.spaces[colorSpace].workingColorSpaceConfig.unpackColorSpace;
      },
      // Deprecated
      fromWorkingColorSpace: function(color, targetColorSpace) {
        warnOnce("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().");
        return ColorManagement2.workingToColorSpace(color, targetColorSpace);
      },
      toWorkingColorSpace: function(color, sourceColorSpace) {
        warnOnce("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().");
        return ColorManagement2.colorSpaceToWorking(color, sourceColorSpace);
      }
    };
    const REC709_PRIMARIES = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06];
    const REC709_LUMINANCE_COEFFICIENTS = [0.2126, 0.7152, 0.0722];
    const D65 = [0.3127, 0.329];
    ColorManagement2.define({
      [LinearSRGBColorSpace]: {
        primaries: REC709_PRIMARIES,
        whitePoint: D65,
        transfer: LinearTransfer,
        toXYZ: LINEAR_REC709_TO_XYZ,
        fromXYZ: XYZ_TO_LINEAR_REC709,
        luminanceCoefficients: REC709_LUMINANCE_COEFFICIENTS,
        workingColorSpaceConfig: { unpackColorSpace: SRGBColorSpace },
        outputColorSpaceConfig: { drawingBufferColorSpace: SRGBColorSpace }
      },
      [SRGBColorSpace]: {
        primaries: REC709_PRIMARIES,
        whitePoint: D65,
        transfer: SRGBTransfer,
        toXYZ: LINEAR_REC709_TO_XYZ,
        fromXYZ: XYZ_TO_LINEAR_REC709,
        luminanceCoefficients: REC709_LUMINANCE_COEFFICIENTS,
        outputColorSpaceConfig: { drawingBufferColorSpace: SRGBColorSpace }
      }
    });
    return ColorManagement2;
  }
  var ColorManagement = /* @__PURE__ */ createColorManagement();
  function SRGBToLinear(c) {
    return c < 0.04045 ? c * 0.0773993808 : Math.pow(c * 0.9478672986 + 0.0521327014, 2.4);
  }
  function LinearToSRGB(c) {
    return c < 31308e-7 ? c * 12.92 : 1.055 * Math.pow(c, 0.41666) - 0.055;
  }
  var _canvas;
  var ImageUtils = class {
    /**
     * Returns a data URI containing a representation of the given image.
     *
     * @param {(HTMLImageElement|HTMLCanvasElement)} image - The image object.
     * @param {string} [type='image/png'] - Indicates the image format.
     * @return {string} The data URI.
     */
    static getDataURL(image, type = "image/png") {
      if (/^data:/i.test(image.src)) {
        return image.src;
      }
      if (typeof HTMLCanvasElement === "undefined") {
        return image.src;
      }
      let canvas;
      if (image instanceof HTMLCanvasElement) {
        canvas = image;
      } else {
        if (_canvas === void 0) _canvas = createElementNS("canvas");
        _canvas.width = image.width;
        _canvas.height = image.height;
        const context2 = _canvas.getContext("2d");
        if (image instanceof ImageData) {
          context2.putImageData(image, 0, 0);
        } else {
          context2.drawImage(image, 0, 0, image.width, image.height);
        }
        canvas = _canvas;
      }
      return canvas.toDataURL(type);
    }
    /**
     * Converts the given sRGB image data to linear color space.
     *
     * @param {(HTMLImageElement|HTMLCanvasElement|ImageBitmap|Object)} image - The image object.
     * @return {HTMLCanvasElement|Object} The converted image.
     */
    static sRGBToLinear(image) {
      if (typeof HTMLImageElement !== "undefined" && image instanceof HTMLImageElement || typeof HTMLCanvasElement !== "undefined" && image instanceof HTMLCanvasElement || typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap) {
        const canvas = createElementNS("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const context2 = canvas.getContext("2d");
        context2.drawImage(image, 0, 0, image.width, image.height);
        const imageData = context2.getImageData(0, 0, image.width, image.height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i++) {
          data[i] = SRGBToLinear(data[i] / 255) * 255;
        }
        context2.putImageData(imageData, 0, 0);
        return canvas;
      } else if (image.data) {
        const data = image.data.slice(0);
        for (let i = 0; i < data.length; i++) {
          if (data instanceof Uint8Array || data instanceof Uint8ClampedArray) {
            data[i] = Math.floor(SRGBToLinear(data[i] / 255) * 255);
          } else {
            data[i] = SRGBToLinear(data[i]);
          }
        }
        return {
          data,
          width: image.width,
          height: image.height
        };
      } else {
        console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.");
        return image;
      }
    }
  };
  var _sourceId = 0;
  var Source = class {
    /**
     * Constructs a new video texture.
     *
     * @param {any} [data=null] - The data definition of a texture.
     */
    constructor(data = null) {
      this.isSource = true;
      Object.defineProperty(this, "id", { value: _sourceId++ });
      this.uuid = generateUUID();
      this.data = data;
      this.dataReady = true;
      this.version = 0;
    }
    /**
     * Returns the dimensions of the source into the given target vector.
     *
     * @param {(Vector2|Vector3)} target - The target object the result is written into.
     * @return {(Vector2|Vector3)} The dimensions of the source.
     */
    getSize(target) {
      const data = this.data;
      if (typeof HTMLVideoElement !== "undefined" && data instanceof HTMLVideoElement) {
        target.set(data.videoWidth, data.videoHeight, 0);
      } else if (data instanceof VideoFrame) {
        target.set(data.displayHeight, data.displayWidth, 0);
      } else if (data !== null) {
        target.set(data.width, data.height, data.depth || 0);
      } else {
        target.set(0, 0, 0);
      }
      return target;
    }
    /**
     * When the property is set to `true`, the engine allocates the memory
     * for the texture (if necessary) and triggers the actual texture upload
     * to the GPU next time the source is used.
     *
     * @type {boolean}
     * @default false
     * @param {boolean} value
     */
    set needsUpdate(value) {
      if (value === true) this.version++;
    }
    /**
     * Serializes the source into JSON.
     *
     * @param {?(Object|string)} meta - An optional value holding meta information about the serialization.
     * @return {Object} A JSON object representing the serialized source.
     * @see {@link ObjectLoader#parse}
     */
    toJSON(meta) {
      const isRootObject = meta === void 0 || typeof meta === "string";
      if (!isRootObject && meta.images[this.uuid] !== void 0) {
        return meta.images[this.uuid];
      }
      const output = {
        uuid: this.uuid,
        url: ""
      };
      const data = this.data;
      if (data !== null) {
        let url;
        if (Array.isArray(data)) {
          url = [];
          for (let i = 0, l = data.length; i < l; i++) {
            if (data[i].isDataTexture) {
              url.push(serializeImage(data[i].image));
            } else {
              url.push(serializeImage(data[i]));
            }
          }
        } else {
          url = serializeImage(data);
        }
        output.url = url;
      }
      if (!isRootObject) {
        meta.images[this.uuid] = output;
      }
      return output;
    }
  };
  function serializeImage(image) {
    if (typeof HTMLImageElement !== "undefined" && image instanceof HTMLImageElement || typeof HTMLCanvasElement !== "undefined" && image instanceof HTMLCanvasElement || typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap) {
      return ImageUtils.getDataURL(image);
    } else {
      if (image.data) {
        return {
          data: Array.from(image.data),
          width: image.width,
          height: image.height,
          type: image.data.constructor.name
        };
      } else {
        console.warn("THREE.Texture: Unable to serialize Texture.");
        return {};
      }
    }
  }
  var _textureId = 0;
  var _tempVec3 = /* @__PURE__ */ new Vector3();
  var Texture = class _Texture extends EventDispatcher {
    /**
     * Constructs a new texture.
     *
     * @param {?Object} [image=Texture.DEFAULT_IMAGE] - The image holding the texture data.
     * @param {number} [mapping=Texture.DEFAULT_MAPPING] - The texture mapping.
     * @param {number} [wrapS=ClampToEdgeWrapping] - The wrapS value.
     * @param {number} [wrapT=ClampToEdgeWrapping] - The wrapT value.
     * @param {number} [magFilter=LinearFilter] - The mag filter value.
     * @param {number} [minFilter=LinearMipmapLinearFilter] - The min filter value.
     * @param {number} [format=RGBAFormat] - The texture format.
     * @param {number} [type=UnsignedByteType] - The texture type.
     * @param {number} [anisotropy=Texture.DEFAULT_ANISOTROPY] - The anisotropy value.
     * @param {string} [colorSpace=NoColorSpace] - The color space.
     */
    constructor(image = _Texture.DEFAULT_IMAGE, mapping = _Texture.DEFAULT_MAPPING, wrapS = ClampToEdgeWrapping, wrapT = ClampToEdgeWrapping, magFilter = LinearFilter, minFilter = LinearMipmapLinearFilter, format3 = RGBAFormat, type = UnsignedByteType, anisotropy = _Texture.DEFAULT_ANISOTROPY, colorSpace = NoColorSpace) {
      super();
      this.isTexture = true;
      Object.defineProperty(this, "id", { value: _textureId++ });
      this.uuid = generateUUID();
      this.name = "";
      this.source = new Source(image);
      this.mipmaps = [];
      this.mapping = mapping;
      this.channel = 0;
      this.wrapS = wrapS;
      this.wrapT = wrapT;
      this.magFilter = magFilter;
      this.minFilter = minFilter;
      this.anisotropy = anisotropy;
      this.format = format3;
      this.internalFormat = null;
      this.type = type;
      this.offset = new Vector2(0, 0);
      this.repeat = new Vector2(1, 1);
      this.center = new Vector2(0, 0);
      this.rotation = 0;
      this.matrixAutoUpdate = true;
      this.matrix = new Matrix3();
      this.generateMipmaps = true;
      this.premultiplyAlpha = false;
      this.flipY = true;
      this.unpackAlignment = 4;
      this.colorSpace = colorSpace;
      this.userData = {};
      this.updateRanges = [];
      this.version = 0;
      this.onUpdate = null;
      this.renderTarget = null;
      this.isRenderTargetTexture = false;
      this.isArrayTexture = image && image.depth && image.depth > 1 ? true : false;
      this.pmremVersion = 0;
    }
    /**
     * The width of the texture in pixels.
     */
    get width() {
      return this.source.getSize(_tempVec3).x;
    }
    /**
     * The height of the texture in pixels.
     */
    get height() {
      return this.source.getSize(_tempVec3).y;
    }
    /**
     * The depth of the texture in pixels.
     */
    get depth() {
      return this.source.getSize(_tempVec3).z;
    }
    /**
     * The image object holding the texture data.
     *
     * @type {?Object}
     */
    get image() {
      return this.source.data;
    }
    set image(value = null) {
      this.source.data = value;
    }
    /**
     * Updates the texture transformation matrix from the from the properties {@link Texture#offset},
     * {@link Texture#repeat}, {@link Texture#rotation}, and {@link Texture#center}.
     */
    updateMatrix() {
      this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
    }
    /**
     * Adds a range of data in the data texture to be updated on the GPU.
     *
     * @param {number} start - Position at which to start update.
     * @param {number} count - The number of components to update.
     */
    addUpdateRange(start, count) {
      this.updateRanges.push({ start, count });
    }
    /**
     * Clears the update ranges.
     */
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    /**
     * Returns a new texture with copied values from this instance.
     *
     * @return {Texture} A clone of this instance.
     */
    clone() {
      return new this.constructor().copy(this);
    }
    /**
     * Copies the values of the given texture to this instance.
     *
     * @param {Texture} source - The texture to copy.
     * @return {Texture} A reference to this instance.
     */
    copy(source2) {
      this.name = source2.name;
      this.source = source2.source;
      this.mipmaps = source2.mipmaps.slice(0);
      this.mapping = source2.mapping;
      this.channel = source2.channel;
      this.wrapS = source2.wrapS;
      this.wrapT = source2.wrapT;
      this.magFilter = source2.magFilter;
      this.minFilter = source2.minFilter;
      this.anisotropy = source2.anisotropy;
      this.format = source2.format;
      this.internalFormat = source2.internalFormat;
      this.type = source2.type;
      this.offset.copy(source2.offset);
      this.repeat.copy(source2.repeat);
      this.center.copy(source2.center);
      this.rotation = source2.rotation;
      this.matrixAutoUpdate = source2.matrixAutoUpdate;
      this.matrix.copy(source2.matrix);
      this.generateMipmaps = source2.generateMipmaps;
      this.premultiplyAlpha = source2.premultiplyAlpha;
      this.flipY = source2.flipY;
      this.unpackAlignment = source2.unpackAlignment;
      this.colorSpace = source2.colorSpace;
      this.renderTarget = source2.renderTarget;
      this.isRenderTargetTexture = source2.isRenderTargetTexture;
      this.isArrayTexture = source2.isArrayTexture;
      this.userData = JSON.parse(JSON.stringify(source2.userData));
      this.needsUpdate = true;
      return this;
    }
    /**
     * Sets this texture's properties based on `values`.
     * @param {Object} values - A container with texture parameters.
     */
    setValues(values) {
      for (const key in values) {
        const newValue = values[key];
        if (newValue === void 0) {
          console.warn(`THREE.Texture.setValues(): parameter '${key}' has value of undefined.`);
          continue;
        }
        const currentValue = this[key];
        if (currentValue === void 0) {
          console.warn(`THREE.Texture.setValues(): property '${key}' does not exist.`);
          continue;
        }
        if (currentValue && newValue && (currentValue.isVector2 && newValue.isVector2)) {
          currentValue.copy(newValue);
        } else if (currentValue && newValue && (currentValue.isVector3 && newValue.isVector3)) {
          currentValue.copy(newValue);
        } else if (currentValue && newValue && (currentValue.isMatrix3 && newValue.isMatrix3)) {
          currentValue.copy(newValue);
        } else {
          this[key] = newValue;
        }
      }
    }
    /**
     * Serializes the texture into JSON.
     *
     * @param {?(Object|string)} meta - An optional value holding meta information about the serialization.
     * @return {Object} A JSON object representing the serialized texture.
     * @see {@link ObjectLoader#parse}
     */
    toJSON(meta) {
      const isRootObject = meta === void 0 || typeof meta === "string";
      if (!isRootObject && meta.textures[this.uuid] !== void 0) {
        return meta.textures[this.uuid];
      }
      const output = {
        metadata: {
          version: 4.7,
          type: "Texture",
          generator: "Texture.toJSON"
        },
        uuid: this.uuid,
        name: this.name,
        image: this.source.toJSON(meta).uuid,
        mapping: this.mapping,
        channel: this.channel,
        repeat: [this.repeat.x, this.repeat.y],
        offset: [this.offset.x, this.offset.y],
        center: [this.center.x, this.center.y],
        rotation: this.rotation,
        wrap: [this.wrapS, this.wrapT],
        format: this.format,
        internalFormat: this.internalFormat,
        type: this.type,
        colorSpace: this.colorSpace,
        minFilter: this.minFilter,
        magFilter: this.magFilter,
        anisotropy: this.anisotropy,
        flipY: this.flipY,
        generateMipmaps: this.generateMipmaps,
        premultiplyAlpha: this.premultiplyAlpha,
        unpackAlignment: this.unpackAlignment
      };
      if (Object.keys(this.userData).length > 0) output.userData = this.userData;
      if (!isRootObject) {
        meta.textures[this.uuid] = output;
      }
      return output;
    }
    /**
     * Frees the GPU-related resources allocated by this instance. Call this
     * method whenever this instance is no longer used in your app.
     *
     * @fires Texture#dispose
     */
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
    /**
     * Transforms the given uv vector with the textures uv transformation matrix.
     *
     * @param {Vector2} uv - The uv vector.
     * @return {Vector2} The transformed uv vector.
     */
    transformUv(uv) {
      if (this.mapping !== UVMapping) return uv;
      uv.applyMatrix3(this.matrix);
      if (uv.x < 0 || uv.x > 1) {
        switch (this.wrapS) {
          case RepeatWrapping:
            uv.x = uv.x - Math.floor(uv.x);
            break;
          case ClampToEdgeWrapping:
            uv.x = uv.x < 0 ? 0 : 1;
            break;
          case MirroredRepeatWrapping:
            if (Math.abs(Math.floor(uv.x) % 2) === 1) {
              uv.x = Math.ceil(uv.x) - uv.x;
            } else {
              uv.x = uv.x - Math.floor(uv.x);
            }
            break;
        }
      }
      if (uv.y < 0 || uv.y > 1) {
        switch (this.wrapT) {
          case RepeatWrapping:
            uv.y = uv.y - Math.floor(uv.y);
            break;
          case ClampToEdgeWrapping:
            uv.y = uv.y < 0 ? 0 : 1;
            break;
          case MirroredRepeatWrapping:
            if (Math.abs(Math.floor(uv.y) % 2) === 1) {
              uv.y = Math.ceil(uv.y) - uv.y;
            } else {
              uv.y = uv.y - Math.floor(uv.y);
            }
            break;
        }
      }
      if (this.flipY) {
        uv.y = 1 - uv.y;
      }
      return uv;
    }
    /**
     * Setting this property to `true` indicates the engine the texture
     * must be updated in the next render. This triggers a texture upload
     * to the GPU and ensures correct texture parameter configuration.
     *
     * @type {boolean}
     * @default false
     * @param {boolean} value
     */
    set needsUpdate(value) {
      if (value === true) {
        this.version++;
        this.source.needsUpdate = true;
      }
    }
    /**
     * Setting this property to `true` indicates the engine the PMREM
     * must be regenerated.
     *
     * @type {boolean}
     * @default false
     * @param {boolean} value
     */
    set needsPMREMUpdate(value) {
      if (value === true) {
        this.pmremVersion++;
      }
    }
  };
  Texture.DEFAULT_IMAGE = null;
  Texture.DEFAULT_MAPPING = UVMapping;
  Texture.DEFAULT_ANISOTROPY = 1;
  var Matrix4 = class _Matrix4 {
    /**
     * Constructs a new 4x4 matrix. The arguments are supposed to be
     * in row-major order. If no arguments are provided, the constructor
     * initializes the matrix as an identity matrix.
     *
     * @param {number} [n11] - 1-1 matrix element.
     * @param {number} [n12] - 1-2 matrix element.
     * @param {number} [n13] - 1-3 matrix element.
     * @param {number} [n14] - 1-4 matrix element.
     * @param {number} [n21] - 2-1 matrix element.
     * @param {number} [n22] - 2-2 matrix element.
     * @param {number} [n23] - 2-3 matrix element.
     * @param {number} [n24] - 2-4 matrix element.
     * @param {number} [n31] - 3-1 matrix element.
     * @param {number} [n32] - 3-2 matrix element.
     * @param {number} [n33] - 3-3 matrix element.
     * @param {number} [n34] - 3-4 matrix element.
     * @param {number} [n41] - 4-1 matrix element.
     * @param {number} [n42] - 4-2 matrix element.
     * @param {number} [n43] - 4-3 matrix element.
     * @param {number} [n44] - 4-4 matrix element.
     */
    constructor(n11, n12, n13, n14, n21, n22, n23, n24, n31, n32, n33, n34, n41, n42, n43, n44) {
      _Matrix4.prototype.isMatrix4 = true;
      this.elements = [
        1,
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        1
      ];
      if (n11 !== void 0) {
        this.set(n11, n12, n13, n14, n21, n22, n23, n24, n31, n32, n33, n34, n41, n42, n43, n44);
      }
    }
    /**
     * Sets the elements of the matrix.The arguments are supposed to be
     * in row-major order.
     *
     * @param {number} [n11] - 1-1 matrix element.
     * @param {number} [n12] - 1-2 matrix element.
     * @param {number} [n13] - 1-3 matrix element.
     * @param {number} [n14] - 1-4 matrix element.
     * @param {number} [n21] - 2-1 matrix element.
     * @param {number} [n22] - 2-2 matrix element.
     * @param {number} [n23] - 2-3 matrix element.
     * @param {number} [n24] - 2-4 matrix element.
     * @param {number} [n31] - 3-1 matrix element.
     * @param {number} [n32] - 3-2 matrix element.
     * @param {number} [n33] - 3-3 matrix element.
     * @param {number} [n34] - 3-4 matrix element.
     * @param {number} [n41] - 4-1 matrix element.
     * @param {number} [n42] - 4-2 matrix element.
     * @param {number} [n43] - 4-3 matrix element.
     * @param {number} [n44] - 4-4 matrix element.
     * @return {Matrix4} A reference to this matrix.
     */
    set(n11, n12, n13, n14, n21, n22, n23, n24, n31, n32, n33, n34, n41, n42, n43, n44) {
      const te = this.elements;
      te[0] = n11;
      te[4] = n12;
      te[8] = n13;
      te[12] = n14;
      te[1] = n21;
      te[5] = n22;
      te[9] = n23;
      te[13] = n24;
      te[2] = n31;
      te[6] = n32;
      te[10] = n33;
      te[14] = n34;
      te[3] = n41;
      te[7] = n42;
      te[11] = n43;
      te[15] = n44;
      return this;
    }
    /**
     * Sets this matrix to the 4x4 identity matrix.
     *
     * @return {Matrix4} A reference to this matrix.
     */
    identity() {
      this.set(
        1,
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Returns a matrix with copied values from this instance.
     *
     * @return {Matrix4} A clone of this instance.
     */
    clone() {
      return new _Matrix4().fromArray(this.elements);
    }
    /**
     * Copies the values of the given matrix to this instance.
     *
     * @param {Matrix4} m - The matrix to copy.
     * @return {Matrix4} A reference to this matrix.
     */
    copy(m) {
      const te = this.elements;
      const me = m.elements;
      te[0] = me[0];
      te[1] = me[1];
      te[2] = me[2];
      te[3] = me[3];
      te[4] = me[4];
      te[5] = me[5];
      te[6] = me[6];
      te[7] = me[7];
      te[8] = me[8];
      te[9] = me[9];
      te[10] = me[10];
      te[11] = me[11];
      te[12] = me[12];
      te[13] = me[13];
      te[14] = me[14];
      te[15] = me[15];
      return this;
    }
    /**
     * Copies the translation component of the given matrix
     * into this matrix's translation component.
     *
     * @param {Matrix4} m - The matrix to copy the translation component.
     * @return {Matrix4} A reference to this matrix.
     */
    copyPosition(m) {
      const te = this.elements, me = m.elements;
      te[12] = me[12];
      te[13] = me[13];
      te[14] = me[14];
      return this;
    }
    /**
     * Set the upper 3x3 elements of this matrix to the values of given 3x3 matrix.
     *
     * @param {Matrix3} m - The 3x3 matrix.
     * @return {Matrix4} A reference to this matrix.
     */
    setFromMatrix3(m) {
      const me = m.elements;
      this.set(
        me[0],
        me[3],
        me[6],
        0,
        me[1],
        me[4],
        me[7],
        0,
        me[2],
        me[5],
        me[8],
        0,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Extracts the basis of this matrix into the three axis vectors provided.
     *
     * @param {Vector3} xAxis - The basis's x axis.
     * @param {Vector3} yAxis - The basis's y axis.
     * @param {Vector3} zAxis - The basis's z axis.
     * @return {Matrix4} A reference to this matrix.
     */
    extractBasis(xAxis, yAxis, zAxis) {
      xAxis.setFromMatrixColumn(this, 0);
      yAxis.setFromMatrixColumn(this, 1);
      zAxis.setFromMatrixColumn(this, 2);
      return this;
    }
    /**
     * Sets the given basis vectors to this matrix.
     *
     * @param {Vector3} xAxis - The basis's x axis.
     * @param {Vector3} yAxis - The basis's y axis.
     * @param {Vector3} zAxis - The basis's z axis.
     * @return {Matrix4} A reference to this matrix.
     */
    makeBasis(xAxis, yAxis, zAxis) {
      this.set(
        xAxis.x,
        yAxis.x,
        zAxis.x,
        0,
        xAxis.y,
        yAxis.y,
        zAxis.y,
        0,
        xAxis.z,
        yAxis.z,
        zAxis.z,
        0,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Extracts the rotation component of the given matrix
     * into this matrix's rotation component.
     *
     * Note: This method does not support reflection matrices.
     *
     * @param {Matrix4} m - The matrix.
     * @return {Matrix4} A reference to this matrix.
     */
    extractRotation(m) {
      const te = this.elements;
      const me = m.elements;
      const scaleX = 1 / _v1$5.setFromMatrixColumn(m, 0).length();
      const scaleY = 1 / _v1$5.setFromMatrixColumn(m, 1).length();
      const scaleZ = 1 / _v1$5.setFromMatrixColumn(m, 2).length();
      te[0] = me[0] * scaleX;
      te[1] = me[1] * scaleX;
      te[2] = me[2] * scaleX;
      te[3] = 0;
      te[4] = me[4] * scaleY;
      te[5] = me[5] * scaleY;
      te[6] = me[6] * scaleY;
      te[7] = 0;
      te[8] = me[8] * scaleZ;
      te[9] = me[9] * scaleZ;
      te[10] = me[10] * scaleZ;
      te[11] = 0;
      te[12] = 0;
      te[13] = 0;
      te[14] = 0;
      te[15] = 1;
      return this;
    }
    /**
     * Sets the rotation component (the upper left 3x3 matrix) of this matrix to
     * the rotation specified by the given Euler angles. The rest of
     * the matrix is set to the identity. Depending on the {@link Euler#order},
     * there are six possible outcomes. See [this page]{@link https://en.wikipedia.org/wiki/Euler_angles#Rotation_matrix}
     * for a complete list.
     *
     * @param {Euler} euler - The Euler angles.
     * @return {Matrix4} A reference to this matrix.
     */
    makeRotationFromEuler(euler) {
      const te = this.elements;
      const x = euler.x, y = euler.y, z = euler.z;
      const a = Math.cos(x), b = Math.sin(x);
      const c = Math.cos(y), d = Math.sin(y);
      const e = Math.cos(z), f = Math.sin(z);
      if (euler.order === "XYZ") {
        const ae = a * e, af = a * f, be = b * e, bf = b * f;
        te[0] = c * e;
        te[4] = -c * f;
        te[8] = d;
        te[1] = af + be * d;
        te[5] = ae - bf * d;
        te[9] = -b * c;
        te[2] = bf - ae * d;
        te[6] = be + af * d;
        te[10] = a * c;
      } else if (euler.order === "YXZ") {
        const ce = c * e, cf = c * f, de = d * e, df = d * f;
        te[0] = ce + df * b;
        te[4] = de * b - cf;
        te[8] = a * d;
        te[1] = a * f;
        te[5] = a * e;
        te[9] = -b;
        te[2] = cf * b - de;
        te[6] = df + ce * b;
        te[10] = a * c;
      } else if (euler.order === "ZXY") {
        const ce = c * e, cf = c * f, de = d * e, df = d * f;
        te[0] = ce - df * b;
        te[4] = -a * f;
        te[8] = de + cf * b;
        te[1] = cf + de * b;
        te[5] = a * e;
        te[9] = df - ce * b;
        te[2] = -a * d;
        te[6] = b;
        te[10] = a * c;
      } else if (euler.order === "ZYX") {
        const ae = a * e, af = a * f, be = b * e, bf = b * f;
        te[0] = c * e;
        te[4] = be * d - af;
        te[8] = ae * d + bf;
        te[1] = c * f;
        te[5] = bf * d + ae;
        te[9] = af * d - be;
        te[2] = -d;
        te[6] = b * c;
        te[10] = a * c;
      } else if (euler.order === "YZX") {
        const ac = a * c, ad = a * d, bc = b * c, bd = b * d;
        te[0] = c * e;
        te[4] = bd - ac * f;
        te[8] = bc * f + ad;
        te[1] = f;
        te[5] = a * e;
        te[9] = -b * e;
        te[2] = -d * e;
        te[6] = ad * f + bc;
        te[10] = ac - bd * f;
      } else if (euler.order === "XZY") {
        const ac = a * c, ad = a * d, bc = b * c, bd = b * d;
        te[0] = c * e;
        te[4] = -f;
        te[8] = d * e;
        te[1] = ac * f + bd;
        te[5] = a * e;
        te[9] = ad * f - bc;
        te[2] = bc * f - ad;
        te[6] = b * e;
        te[10] = bd * f + ac;
      }
      te[3] = 0;
      te[7] = 0;
      te[11] = 0;
      te[12] = 0;
      te[13] = 0;
      te[14] = 0;
      te[15] = 1;
      return this;
    }
    /**
     * Sets the rotation component of this matrix to the rotation specified by
     * the given Quaternion as outlined [here]{@link https://en.wikipedia.org/wiki/Rotation_matrix#Quaternion}
     * The rest of the matrix is set to the identity.
     *
     * @param {Quaternion} q - The Quaternion.
     * @return {Matrix4} A reference to this matrix.
     */
    makeRotationFromQuaternion(q) {
      return this.compose(_zero, q, _one);
    }
    /**
     * Sets the rotation component of the transformation matrix, looking from `eye` towards
     * `target`, and oriented by the up-direction.
     *
     * @param {Vector3} eye - The eye vector.
     * @param {Vector3} target - The target vector.
     * @param {Vector3} up - The up vector.
     * @return {Matrix4} A reference to this matrix.
     */
    lookAt(eye, target, up) {
      const te = this.elements;
      _z.subVectors(eye, target);
      if (_z.lengthSq() === 0) {
        _z.z = 1;
      }
      _z.normalize();
      _x.crossVectors(up, _z);
      if (_x.lengthSq() === 0) {
        if (Math.abs(up.z) === 1) {
          _z.x += 1e-4;
        } else {
          _z.z += 1e-4;
        }
        _z.normalize();
        _x.crossVectors(up, _z);
      }
      _x.normalize();
      _y.crossVectors(_z, _x);
      te[0] = _x.x;
      te[4] = _y.x;
      te[8] = _z.x;
      te[1] = _x.y;
      te[5] = _y.y;
      te[9] = _z.y;
      te[2] = _x.z;
      te[6] = _y.z;
      te[10] = _z.z;
      return this;
    }
    /**
     * Post-multiplies this matrix by the given 4x4 matrix.
     *
     * @param {Matrix4} m - The matrix to multiply with.
     * @return {Matrix4} A reference to this matrix.
     */
    multiply(m) {
      return this.multiplyMatrices(this, m);
    }
    /**
     * Pre-multiplies this matrix by the given 4x4 matrix.
     *
     * @param {Matrix4} m - The matrix to multiply with.
     * @return {Matrix4} A reference to this matrix.
     */
    premultiply(m) {
      return this.multiplyMatrices(m, this);
    }
    /**
     * Multiples the given 4x4 matrices and stores the result
     * in this matrix.
     *
     * @param {Matrix4} a - The first matrix.
     * @param {Matrix4} b - The second matrix.
     * @return {Matrix4} A reference to this matrix.
     */
    multiplyMatrices(a, b) {
      const ae = a.elements;
      const be = b.elements;
      const te = this.elements;
      const a11 = ae[0], a12 = ae[4], a13 = ae[8], a14 = ae[12];
      const a21 = ae[1], a22 = ae[5], a23 = ae[9], a24 = ae[13];
      const a31 = ae[2], a32 = ae[6], a33 = ae[10], a34 = ae[14];
      const a41 = ae[3], a42 = ae[7], a43 = ae[11], a44 = ae[15];
      const b11 = be[0], b12 = be[4], b13 = be[8], b14 = be[12];
      const b21 = be[1], b22 = be[5], b23 = be[9], b24 = be[13];
      const b31 = be[2], b32 = be[6], b33 = be[10], b34 = be[14];
      const b41 = be[3], b42 = be[7], b43 = be[11], b44 = be[15];
      te[0] = a11 * b11 + a12 * b21 + a13 * b31 + a14 * b41;
      te[4] = a11 * b12 + a12 * b22 + a13 * b32 + a14 * b42;
      te[8] = a11 * b13 + a12 * b23 + a13 * b33 + a14 * b43;
      te[12] = a11 * b14 + a12 * b24 + a13 * b34 + a14 * b44;
      te[1] = a21 * b11 + a22 * b21 + a23 * b31 + a24 * b41;
      te[5] = a21 * b12 + a22 * b22 + a23 * b32 + a24 * b42;
      te[9] = a21 * b13 + a22 * b23 + a23 * b33 + a24 * b43;
      te[13] = a21 * b14 + a22 * b24 + a23 * b34 + a24 * b44;
      te[2] = a31 * b11 + a32 * b21 + a33 * b31 + a34 * b41;
      te[6] = a31 * b12 + a32 * b22 + a33 * b32 + a34 * b42;
      te[10] = a31 * b13 + a32 * b23 + a33 * b33 + a34 * b43;
      te[14] = a31 * b14 + a32 * b24 + a33 * b34 + a34 * b44;
      te[3] = a41 * b11 + a42 * b21 + a43 * b31 + a44 * b41;
      te[7] = a41 * b12 + a42 * b22 + a43 * b32 + a44 * b42;
      te[11] = a41 * b13 + a42 * b23 + a43 * b33 + a44 * b43;
      te[15] = a41 * b14 + a42 * b24 + a43 * b34 + a44 * b44;
      return this;
    }
    /**
     * Multiplies every component of the matrix by the given scalar.
     *
     * @param {number} s - The scalar.
     * @return {Matrix4} A reference to this matrix.
     */
    multiplyScalar(s) {
      const te = this.elements;
      te[0] *= s;
      te[4] *= s;
      te[8] *= s;
      te[12] *= s;
      te[1] *= s;
      te[5] *= s;
      te[9] *= s;
      te[13] *= s;
      te[2] *= s;
      te[6] *= s;
      te[10] *= s;
      te[14] *= s;
      te[3] *= s;
      te[7] *= s;
      te[11] *= s;
      te[15] *= s;
      return this;
    }
    /**
     * Computes and returns the determinant of this matrix.
     *
     * Based on the method outlined [here]{@link http://www.euclideanspace.com/maths/algebra/matrix/functions/inverse/fourD/index.html}.
     *
     * @return {number} The determinant.
     */
    determinant() {
      const te = this.elements;
      const n11 = te[0], n12 = te[4], n13 = te[8], n14 = te[12];
      const n21 = te[1], n22 = te[5], n23 = te[9], n24 = te[13];
      const n31 = te[2], n32 = te[6], n33 = te[10], n34 = te[14];
      const n41 = te[3], n42 = te[7], n43 = te[11], n44 = te[15];
      return n41 * (+n14 * n23 * n32 - n13 * n24 * n32 - n14 * n22 * n33 + n12 * n24 * n33 + n13 * n22 * n34 - n12 * n23 * n34) + n42 * (+n11 * n23 * n34 - n11 * n24 * n33 + n14 * n21 * n33 - n13 * n21 * n34 + n13 * n24 * n31 - n14 * n23 * n31) + n43 * (+n11 * n24 * n32 - n11 * n22 * n34 - n14 * n21 * n32 + n12 * n21 * n34 + n14 * n22 * n31 - n12 * n24 * n31) + n44 * (-n13 * n22 * n31 - n11 * n23 * n32 + n11 * n22 * n33 + n13 * n21 * n32 - n12 * n21 * n33 + n12 * n23 * n31);
    }
    /**
     * Transposes this matrix in place.
     *
     * @return {Matrix4} A reference to this matrix.
     */
    transpose() {
      const te = this.elements;
      let tmp;
      tmp = te[1];
      te[1] = te[4];
      te[4] = tmp;
      tmp = te[2];
      te[2] = te[8];
      te[8] = tmp;
      tmp = te[6];
      te[6] = te[9];
      te[9] = tmp;
      tmp = te[3];
      te[3] = te[12];
      te[12] = tmp;
      tmp = te[7];
      te[7] = te[13];
      te[13] = tmp;
      tmp = te[11];
      te[11] = te[14];
      te[14] = tmp;
      return this;
    }
    /**
     * Sets the position component for this matrix from the given vector,
     * without affecting the rest of the matrix.
     *
     * @param {number|Vector3} x - The x component of the vector or alternatively the vector object.
     * @param {number} y - The y component of the vector.
     * @param {number} z - The z component of the vector.
     * @return {Matrix4} A reference to this matrix.
     */
    setPosition(x, y, z) {
      const te = this.elements;
      if (x.isVector3) {
        te[12] = x.x;
        te[13] = x.y;
        te[14] = x.z;
      } else {
        te[12] = x;
        te[13] = y;
        te[14] = z;
      }
      return this;
    }
    /**
     * Inverts this matrix, using the [analytic method]{@link https://en.wikipedia.org/wiki/Invertible_matrix#Analytic_solution}.
     * You can not invert with a determinant of zero. If you attempt this, the method produces
     * a zero matrix instead.
     *
     * @return {Matrix4} A reference to this matrix.
     */
    invert() {
      const te = this.elements, n11 = te[0], n21 = te[1], n31 = te[2], n41 = te[3], n12 = te[4], n22 = te[5], n32 = te[6], n42 = te[7], n13 = te[8], n23 = te[9], n33 = te[10], n43 = te[11], n14 = te[12], n24 = te[13], n34 = te[14], n44 = te[15], t11 = n23 * n34 * n42 - n24 * n33 * n42 + n24 * n32 * n43 - n22 * n34 * n43 - n23 * n32 * n44 + n22 * n33 * n44, t12 = n14 * n33 * n42 - n13 * n34 * n42 - n14 * n32 * n43 + n12 * n34 * n43 + n13 * n32 * n44 - n12 * n33 * n44, t13 = n13 * n24 * n42 - n14 * n23 * n42 + n14 * n22 * n43 - n12 * n24 * n43 - n13 * n22 * n44 + n12 * n23 * n44, t14 = n14 * n23 * n32 - n13 * n24 * n32 - n14 * n22 * n33 + n12 * n24 * n33 + n13 * n22 * n34 - n12 * n23 * n34;
      const det = n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14;
      if (det === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      const detInv = 1 / det;
      te[0] = t11 * detInv;
      te[1] = (n24 * n33 * n41 - n23 * n34 * n41 - n24 * n31 * n43 + n21 * n34 * n43 + n23 * n31 * n44 - n21 * n33 * n44) * detInv;
      te[2] = (n22 * n34 * n41 - n24 * n32 * n41 + n24 * n31 * n42 - n21 * n34 * n42 - n22 * n31 * n44 + n21 * n32 * n44) * detInv;
      te[3] = (n23 * n32 * n41 - n22 * n33 * n41 - n23 * n31 * n42 + n21 * n33 * n42 + n22 * n31 * n43 - n21 * n32 * n43) * detInv;
      te[4] = t12 * detInv;
      te[5] = (n13 * n34 * n41 - n14 * n33 * n41 + n14 * n31 * n43 - n11 * n34 * n43 - n13 * n31 * n44 + n11 * n33 * n44) * detInv;
      te[6] = (n14 * n32 * n41 - n12 * n34 * n41 - n14 * n31 * n42 + n11 * n34 * n42 + n12 * n31 * n44 - n11 * n32 * n44) * detInv;
      te[7] = (n12 * n33 * n41 - n13 * n32 * n41 + n13 * n31 * n42 - n11 * n33 * n42 - n12 * n31 * n43 + n11 * n32 * n43) * detInv;
      te[8] = t13 * detInv;
      te[9] = (n14 * n23 * n41 - n13 * n24 * n41 - n14 * n21 * n43 + n11 * n24 * n43 + n13 * n21 * n44 - n11 * n23 * n44) * detInv;
      te[10] = (n12 * n24 * n41 - n14 * n22 * n41 + n14 * n21 * n42 - n11 * n24 * n42 - n12 * n21 * n44 + n11 * n22 * n44) * detInv;
      te[11] = (n13 * n22 * n41 - n12 * n23 * n41 - n13 * n21 * n42 + n11 * n23 * n42 + n12 * n21 * n43 - n11 * n22 * n43) * detInv;
      te[12] = t14 * detInv;
      te[13] = (n13 * n24 * n31 - n14 * n23 * n31 + n14 * n21 * n33 - n11 * n24 * n33 - n13 * n21 * n34 + n11 * n23 * n34) * detInv;
      te[14] = (n14 * n22 * n31 - n12 * n24 * n31 - n14 * n21 * n32 + n11 * n24 * n32 + n12 * n21 * n34 - n11 * n22 * n34) * detInv;
      te[15] = (n12 * n23 * n31 - n13 * n22 * n31 + n13 * n21 * n32 - n11 * n23 * n32 - n12 * n21 * n33 + n11 * n22 * n33) * detInv;
      return this;
    }
    /**
     * Multiplies the columns of this matrix by the given vector.
     *
     * @param {Vector3} v - The scale vector.
     * @return {Matrix4} A reference to this matrix.
     */
    scale(v) {
      const te = this.elements;
      const x = v.x, y = v.y, z = v.z;
      te[0] *= x;
      te[4] *= y;
      te[8] *= z;
      te[1] *= x;
      te[5] *= y;
      te[9] *= z;
      te[2] *= x;
      te[6] *= y;
      te[10] *= z;
      te[3] *= x;
      te[7] *= y;
      te[11] *= z;
      return this;
    }
    /**
     * Gets the maximum scale value of the three axes.
     *
     * @return {number} The maximum scale.
     */
    getMaxScaleOnAxis() {
      const te = this.elements;
      const scaleXSq = te[0] * te[0] + te[1] * te[1] + te[2] * te[2];
      const scaleYSq = te[4] * te[4] + te[5] * te[5] + te[6] * te[6];
      const scaleZSq = te[8] * te[8] + te[9] * te[9] + te[10] * te[10];
      return Math.sqrt(Math.max(scaleXSq, scaleYSq, scaleZSq));
    }
    /**
     * Sets this matrix as a translation transform from the given vector.
     *
     * @param {number|Vector3} x - The amount to translate in the X axis or alternatively a translation vector.
     * @param {number} y - The amount to translate in the Y axis.
     * @param {number} z - The amount to translate in the z axis.
     * @return {Matrix4} A reference to this matrix.
     */
    makeTranslation(x, y, z) {
      if (x.isVector3) {
        this.set(
          1,
          0,
          0,
          x.x,
          0,
          1,
          0,
          x.y,
          0,
          0,
          1,
          x.z,
          0,
          0,
          0,
          1
        );
      } else {
        this.set(
          1,
          0,
          0,
          x,
          0,
          1,
          0,
          y,
          0,
          0,
          1,
          z,
          0,
          0,
          0,
          1
        );
      }
      return this;
    }
    /**
     * Sets this matrix as a rotational transformation around the X axis by
     * the given angle.
     *
     * @param {number} theta - The rotation in radians.
     * @return {Matrix4} A reference to this matrix.
     */
    makeRotationX(theta) {
      const c = Math.cos(theta), s = Math.sin(theta);
      this.set(
        1,
        0,
        0,
        0,
        0,
        c,
        -s,
        0,
        0,
        s,
        c,
        0,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Sets this matrix as a rotational transformation around the Y axis by
     * the given angle.
     *
     * @param {number} theta - The rotation in radians.
     * @return {Matrix4} A reference to this matrix.
     */
    makeRotationY(theta) {
      const c = Math.cos(theta), s = Math.sin(theta);
      this.set(
        c,
        0,
        s,
        0,
        0,
        1,
        0,
        0,
        -s,
        0,
        c,
        0,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Sets this matrix as a rotational transformation around the Z axis by
     * the given angle.
     *
     * @param {number} theta - The rotation in radians.
     * @return {Matrix4} A reference to this matrix.
     */
    makeRotationZ(theta) {
      const c = Math.cos(theta), s = Math.sin(theta);
      this.set(
        c,
        -s,
        0,
        0,
        s,
        c,
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Sets this matrix as a rotational transformation around the given axis by
     * the given angle.
     *
     * This is a somewhat controversial but mathematically sound alternative to
     * rotating via Quaternions. See the discussion [here]{@link https://www.gamedev.net/articles/programming/math-and-physics/do-we-really-need-quaternions-r1199}.
     *
     * @param {Vector3} axis - The normalized rotation axis.
     * @param {number} angle - The rotation in radians.
     * @return {Matrix4} A reference to this matrix.
     */
    makeRotationAxis(axis, angle) {
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const t = 1 - c;
      const x = axis.x, y = axis.y, z = axis.z;
      const tx = t * x, ty = t * y;
      this.set(
        tx * x + c,
        tx * y - s * z,
        tx * z + s * y,
        0,
        tx * y + s * z,
        ty * y + c,
        ty * z - s * x,
        0,
        tx * z - s * y,
        ty * z + s * x,
        t * z * z + c,
        0,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Sets this matrix as a scale transformation.
     *
     * @param {number} x - The amount to scale in the X axis.
     * @param {number} y - The amount to scale in the Y axis.
     * @param {number} z - The amount to scale in the Z axis.
     * @return {Matrix4} A reference to this matrix.
     */
    makeScale(x, y, z) {
      this.set(
        x,
        0,
        0,
        0,
        0,
        y,
        0,
        0,
        0,
        0,
        z,
        0,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Sets this matrix as a shear transformation.
     *
     * @param {number} xy - The amount to shear X by Y.
     * @param {number} xz - The amount to shear X by Z.
     * @param {number} yx - The amount to shear Y by X.
     * @param {number} yz - The amount to shear Y by Z.
     * @param {number} zx - The amount to shear Z by X.
     * @param {number} zy - The amount to shear Z by Y.
     * @return {Matrix4} A reference to this matrix.
     */
    makeShear(xy, xz, yx, yz, zx, zy) {
      this.set(
        1,
        yx,
        zx,
        0,
        xy,
        1,
        zy,
        0,
        xz,
        yz,
        1,
        0,
        0,
        0,
        0,
        1
      );
      return this;
    }
    /**
     * Sets this matrix to the transformation composed of the given position,
     * rotation (Quaternion) and scale.
     *
     * @param {Vector3} position - The position vector.
     * @param {Quaternion} quaternion - The rotation as a Quaternion.
     * @param {Vector3} scale - The scale vector.
     * @return {Matrix4} A reference to this matrix.
     */
    compose(position2, quaternion, scale2) {
      const te = this.elements;
      const x = quaternion._x, y = quaternion._y, z = quaternion._z, w = quaternion._w;
      const x2 = x + x, y2 = y + y, z2 = z + z;
      const xx = x * x2, xy = x * y2, xz = x * z2;
      const yy = y * y2, yz = y * z2, zz = z * z2;
      const wx = w * x2, wy = w * y2, wz = w * z2;
      const sx = scale2.x, sy = scale2.y, sz = scale2.z;
      te[0] = (1 - (yy + zz)) * sx;
      te[1] = (xy + wz) * sx;
      te[2] = (xz - wy) * sx;
      te[3] = 0;
      te[4] = (xy - wz) * sy;
      te[5] = (1 - (xx + zz)) * sy;
      te[6] = (yz + wx) * sy;
      te[7] = 0;
      te[8] = (xz + wy) * sz;
      te[9] = (yz - wx) * sz;
      te[10] = (1 - (xx + yy)) * sz;
      te[11] = 0;
      te[12] = position2.x;
      te[13] = position2.y;
      te[14] = position2.z;
      te[15] = 1;
      return this;
    }
    /**
     * Decomposes this matrix into its position, rotation and scale components
     * and provides the result in the given objects.
     *
     * Note: Not all matrices are decomposable in this way. For example, if an
     * object has a non-uniformly scaled parent, then the object's world matrix
     * may not be decomposable, and this method may not be appropriate.
     *
     * @param {Vector3} position - The position vector.
     * @param {Quaternion} quaternion - The rotation as a Quaternion.
     * @param {Vector3} scale - The scale vector.
     * @return {Matrix4} A reference to this matrix.
     */
    decompose(position2, quaternion, scale2) {
      const te = this.elements;
      let sx = _v1$5.set(te[0], te[1], te[2]).length();
      const sy = _v1$5.set(te[4], te[5], te[6]).length();
      const sz = _v1$5.set(te[8], te[9], te[10]).length();
      const det = this.determinant();
      if (det < 0) sx = -sx;
      position2.x = te[12];
      position2.y = te[13];
      position2.z = te[14];
      _m1$2.copy(this);
      const invSX = 1 / sx;
      const invSY = 1 / sy;
      const invSZ = 1 / sz;
      _m1$2.elements[0] *= invSX;
      _m1$2.elements[1] *= invSX;
      _m1$2.elements[2] *= invSX;
      _m1$2.elements[4] *= invSY;
      _m1$2.elements[5] *= invSY;
      _m1$2.elements[6] *= invSY;
      _m1$2.elements[8] *= invSZ;
      _m1$2.elements[9] *= invSZ;
      _m1$2.elements[10] *= invSZ;
      quaternion.setFromRotationMatrix(_m1$2);
      scale2.x = sx;
      scale2.y = sy;
      scale2.z = sz;
      return this;
    }
    /**
    	 * Creates a perspective projection matrix. This is used internally by
    	 * {@link PerspectiveCamera#updateProjectionMatrix}.
    
    	 * @param {number} left - Left boundary of the viewing frustum at the near plane.
    	 * @param {number} right - Right boundary of the viewing frustum at the near plane.
    	 * @param {number} top - Top boundary of the viewing frustum at the near plane.
    	 * @param {number} bottom - Bottom boundary of the viewing frustum at the near plane.
    	 * @param {number} near - The distance from the camera to the near plane.
    	 * @param {number} far - The distance from the camera to the far plane.
    	 * @param {(WebGLCoordinateSystem|WebGPUCoordinateSystem)} [coordinateSystem=WebGLCoordinateSystem] - The coordinate system.
    	 * @param {boolean} [reversedDepth=false] - Whether to use a reversed depth.
    	 * @return {Matrix4} A reference to this matrix.
    	 */
    makePerspective(left, right, top, bottom, near, far, coordinateSystem = WebGLCoordinateSystem, reversedDepth = false) {
      const te = this.elements;
      const x = 2 * near / (right - left);
      const y = 2 * near / (top - bottom);
      const a = (right + left) / (right - left);
      const b = (top + bottom) / (top - bottom);
      let c, d;
      if (reversedDepth) {
        c = near / (far - near);
        d = far * near / (far - near);
      } else {
        if (coordinateSystem === WebGLCoordinateSystem) {
          c = -(far + near) / (far - near);
          d = -2 * far * near / (far - near);
        } else if (coordinateSystem === WebGPUCoordinateSystem) {
          c = -far / (far - near);
          d = -far * near / (far - near);
        } else {
          throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + coordinateSystem);
        }
      }
      te[0] = x;
      te[4] = 0;
      te[8] = a;
      te[12] = 0;
      te[1] = 0;
      te[5] = y;
      te[9] = b;
      te[13] = 0;
      te[2] = 0;
      te[6] = 0;
      te[10] = c;
      te[14] = d;
      te[3] = 0;
      te[7] = 0;
      te[11] = -1;
      te[15] = 0;
      return this;
    }
    /**
    	 * Creates a orthographic projection matrix. This is used internally by
    	 * {@link OrthographicCamera#updateProjectionMatrix}.
    
    	 * @param {number} left - Left boundary of the viewing frustum at the near plane.
    	 * @param {number} right - Right boundary of the viewing frustum at the near plane.
    	 * @param {number} top - Top boundary of the viewing frustum at the near plane.
    	 * @param {number} bottom - Bottom boundary of the viewing frustum at the near plane.
    	 * @param {number} near - The distance from the camera to the near plane.
    	 * @param {number} far - The distance from the camera to the far plane.
    	 * @param {(WebGLCoordinateSystem|WebGPUCoordinateSystem)} [coordinateSystem=WebGLCoordinateSystem] - The coordinate system.
    	 * @param {boolean} [reversedDepth=false] - Whether to use a reversed depth.
    	 * @return {Matrix4} A reference to this matrix.
    	 */
    makeOrthographic(left, right, top, bottom, near, far, coordinateSystem = WebGLCoordinateSystem, reversedDepth = false) {
      const te = this.elements;
      const x = 2 / (right - left);
      const y = 2 / (top - bottom);
      const a = -(right + left) / (right - left);
      const b = -(top + bottom) / (top - bottom);
      let c, d;
      if (reversedDepth) {
        c = 1 / (far - near);
        d = far / (far - near);
      } else {
        if (coordinateSystem === WebGLCoordinateSystem) {
          c = -2 / (far - near);
          d = -(far + near) / (far - near);
        } else if (coordinateSystem === WebGPUCoordinateSystem) {
          c = -1 / (far - near);
          d = -near / (far - near);
        } else {
          throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + coordinateSystem);
        }
      }
      te[0] = x;
      te[4] = 0;
      te[8] = 0;
      te[12] = a;
      te[1] = 0;
      te[5] = y;
      te[9] = 0;
      te[13] = b;
      te[2] = 0;
      te[6] = 0;
      te[10] = c;
      te[14] = d;
      te[3] = 0;
      te[7] = 0;
      te[11] = 0;
      te[15] = 1;
      return this;
    }
    /**
     * Returns `true` if this matrix is equal with the given one.
     *
     * @param {Matrix4} matrix - The matrix to test for equality.
     * @return {boolean} Whether this matrix is equal with the given one.
     */
    equals(matrix) {
      const te = this.elements;
      const me = matrix.elements;
      for (let i = 0; i < 16; i++) {
        if (te[i] !== me[i]) return false;
      }
      return true;
    }
    /**
     * Sets the elements of the matrix from the given array.
     *
     * @param {Array<number>} array - The matrix elements in column-major order.
     * @param {number} [offset=0] - Index of the first element in the array.
     * @return {Matrix4} A reference to this matrix.
     */
    fromArray(array, offset = 0) {
      for (let i = 0; i < 16; i++) {
        this.elements[i] = array[i + offset];
      }
      return this;
    }
    /**
     * Writes the elements of this matrix to the given array. If no array is provided,
     * the method returns a new instance.
     *
     * @param {Array<number>} [array=[]] - The target array holding the matrix elements in column-major order.
     * @param {number} [offset=0] - Index of the first element in the array.
     * @return {Array<number>} The matrix elements in column-major order.
     */
    toArray(array = [], offset = 0) {
      const te = this.elements;
      array[offset] = te[0];
      array[offset + 1] = te[1];
      array[offset + 2] = te[2];
      array[offset + 3] = te[3];
      array[offset + 4] = te[4];
      array[offset + 5] = te[5];
      array[offset + 6] = te[6];
      array[offset + 7] = te[7];
      array[offset + 8] = te[8];
      array[offset + 9] = te[9];
      array[offset + 10] = te[10];
      array[offset + 11] = te[11];
      array[offset + 12] = te[12];
      array[offset + 13] = te[13];
      array[offset + 14] = te[14];
      array[offset + 15] = te[15];
      return array;
    }
  };
  var _v1$5 = /* @__PURE__ */ new Vector3();
  var _m1$2 = /* @__PURE__ */ new Matrix4();
  var _zero = /* @__PURE__ */ new Vector3(0, 0, 0);
  var _one = /* @__PURE__ */ new Vector3(1, 1, 1);
  var _x = /* @__PURE__ */ new Vector3();
  var _y = /* @__PURE__ */ new Vector3();
  var _z = /* @__PURE__ */ new Vector3();
  var _matrix$2 = /* @__PURE__ */ new Matrix4();
  var _quaternion$3 = /* @__PURE__ */ new Quaternion();
  var Euler = class _Euler {
    /**
     * Constructs a new euler instance.
     *
     * @param {number} [x=0] - The angle of the x axis in radians.
     * @param {number} [y=0] - The angle of the y axis in radians.
     * @param {number} [z=0] - The angle of the z axis in radians.
     * @param {string} [order=Euler.DEFAULT_ORDER] - A string representing the order that the rotations are applied.
     */
    constructor(x = 0, y = 0, z = 0, order = _Euler.DEFAULT_ORDER) {
      this.isEuler = true;
      this._x = x;
      this._y = y;
      this._z = z;
      this._order = order;
    }
    /**
     * The angle of the x axis in radians.
     *
     * @type {number}
     * @default 0
     */
    get x() {
      return this._x;
    }
    set x(value) {
      this._x = value;
      this._onChangeCallback();
    }
    /**
     * The angle of the y axis in radians.
     *
     * @type {number}
     * @default 0
     */
    get y() {
      return this._y;
    }
    set y(value) {
      this._y = value;
      this._onChangeCallback();
    }
    /**
     * The angle of the z axis in radians.
     *
     * @type {number}
     * @default 0
     */
    get z() {
      return this._z;
    }
    set z(value) {
      this._z = value;
      this._onChangeCallback();
    }
    /**
     * A string representing the order that the rotations are applied.
     *
     * @type {string}
     * @default 'XYZ'
     */
    get order() {
      return this._order;
    }
    set order(value) {
      this._order = value;
      this._onChangeCallback();
    }
    /**
     * Sets the Euler components.
     *
     * @param {number} x - The angle of the x axis in radians.
     * @param {number} y - The angle of the y axis in radians.
     * @param {number} z - The angle of the z axis in radians.
     * @param {string} [order] - A string representing the order that the rotations are applied.
     * @return {Euler} A reference to this Euler instance.
     */
    set(x, y, z, order = this._order) {
      this._x = x;
      this._y = y;
      this._z = z;
      this._order = order;
      this._onChangeCallback();
      return this;
    }
    /**
     * Returns a new Euler instance with copied values from this instance.
     *
     * @return {Euler} A clone of this instance.
     */
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._order);
    }
    /**
     * Copies the values of the given Euler instance to this instance.
     *
     * @param {Euler} euler - The Euler instance to copy.
     * @return {Euler} A reference to this Euler instance.
     */
    copy(euler) {
      this._x = euler._x;
      this._y = euler._y;
      this._z = euler._z;
      this._order = euler._order;
      this._onChangeCallback();
      return this;
    }
    /**
     * Sets the angles of this Euler instance from a pure rotation matrix.
     *
     * @param {Matrix4} m - A 4x4 matrix of which the upper 3x3 of matrix is a pure rotation matrix (i.e. unscaled).
     * @param {string} [order] - A string representing the order that the rotations are applied.
     * @param {boolean} [update=true] - Whether the internal `onChange` callback should be executed or not.
     * @return {Euler} A reference to this Euler instance.
     */
    setFromRotationMatrix(m, order = this._order, update = true) {
      const te = m.elements;
      const m11 = te[0], m12 = te[4], m13 = te[8];
      const m21 = te[1], m22 = te[5], m23 = te[9];
      const m31 = te[2], m32 = te[6], m33 = te[10];
      switch (order) {
        case "XYZ":
          this._y = Math.asin(clamp4(m13, -1, 1));
          if (Math.abs(m13) < 0.9999999) {
            this._x = Math.atan2(-m23, m33);
            this._z = Math.atan2(-m12, m11);
          } else {
            this._x = Math.atan2(m32, m22);
            this._z = 0;
          }
          break;
        case "YXZ":
          this._x = Math.asin(-clamp4(m23, -1, 1));
          if (Math.abs(m23) < 0.9999999) {
            this._y = Math.atan2(m13, m33);
            this._z = Math.atan2(m21, m22);
          } else {
            this._y = Math.atan2(-m31, m11);
            this._z = 0;
          }
          break;
        case "ZXY":
          this._x = Math.asin(clamp4(m32, -1, 1));
          if (Math.abs(m32) < 0.9999999) {
            this._y = Math.atan2(-m31, m33);
            this._z = Math.atan2(-m12, m22);
          } else {
            this._y = 0;
            this._z = Math.atan2(m21, m11);
          }
          break;
        case "ZYX":
          this._y = Math.asin(-clamp4(m31, -1, 1));
          if (Math.abs(m31) < 0.9999999) {
            this._x = Math.atan2(m32, m33);
            this._z = Math.atan2(m21, m11);
          } else {
            this._x = 0;
            this._z = Math.atan2(-m12, m22);
          }
          break;
        case "YZX":
          this._z = Math.asin(clamp4(m21, -1, 1));
          if (Math.abs(m21) < 0.9999999) {
            this._x = Math.atan2(-m23, m22);
            this._y = Math.atan2(-m31, m11);
          } else {
            this._x = 0;
            this._y = Math.atan2(m13, m33);
          }
          break;
        case "XZY":
          this._z = Math.asin(-clamp4(m12, -1, 1));
          if (Math.abs(m12) < 0.9999999) {
            this._x = Math.atan2(m32, m22);
            this._y = Math.atan2(m13, m11);
          } else {
            this._x = Math.atan2(-m23, m33);
            this._y = 0;
          }
          break;
        default:
          console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: " + order);
      }
      this._order = order;
      if (update === true) this._onChangeCallback();
      return this;
    }
    /**
     * Sets the angles of this Euler instance from a normalized quaternion.
     *
     * @param {Quaternion} q - A normalized Quaternion.
     * @param {string} [order] - A string representing the order that the rotations are applied.
     * @param {boolean} [update=true] - Whether the internal `onChange` callback should be executed or not.
     * @return {Euler} A reference to this Euler instance.
     */
    setFromQuaternion(q, order, update) {
      _matrix$2.makeRotationFromQuaternion(q);
      return this.setFromRotationMatrix(_matrix$2, order, update);
    }
    /**
     * Sets the angles of this Euler instance from the given vector.
     *
     * @param {Vector3} v - The vector.
     * @param {string} [order] - A string representing the order that the rotations are applied.
     * @return {Euler} A reference to this Euler instance.
     */
    setFromVector3(v, order = this._order) {
      return this.set(v.x, v.y, v.z, order);
    }
    /**
     * Resets the euler angle with a new order by creating a quaternion from this
     * euler angle and then setting this euler angle with the quaternion and the
     * new order.
     *
     * Warning: This discards revolution information.
     *
     * @param {string} [newOrder] - A string representing the new order that the rotations are applied.
     * @return {Euler} A reference to this Euler instance.
     */
    reorder(newOrder) {
      _quaternion$3.setFromEuler(this);
      return this.setFromQuaternion(_quaternion$3, newOrder);
    }
    /**
     * Returns `true` if this Euler instance is equal with the given one.
     *
     * @param {Euler} euler - The Euler instance to test for equality.
     * @return {boolean} Whether this Euler instance is equal with the given one.
     */
    equals(euler) {
      return euler._x === this._x && euler._y === this._y && euler._z === this._z && euler._order === this._order;
    }
    /**
     * Sets this Euler instance's components to values from the given array. The first three
     * entries of the array are assign to the x,y and z components. An optional fourth entry
     * defines the Euler order.
     *
     * @param {Array<number,number,number,?string>} array - An array holding the Euler component values.
     * @return {Euler} A reference to this Euler instance.
     */
    fromArray(array) {
      this._x = array[0];
      this._y = array[1];
      this._z = array[2];
      if (array[3] !== void 0) this._order = array[3];
      this._onChangeCallback();
      return this;
    }
    /**
     * Writes the components of this Euler instance to the given array. If no array is provided,
     * the method returns a new instance.
     *
     * @param {Array<number,number,number,string>} [array=[]] - The target array holding the Euler components.
     * @param {number} [offset=0] - Index of the first element in the array.
     * @return {Array<number,number,number,string>} The Euler components.
     */
    toArray(array = [], offset = 0) {
      array[offset] = this._x;
      array[offset + 1] = this._y;
      array[offset + 2] = this._z;
      array[offset + 3] = this._order;
      return array;
    }
    _onChange(callback) {
      this._onChangeCallback = callback;
      return this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x;
      yield this._y;
      yield this._z;
      yield this._order;
    }
  };
  Euler.DEFAULT_ORDER = "XYZ";
  var Layers = class {
    /**
     * Constructs a new layers instance, with membership
     * initially set to layer `0`.
     */
    constructor() {
      this.mask = 1 | 0;
    }
    /**
     * Sets membership to the given layer, and remove membership all other layers.
     *
     * @param {number} layer - The layer to set.
     */
    set(layer) {
      this.mask = (1 << layer | 0) >>> 0;
    }
    /**
     * Adds membership of the given layer.
     *
     * @param {number} layer - The layer to enable.
     */
    enable(layer) {
      this.mask |= 1 << layer | 0;
    }
    /**
     * Adds membership to all layers.
     */
    enableAll() {
      this.mask = 4294967295 | 0;
    }
    /**
     * Toggles the membership of the given layer.
     *
     * @param {number} layer - The layer to toggle.
     */
    toggle(layer) {
      this.mask ^= 1 << layer | 0;
    }
    /**
     * Removes membership of the given layer.
     *
     * @param {number} layer - The layer to enable.
     */
    disable(layer) {
      this.mask &= ~(1 << layer | 0);
    }
    /**
     * Removes the membership from all layers.
     */
    disableAll() {
      this.mask = 0;
    }
    /**
     * Returns `true` if this and the given layers object have at least one
     * layer in common.
     *
     * @param {Layers} layers - The layers to test.
     * @return {boolean } Whether this and the given layers object have at least one layer in common or not.
     */
    test(layers) {
      return (this.mask & layers.mask) !== 0;
    }
    /**
     * Returns `true` if the given layer is enabled.
     *
     * @param {number} layer - The layer to test.
     * @return {boolean } Whether the given layer is enabled or not.
     */
    isEnabled(layer) {
      return (this.mask & (1 << layer | 0)) !== 0;
    }
  };
  var _object3DId = 0;
  var _v1$4 = /* @__PURE__ */ new Vector3();
  var _q1 = /* @__PURE__ */ new Quaternion();
  var _m1$1 = /* @__PURE__ */ new Matrix4();
  var _target = /* @__PURE__ */ new Vector3();
  var _position$3 = /* @__PURE__ */ new Vector3();
  var _scale$2 = /* @__PURE__ */ new Vector3();
  var _quaternion$2 = /* @__PURE__ */ new Quaternion();
  var _xAxis = /* @__PURE__ */ new Vector3(1, 0, 0);
  var _yAxis = /* @__PURE__ */ new Vector3(0, 1, 0);
  var _zAxis = /* @__PURE__ */ new Vector3(0, 0, 1);
  var _addedEvent = { type: "added" };
  var _removedEvent = { type: "removed" };
  var _childaddedEvent = { type: "childadded", child: null };
  var _childremovedEvent = { type: "childremoved", child: null };
  var Object3D = class _Object3D extends EventDispatcher {
    /**
     * Constructs a new 3D object.
     */
    constructor() {
      super();
      this.isObject3D = true;
      Object.defineProperty(this, "id", { value: _object3DId++ });
      this.uuid = generateUUID();
      this.name = "";
      this.type = "Object3D";
      this.parent = null;
      this.children = [];
      this.up = _Object3D.DEFAULT_UP.clone();
      const position2 = new Vector3();
      const rotation = new Euler();
      const quaternion = new Quaternion();
      const scale2 = new Vector3(1, 1, 1);
      function onRotationChange() {
        quaternion.setFromEuler(rotation, false);
      }
      function onQuaternionChange() {
        rotation.setFromQuaternion(quaternion, void 0, false);
      }
      rotation._onChange(onRotationChange);
      quaternion._onChange(onQuaternionChange);
      Object.defineProperties(this, {
        /**
         * Represents the object's local position.
         *
         * @name Object3D#position
         * @type {Vector3}
         * @default (0,0,0)
         */
        position: {
          configurable: true,
          enumerable: true,
          value: position2
        },
        /**
         * Represents the object's local rotation as Euler angles, in radians.
         *
         * @name Object3D#rotation
         * @type {Euler}
         * @default (0,0,0)
         */
        rotation: {
          configurable: true,
          enumerable: true,
          value: rotation
        },
        /**
         * Represents the object's local rotation as Quaternions.
         *
         * @name Object3D#quaternion
         * @type {Quaternion}
         */
        quaternion: {
          configurable: true,
          enumerable: true,
          value: quaternion
        },
        /**
         * Represents the object's local scale.
         *
         * @name Object3D#scale
         * @type {Vector3}
         * @default (1,1,1)
         */
        scale: {
          configurable: true,
          enumerable: true,
          value: scale2
        },
        /**
         * Represents the object's model-view matrix.
         *
         * @name Object3D#modelViewMatrix
         * @type {Matrix4}
         */
        modelViewMatrix: {
          value: new Matrix4()
        },
        /**
         * Represents the object's normal matrix.
         *
         * @name Object3D#normalMatrix
         * @type {Matrix3}
         */
        normalMatrix: {
          value: new Matrix3()
        }
      });
      this.matrix = new Matrix4();
      this.matrixWorld = new Matrix4();
      this.matrixAutoUpdate = _Object3D.DEFAULT_MATRIX_AUTO_UPDATE;
      this.matrixWorldAutoUpdate = _Object3D.DEFAULT_MATRIX_WORLD_AUTO_UPDATE;
      this.matrixWorldNeedsUpdate = false;
      this.layers = new Layers();
      this.visible = true;
      this.castShadow = false;
      this.receiveShadow = false;
      this.frustumCulled = true;
      this.renderOrder = 0;
      this.animations = [];
      this.customDepthMaterial = void 0;
      this.customDistanceMaterial = void 0;
      this.userData = {};
    }
    /**
     * A callback that is executed immediately before a 3D object is rendered to a shadow map.
     *
     * @param {Renderer|WebGLRenderer} renderer - The renderer.
     * @param {Object3D} object - The 3D object.
     * @param {Camera} camera - The camera that is used to render the scene.
     * @param {Camera} shadowCamera - The shadow camera.
     * @param {BufferGeometry} geometry - The 3D object's geometry.
     * @param {Material} depthMaterial - The depth material.
     * @param {Object} group - The geometry group data.
     */
    onBeforeShadow() {
    }
    /**
     * A callback that is executed immediately after a 3D object is rendered to a shadow map.
     *
     * @param {Renderer|WebGLRenderer} renderer - The renderer.
     * @param {Object3D} object - The 3D object.
     * @param {Camera} camera - The camera that is used to render the scene.
     * @param {Camera} shadowCamera - The shadow camera.
     * @param {BufferGeometry} geometry - The 3D object's geometry.
     * @param {Material} depthMaterial - The depth material.
     * @param {Object} group - The geometry group data.
     */
    onAfterShadow() {
    }
    /**
     * A callback that is executed immediately before a 3D object is rendered.
     *
     * @param {Renderer|WebGLRenderer} renderer - The renderer.
     * @param {Object3D} object - The 3D object.
     * @param {Camera} camera - The camera that is used to render the scene.
     * @param {BufferGeometry} geometry - The 3D object's geometry.
     * @param {Material} material - The 3D object's material.
     * @param {Object} group - The geometry group data.
     */
    onBeforeRender() {
    }
    /**
     * A callback that is executed immediately after a 3D object is rendered.
     *
     * @param {Renderer|WebGLRenderer} renderer - The renderer.
     * @param {Object3D} object - The 3D object.
     * @param {Camera} camera - The camera that is used to render the scene.
     * @param {BufferGeometry} geometry - The 3D object's geometry.
     * @param {Material} material - The 3D object's material.
     * @param {Object} group - The geometry group data.
     */
    onAfterRender() {
    }
    /**
     * Applies the given transformation matrix to the object and updates the object's position,
     * rotation and scale.
     *
     * @param {Matrix4} matrix - The transformation matrix.
     */
    applyMatrix4(matrix) {
      if (this.matrixAutoUpdate) this.updateMatrix();
      this.matrix.premultiply(matrix);
      this.matrix.decompose(this.position, this.quaternion, this.scale);
    }
    /**
     * Applies a rotation represented by given the quaternion to the 3D object.
     *
     * @param {Quaternion} q - The quaternion.
     * @return {Object3D} A reference to this instance.
     */
    applyQuaternion(q) {
      this.quaternion.premultiply(q);
      return this;
    }
    /**
     * Sets the given rotation represented as an axis/angle couple to the 3D object.
     *
     * @param {Vector3} axis - The (normalized) axis vector.
     * @param {number} angle - The angle in radians.
     */
    setRotationFromAxisAngle(axis, angle) {
      this.quaternion.setFromAxisAngle(axis, angle);
    }
    /**
     * Sets the given rotation represented as Euler angles to the 3D object.
     *
     * @param {Euler} euler - The Euler angles.
     */
    setRotationFromEuler(euler) {
      this.quaternion.setFromEuler(euler, true);
    }
    /**
     * Sets the given rotation represented as rotation matrix to the 3D object.
     *
     * @param {Matrix4} m - Although a 4x4 matrix is expected, the upper 3x3 portion must be
     * a pure rotation matrix (i.e, unscaled).
     */
    setRotationFromMatrix(m) {
      this.quaternion.setFromRotationMatrix(m);
    }
    /**
     * Sets the given rotation represented as a Quaternion to the 3D object.
     *
     * @param {Quaternion} q - The Quaternion
     */
    setRotationFromQuaternion(q) {
      this.quaternion.copy(q);
    }
    /**
     * Rotates the 3D object along an axis in local space.
     *
     * @param {Vector3} axis - The (normalized) axis vector.
     * @param {number} angle - The angle in radians.
     * @return {Object3D} A reference to this instance.
     */
    rotateOnAxis(axis, angle) {
      _q1.setFromAxisAngle(axis, angle);
      this.quaternion.multiply(_q1);
      return this;
    }
    /**
     * Rotates the 3D object along an axis in world space.
     *
     * @param {Vector3} axis - The (normalized) axis vector.
     * @param {number} angle - The angle in radians.
     * @return {Object3D} A reference to this instance.
     */
    rotateOnWorldAxis(axis, angle) {
      _q1.setFromAxisAngle(axis, angle);
      this.quaternion.premultiply(_q1);
      return this;
    }
    /**
     * Rotates the 3D object around its X axis in local space.
     *
     * @param {number} angle - The angle in radians.
     * @return {Object3D} A reference to this instance.
     */
    rotateX(angle) {
      return this.rotateOnAxis(_xAxis, angle);
    }
    /**
     * Rotates the 3D object around its Y axis in local space.
     *
     * @param {number} angle - The angle in radians.
     * @return {Object3D} A reference to this instance.
     */
    rotateY(angle) {
      return this.rotateOnAxis(_yAxis, angle);
    }
    /**
     * Rotates the 3D object around its Z axis in local space.
     *
     * @param {number} angle - The angle in radians.
     * @return {Object3D} A reference to this instance.
     */
    rotateZ(angle) {
      return this.rotateOnAxis(_zAxis, angle);
    }
    /**
     * Translate the 3D object by a distance along the given axis in local space.
     *
     * @param {Vector3} axis - The (normalized) axis vector.
     * @param {number} distance - The distance in world units.
     * @return {Object3D} A reference to this instance.
     */
    translateOnAxis(axis, distance) {
      _v1$4.copy(axis).applyQuaternion(this.quaternion);
      this.position.add(_v1$4.multiplyScalar(distance));
      return this;
    }
    /**
     * Translate the 3D object by a distance along its X-axis in local space.
     *
     * @param {number} distance - The distance in world units.
     * @return {Object3D} A reference to this instance.
     */
    translateX(distance) {
      return this.translateOnAxis(_xAxis, distance);
    }
    /**
     * Translate the 3D object by a distance along its Y-axis in local space.
     *
     * @param {number} distance - The distance in world units.
     * @return {Object3D} A reference to this instance.
     */
    translateY(distance) {
      return this.translateOnAxis(_yAxis, distance);
    }
    /**
     * Translate the 3D object by a distance along its Z-axis in local space.
     *
     * @param {number} distance - The distance in world units.
     * @return {Object3D} A reference to this instance.
     */
    translateZ(distance) {
      return this.translateOnAxis(_zAxis, distance);
    }
    /**
     * Converts the given vector from this 3D object's local space to world space.
     *
     * @param {Vector3} vector - The vector to convert.
     * @return {Vector3} The converted vector.
     */
    localToWorld(vector) {
      this.updateWorldMatrix(true, false);
      return vector.applyMatrix4(this.matrixWorld);
    }
    /**
     * Converts the given vector from this 3D object's word space to local space.
     *
     * @param {Vector3} vector - The vector to convert.
     * @return {Vector3} The converted vector.
     */
    worldToLocal(vector) {
      this.updateWorldMatrix(true, false);
      return vector.applyMatrix4(_m1$1.copy(this.matrixWorld).invert());
    }
    /**
     * Rotates the object to face a point in world space.
     *
     * This method does not support objects having non-uniformly-scaled parent(s).
     *
     * @param {number|Vector3} x - The x coordinate in world space. Alternatively, a vector representing a position in world space
     * @param {number} [y] - The y coordinate in world space.
     * @param {number} [z] - The z coordinate in world space.
     */
    lookAt(x, y, z) {
      if (x.isVector3) {
        _target.copy(x);
      } else {
        _target.set(x, y, z);
      }
      const parent = this.parent;
      this.updateWorldMatrix(true, false);
      _position$3.setFromMatrixPosition(this.matrixWorld);
      if (this.isCamera || this.isLight) {
        _m1$1.lookAt(_position$3, _target, this.up);
      } else {
        _m1$1.lookAt(_target, _position$3, this.up);
      }
      this.quaternion.setFromRotationMatrix(_m1$1);
      if (parent) {
        _m1$1.extractRotation(parent.matrixWorld);
        _q1.setFromRotationMatrix(_m1$1);
        this.quaternion.premultiply(_q1.invert());
      }
    }
    /**
     * Adds the given 3D object as a child to this 3D object. An arbitrary number of
     * objects may be added. Any current parent on an object passed in here will be
     * removed, since an object can have at most one parent.
     *
     * @fires Object3D#added
     * @fires Object3D#childadded
     * @param {Object3D} object - The 3D object to add.
     * @return {Object3D} A reference to this instance.
     */
    add(object2) {
      if (arguments.length > 1) {
        for (let i = 0; i < arguments.length; i++) {
          this.add(arguments[i]);
        }
        return this;
      }
      if (object2 === this) {
        console.error("THREE.Object3D.add: object can't be added as a child of itself.", object2);
        return this;
      }
      if (object2 && object2.isObject3D) {
        object2.removeFromParent();
        object2.parent = this;
        this.children.push(object2);
        object2.dispatchEvent(_addedEvent);
        _childaddedEvent.child = object2;
        this.dispatchEvent(_childaddedEvent);
        _childaddedEvent.child = null;
      } else {
        console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.", object2);
      }
      return this;
    }
    /**
     * Removes the given 3D object as child from this 3D object.
     * An arbitrary number of objects may be removed.
     *
     * @fires Object3D#removed
     * @fires Object3D#childremoved
     * @param {Object3D} object - The 3D object to remove.
     * @return {Object3D} A reference to this instance.
     */
    remove(object2) {
      if (arguments.length > 1) {
        for (let i = 0; i < arguments.length; i++) {
          this.remove(arguments[i]);
        }
        return this;
      }
      const index = this.children.indexOf(object2);
      if (index !== -1) {
        object2.parent = null;
        this.children.splice(index, 1);
        object2.dispatchEvent(_removedEvent);
        _childremovedEvent.child = object2;
        this.dispatchEvent(_childremovedEvent);
        _childremovedEvent.child = null;
      }
      return this;
    }
    /**
     * Removes this 3D object from its current parent.
     *
     * @fires Object3D#removed
     * @fires Object3D#childremoved
     * @return {Object3D} A reference to this instance.
     */
    removeFromParent() {
      const parent = this.parent;
      if (parent !== null) {
        parent.remove(this);
      }
      return this;
    }
    /**
     * Removes all child objects.
     *
     * @fires Object3D#removed
     * @fires Object3D#childremoved
     * @return {Object3D} A reference to this instance.
     */
    clear() {
      return this.remove(...this.children);
    }
    /**
     * Adds the given 3D object as a child of this 3D object, while maintaining the object's world
     * transform. This method does not support scene graphs having non-uniformly-scaled nodes(s).
     *
     * @fires Object3D#added
     * @fires Object3D#childadded
     * @param {Object3D} object - The 3D object to attach.
     * @return {Object3D} A reference to this instance.
     */
    attach(object2) {
      this.updateWorldMatrix(true, false);
      _m1$1.copy(this.matrixWorld).invert();
      if (object2.parent !== null) {
        object2.parent.updateWorldMatrix(true, false);
        _m1$1.multiply(object2.parent.matrixWorld);
      }
      object2.applyMatrix4(_m1$1);
      object2.removeFromParent();
      object2.parent = this;
      this.children.push(object2);
      object2.updateWorldMatrix(false, true);
      object2.dispatchEvent(_addedEvent);
      _childaddedEvent.child = object2;
      this.dispatchEvent(_childaddedEvent);
      _childaddedEvent.child = null;
      return this;
    }
    /**
     * Searches through the 3D object and its children, starting with the 3D object
     * itself, and returns the first with a matching ID.
     *
     * @param {number} id - The id.
     * @return {Object3D|undefined} The found 3D object. Returns `undefined` if no 3D object has been found.
     */
    getObjectById(id2) {
      return this.getObjectByProperty("id", id2);
    }
    /**
     * Searches through the 3D object and its children, starting with the 3D object
     * itself, and returns the first with a matching name.
     *
     * @param {string} name - The name.
     * @return {Object3D|undefined} The found 3D object. Returns `undefined` if no 3D object has been found.
     */
    getObjectByName(name) {
      return this.getObjectByProperty("name", name);
    }
    /**
     * Searches through the 3D object and its children, starting with the 3D object
     * itself, and returns the first with a matching property value.
     *
     * @param {string} name - The name of the property.
     * @param {any} value - The value.
     * @return {Object3D|undefined} The found 3D object. Returns `undefined` if no 3D object has been found.
     */
    getObjectByProperty(name, value) {
      if (this[name] === value) return this;
      for (let i = 0, l = this.children.length; i < l; i++) {
        const child = this.children[i];
        const object2 = child.getObjectByProperty(name, value);
        if (object2 !== void 0) {
          return object2;
        }
      }
      return void 0;
    }
    /**
     * Searches through the 3D object and its children, starting with the 3D object
     * itself, and returns all 3D objects with a matching property value.
     *
     * @param {string} name - The name of the property.
     * @param {any} value - The value.
     * @param {Array<Object3D>} result - The method stores the result in this array.
     * @return {Array<Object3D>} The found 3D objects.
     */
    getObjectsByProperty(name, value, result = []) {
      if (this[name] === value) result.push(this);
      const children = this.children;
      for (let i = 0, l = children.length; i < l; i++) {
        children[i].getObjectsByProperty(name, value, result);
      }
      return result;
    }
    /**
     * Returns a vector representing the position of the 3D object in world space.
     *
     * @param {Vector3} target - The target vector the result is stored to.
     * @return {Vector3} The 3D object's position in world space.
     */
    getWorldPosition(target) {
      this.updateWorldMatrix(true, false);
      return target.setFromMatrixPosition(this.matrixWorld);
    }
    /**
     * Returns a Quaternion representing the position of the 3D object in world space.
     *
     * @param {Quaternion} target - The target Quaternion the result is stored to.
     * @return {Quaternion} The 3D object's rotation in world space.
     */
    getWorldQuaternion(target) {
      this.updateWorldMatrix(true, false);
      this.matrixWorld.decompose(_position$3, target, _scale$2);
      return target;
    }
    /**
     * Returns a vector representing the scale of the 3D object in world space.
     *
     * @param {Vector3} target - The target vector the result is stored to.
     * @return {Vector3} The 3D object's scale in world space.
     */
    getWorldScale(target) {
      this.updateWorldMatrix(true, false);
      this.matrixWorld.decompose(_position$3, _quaternion$2, target);
      return target;
    }
    /**
     * Returns a vector representing the ("look") direction of the 3D object in world space.
     *
     * @param {Vector3} target - The target vector the result is stored to.
     * @return {Vector3} The 3D object's direction in world space.
     */
    getWorldDirection(target) {
      this.updateWorldMatrix(true, false);
      const e = this.matrixWorld.elements;
      return target.set(e[8], e[9], e[10]).normalize();
    }
    /**
     * Abstract method to get intersections between a casted ray and this
     * 3D object. Renderable 3D objects such as {@link Mesh}, {@link Line} or {@link Points}
     * implement this method in order to use raycasting.
     *
     * @abstract
     * @param {Raycaster} raycaster - The raycaster.
     * @param {Array<Object>} intersects - An array holding the result of the method.
     */
    raycast() {
    }
    /**
     * Executes the callback on this 3D object and all descendants.
     *
     * Note: Modifying the scene graph inside the callback is discouraged.
     *
     * @param {Function} callback - A callback function that allows to process the current 3D object.
     */
    traverse(callback) {
      callback(this);
      const children = this.children;
      for (let i = 0, l = children.length; i < l; i++) {
        children[i].traverse(callback);
      }
    }
    /**
     * Like {@link Object3D#traverse}, but the callback will only be executed for visible 3D objects.
     * Descendants of invisible 3D objects are not traversed.
     *
     * Note: Modifying the scene graph inside the callback is discouraged.
     *
     * @param {Function} callback - A callback function that allows to process the current 3D object.
     */
    traverseVisible(callback) {
      if (this.visible === false) return;
      callback(this);
      const children = this.children;
      for (let i = 0, l = children.length; i < l; i++) {
        children[i].traverseVisible(callback);
      }
    }
    /**
     * Like {@link Object3D#traverse}, but the callback will only be executed for all ancestors.
     *
     * Note: Modifying the scene graph inside the callback is discouraged.
     *
     * @param {Function} callback - A callback function that allows to process the current 3D object.
     */
    traverseAncestors(callback) {
      const parent = this.parent;
      if (parent !== null) {
        callback(parent);
        parent.traverseAncestors(callback);
      }
    }
    /**
     * Updates the transformation matrix in local space by computing it from the current
     * position, rotation and scale values.
     */
    updateMatrix() {
      this.matrix.compose(this.position, this.quaternion, this.scale);
      this.matrixWorldNeedsUpdate = true;
    }
    /**
     * Updates the transformation matrix in world space of this 3D objects and its descendants.
     *
     * To ensure correct results, this method also recomputes the 3D object's transformation matrix in
     * local space. The computation of the local and world matrix can be controlled with the
     * {@link Object3D#matrixAutoUpdate} and {@link Object3D#matrixWorldAutoUpdate} flags which are both
     * `true` by default.  Set these flags to `false` if you need more control over the update matrix process.
     *
     * @param {boolean} [force=false] - When set to `true`, a recomputation of world matrices is forced even
     * when {@link Object3D#matrixWorldAutoUpdate} is set to `false`.
     */
    updateMatrixWorld(force) {
      if (this.matrixAutoUpdate) this.updateMatrix();
      if (this.matrixWorldNeedsUpdate || force) {
        if (this.matrixWorldAutoUpdate === true) {
          if (this.parent === null) {
            this.matrixWorld.copy(this.matrix);
          } else {
            this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
          }
        }
        this.matrixWorldNeedsUpdate = false;
        force = true;
      }
      const children = this.children;
      for (let i = 0, l = children.length; i < l; i++) {
        const child = children[i];
        child.updateMatrixWorld(force);
      }
    }
    /**
     * An alternative version of {@link Object3D#updateMatrixWorld} with more control over the
     * update of ancestor and descendant nodes.
     *
     * @param {boolean} [updateParents=false] Whether ancestor nodes should be updated or not.
     * @param {boolean} [updateChildren=false] Whether descendant nodes should be updated or not.
     */
    updateWorldMatrix(updateParents, updateChildren) {
      const parent = this.parent;
      if (updateParents === true && parent !== null) {
        parent.updateWorldMatrix(true, false);
      }
      if (this.matrixAutoUpdate) this.updateMatrix();
      if (this.matrixWorldAutoUpdate === true) {
        if (this.parent === null) {
          this.matrixWorld.copy(this.matrix);
        } else {
          this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
        }
      }
      if (updateChildren === true) {
        const children = this.children;
        for (let i = 0, l = children.length; i < l; i++) {
          const child = children[i];
          child.updateWorldMatrix(false, true);
        }
      }
    }
    /**
     * Serializes the 3D object into JSON.
     *
     * @param {?(Object|string)} meta - An optional value holding meta information about the serialization.
     * @return {Object} A JSON object representing the serialized 3D object.
     * @see {@link ObjectLoader#parse}
     */
    toJSON(meta) {
      const isRootObject = meta === void 0 || typeof meta === "string";
      const output = {};
      if (isRootObject) {
        meta = {
          geometries: {},
          materials: {},
          textures: {},
          images: {},
          shapes: {},
          skeletons: {},
          animations: {},
          nodes: {}
        };
        output.metadata = {
          version: 4.7,
          type: "Object",
          generator: "Object3D.toJSON"
        };
      }
      const object2 = {};
      object2.uuid = this.uuid;
      object2.type = this.type;
      if (this.name !== "") object2.name = this.name;
      if (this.castShadow === true) object2.castShadow = true;
      if (this.receiveShadow === true) object2.receiveShadow = true;
      if (this.visible === false) object2.visible = false;
      if (this.frustumCulled === false) object2.frustumCulled = false;
      if (this.renderOrder !== 0) object2.renderOrder = this.renderOrder;
      if (Object.keys(this.userData).length > 0) object2.userData = this.userData;
      object2.layers = this.layers.mask;
      object2.matrix = this.matrix.toArray();
      object2.up = this.up.toArray();
      if (this.matrixAutoUpdate === false) object2.matrixAutoUpdate = false;
      if (this.isInstancedMesh) {
        object2.type = "InstancedMesh";
        object2.count = this.count;
        object2.instanceMatrix = this.instanceMatrix.toJSON();
        if (this.instanceColor !== null) object2.instanceColor = this.instanceColor.toJSON();
      }
      if (this.isBatchedMesh) {
        object2.type = "BatchedMesh";
        object2.perObjectFrustumCulled = this.perObjectFrustumCulled;
        object2.sortObjects = this.sortObjects;
        object2.drawRanges = this._drawRanges;
        object2.reservedRanges = this._reservedRanges;
        object2.geometryInfo = this._geometryInfo.map((info) => ({
          ...info,
          boundingBox: info.boundingBox ? info.boundingBox.toJSON() : void 0,
          boundingSphere: info.boundingSphere ? info.boundingSphere.toJSON() : void 0
        }));
        object2.instanceInfo = this._instanceInfo.map((info) => ({ ...info }));
        object2.availableInstanceIds = this._availableInstanceIds.slice();
        object2.availableGeometryIds = this._availableGeometryIds.slice();
        object2.nextIndexStart = this._nextIndexStart;
        object2.nextVertexStart = this._nextVertexStart;
        object2.geometryCount = this._geometryCount;
        object2.maxInstanceCount = this._maxInstanceCount;
        object2.maxVertexCount = this._maxVertexCount;
        object2.maxIndexCount = this._maxIndexCount;
        object2.geometryInitialized = this._geometryInitialized;
        object2.matricesTexture = this._matricesTexture.toJSON(meta);
        object2.indirectTexture = this._indirectTexture.toJSON(meta);
        if (this._colorsTexture !== null) {
          object2.colorsTexture = this._colorsTexture.toJSON(meta);
        }
        if (this.boundingSphere !== null) {
          object2.boundingSphere = this.boundingSphere.toJSON();
        }
        if (this.boundingBox !== null) {
          object2.boundingBox = this.boundingBox.toJSON();
        }
      }
      function serialize(library2, element2) {
        if (library2[element2.uuid] === void 0) {
          library2[element2.uuid] = element2.toJSON(meta);
        }
        return element2.uuid;
      }
      if (this.isScene) {
        if (this.background) {
          if (this.background.isColor) {
            object2.background = this.background.toJSON();
          } else if (this.background.isTexture) {
            object2.background = this.background.toJSON(meta).uuid;
          }
        }
        if (this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== true) {
          object2.environment = this.environment.toJSON(meta).uuid;
        }
      } else if (this.isMesh || this.isLine || this.isPoints) {
        object2.geometry = serialize(meta.geometries, this.geometry);
        const parameters = this.geometry.parameters;
        if (parameters !== void 0 && parameters.shapes !== void 0) {
          const shapes = parameters.shapes;
          if (Array.isArray(shapes)) {
            for (let i = 0, l = shapes.length; i < l; i++) {
              const shape = shapes[i];
              serialize(meta.shapes, shape);
            }
          } else {
            serialize(meta.shapes, shapes);
          }
        }
      }
      if (this.isSkinnedMesh) {
        object2.bindMode = this.bindMode;
        object2.bindMatrix = this.bindMatrix.toArray();
        if (this.skeleton !== void 0) {
          serialize(meta.skeletons, this.skeleton);
          object2.skeleton = this.skeleton.uuid;
        }
      }
      if (this.material !== void 0) {
        if (Array.isArray(this.material)) {
          const uuids = [];
          for (let i = 0, l = this.material.length; i < l; i++) {
            uuids.push(serialize(meta.materials, this.material[i]));
          }
          object2.material = uuids;
        } else {
          object2.material = serialize(meta.materials, this.material);
        }
      }
      if (this.children.length > 0) {
        object2.children = [];
        for (let i = 0; i < this.children.length; i++) {
          object2.children.push(this.children[i].toJSON(meta).object);
        }
      }
      if (this.animations.length > 0) {
        object2.animations = [];
        for (let i = 0; i < this.animations.length; i++) {
          const animation = this.animations[i];
          object2.animations.push(serialize(meta.animations, animation));
        }
      }
      if (isRootObject) {
        const geometries = extractFromCache(meta.geometries);
        const materials = extractFromCache(meta.materials);
        const textures = extractFromCache(meta.textures);
        const images = extractFromCache(meta.images);
        const shapes = extractFromCache(meta.shapes);
        const skeletons = extractFromCache(meta.skeletons);
        const animations = extractFromCache(meta.animations);
        const nodes = extractFromCache(meta.nodes);
        if (geometries.length > 0) output.geometries = geometries;
        if (materials.length > 0) output.materials = materials;
        if (textures.length > 0) output.textures = textures;
        if (images.length > 0) output.images = images;
        if (shapes.length > 0) output.shapes = shapes;
        if (skeletons.length > 0) output.skeletons = skeletons;
        if (animations.length > 0) output.animations = animations;
        if (nodes.length > 0) output.nodes = nodes;
      }
      output.object = object2;
      return output;
      function extractFromCache(cache) {
        const values = [];
        for (const key in cache) {
          const data = cache[key];
          delete data.metadata;
          values.push(data);
        }
        return values;
      }
    }
    /**
     * Returns a new 3D object with copied values from this instance.
     *
     * @param {boolean} [recursive=true] - When set to `true`, descendants of the 3D object are also cloned.
     * @return {Object3D} A clone of this instance.
     */
    clone(recursive) {
      return new this.constructor().copy(this, recursive);
    }
    /**
     * Copies the values of the given 3D object to this instance.
     *
     * @param {Object3D} source - The 3D object to copy.
     * @param {boolean} [recursive=true] - When set to `true`, descendants of the 3D object are cloned.
     * @return {Object3D} A reference to this instance.
     */
    copy(source2, recursive = true) {
      this.name = source2.name;
      this.up.copy(source2.up);
      this.position.copy(source2.position);
      this.rotation.order = source2.rotation.order;
      this.quaternion.copy(source2.quaternion);
      this.scale.copy(source2.scale);
      this.matrix.copy(source2.matrix);
      this.matrixWorld.copy(source2.matrixWorld);
      this.matrixAutoUpdate = source2.matrixAutoUpdate;
      this.matrixWorldAutoUpdate = source2.matrixWorldAutoUpdate;
      this.matrixWorldNeedsUpdate = source2.matrixWorldNeedsUpdate;
      this.layers.mask = source2.layers.mask;
      this.visible = source2.visible;
      this.castShadow = source2.castShadow;
      this.receiveShadow = source2.receiveShadow;
      this.frustumCulled = source2.frustumCulled;
      this.renderOrder = source2.renderOrder;
      this.animations = source2.animations.slice();
      this.userData = JSON.parse(JSON.stringify(source2.userData));
      if (recursive === true) {
        for (let i = 0; i < source2.children.length; i++) {
          const child = source2.children[i];
          this.add(child.clone());
        }
      }
      return this;
    }
  };
  Object3D.DEFAULT_UP = /* @__PURE__ */ new Vector3(0, 1, 0);
  Object3D.DEFAULT_MATRIX_AUTO_UPDATE = true;
  Object3D.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = true;
  var _colorKeywords = {
    "aliceblue": 15792383,
    "antiquewhite": 16444375,
    "aqua": 65535,
    "aquamarine": 8388564,
    "azure": 15794175,
    "beige": 16119260,
    "bisque": 16770244,
    "black": 0,
    "blanchedalmond": 16772045,
    "blue": 255,
    "blueviolet": 9055202,
    "brown": 10824234,
    "burlywood": 14596231,
    "cadetblue": 6266528,
    "chartreuse": 8388352,
    "chocolate": 13789470,
    "coral": 16744272,
    "cornflowerblue": 6591981,
    "cornsilk": 16775388,
    "crimson": 14423100,
    "cyan": 65535,
    "darkblue": 139,
    "darkcyan": 35723,
    "darkgoldenrod": 12092939,
    "darkgray": 11119017,
    "darkgreen": 25600,
    "darkgrey": 11119017,
    "darkkhaki": 12433259,
    "darkmagenta": 9109643,
    "darkolivegreen": 5597999,
    "darkorange": 16747520,
    "darkorchid": 10040012,
    "darkred": 9109504,
    "darksalmon": 15308410,
    "darkseagreen": 9419919,
    "darkslateblue": 4734347,
    "darkslategray": 3100495,
    "darkslategrey": 3100495,
    "darkturquoise": 52945,
    "darkviolet": 9699539,
    "deeppink": 16716947,
    "deepskyblue": 49151,
    "dimgray": 6908265,
    "dimgrey": 6908265,
    "dodgerblue": 2003199,
    "firebrick": 11674146,
    "floralwhite": 16775920,
    "forestgreen": 2263842,
    "fuchsia": 16711935,
    "gainsboro": 14474460,
    "ghostwhite": 16316671,
    "gold": 16766720,
    "goldenrod": 14329120,
    "gray": 8421504,
    "green": 32768,
    "greenyellow": 11403055,
    "grey": 8421504,
    "honeydew": 15794160,
    "hotpink": 16738740,
    "indianred": 13458524,
    "indigo": 4915330,
    "ivory": 16777200,
    "khaki": 15787660,
    "lavender": 15132410,
    "lavenderblush": 16773365,
    "lawngreen": 8190976,
    "lemonchiffon": 16775885,
    "lightblue": 11393254,
    "lightcoral": 15761536,
    "lightcyan": 14745599,
    "lightgoldenrodyellow": 16448210,
    "lightgray": 13882323,
    "lightgreen": 9498256,
    "lightgrey": 13882323,
    "lightpink": 16758465,
    "lightsalmon": 16752762,
    "lightseagreen": 2142890,
    "lightskyblue": 8900346,
    "lightslategray": 7833753,
    "lightslategrey": 7833753,
    "lightsteelblue": 11584734,
    "lightyellow": 16777184,
    "lime": 65280,
    "limegreen": 3329330,
    "linen": 16445670,
    "magenta": 16711935,
    "maroon": 8388608,
    "mediumaquamarine": 6737322,
    "mediumblue": 205,
    "mediumorchid": 12211667,
    "mediumpurple": 9662683,
    "mediumseagreen": 3978097,
    "mediumslateblue": 8087790,
    "mediumspringgreen": 64154,
    "mediumturquoise": 4772300,
    "mediumvioletred": 13047173,
    "midnightblue": 1644912,
    "mintcream": 16121850,
    "mistyrose": 16770273,
    "moccasin": 16770229,
    "navajowhite": 16768685,
    "navy": 128,
    "oldlace": 16643558,
    "olive": 8421376,
    "olivedrab": 7048739,
    "orange": 16753920,
    "orangered": 16729344,
    "orchid": 14315734,
    "palegoldenrod": 15657130,
    "palegreen": 10025880,
    "paleturquoise": 11529966,
    "palevioletred": 14381203,
    "papayawhip": 16773077,
    "peachpuff": 16767673,
    "peru": 13468991,
    "pink": 16761035,
    "plum": 14524637,
    "powderblue": 11591910,
    "purple": 8388736,
    "rebeccapurple": 6697881,
    "red": 16711680,
    "rosybrown": 12357519,
    "royalblue": 4286945,
    "saddlebrown": 9127187,
    "salmon": 16416882,
    "sandybrown": 16032864,
    "seagreen": 3050327,
    "seashell": 16774638,
    "sienna": 10506797,
    "silver": 12632256,
    "skyblue": 8900331,
    "slateblue": 6970061,
    "slategray": 7372944,
    "slategrey": 7372944,
    "snow": 16775930,
    "springgreen": 65407,
    "steelblue": 4620980,
    "tan": 13808780,
    "teal": 32896,
    "thistle": 14204888,
    "tomato": 16737095,
    "turquoise": 4251856,
    "violet": 15631086,
    "wheat": 16113331,
    "white": 16777215,
    "whitesmoke": 16119285,
    "yellow": 16776960,
    "yellowgreen": 10145074
  };
  var _hslA = { h: 0, s: 0, l: 0 };
  var _hslB = { h: 0, s: 0, l: 0 };
  function hue2rgb(p, q, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * 6 * (2 / 3 - t);
    return p;
  }
  var Color = class {
    /**
     * Constructs a new color.
     *
     * Note that standard method of specifying color in three.js is with a hexadecimal triplet,
     * and that method is used throughout the rest of the documentation.
     *
     * @param {(number|string|Color)} [r] - The red component of the color. If `g` and `b` are
     * not provided, it can be hexadecimal triplet, a CSS-style string or another `Color` instance.
     * @param {number} [g] - The green component.
     * @param {number} [b] - The blue component.
     */
    constructor(r, g, b) {
      this.isColor = true;
      this.r = 1;
      this.g = 1;
      this.b = 1;
      return this.set(r, g, b);
    }
    /**
     * Sets the colors's components from the given values.
     *
     * @param {(number|string|Color)} [r] - The red component of the color. If `g` and `b` are
     * not provided, it can be hexadecimal triplet, a CSS-style string or another `Color` instance.
     * @param {number} [g] - The green component.
     * @param {number} [b] - The blue component.
     * @return {Color} A reference to this color.
     */
    set(r, g, b) {
      if (g === void 0 && b === void 0) {
        const value = r;
        if (value && value.isColor) {
          this.copy(value);
        } else if (typeof value === "number") {
          this.setHex(value);
        } else if (typeof value === "string") {
          this.setStyle(value);
        }
      } else {
        this.setRGB(r, g, b);
      }
      return this;
    }
    /**
     * Sets the colors's components to the given scalar value.
     *
     * @param {number} scalar - The scalar value.
     * @return {Color} A reference to this color.
     */
    setScalar(scalar) {
      this.r = scalar;
      this.g = scalar;
      this.b = scalar;
      return this;
    }
    /**
     * Sets this color from a hexadecimal value.
     *
     * @param {number} hex - The hexadecimal value.
     * @param {string} [colorSpace=SRGBColorSpace] - The color space.
     * @return {Color} A reference to this color.
     */
    setHex(hex, colorSpace = SRGBColorSpace) {
      hex = Math.floor(hex);
      this.r = (hex >> 16 & 255) / 255;
      this.g = (hex >> 8 & 255) / 255;
      this.b = (hex & 255) / 255;
      ColorManagement.colorSpaceToWorking(this, colorSpace);
      return this;
    }
    /**
     * Sets this color from RGB values.
     *
     * @param {number} r - Red channel value between `0.0` and `1.0`.
     * @param {number} g - Green channel value between `0.0` and `1.0`.
     * @param {number} b - Blue channel value between `0.0` and `1.0`.
     * @param {string} [colorSpace=ColorManagement.workingColorSpace] - The color space.
     * @return {Color} A reference to this color.
     */
    setRGB(r, g, b, colorSpace = ColorManagement.workingColorSpace) {
      this.r = r;
      this.g = g;
      this.b = b;
      ColorManagement.colorSpaceToWorking(this, colorSpace);
      return this;
    }
    /**
     * Sets this color from RGB values.
     *
     * @param {number} h - Hue value between `0.0` and `1.0`.
     * @param {number} s - Saturation value between `0.0` and `1.0`.
     * @param {number} l - Lightness value between `0.0` and `1.0`.
     * @param {string} [colorSpace=ColorManagement.workingColorSpace] - The color space.
     * @return {Color} A reference to this color.
     */
    setHSL(h, s, l, colorSpace = ColorManagement.workingColorSpace) {
      h = euclideanModulo(h, 1);
      s = clamp4(s, 0, 1);
      l = clamp4(l, 0, 1);
      if (s === 0) {
        this.r = this.g = this.b = l;
      } else {
        const p = l <= 0.5 ? l * (1 + s) : l + s - l * s;
        const q = 2 * l - p;
        this.r = hue2rgb(q, p, h + 1 / 3);
        this.g = hue2rgb(q, p, h);
        this.b = hue2rgb(q, p, h - 1 / 3);
      }
      ColorManagement.colorSpaceToWorking(this, colorSpace);
      return this;
    }
    /**
     * Sets this color from a CSS-style string. For example, `rgb(250, 0,0)`,
     * `rgb(100%, 0%, 0%)`, `hsl(0, 100%, 50%)`, `#ff0000`, `#f00`, or `red` ( or
     * any [X11 color name]{@link https://en.wikipedia.org/wiki/X11_color_names#Color_name_chart} -
     * all 140 color names are supported).
     *
     * @param {string} style - Color as a CSS-style string.
     * @param {string} [colorSpace=SRGBColorSpace] - The color space.
     * @return {Color} A reference to this color.
     */
    setStyle(style, colorSpace = SRGBColorSpace) {
      function handleAlpha(string) {
        if (string === void 0) return;
        if (parseFloat(string) < 1) {
          console.warn("THREE.Color: Alpha component of " + style + " will be ignored.");
        }
      }
      let m;
      if (m = /^(\w+)\(([^\)]*)\)/.exec(style)) {
        let color;
        const name = m[1];
        const components = m[2];
        switch (name) {
          case "rgb":
          case "rgba":
            if (color = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(components)) {
              handleAlpha(color[4]);
              return this.setRGB(
                Math.min(255, parseInt(color[1], 10)) / 255,
                Math.min(255, parseInt(color[2], 10)) / 255,
                Math.min(255, parseInt(color[3], 10)) / 255,
                colorSpace
              );
            }
            if (color = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(components)) {
              handleAlpha(color[4]);
              return this.setRGB(
                Math.min(100, parseInt(color[1], 10)) / 100,
                Math.min(100, parseInt(color[2], 10)) / 100,
                Math.min(100, parseInt(color[3], 10)) / 100,
                colorSpace
              );
            }
            break;
          case "hsl":
          case "hsla":
            if (color = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(components)) {
              handleAlpha(color[4]);
              return this.setHSL(
                parseFloat(color[1]) / 360,
                parseFloat(color[2]) / 100,
                parseFloat(color[3]) / 100,
                colorSpace
              );
            }
            break;
          default:
            console.warn("THREE.Color: Unknown color model " + style);
        }
      } else if (m = /^\#([A-Fa-f\d]+)$/.exec(style)) {
        const hex = m[1];
        const size = hex.length;
        if (size === 3) {
          return this.setRGB(
            parseInt(hex.charAt(0), 16) / 15,
            parseInt(hex.charAt(1), 16) / 15,
            parseInt(hex.charAt(2), 16) / 15,
            colorSpace
          );
        } else if (size === 6) {
          return this.setHex(parseInt(hex, 16), colorSpace);
        } else {
          console.warn("THREE.Color: Invalid hex color " + style);
        }
      } else if (style && style.length > 0) {
        return this.setColorName(style, colorSpace);
      }
      return this;
    }
    /**
     * Sets this color from a color name. Faster than {@link Color#setStyle} if
     * you don't need the other CSS-style formats.
     *
     * For convenience, the list of names is exposed in `Color.NAMES` as a hash.
     * ```js
     * Color.NAMES.aliceblue // returns 0xF0F8FF
     * ```
     *
     * @param {string} style - The color name.
     * @param {string} [colorSpace=SRGBColorSpace] - The color space.
     * @return {Color} A reference to this color.
     */
    setColorName(style, colorSpace = SRGBColorSpace) {
      const hex = _colorKeywords[style.toLowerCase()];
      if (hex !== void 0) {
        this.setHex(hex, colorSpace);
      } else {
        console.warn("THREE.Color: Unknown color " + style);
      }
      return this;
    }
    /**
     * Returns a new color with copied values from this instance.
     *
     * @return {Color} A clone of this instance.
     */
    clone() {
      return new this.constructor(this.r, this.g, this.b);
    }
    /**
     * Copies the values of the given color to this instance.
     *
     * @param {Color} color - The color to copy.
     * @return {Color} A reference to this color.
     */
    copy(color) {
      this.r = color.r;
      this.g = color.g;
      this.b = color.b;
      return this;
    }
    /**
     * Copies the given color into this color, and then converts this color from
     * `SRGBColorSpace` to `LinearSRGBColorSpace`.
     *
     * @param {Color} color - The color to copy/convert.
     * @return {Color} A reference to this color.
     */
    copySRGBToLinear(color) {
      this.r = SRGBToLinear(color.r);
      this.g = SRGBToLinear(color.g);
      this.b = SRGBToLinear(color.b);
      return this;
    }
    /**
     * Copies the given color into this color, and then converts this color from
     * `LinearSRGBColorSpace` to `SRGBColorSpace`.
     *
     * @param {Color} color - The color to copy/convert.
     * @return {Color} A reference to this color.
     */
    copyLinearToSRGB(color) {
      this.r = LinearToSRGB(color.r);
      this.g = LinearToSRGB(color.g);
      this.b = LinearToSRGB(color.b);
      return this;
    }
    /**
     * Converts this color from `SRGBColorSpace` to `LinearSRGBColorSpace`.
     *
     * @return {Color} A reference to this color.
     */
    convertSRGBToLinear() {
      this.copySRGBToLinear(this);
      return this;
    }
    /**
     * Converts this color from `LinearSRGBColorSpace` to `SRGBColorSpace`.
     *
     * @return {Color} A reference to this color.
     */
    convertLinearToSRGB() {
      this.copyLinearToSRGB(this);
      return this;
    }
    /**
     * Returns the hexadecimal value of this color.
     *
     * @param {string} [colorSpace=SRGBColorSpace] - The color space.
     * @return {number} The hexadecimal value.
     */
    getHex(colorSpace = SRGBColorSpace) {
      ColorManagement.workingToColorSpace(_color.copy(this), colorSpace);
      return Math.round(clamp4(_color.r * 255, 0, 255)) * 65536 + Math.round(clamp4(_color.g * 255, 0, 255)) * 256 + Math.round(clamp4(_color.b * 255, 0, 255));
    }
    /**
     * Returns the hexadecimal value of this color as a string (for example, 'FFFFFF').
     *
     * @param {string} [colorSpace=SRGBColorSpace] - The color space.
     * @return {string} The hexadecimal value as a string.
     */
    getHexString(colorSpace = SRGBColorSpace) {
      return ("000000" + this.getHex(colorSpace).toString(16)).slice(-6);
    }
    /**
     * Converts the colors RGB values into the HSL format and stores them into the
     * given target object.
     *
     * @param {{h:number,s:number,l:number}} target - The target object that is used to store the method's result.
     * @param {string} [colorSpace=ColorManagement.workingColorSpace] - The color space.
     * @return {{h:number,s:number,l:number}} The HSL representation of this color.
     */
    getHSL(target, colorSpace = ColorManagement.workingColorSpace) {
      ColorManagement.workingToColorSpace(_color.copy(this), colorSpace);
      const r = _color.r, g = _color.g, b = _color.b;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let hue, saturation;
      const lightness = (min + max) / 2;
      if (min === max) {
        hue = 0;
        saturation = 0;
      } else {
        const delta = max - min;
        saturation = lightness <= 0.5 ? delta / (max + min) : delta / (2 - max - min);
        switch (max) {
          case r:
            hue = (g - b) / delta + (g < b ? 6 : 0);
            break;
          case g:
            hue = (b - r) / delta + 2;
            break;
          case b:
            hue = (r - g) / delta + 4;
            break;
        }
        hue /= 6;
      }
      target.h = hue;
      target.s = saturation;
      target.l = lightness;
      return target;
    }
    /**
     * Returns the RGB values of this color and stores them into the given target object.
     *
     * @param {Color} target - The target color that is used to store the method's result.
     * @param {string} [colorSpace=ColorManagement.workingColorSpace] - The color space.
     * @return {Color} The RGB representation of this color.
     */
    getRGB(target, colorSpace = ColorManagement.workingColorSpace) {
      ColorManagement.workingToColorSpace(_color.copy(this), colorSpace);
      target.r = _color.r;
      target.g = _color.g;
      target.b = _color.b;
      return target;
    }
    /**
     * Returns the value of this color as a CSS style string. Example: `rgb(255,0,0)`.
     *
     * @param {string} [colorSpace=SRGBColorSpace] - The color space.
     * @return {string} The CSS representation of this color.
     */
    getStyle(colorSpace = SRGBColorSpace) {
      ColorManagement.workingToColorSpace(_color.copy(this), colorSpace);
      const r = _color.r, g = _color.g, b = _color.b;
      if (colorSpace !== SRGBColorSpace) {
        return `color(${colorSpace} ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)})`;
      }
      return `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
    }
    /**
     * Adds the given HSL values to this color's values.
     * Internally, this converts the color's RGB values to HSL, adds HSL
     * and then converts the color back to RGB.
     *
     * @param {number} h - Hue value between `0.0` and `1.0`.
     * @param {number} s - Saturation value between `0.0` and `1.0`.
     * @param {number} l - Lightness value between `0.0` and `1.0`.
     * @return {Color} A reference to this color.
     */
    offsetHSL(h, s, l) {
      this.getHSL(_hslA);
      return this.setHSL(_hslA.h + h, _hslA.s + s, _hslA.l + l);
    }
    /**
     * Adds the RGB values of the given color to the RGB values of this color.
     *
     * @param {Color} color - The color to add.
     * @return {Color} A reference to this color.
     */
    add(color) {
      this.r += color.r;
      this.g += color.g;
      this.b += color.b;
      return this;
    }
    /**
     * Adds the RGB values of the given colors and stores the result in this instance.
     *
     * @param {Color} color1 - The first color.
     * @param {Color} color2 - The second color.
     * @return {Color} A reference to this color.
     */
    addColors(color1, color2) {
      this.r = color1.r + color2.r;
      this.g = color1.g + color2.g;
      this.b = color1.b + color2.b;
      return this;
    }
    /**
     * Adds the given scalar value to the RGB values of this color.
     *
     * @param {number} s - The scalar to add.
     * @return {Color} A reference to this color.
     */
    addScalar(s) {
      this.r += s;
      this.g += s;
      this.b += s;
      return this;
    }
    /**
     * Subtracts the RGB values of the given color from the RGB values of this color.
     *
     * @param {Color} color - The color to subtract.
     * @return {Color} A reference to this color.
     */
    sub(color) {
      this.r = Math.max(0, this.r - color.r);
      this.g = Math.max(0, this.g - color.g);
      this.b = Math.max(0, this.b - color.b);
      return this;
    }
    /**
     * Multiplies the RGB values of the given color with the RGB values of this color.
     *
     * @param {Color} color - The color to multiply.
     * @return {Color} A reference to this color.
     */
    multiply(color) {
      this.r *= color.r;
      this.g *= color.g;
      this.b *= color.b;
      return this;
    }
    /**
     * Multiplies the given scalar value with the RGB values of this color.
     *
     * @param {number} s - The scalar to multiply.
     * @return {Color} A reference to this color.
     */
    multiplyScalar(s) {
      this.r *= s;
      this.g *= s;
      this.b *= s;
      return this;
    }
    /**
     * Linearly interpolates this color's RGB values toward the RGB values of the
     * given color. The alpha argument can be thought of as the ratio between
     * the two colors, where `0.0` is this color and `1.0` is the first argument.
     *
     * @param {Color} color - The color to converge on.
     * @param {number} alpha - The interpolation factor in the closed interval `[0,1]`.
     * @return {Color} A reference to this color.
     */
    lerp(color, alpha) {
      this.r += (color.r - this.r) * alpha;
      this.g += (color.g - this.g) * alpha;
      this.b += (color.b - this.b) * alpha;
      return this;
    }
    /**
     * Linearly interpolates between the given colors and stores the result in this instance.
     * The alpha argument can be thought of as the ratio between the two colors, where `0.0`
     * is the first and `1.0` is the second color.
     *
     * @param {Color} color1 - The first color.
     * @param {Color} color2 - The second color.
     * @param {number} alpha - The interpolation factor in the closed interval `[0,1]`.
     * @return {Color} A reference to this color.
     */
    lerpColors(color1, color2, alpha) {
      this.r = color1.r + (color2.r - color1.r) * alpha;
      this.g = color1.g + (color2.g - color1.g) * alpha;
      this.b = color1.b + (color2.b - color1.b) * alpha;
      return this;
    }
    /**
     * Linearly interpolates this color's HSL values toward the HSL values of the
     * given color. It differs from {@link Color#lerp} by not interpolating straight
     * from one color to the other, but instead going through all the hues in between
     * those two colors. The alpha argument can be thought of as the ratio between
     * the two colors, where 0.0 is this color and 1.0 is the first argument.
     *
     * @param {Color} color - The color to converge on.
     * @param {number} alpha - The interpolation factor in the closed interval `[0,1]`.
     * @return {Color} A reference to this color.
     */
    lerpHSL(color, alpha) {
      this.getHSL(_hslA);
      color.getHSL(_hslB);
      const h = lerp(_hslA.h, _hslB.h, alpha);
      const s = lerp(_hslA.s, _hslB.s, alpha);
      const l = lerp(_hslA.l, _hslB.l, alpha);
      this.setHSL(h, s, l);
      return this;
    }
    /**
     * Sets the color's RGB components from the given 3D vector.
     *
     * @param {Vector3} v - The vector to set.
     * @return {Color} A reference to this color.
     */
    setFromVector3(v) {
      this.r = v.x;
      this.g = v.y;
      this.b = v.z;
      return this;
    }
    /**
     * Transforms this color with the given 3x3 matrix.
     *
     * @param {Matrix3} m - The matrix.
     * @return {Color} A reference to this color.
     */
    applyMatrix3(m) {
      const r = this.r, g = this.g, b = this.b;
      const e = m.elements;
      this.r = e[0] * r + e[3] * g + e[6] * b;
      this.g = e[1] * r + e[4] * g + e[7] * b;
      this.b = e[2] * r + e[5] * g + e[8] * b;
      return this;
    }
    /**
     * Returns `true` if this color is equal with the given one.
     *
     * @param {Color} c - The color to test for equality.
     * @return {boolean} Whether this bounding color is equal with the given one.
     */
    equals(c) {
      return c.r === this.r && c.g === this.g && c.b === this.b;
    }
    /**
     * Sets this color's RGB components from the given array.
     *
     * @param {Array<number>} array - An array holding the RGB values.
     * @param {number} [offset=0] - The offset into the array.
     * @return {Color} A reference to this color.
     */
    fromArray(array, offset = 0) {
      this.r = array[offset];
      this.g = array[offset + 1];
      this.b = array[offset + 2];
      return this;
    }
    /**
     * Writes the RGB components of this color to the given array. If no array is provided,
     * the method returns a new instance.
     *
     * @param {Array<number>} [array=[]] - The target array holding the color components.
     * @param {number} [offset=0] - Index of the first element in the array.
     * @return {Array<number>} The color components.
     */
    toArray(array = [], offset = 0) {
      array[offset] = this.r;
      array[offset + 1] = this.g;
      array[offset + 2] = this.b;
      return array;
    }
    /**
     * Sets the components of this color from the given buffer attribute.
     *
     * @param {BufferAttribute} attribute - The buffer attribute holding color data.
     * @param {number} index - The index into the attribute.
     * @return {Color} A reference to this color.
     */
    fromBufferAttribute(attribute, index) {
      this.r = attribute.getX(index);
      this.g = attribute.getY(index);
      this.b = attribute.getZ(index);
      return this;
    }
    /**
     * This methods defines the serialization result of this class. Returns the color
     * as a hexadecimal value.
     *
     * @return {number} The hexadecimal value.
     */
    toJSON() {
      return this.getHex();
    }
    *[Symbol.iterator]() {
      yield this.r;
      yield this.g;
      yield this.b;
    }
  };
  var _color = /* @__PURE__ */ new Color();
  Color.NAMES = _colorKeywords;
  function cloneUniforms(src2) {
    const dst = {};
    for (const u in src2) {
      dst[u] = {};
      for (const p in src2[u]) {
        const property = src2[u][p];
        if (property && (property.isColor || property.isMatrix3 || property.isMatrix4 || property.isVector2 || property.isVector3 || property.isVector4 || property.isTexture || property.isQuaternion)) {
          if (property.isRenderTargetTexture) {
            console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().");
            dst[u][p] = null;
          } else {
            dst[u][p] = property.clone();
          }
        } else if (Array.isArray(property)) {
          dst[u][p] = property.slice();
        } else {
          dst[u][p] = property;
        }
      }
    }
    return dst;
  }
  function mergeUniforms(uniforms) {
    const merged = {};
    for (let u = 0; u < uniforms.length; u++) {
      const tmp = cloneUniforms(uniforms[u]);
      for (const p in tmp) {
        merged[p] = tmp[p];
      }
    }
    return merged;
  }
  var Camera = class extends Object3D {
    /**
     * Constructs a new camera.
     */
    constructor() {
      super();
      this.isCamera = true;
      this.type = "Camera";
      this.matrixWorldInverse = new Matrix4();
      this.projectionMatrix = new Matrix4();
      this.projectionMatrixInverse = new Matrix4();
      this.coordinateSystem = WebGLCoordinateSystem;
      this._reversedDepth = false;
    }
    /**
     * The flag that indicates whether the camera uses a reversed depth buffer.
     *
     * @type {boolean}
     * @default false
     */
    get reversedDepth() {
      return this._reversedDepth;
    }
    copy(source2, recursive) {
      super.copy(source2, recursive);
      this.matrixWorldInverse.copy(source2.matrixWorldInverse);
      this.projectionMatrix.copy(source2.projectionMatrix);
      this.projectionMatrixInverse.copy(source2.projectionMatrixInverse);
      this.coordinateSystem = source2.coordinateSystem;
      return this;
    }
    /**
     * Returns a vector representing the ("look") direction of the 3D object in world space.
     *
     * This method is overwritten since cameras have a different forward vector compared to other
     * 3D objects. A camera looks down its local, negative z-axis by default.
     *
     * @param {Vector3} target - The target vector the result is stored to.
     * @return {Vector3} The 3D object's direction in world space.
     */
    getWorldDirection(target) {
      return super.getWorldDirection(target).negate();
    }
    updateMatrixWorld(force) {
      super.updateMatrixWorld(force);
      this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
    updateWorldMatrix(updateParents, updateChildren) {
      super.updateWorldMatrix(updateParents, updateChildren);
      this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var _v3$1 = /* @__PURE__ */ new Vector3();
  var _minTarget = /* @__PURE__ */ new Vector2();
  var _maxTarget = /* @__PURE__ */ new Vector2();
  var PerspectiveCamera = class extends Camera {
    /**
     * Constructs a new perspective camera.
     *
     * @param {number} [fov=50] - The vertical field of view.
     * @param {number} [aspect=1] - The aspect ratio.
     * @param {number} [near=0.1] - The camera's near plane.
     * @param {number} [far=2000] - The camera's far plane.
     */
    constructor(fov = 50, aspect = 1, near = 0.1, far = 2e3) {
      super();
      this.isPerspectiveCamera = true;
      this.type = "PerspectiveCamera";
      this.fov = fov;
      this.zoom = 1;
      this.near = near;
      this.far = far;
      this.focus = 10;
      this.aspect = aspect;
      this.view = null;
      this.filmGauge = 35;
      this.filmOffset = 0;
      this.updateProjectionMatrix();
    }
    copy(source2, recursive) {
      super.copy(source2, recursive);
      this.fov = source2.fov;
      this.zoom = source2.zoom;
      this.near = source2.near;
      this.far = source2.far;
      this.focus = source2.focus;
      this.aspect = source2.aspect;
      this.view = source2.view === null ? null : Object.assign({}, source2.view);
      this.filmGauge = source2.filmGauge;
      this.filmOffset = source2.filmOffset;
      return this;
    }
    /**
     * Sets the FOV by focal length in respect to the current {@link PerspectiveCamera#filmGauge}.
     *
     * The default film gauge is 35, so that the focal length can be specified for
     * a 35mm (full frame) camera.
     *
     * @param {number} focalLength - Values for focal length and film gauge must have the same unit.
     */
    setFocalLength(focalLength) {
      const vExtentSlope = 0.5 * this.getFilmHeight() / focalLength;
      this.fov = RAD2DEG * 2 * Math.atan(vExtentSlope);
      this.updateProjectionMatrix();
    }
    /**
     * Returns the focal length from the current {@link PerspectiveCamera#fov} and
     * {@link PerspectiveCamera#filmGauge}.
     *
     * @return {number} The computed focal length.
     */
    getFocalLength() {
      const vExtentSlope = Math.tan(DEG2RAD * 0.5 * this.fov);
      return 0.5 * this.getFilmHeight() / vExtentSlope;
    }
    /**
     * Returns the current vertical field of view angle in degrees considering {@link PerspectiveCamera#zoom}.
     *
     * @return {number} The effective FOV.
     */
    getEffectiveFOV() {
      return RAD2DEG * 2 * Math.atan(
        Math.tan(DEG2RAD * 0.5 * this.fov) / this.zoom
      );
    }
    /**
     * Returns the width of the image on the film. If {@link PerspectiveCamera#aspect} is greater than or
     * equal to one (landscape format), the result equals {@link PerspectiveCamera#filmGauge}.
     *
     * @return {number} The film width.
     */
    getFilmWidth() {
      return this.filmGauge * Math.min(this.aspect, 1);
    }
    /**
     * Returns the height of the image on the film. If {@link PerspectiveCamera#aspect} is greater than or
     * equal to one (landscape format), the result equals {@link PerspectiveCamera#filmGauge}.
     *
     * @return {number} The film width.
     */
    getFilmHeight() {
      return this.filmGauge / Math.max(this.aspect, 1);
    }
    /**
     * Computes the 2D bounds of the camera's viewable rectangle at a given distance along the viewing direction.
     * Sets `minTarget` and `maxTarget` to the coordinates of the lower-left and upper-right corners of the view rectangle.
     *
     * @param {number} distance - The viewing distance.
     * @param {Vector2} minTarget - The lower-left corner of the view rectangle is written into this vector.
     * @param {Vector2} maxTarget - The upper-right corner of the view rectangle is written into this vector.
     */
    getViewBounds(distance, minTarget, maxTarget) {
      _v3$1.set(-1, -1, 0.5).applyMatrix4(this.projectionMatrixInverse);
      minTarget.set(_v3$1.x, _v3$1.y).multiplyScalar(-distance / _v3$1.z);
      _v3$1.set(1, 1, 0.5).applyMatrix4(this.projectionMatrixInverse);
      maxTarget.set(_v3$1.x, _v3$1.y).multiplyScalar(-distance / _v3$1.z);
    }
    /**
     * Computes the width and height of the camera's viewable rectangle at a given distance along the viewing direction.
     *
     * @param {number} distance - The viewing distance.
     * @param {Vector2} target - The target vector that is used to store result where x is width and y is height.
     * @returns {Vector2} The view size.
     */
    getViewSize(distance, target) {
      this.getViewBounds(distance, _minTarget, _maxTarget);
      return target.subVectors(_maxTarget, _minTarget);
    }
    /**
     * Sets an offset in a larger frustum. This is useful for multi-window or
     * multi-monitor/multi-machine setups.
     *
     * For example, if you have 3x2 monitors and each monitor is 1920x1080 and
     * the monitors are in grid like this
     *```
     *   +---+---+---+
     *   | A | B | C |
     *   +---+---+---+
     *   | D | E | F |
     *   +---+---+---+
     *```
     * then for each monitor you would call it like this:
     *```js
     * const w = 1920;
     * const h = 1080;
     * const fullWidth = w * 3;
     * const fullHeight = h * 2;
     *
     * // --A--
     * camera.setViewOffset( fullWidth, fullHeight, w * 0, h * 0, w, h );
     * // --B--
     * camera.setViewOffset( fullWidth, fullHeight, w * 1, h * 0, w, h );
     * // --C--
     * camera.setViewOffset( fullWidth, fullHeight, w * 2, h * 0, w, h );
     * // --D--
     * camera.setViewOffset( fullWidth, fullHeight, w * 0, h * 1, w, h );
     * // --E--
     * camera.setViewOffset( fullWidth, fullHeight, w * 1, h * 1, w, h );
     * // --F--
     * camera.setViewOffset( fullWidth, fullHeight, w * 2, h * 1, w, h );
     * ```
     *
     * Note there is no reason monitors have to be the same size or in a grid.
     *
     * @param {number} fullWidth - The full width of multiview setup.
     * @param {number} fullHeight - The full height of multiview setup.
     * @param {number} x - The horizontal offset of the subcamera.
     * @param {number} y - The vertical offset of the subcamera.
     * @param {number} width - The width of subcamera.
     * @param {number} height - The height of subcamera.
     */
    setViewOffset(fullWidth, fullHeight, x, y, width, height) {
      this.aspect = fullWidth / fullHeight;
      if (this.view === null) {
        this.view = {
          enabled: true,
          fullWidth: 1,
          fullHeight: 1,
          offsetX: 0,
          offsetY: 0,
          width: 1,
          height: 1
        };
      }
      this.view.enabled = true;
      this.view.fullWidth = fullWidth;
      this.view.fullHeight = fullHeight;
      this.view.offsetX = x;
      this.view.offsetY = y;
      this.view.width = width;
      this.view.height = height;
      this.updateProjectionMatrix();
    }
    /**
     * Removes the view offset from the projection matrix.
     */
    clearViewOffset() {
      if (this.view !== null) {
        this.view.enabled = false;
      }
      this.updateProjectionMatrix();
    }
    /**
     * Updates the camera's projection matrix. Must be called after any change of
     * camera properties.
     */
    updateProjectionMatrix() {
      const near = this.near;
      let top = near * Math.tan(DEG2RAD * 0.5 * this.fov) / this.zoom;
      let height = 2 * top;
      let width = this.aspect * height;
      let left = -0.5 * width;
      const view = this.view;
      if (this.view !== null && this.view.enabled) {
        const fullWidth = view.fullWidth, fullHeight = view.fullHeight;
        left += view.offsetX * width / fullWidth;
        top -= view.offsetY * height / fullHeight;
        width *= view.width / fullWidth;
        height *= view.height / fullHeight;
      }
      const skew = this.filmOffset;
      if (skew !== 0) left += near * skew / this.getFilmWidth();
      this.projectionMatrix.makePerspective(left, left + width, top, top - height, near, this.far, this.coordinateSystem, this.reversedDepth);
      this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(meta) {
      const data = super.toJSON(meta);
      data.object.fov = this.fov;
      data.object.zoom = this.zoom;
      data.object.near = this.near;
      data.object.far = this.far;
      data.object.focus = this.focus;
      data.object.aspect = this.aspect;
      if (this.view !== null) data.object.view = Object.assign({}, this.view);
      data.object.filmGauge = this.filmGauge;
      data.object.filmOffset = this.filmOffset;
      return data;
    }
  };
  function convertArray(array, type) {
    if (!array || array.constructor === type) return array;
    if (typeof type.BYTES_PER_ELEMENT === "number") {
      return new type(array);
    }
    return Array.prototype.slice.call(array);
  }
  function isTypedArray(object2) {
    return ArrayBuffer.isView(object2) && !(object2 instanceof DataView);
  }
  var Interpolant = class {
    /**
     * Constructs a new interpolant.
     *
     * @param {TypedArray} parameterPositions - The parameter positions hold the interpolation factors.
     * @param {TypedArray} sampleValues - The sample values.
     * @param {number} sampleSize - The sample size
     * @param {TypedArray} [resultBuffer] - The result buffer.
     */
    constructor(parameterPositions, sampleValues, sampleSize, resultBuffer) {
      this.parameterPositions = parameterPositions;
      this._cachedIndex = 0;
      this.resultBuffer = resultBuffer !== void 0 ? resultBuffer : new sampleValues.constructor(sampleSize);
      this.sampleValues = sampleValues;
      this.valueSize = sampleSize;
      this.settings = null;
      this.DefaultSettings_ = {};
    }
    /**
     * Evaluate the interpolant at position `t`.
     *
     * @param {number} t - The interpolation factor.
     * @return {TypedArray} The result buffer.
     */
    evaluate(t) {
      const pp = this.parameterPositions;
      let i1 = this._cachedIndex, t1 = pp[i1], t0 = pp[i1 - 1];
      validate_interval: {
        seek: {
          let right;
          linear_scan: {
            forward_scan: if (!(t < t1)) {
              for (let giveUpAt = i1 + 2; ; ) {
                if (t1 === void 0) {
                  if (t < t0) break forward_scan;
                  i1 = pp.length;
                  this._cachedIndex = i1;
                  return this.copySampleValue_(i1 - 1);
                }
                if (i1 === giveUpAt) break;
                t0 = t1;
                t1 = pp[++i1];
                if (t < t1) {
                  break seek;
                }
              }
              right = pp.length;
              break linear_scan;
            }
            if (!(t >= t0)) {
              const t1global = pp[1];
              if (t < t1global) {
                i1 = 2;
                t0 = t1global;
              }
              for (let giveUpAt = i1 - 2; ; ) {
                if (t0 === void 0) {
                  this._cachedIndex = 0;
                  return this.copySampleValue_(0);
                }
                if (i1 === giveUpAt) break;
                t1 = t0;
                t0 = pp[--i1 - 1];
                if (t >= t0) {
                  break seek;
                }
              }
              right = i1;
              i1 = 0;
              break linear_scan;
            }
            break validate_interval;
          }
          while (i1 < right) {
            const mid = i1 + right >>> 1;
            if (t < pp[mid]) {
              right = mid;
            } else {
              i1 = mid + 1;
            }
          }
          t1 = pp[i1];
          t0 = pp[i1 - 1];
          if (t0 === void 0) {
            this._cachedIndex = 0;
            return this.copySampleValue_(0);
          }
          if (t1 === void 0) {
            i1 = pp.length;
            this._cachedIndex = i1;
            return this.copySampleValue_(i1 - 1);
          }
        }
        this._cachedIndex = i1;
        this.intervalChanged_(i1, t0, t1);
      }
      return this.interpolate_(i1, t0, t, t1);
    }
    /**
     * Returns the interpolation settings.
     *
     * @return {Object} The interpolation settings.
     */
    getSettings_() {
      return this.settings || this.DefaultSettings_;
    }
    /**
     * Copies a sample value to the result buffer.
     *
     * @param {number} index - An index into the sample value buffer.
     * @return {TypedArray} The result buffer.
     */
    copySampleValue_(index) {
      const result = this.resultBuffer, values = this.sampleValues, stride = this.valueSize, offset = index * stride;
      for (let i = 0; i !== stride; ++i) {
        result[i] = values[offset + i];
      }
      return result;
    }
    /**
     * Copies a sample value to the result buffer.
     *
     * @abstract
     * @param {number} i1 - An index into the sample value buffer.
     * @param {number} t0 - The previous interpolation factor.
     * @param {number} t - The current interpolation factor.
     * @param {number} t1 - The next interpolation factor.
     * @return {TypedArray} The result buffer.
     */
    interpolate_() {
      throw new Error("call to abstract method");
    }
    /**
     * Optional method that is executed when the interval has changed.
     *
     * @param {number} i1 - An index into the sample value buffer.
     * @param {number} t0 - The previous interpolation factor.
     * @param {number} t - The current interpolation factor.
     */
    intervalChanged_() {
    }
  };
  var CubicInterpolant = class extends Interpolant {
    /**
     * Constructs a new cubic interpolant.
     *
     * @param {TypedArray} parameterPositions - The parameter positions hold the interpolation factors.
     * @param {TypedArray} sampleValues - The sample values.
     * @param {number} sampleSize - The sample size
     * @param {TypedArray} [resultBuffer] - The result buffer.
     */
    constructor(parameterPositions, sampleValues, sampleSize, resultBuffer) {
      super(parameterPositions, sampleValues, sampleSize, resultBuffer);
      this._weightPrev = -0;
      this._offsetPrev = -0;
      this._weightNext = -0;
      this._offsetNext = -0;
      this.DefaultSettings_ = {
        endingStart: ZeroCurvatureEnding,
        endingEnd: ZeroCurvatureEnding
      };
    }
    intervalChanged_(i1, t0, t1) {
      const pp = this.parameterPositions;
      let iPrev = i1 - 2, iNext = i1 + 1, tPrev = pp[iPrev], tNext = pp[iNext];
      if (tPrev === void 0) {
        switch (this.getSettings_().endingStart) {
          case ZeroSlopeEnding:
            iPrev = i1;
            tPrev = 2 * t0 - t1;
            break;
          case WrapAroundEnding:
            iPrev = pp.length - 2;
            tPrev = t0 + pp[iPrev] - pp[iPrev + 1];
            break;
          default:
            iPrev = i1;
            tPrev = t1;
        }
      }
      if (tNext === void 0) {
        switch (this.getSettings_().endingEnd) {
          case ZeroSlopeEnding:
            iNext = i1;
            tNext = 2 * t1 - t0;
            break;
          case WrapAroundEnding:
            iNext = 1;
            tNext = t1 + pp[1] - pp[0];
            break;
          default:
            iNext = i1 - 1;
            tNext = t0;
        }
      }
      const halfDt = (t1 - t0) * 0.5, stride = this.valueSize;
      this._weightPrev = halfDt / (t0 - tPrev);
      this._weightNext = halfDt / (tNext - t1);
      this._offsetPrev = iPrev * stride;
      this._offsetNext = iNext * stride;
    }
    interpolate_(i1, t0, t, t1) {
      const result = this.resultBuffer, values = this.sampleValues, stride = this.valueSize, o1 = i1 * stride, o0 = o1 - stride, oP = this._offsetPrev, oN = this._offsetNext, wP = this._weightPrev, wN = this._weightNext, p = (t - t0) / (t1 - t0), pp = p * p, ppp = pp * p;
      const sP = -wP * ppp + 2 * wP * pp - wP * p;
      const s0 = (1 + wP) * ppp + (-1.5 - 2 * wP) * pp + (-0.5 + wP) * p + 1;
      const s1 = (-1 - wN) * ppp + (1.5 + wN) * pp + 0.5 * p;
      const sN = wN * ppp - wN * pp;
      for (let i = 0; i !== stride; ++i) {
        result[i] = sP * values[oP + i] + s0 * values[o0 + i] + s1 * values[o1 + i] + sN * values[oN + i];
      }
      return result;
    }
  };
  var LinearInterpolant = class extends Interpolant {
    /**
     * Constructs a new linear interpolant.
     *
     * @param {TypedArray} parameterPositions - The parameter positions hold the interpolation factors.
     * @param {TypedArray} sampleValues - The sample values.
     * @param {number} sampleSize - The sample size
     * @param {TypedArray} [resultBuffer] - The result buffer.
     */
    constructor(parameterPositions, sampleValues, sampleSize, resultBuffer) {
      super(parameterPositions, sampleValues, sampleSize, resultBuffer);
    }
    interpolate_(i1, t0, t, t1) {
      const result = this.resultBuffer, values = this.sampleValues, stride = this.valueSize, offset1 = i1 * stride, offset0 = offset1 - stride, weight1 = (t - t0) / (t1 - t0), weight0 = 1 - weight1;
      for (let i = 0; i !== stride; ++i) {
        result[i] = values[offset0 + i] * weight0 + values[offset1 + i] * weight1;
      }
      return result;
    }
  };
  var DiscreteInterpolant = class extends Interpolant {
    /**
     * Constructs a new discrete interpolant.
     *
     * @param {TypedArray} parameterPositions - The parameter positions hold the interpolation factors.
     * @param {TypedArray} sampleValues - The sample values.
     * @param {number} sampleSize - The sample size
     * @param {TypedArray} [resultBuffer] - The result buffer.
     */
    constructor(parameterPositions, sampleValues, sampleSize, resultBuffer) {
      super(parameterPositions, sampleValues, sampleSize, resultBuffer);
    }
    interpolate_(i1) {
      return this.copySampleValue_(i1 - 1);
    }
  };
  var KeyframeTrack = class {
    /**
     * Constructs a new keyframe track.
     *
     * @param {string} name - The keyframe track's name.
     * @param {Array<number>} times - A list of keyframe times.
     * @param {Array<number|string|boolean>} values - A list of keyframe values.
     * @param {(InterpolateLinear|InterpolateDiscrete|InterpolateSmooth)} [interpolation] - The interpolation type.
     */
    constructor(name, times, values, interpolation) {
      if (name === void 0) throw new Error("THREE.KeyframeTrack: track name is undefined");
      if (times === void 0 || times.length === 0) throw new Error("THREE.KeyframeTrack: no keyframes in track named " + name);
      this.name = name;
      this.times = convertArray(times, this.TimeBufferType);
      this.values = convertArray(values, this.ValueBufferType);
      this.setInterpolation(interpolation || this.DefaultInterpolation);
    }
    /**
     * Converts the keyframe track to JSON.
     *
     * @static
     * @param {KeyframeTrack} track - The keyframe track to serialize.
     * @return {Object} The serialized keyframe track as JSON.
     */
    static toJSON(track) {
      const trackType = track.constructor;
      let json;
      if (trackType.toJSON !== this.toJSON) {
        json = trackType.toJSON(track);
      } else {
        json = {
          "name": track.name,
          "times": convertArray(track.times, Array),
          "values": convertArray(track.values, Array)
        };
        const interpolation = track.getInterpolation();
        if (interpolation !== track.DefaultInterpolation) {
          json.interpolation = interpolation;
        }
      }
      json.type = track.ValueTypeName;
      return json;
    }
    /**
     * Factory method for creating a new discrete interpolant.
     *
     * @static
     * @param {TypedArray} [result] - The result buffer.
     * @return {DiscreteInterpolant} The new interpolant.
     */
    InterpolantFactoryMethodDiscrete(result) {
      return new DiscreteInterpolant(this.times, this.values, this.getValueSize(), result);
    }
    /**
     * Factory method for creating a new linear interpolant.
     *
     * @static
     * @param {TypedArray} [result] - The result buffer.
     * @return {LinearInterpolant} The new interpolant.
     */
    InterpolantFactoryMethodLinear(result) {
      return new LinearInterpolant(this.times, this.values, this.getValueSize(), result);
    }
    /**
     * Factory method for creating a new smooth interpolant.
     *
     * @static
     * @param {TypedArray} [result] - The result buffer.
     * @return {CubicInterpolant} The new interpolant.
     */
    InterpolantFactoryMethodSmooth(result) {
      return new CubicInterpolant(this.times, this.values, this.getValueSize(), result);
    }
    /**
     * Defines the interpolation factor method for this keyframe track.
     *
     * @param {(InterpolateLinear|InterpolateDiscrete|InterpolateSmooth)} interpolation - The interpolation type.
     * @return {KeyframeTrack} A reference to this keyframe track.
     */
    setInterpolation(interpolation) {
      let factoryMethod;
      switch (interpolation) {
        case InterpolateDiscrete:
          factoryMethod = this.InterpolantFactoryMethodDiscrete;
          break;
        case InterpolateLinear:
          factoryMethod = this.InterpolantFactoryMethodLinear;
          break;
        case InterpolateSmooth:
          factoryMethod = this.InterpolantFactoryMethodSmooth;
          break;
      }
      if (factoryMethod === void 0) {
        const message = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
        if (this.createInterpolant === void 0) {
          if (interpolation !== this.DefaultInterpolation) {
            this.setInterpolation(this.DefaultInterpolation);
          } else {
            throw new Error(message);
          }
        }
        console.warn("THREE.KeyframeTrack:", message);
        return this;
      }
      this.createInterpolant = factoryMethod;
      return this;
    }
    /**
     * Returns the current interpolation type.
     *
     * @return {(InterpolateLinear|InterpolateDiscrete|InterpolateSmooth)} The interpolation type.
     */
    getInterpolation() {
      switch (this.createInterpolant) {
        case this.InterpolantFactoryMethodDiscrete:
          return InterpolateDiscrete;
        case this.InterpolantFactoryMethodLinear:
          return InterpolateLinear;
        case this.InterpolantFactoryMethodSmooth:
          return InterpolateSmooth;
      }
    }
    /**
     * Returns the value size.
     *
     * @return {number} The value size.
     */
    getValueSize() {
      return this.values.length / this.times.length;
    }
    /**
     * Moves all keyframes either forward or backward in time.
     *
     * @param {number} timeOffset - The offset to move the time values.
     * @return {KeyframeTrack} A reference to this keyframe track.
     */
    shift(timeOffset) {
      if (timeOffset !== 0) {
        const times = this.times;
        for (let i = 0, n = times.length; i !== n; ++i) {
          times[i] += timeOffset;
        }
      }
      return this;
    }
    /**
     * Scale all keyframe times by a factor (useful for frame - seconds conversions).
     *
     * @param {number} timeScale - The time scale.
     * @return {KeyframeTrack} A reference to this keyframe track.
     */
    scale(timeScale) {
      if (timeScale !== 1) {
        const times = this.times;
        for (let i = 0, n = times.length; i !== n; ++i) {
          times[i] *= timeScale;
        }
      }
      return this;
    }
    /**
     * Removes keyframes before and after animation without changing any values within the defined time range.
     *
     * Note: The method does not shift around keys to the start of the track time, because for interpolated
     * keys this will change their values
     *
     * @param {number} startTime - The start time.
     * @param {number} endTime - The end time.
     * @return {KeyframeTrack} A reference to this keyframe track.
     */
    trim(startTime, endTime) {
      const times = this.times, nKeys = times.length;
      let from = 0, to = nKeys - 1;
      while (from !== nKeys && times[from] < startTime) {
        ++from;
      }
      while (to !== -1 && times[to] > endTime) {
        --to;
      }
      ++to;
      if (from !== 0 || to !== nKeys) {
        if (from >= to) {
          to = Math.max(to, 1);
          from = to - 1;
        }
        const stride = this.getValueSize();
        this.times = times.slice(from, to);
        this.values = this.values.slice(from * stride, to * stride);
      }
      return this;
    }
    /**
     * Performs minimal validation on the keyframe track. Returns `true` if the values
     * are valid.
     *
     * @return {boolean} Whether the keyframes are valid or not.
     */
    validate() {
      let valid = true;
      const valueSize = this.getValueSize();
      if (valueSize - Math.floor(valueSize) !== 0) {
        console.error("THREE.KeyframeTrack: Invalid value size in track.", this);
        valid = false;
      }
      const times = this.times, values = this.values, nKeys = times.length;
      if (nKeys === 0) {
        console.error("THREE.KeyframeTrack: Track is empty.", this);
        valid = false;
      }
      let prevTime = null;
      for (let i = 0; i !== nKeys; i++) {
        const currTime = times[i];
        if (typeof currTime === "number" && isNaN(currTime)) {
          console.error("THREE.KeyframeTrack: Time is not a valid number.", this, i, currTime);
          valid = false;
          break;
        }
        if (prevTime !== null && prevTime > currTime) {
          console.error("THREE.KeyframeTrack: Out of order keys.", this, i, currTime, prevTime);
          valid = false;
          break;
        }
        prevTime = currTime;
      }
      if (values !== void 0) {
        if (isTypedArray(values)) {
          for (let i = 0, n = values.length; i !== n; ++i) {
            const value = values[i];
            if (isNaN(value)) {
              console.error("THREE.KeyframeTrack: Value is not a valid number.", this, i, value);
              valid = false;
              break;
            }
          }
        }
      }
      return valid;
    }
    /**
     * Optimizes this keyframe track by removing equivalent sequential keys (which are
     * common in morph target sequences).
     *
     * @return {AnimationClip} A reference to this animation clip.
     */
    optimize() {
      const times = this.times.slice(), values = this.values.slice(), stride = this.getValueSize(), smoothInterpolation = this.getInterpolation() === InterpolateSmooth, lastIndex = times.length - 1;
      let writeIndex = 1;
      for (let i = 1; i < lastIndex; ++i) {
        let keep = false;
        const time = times[i];
        const timeNext = times[i + 1];
        if (time !== timeNext && (i !== 1 || time !== times[0])) {
          if (!smoothInterpolation) {
            const offset = i * stride, offsetP = offset - stride, offsetN = offset + stride;
            for (let j = 0; j !== stride; ++j) {
              const value = values[offset + j];
              if (value !== values[offsetP + j] || value !== values[offsetN + j]) {
                keep = true;
                break;
              }
            }
          } else {
            keep = true;
          }
        }
        if (keep) {
          if (i !== writeIndex) {
            times[writeIndex] = times[i];
            const readOffset = i * stride, writeOffset = writeIndex * stride;
            for (let j = 0; j !== stride; ++j) {
              values[writeOffset + j] = values[readOffset + j];
            }
          }
          ++writeIndex;
        }
      }
      if (lastIndex > 0) {
        times[writeIndex] = times[lastIndex];
        for (let readOffset = lastIndex * stride, writeOffset = writeIndex * stride, j = 0; j !== stride; ++j) {
          values[writeOffset + j] = values[readOffset + j];
        }
        ++writeIndex;
      }
      if (writeIndex !== times.length) {
        this.times = times.slice(0, writeIndex);
        this.values = values.slice(0, writeIndex * stride);
      } else {
        this.times = times;
        this.values = values;
      }
      return this;
    }
    /**
     * Returns a new keyframe track with copied values from this instance.
     *
     * @return {KeyframeTrack} A clone of this instance.
     */
    clone() {
      const times = this.times.slice();
      const values = this.values.slice();
      const TypedKeyframeTrack = this.constructor;
      const track = new TypedKeyframeTrack(this.name, times, values);
      track.createInterpolant = this.createInterpolant;
      return track;
    }
  };
  KeyframeTrack.prototype.ValueTypeName = "";
  KeyframeTrack.prototype.TimeBufferType = Float32Array;
  KeyframeTrack.prototype.ValueBufferType = Float32Array;
  KeyframeTrack.prototype.DefaultInterpolation = InterpolateLinear;
  var BooleanKeyframeTrack = class extends KeyframeTrack {
    /**
     * Constructs a new boolean keyframe track.
     *
     * This keyframe track type has no `interpolation` parameter because the
     * interpolation is always discrete.
     *
     * @param {string} name - The keyframe track's name.
     * @param {Array<number>} times - A list of keyframe times.
     * @param {Array<boolean>} values - A list of keyframe values.
     */
    constructor(name, times, values) {
      super(name, times, values);
    }
  };
  BooleanKeyframeTrack.prototype.ValueTypeName = "bool";
  BooleanKeyframeTrack.prototype.ValueBufferType = Array;
  BooleanKeyframeTrack.prototype.DefaultInterpolation = InterpolateDiscrete;
  BooleanKeyframeTrack.prototype.InterpolantFactoryMethodLinear = void 0;
  BooleanKeyframeTrack.prototype.InterpolantFactoryMethodSmooth = void 0;
  var ColorKeyframeTrack = class extends KeyframeTrack {
    /**
     * Constructs a new color keyframe track.
     *
     * @param {string} name - The keyframe track's name.
     * @param {Array<number>} times - A list of keyframe times.
     * @param {Array<number>} values - A list of keyframe values.
     * @param {(InterpolateLinear|InterpolateDiscrete|InterpolateSmooth)} [interpolation] - The interpolation type.
     */
    constructor(name, times, values, interpolation) {
      super(name, times, values, interpolation);
    }
  };
  ColorKeyframeTrack.prototype.ValueTypeName = "color";
  var NumberKeyframeTrack = class extends KeyframeTrack {
    /**
     * Constructs a new number keyframe track.
     *
     * @param {string} name - The keyframe track's name.
     * @param {Array<number>} times - A list of keyframe times.
     * @param {Array<number>} values - A list of keyframe values.
     * @param {(InterpolateLinear|InterpolateDiscrete|InterpolateSmooth)} [interpolation] - The interpolation type.
     */
    constructor(name, times, values, interpolation) {
      super(name, times, values, interpolation);
    }
  };
  NumberKeyframeTrack.prototype.ValueTypeName = "number";
  var QuaternionLinearInterpolant = class extends Interpolant {
    /**
     * Constructs a new SLERP interpolant.
     *
     * @param {TypedArray} parameterPositions - The parameter positions hold the interpolation factors.
     * @param {TypedArray} sampleValues - The sample values.
     * @param {number} sampleSize - The sample size
     * @param {TypedArray} [resultBuffer] - The result buffer.
     */
    constructor(parameterPositions, sampleValues, sampleSize, resultBuffer) {
      super(parameterPositions, sampleValues, sampleSize, resultBuffer);
    }
    interpolate_(i1, t0, t, t1) {
      const result = this.resultBuffer, values = this.sampleValues, stride = this.valueSize, alpha = (t - t0) / (t1 - t0);
      let offset = i1 * stride;
      for (let end = offset + stride; offset !== end; offset += 4) {
        Quaternion.slerpFlat(result, 0, values, offset - stride, values, offset, alpha);
      }
      return result;
    }
  };
  var QuaternionKeyframeTrack = class extends KeyframeTrack {
    /**
     * Constructs a new Quaternion keyframe track.
     *
     * @param {string} name - The keyframe track's name.
     * @param {Array<number>} times - A list of keyframe times.
     * @param {Array<number>} values - A list of keyframe values.
     * @param {(InterpolateLinear|InterpolateDiscrete|InterpolateSmooth)} [interpolation] - The interpolation type.
     */
    constructor(name, times, values, interpolation) {
      super(name, times, values, interpolation);
    }
    /**
     * Overwritten so the method returns Quaternion based interpolant.
     *
     * @static
     * @param {TypedArray} [result] - The result buffer.
     * @return {QuaternionLinearInterpolant} The new interpolant.
     */
    InterpolantFactoryMethodLinear(result) {
      return new QuaternionLinearInterpolant(this.times, this.values, this.getValueSize(), result);
    }
  };
  QuaternionKeyframeTrack.prototype.ValueTypeName = "quaternion";
  QuaternionKeyframeTrack.prototype.InterpolantFactoryMethodSmooth = void 0;
  var StringKeyframeTrack = class extends KeyframeTrack {
    /**
     * Constructs a new string keyframe track.
     *
     * This keyframe track type has no `interpolation` parameter because the
     * interpolation is always discrete.
     *
     * @param {string} name - The keyframe track's name.
     * @param {Array<number>} times - A list of keyframe times.
     * @param {Array<string>} values - A list of keyframe values.
     */
    constructor(name, times, values) {
      super(name, times, values);
    }
  };
  StringKeyframeTrack.prototype.ValueTypeName = "string";
  StringKeyframeTrack.prototype.ValueBufferType = Array;
  StringKeyframeTrack.prototype.DefaultInterpolation = InterpolateDiscrete;
  StringKeyframeTrack.prototype.InterpolantFactoryMethodLinear = void 0;
  StringKeyframeTrack.prototype.InterpolantFactoryMethodSmooth = void 0;
  var VectorKeyframeTrack = class extends KeyframeTrack {
    /**
     * Constructs a new vector keyframe track.
     *
     * @param {string} name - The keyframe track's name.
     * @param {Array<number>} times - A list of keyframe times.
     * @param {Array<number>} values - A list of keyframe values.
     * @param {(InterpolateLinear|InterpolateDiscrete|InterpolateSmooth)} [interpolation] - The interpolation type.
     */
    constructor(name, times, values, interpolation) {
      super(name, times, values, interpolation);
    }
  };
  VectorKeyframeTrack.prototype.ValueTypeName = "vector";
  var LoadingManager = class {
    /**
     * Constructs a new loading manager.
     *
     * @param {Function} [onLoad] - Executes when all items have been loaded.
     * @param {Function} [onProgress] - Executes when single items have been loaded.
     * @param {Function} [onError] - Executes when an error occurs.
     */
    constructor(onLoad, onProgress, onError) {
      const scope = this;
      let isLoading = false;
      let itemsLoaded = 0;
      let itemsTotal = 0;
      let urlModifier = void 0;
      const handlers = [];
      this.onStart = void 0;
      this.onLoad = onLoad;
      this.onProgress = onProgress;
      this.onError = onError;
      this.abortController = new AbortController();
      this.itemStart = function(url) {
        itemsTotal++;
        if (isLoading === false) {
          if (scope.onStart !== void 0) {
            scope.onStart(url, itemsLoaded, itemsTotal);
          }
        }
        isLoading = true;
      };
      this.itemEnd = function(url) {
        itemsLoaded++;
        if (scope.onProgress !== void 0) {
          scope.onProgress(url, itemsLoaded, itemsTotal);
        }
        if (itemsLoaded === itemsTotal) {
          isLoading = false;
          if (scope.onLoad !== void 0) {
            scope.onLoad();
          }
        }
      };
      this.itemError = function(url) {
        if (scope.onError !== void 0) {
          scope.onError(url);
        }
      };
      this.resolveURL = function(url) {
        if (urlModifier) {
          return urlModifier(url);
        }
        return url;
      };
      this.setURLModifier = function(transform) {
        urlModifier = transform;
        return this;
      };
      this.addHandler = function(regex, loader) {
        handlers.push(regex, loader);
        return this;
      };
      this.removeHandler = function(regex) {
        const index = handlers.indexOf(regex);
        if (index !== -1) {
          handlers.splice(index, 2);
        }
        return this;
      };
      this.getHandler = function(file) {
        for (let i = 0, l = handlers.length; i < l; i += 2) {
          const regex = handlers[i];
          const loader = handlers[i + 1];
          if (regex.global) regex.lastIndex = 0;
          if (regex.test(file)) {
            return loader;
          }
        }
        return null;
      };
      this.abort = function() {
        this.abortController.abort();
        this.abortController = new AbortController();
        return this;
      };
    }
  };
  var DefaultLoadingManager = /* @__PURE__ */ new LoadingManager();
  var Loader = class {
    /**
     * Constructs a new loader.
     *
     * @param {LoadingManager} [manager] - The loading manager.
     */
    constructor(manager) {
      this.manager = manager !== void 0 ? manager : DefaultLoadingManager;
      this.crossOrigin = "anonymous";
      this.withCredentials = false;
      this.path = "";
      this.resourcePath = "";
      this.requestHeader = {};
    }
    /**
     * This method needs to be implemented by all concrete loaders. It holds the
     * logic for loading assets from the backend.
     *
     * @abstract
     * @param {string} url - The path/URL of the file to be loaded.
     * @param {Function} onLoad - Executed when the loading process has been finished.
     * @param {onProgressCallback} [onProgress] - Executed while the loading is in progress.
     * @param {onErrorCallback} [onError] - Executed when errors occur.
     */
    load() {
    }
    /**
     * A async version of {@link Loader#load}.
     *
     * @param {string} url - The path/URL of the file to be loaded.
     * @param {onProgressCallback} [onProgress] - Executed while the loading is in progress.
     * @return {Promise} A Promise that resolves when the asset has been loaded.
     */
    loadAsync(url, onProgress) {
      const scope = this;
      return new Promise(function(resolve, reject) {
        scope.load(url, resolve, onProgress, reject);
      });
    }
    /**
     * This method needs to be implemented by all concrete loaders. It holds the
     * logic for parsing the asset into three.js entities.
     *
     * @abstract
     * @param {any} data - The data to parse.
     */
    parse() {
    }
    /**
     * Sets the `crossOrigin` String to implement CORS for loading the URL
     * from a different domain that allows CORS.
     *
     * @param {string} crossOrigin - The `crossOrigin` value.
     * @return {Loader} A reference to this instance.
     */
    setCrossOrigin(crossOrigin) {
      this.crossOrigin = crossOrigin;
      return this;
    }
    /**
     * Whether the XMLHttpRequest uses credentials such as cookies, authorization
     * headers or TLS client certificates, see [XMLHttpRequest.withCredentials]{@link https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/withCredentials}.
     *
     * Note: This setting has no effect if you are loading files locally or from the same domain.
     *
     * @param {boolean} value - The `withCredentials` value.
     * @return {Loader} A reference to this instance.
     */
    setWithCredentials(value) {
      this.withCredentials = value;
      return this;
    }
    /**
     * Sets the base path for the asset.
     *
     * @param {string} path - The base path.
     * @return {Loader} A reference to this instance.
     */
    setPath(path2) {
      this.path = path2;
      return this;
    }
    /**
     * Sets the base path for dependent resources like textures.
     *
     * @param {string} resourcePath - The resource path.
     * @return {Loader} A reference to this instance.
     */
    setResourcePath(resourcePath) {
      this.resourcePath = resourcePath;
      return this;
    }
    /**
     * Sets the given request header.
     *
     * @param {Object} requestHeader - A [request header]{@link https://developer.mozilla.org/en-US/docs/Glossary/Request_header}
     * for configuring the HTTP request.
     * @return {Loader} A reference to this instance.
     */
    setRequestHeader(requestHeader) {
      this.requestHeader = requestHeader;
      return this;
    }
    /**
     * This method can be implemented in loaders for aborting ongoing requests.
     *
     * @abstract
     * @return {Loader} A reference to this instance.
     */
    abort() {
      return this;
    }
  };
  Loader.DEFAULT_MATERIAL_NAME = "__DEFAULT";
  var _RESERVED_CHARS_RE = "\\[\\]\\.:\\/";
  var _reservedRe = new RegExp("[" + _RESERVED_CHARS_RE + "]", "g");
  var _wordChar = "[^" + _RESERVED_CHARS_RE + "]";
  var _wordCharOrDot = "[^" + _RESERVED_CHARS_RE.replace("\\.", "") + "]";
  var _directoryRe = /* @__PURE__ */ /((?:WC+[\/:])*)/.source.replace("WC", _wordChar);
  var _nodeRe = /* @__PURE__ */ /(WCOD+)?/.source.replace("WCOD", _wordCharOrDot);
  var _objectRe = /* @__PURE__ */ /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC", _wordChar);
  var _propertyRe = /* @__PURE__ */ /\.(WC+)(?:\[(.+)\])?/.source.replace("WC", _wordChar);
  var _trackRe = new RegExp(
    "^" + _directoryRe + _nodeRe + _objectRe + _propertyRe + "$"
  );
  var _supportedObjectNames = ["material", "materials", "bones", "map"];
  var Composite = class {
    constructor(targetGroup, path2, optionalParsedPath) {
      const parsedPath = optionalParsedPath || PropertyBinding.parseTrackName(path2);
      this._targetGroup = targetGroup;
      this._bindings = targetGroup.subscribe_(path2, parsedPath);
    }
    getValue(array, offset) {
      this.bind();
      const firstValidIndex = this._targetGroup.nCachedObjects_, binding = this._bindings[firstValidIndex];
      if (binding !== void 0) binding.getValue(array, offset);
    }
    setValue(array, offset) {
      const bindings = this._bindings;
      for (let i = this._targetGroup.nCachedObjects_, n = bindings.length; i !== n; ++i) {
        bindings[i].setValue(array, offset);
      }
    }
    bind() {
      const bindings = this._bindings;
      for (let i = this._targetGroup.nCachedObjects_, n = bindings.length; i !== n; ++i) {
        bindings[i].bind();
      }
    }
    unbind() {
      const bindings = this._bindings;
      for (let i = this._targetGroup.nCachedObjects_, n = bindings.length; i !== n; ++i) {
        bindings[i].unbind();
      }
    }
  };
  var PropertyBinding = class _PropertyBinding {
    /**
     * Constructs a new property binding.
     *
     * @param {Object} rootNode - The root node.
     * @param {string} path - The path.
     * @param {?Object} [parsedPath] - The parsed path.
     */
    constructor(rootNode, path2, parsedPath) {
      this.path = path2;
      this.parsedPath = parsedPath || _PropertyBinding.parseTrackName(path2);
      this.node = _PropertyBinding.findNode(rootNode, this.parsedPath.nodeName);
      this.rootNode = rootNode;
      this.getValue = this._getValue_unbound;
      this.setValue = this._setValue_unbound;
    }
    /**
     * Factory method for creating a property binding from the given parameters.
     *
     * @static
     * @param {Object} root - The root node.
     * @param {string} path - The path.
     * @param {?Object} [parsedPath] - The parsed path.
     * @return {PropertyBinding|Composite} The created property binding or composite.
     */
    static create(root2, path2, parsedPath) {
      if (!(root2 && root2.isAnimationObjectGroup)) {
        return new _PropertyBinding(root2, path2, parsedPath);
      } else {
        return new _PropertyBinding.Composite(root2, path2, parsedPath);
      }
    }
    /**
     * Replaces spaces with underscores and removes unsupported characters from
     * node names, to ensure compatibility with parseTrackName().
     *
     * @param {string} name - Node name to be sanitized.
     * @return {string} The sanitized node name.
     */
    static sanitizeNodeName(name) {
      return name.replace(/\s/g, "_").replace(_reservedRe, "");
    }
    /**
     * Parses the given track name (an object path to an animated property) and
     * returns an object with information about the path. Matches strings in the following forms:
     *
     * - nodeName.property
     * - nodeName.property[accessor]
     * - nodeName.material.property[accessor]
     * - uuid.property[accessor]
     * - uuid.objectName[objectIndex].propertyName[propertyIndex]
     * - parentName/nodeName.property
     * - parentName/parentName/nodeName.property[index]
     * - .bone[Armature.DEF_cog].position
     * - scene:helium_balloon_model:helium_balloon_model.position
     *
     * @static
     * @param {string} trackName - The track name to parse.
     * @return {Object} The parsed track name as an object.
     */
    static parseTrackName(trackName) {
      const matches2 = _trackRe.exec(trackName);
      if (matches2 === null) {
        throw new Error("PropertyBinding: Cannot parse trackName: " + trackName);
      }
      const results = {
        // directoryName: matches[ 1 ], // (tschw) currently unused
        nodeName: matches2[2],
        objectName: matches2[3],
        objectIndex: matches2[4],
        propertyName: matches2[5],
        // required
        propertyIndex: matches2[6]
      };
      const lastDot = results.nodeName && results.nodeName.lastIndexOf(".");
      if (lastDot !== void 0 && lastDot !== -1) {
        const objectName = results.nodeName.substring(lastDot + 1);
        if (_supportedObjectNames.indexOf(objectName) !== -1) {
          results.nodeName = results.nodeName.substring(0, lastDot);
          results.objectName = objectName;
        }
      }
      if (results.propertyName === null || results.propertyName.length === 0) {
        throw new Error("PropertyBinding: can not parse propertyName from trackName: " + trackName);
      }
      return results;
    }
    /**
     * Searches for a node in the hierarchy of the given root object by the given
     * node name.
     *
     * @static
     * @param {Object} root - The root object.
     * @param {string|number} nodeName - The name of the node.
     * @return {?Object} The found node. Returns `null` if no object was found.
     */
    static findNode(root2, nodeName) {
      if (nodeName === void 0 || nodeName === "" || nodeName === "." || nodeName === -1 || nodeName === root2.name || nodeName === root2.uuid) {
        return root2;
      }
      if (root2.skeleton) {
        const bone = root2.skeleton.getBoneByName(nodeName);
        if (bone !== void 0) {
          return bone;
        }
      }
      if (root2.children) {
        const searchNodeSubtree = function(children) {
          for (let i = 0; i < children.length; i++) {
            const childNode = children[i];
            if (childNode.name === nodeName || childNode.uuid === nodeName) {
              return childNode;
            }
            const result = searchNodeSubtree(childNode.children);
            if (result) return result;
          }
          return null;
        };
        const subTreeNode = searchNodeSubtree(root2.children);
        if (subTreeNode) {
          return subTreeNode;
        }
      }
      return null;
    }
    // these are used to "bind" a nonexistent property
    _getValue_unavailable() {
    }
    _setValue_unavailable() {
    }
    // Getters
    _getValue_direct(buffer, offset) {
      buffer[offset] = this.targetObject[this.propertyName];
    }
    _getValue_array(buffer, offset) {
      const source2 = this.resolvedProperty;
      for (let i = 0, n = source2.length; i !== n; ++i) {
        buffer[offset++] = source2[i];
      }
    }
    _getValue_arrayElement(buffer, offset) {
      buffer[offset] = this.resolvedProperty[this.propertyIndex];
    }
    _getValue_toArray(buffer, offset) {
      this.resolvedProperty.toArray(buffer, offset);
    }
    // Direct
    _setValue_direct(buffer, offset) {
      this.targetObject[this.propertyName] = buffer[offset];
    }
    _setValue_direct_setNeedsUpdate(buffer, offset) {
      this.targetObject[this.propertyName] = buffer[offset];
      this.targetObject.needsUpdate = true;
    }
    _setValue_direct_setMatrixWorldNeedsUpdate(buffer, offset) {
      this.targetObject[this.propertyName] = buffer[offset];
      this.targetObject.matrixWorldNeedsUpdate = true;
    }
    // EntireArray
    _setValue_array(buffer, offset) {
      const dest = this.resolvedProperty;
      for (let i = 0, n = dest.length; i !== n; ++i) {
        dest[i] = buffer[offset++];
      }
    }
    _setValue_array_setNeedsUpdate(buffer, offset) {
      const dest = this.resolvedProperty;
      for (let i = 0, n = dest.length; i !== n; ++i) {
        dest[i] = buffer[offset++];
      }
      this.targetObject.needsUpdate = true;
    }
    _setValue_array_setMatrixWorldNeedsUpdate(buffer, offset) {
      const dest = this.resolvedProperty;
      for (let i = 0, n = dest.length; i !== n; ++i) {
        dest[i] = buffer[offset++];
      }
      this.targetObject.matrixWorldNeedsUpdate = true;
    }
    // ArrayElement
    _setValue_arrayElement(buffer, offset) {
      this.resolvedProperty[this.propertyIndex] = buffer[offset];
    }
    _setValue_arrayElement_setNeedsUpdate(buffer, offset) {
      this.resolvedProperty[this.propertyIndex] = buffer[offset];
      this.targetObject.needsUpdate = true;
    }
    _setValue_arrayElement_setMatrixWorldNeedsUpdate(buffer, offset) {
      this.resolvedProperty[this.propertyIndex] = buffer[offset];
      this.targetObject.matrixWorldNeedsUpdate = true;
    }
    // HasToFromArray
    _setValue_fromArray(buffer, offset) {
      this.resolvedProperty.fromArray(buffer, offset);
    }
    _setValue_fromArray_setNeedsUpdate(buffer, offset) {
      this.resolvedProperty.fromArray(buffer, offset);
      this.targetObject.needsUpdate = true;
    }
    _setValue_fromArray_setMatrixWorldNeedsUpdate(buffer, offset) {
      this.resolvedProperty.fromArray(buffer, offset);
      this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _getValue_unbound(targetArray, offset) {
      this.bind();
      this.getValue(targetArray, offset);
    }
    _setValue_unbound(sourceArray, offset) {
      this.bind();
      this.setValue(sourceArray, offset);
    }
    /**
     * Creates a getter / setter pair for the property tracked by this binding.
     */
    bind() {
      let targetObject = this.node;
      const parsedPath = this.parsedPath;
      const objectName = parsedPath.objectName;
      const propertyName = parsedPath.propertyName;
      let propertyIndex = parsedPath.propertyIndex;
      if (!targetObject) {
        targetObject = _PropertyBinding.findNode(this.rootNode, parsedPath.nodeName);
        this.node = targetObject;
      }
      this.getValue = this._getValue_unavailable;
      this.setValue = this._setValue_unavailable;
      if (!targetObject) {
        console.warn("THREE.PropertyBinding: No target node found for track: " + this.path + ".");
        return;
      }
      if (objectName) {
        let objectIndex = parsedPath.objectIndex;
        switch (objectName) {
          case "materials":
            if (!targetObject.material) {
              console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.", this);
              return;
            }
            if (!targetObject.material.materials) {
              console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
              return;
            }
            targetObject = targetObject.material.materials;
            break;
          case "bones":
            if (!targetObject.skeleton) {
              console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
              return;
            }
            targetObject = targetObject.skeleton.bones;
            for (let i = 0; i < targetObject.length; i++) {
              if (targetObject[i].name === objectIndex) {
                objectIndex = i;
                break;
              }
            }
            break;
          case "map":
            if ("map" in targetObject) {
              targetObject = targetObject.map;
              break;
            }
            if (!targetObject.material) {
              console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.", this);
              return;
            }
            if (!targetObject.material.map) {
              console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
              return;
            }
            targetObject = targetObject.material.map;
            break;
          default:
            if (targetObject[objectName] === void 0) {
              console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.", this);
              return;
            }
            targetObject = targetObject[objectName];
        }
        if (objectIndex !== void 0) {
          if (targetObject[objectIndex] === void 0) {
            console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, targetObject);
            return;
          }
          targetObject = targetObject[objectIndex];
        }
      }
      const nodeProperty = targetObject[propertyName];
      if (nodeProperty === void 0) {
        const nodeName = parsedPath.nodeName;
        console.error("THREE.PropertyBinding: Trying to update property for track: " + nodeName + "." + propertyName + " but it wasn't found.", targetObject);
        return;
      }
      let versioning = this.Versioning.None;
      this.targetObject = targetObject;
      if (targetObject.isMaterial === true) {
        versioning = this.Versioning.NeedsUpdate;
      } else if (targetObject.isObject3D === true) {
        versioning = this.Versioning.MatrixWorldNeedsUpdate;
      }
      let bindingType = this.BindingType.Direct;
      if (propertyIndex !== void 0) {
        if (propertyName === "morphTargetInfluences") {
          if (!targetObject.geometry) {
            console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
            return;
          }
          if (!targetObject.geometry.morphAttributes) {
            console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
            return;
          }
          if (targetObject.morphTargetDictionary[propertyIndex] !== void 0) {
            propertyIndex = targetObject.morphTargetDictionary[propertyIndex];
          }
        }
        bindingType = this.BindingType.ArrayElement;
        this.resolvedProperty = nodeProperty;
        this.propertyIndex = propertyIndex;
      } else if (nodeProperty.fromArray !== void 0 && nodeProperty.toArray !== void 0) {
        bindingType = this.BindingType.HasFromToArray;
        this.resolvedProperty = nodeProperty;
      } else if (Array.isArray(nodeProperty)) {
        bindingType = this.BindingType.EntireArray;
        this.resolvedProperty = nodeProperty;
      } else {
        this.propertyName = propertyName;
      }
      this.getValue = this.GetterByBindingType[bindingType];
      this.setValue = this.SetterByBindingTypeAndVersioning[bindingType][versioning];
    }
    /**
     * Unbinds the property.
     */
    unbind() {
      this.node = null;
      this.getValue = this._getValue_unbound;
      this.setValue = this._setValue_unbound;
    }
  };
  PropertyBinding.Composite = Composite;
  PropertyBinding.prototype.BindingType = {
    Direct: 0,
    EntireArray: 1,
    ArrayElement: 2,
    HasFromToArray: 3
  };
  PropertyBinding.prototype.Versioning = {
    None: 0,
    NeedsUpdate: 1,
    MatrixWorldNeedsUpdate: 2
  };
  PropertyBinding.prototype.GetterByBindingType = [
    PropertyBinding.prototype._getValue_direct,
    PropertyBinding.prototype._getValue_array,
    PropertyBinding.prototype._getValue_arrayElement,
    PropertyBinding.prototype._getValue_toArray
  ];
  PropertyBinding.prototype.SetterByBindingTypeAndVersioning = [
    [
      // Direct
      PropertyBinding.prototype._setValue_direct,
      PropertyBinding.prototype._setValue_direct_setNeedsUpdate,
      PropertyBinding.prototype._setValue_direct_setMatrixWorldNeedsUpdate
    ],
    [
      // EntireArray
      PropertyBinding.prototype._setValue_array,
      PropertyBinding.prototype._setValue_array_setNeedsUpdate,
      PropertyBinding.prototype._setValue_array_setMatrixWorldNeedsUpdate
    ],
    [
      // ArrayElement
      PropertyBinding.prototype._setValue_arrayElement,
      PropertyBinding.prototype._setValue_arrayElement_setNeedsUpdate,
      PropertyBinding.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate
    ],
    [
      // HasToFromArray
      PropertyBinding.prototype._setValue_fromArray,
      PropertyBinding.prototype._setValue_fromArray_setNeedsUpdate,
      PropertyBinding.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate
    ]
  ];
  var _controlInterpolantsResultBuffer = new Float32Array(1);
  if (typeof __THREE_DEVTOOLS__ !== "undefined") {
    __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: {
      revision: REVISION
    } }));
  }
  if (typeof window !== "undefined") {
    if (window.__THREE__) {
      console.warn("WARNING: Multiple instances of Three.js being imported.");
    } else {
      window.__THREE__ = REVISION;
    }
  }

  // node_modules/.pnpm/three@0.180.0/node_modules/three/build/three.module.js
  var alphahash_fragment = "#ifdef USE_ALPHAHASH\n	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;\n#endif";
  var alphahash_pars_fragment = "#ifdef USE_ALPHAHASH\n	const float ALPHA_HASH_SCALE = 0.05;\n	float hash2D( vec2 value ) {\n		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );\n	}\n	float hash3D( vec3 value ) {\n		return hash2D( vec2( hash2D( value.xy ), value.z ) );\n	}\n	float getAlphaHashThreshold( vec3 position ) {\n		float maxDeriv = max(\n			length( dFdx( position.xyz ) ),\n			length( dFdy( position.xyz ) )\n		);\n		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );\n		vec2 pixScales = vec2(\n			exp2( floor( log2( pixScale ) ) ),\n			exp2( ceil( log2( pixScale ) ) )\n		);\n		vec2 alpha = vec2(\n			hash3D( floor( pixScales.x * position.xyz ) ),\n			hash3D( floor( pixScales.y * position.xyz ) )\n		);\n		float lerpFactor = fract( log2( pixScale ) );\n		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;\n		float a = min( lerpFactor, 1.0 - lerpFactor );\n		vec3 cases = vec3(\n			x * x / ( 2.0 * a * ( 1.0 - a ) ),\n			( x - 0.5 * a ) / ( 1.0 - a ),\n			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )\n		);\n		float threshold = ( x < ( 1.0 - a ) )\n			? ( ( x < a ) ? cases.x : cases.y )\n			: cases.z;\n		return clamp( threshold , 1.0e-6, 1.0 );\n	}\n#endif";
  var alphamap_fragment = "#ifdef USE_ALPHAMAP\n	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;\n#endif";
  var alphamap_pars_fragment = "#ifdef USE_ALPHAMAP\n	uniform sampler2D alphaMap;\n#endif";
  var alphatest_fragment = "#ifdef USE_ALPHATEST\n	#ifdef ALPHA_TO_COVERAGE\n	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );\n	if ( diffuseColor.a == 0.0 ) discard;\n	#else\n	if ( diffuseColor.a < alphaTest ) discard;\n	#endif\n#endif";
  var alphatest_pars_fragment = "#ifdef USE_ALPHATEST\n	uniform float alphaTest;\n#endif";
  var aomap_fragment = "#ifdef USE_AOMAP\n	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;\n	reflectedLight.indirectDiffuse *= ambientOcclusion;\n	#if defined( USE_CLEARCOAT ) \n		clearcoatSpecularIndirect *= ambientOcclusion;\n	#endif\n	#if defined( USE_SHEEN ) \n		sheenSpecularIndirect *= ambientOcclusion;\n	#endif\n	#if defined( USE_ENVMAP ) && defined( STANDARD )\n		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );\n		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );\n	#endif\n#endif";
  var aomap_pars_fragment = "#ifdef USE_AOMAP\n	uniform sampler2D aoMap;\n	uniform float aoMapIntensity;\n#endif";
  var batching_pars_vertex = "#ifdef USE_BATCHING\n	#if ! defined( GL_ANGLE_multi_draw )\n	#define gl_DrawID _gl_DrawID\n	uniform int _gl_DrawID;\n	#endif\n	uniform highp sampler2D batchingTexture;\n	uniform highp usampler2D batchingIdTexture;\n	mat4 getBatchingMatrix( const in float i ) {\n		int size = textureSize( batchingTexture, 0 ).x;\n		int j = int( i ) * 4;\n		int x = j % size;\n		int y = j / size;\n		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );\n		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );\n		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );\n		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );\n		return mat4( v1, v2, v3, v4 );\n	}\n	float getIndirectIndex( const in int i ) {\n		int size = textureSize( batchingIdTexture, 0 ).x;\n		int x = i % size;\n		int y = i / size;\n		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );\n	}\n#endif\n#ifdef USE_BATCHING_COLOR\n	uniform sampler2D batchingColorTexture;\n	vec3 getBatchingColor( const in float i ) {\n		int size = textureSize( batchingColorTexture, 0 ).x;\n		int j = int( i );\n		int x = j % size;\n		int y = j / size;\n		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;\n	}\n#endif";
  var batching_vertex = "#ifdef USE_BATCHING\n	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );\n#endif";
  var begin_vertex = "vec3 transformed = vec3( position );\n#ifdef USE_ALPHAHASH\n	vPosition = vec3( position );\n#endif";
  var beginnormal_vertex = "vec3 objectNormal = vec3( normal );\n#ifdef USE_TANGENT\n	vec3 objectTangent = vec3( tangent.xyz );\n#endif";
  var bsdfs = "float G_BlinnPhong_Implicit( ) {\n	return 0.25;\n}\nfloat D_BlinnPhong( const in float shininess, const in float dotNH ) {\n	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );\n}\nvec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {\n	vec3 halfDir = normalize( lightDir + viewDir );\n	float dotNH = saturate( dot( normal, halfDir ) );\n	float dotVH = saturate( dot( viewDir, halfDir ) );\n	vec3 F = F_Schlick( specularColor, 1.0, dotVH );\n	float G = G_BlinnPhong_Implicit( );\n	float D = D_BlinnPhong( shininess, dotNH );\n	return F * ( G * D );\n} // validated";
  var iridescence_fragment = "#ifdef USE_IRIDESCENCE\n	const mat3 XYZ_TO_REC709 = mat3(\n		 3.2404542, -0.9692660,  0.0556434,\n		-1.5371385,  1.8760108, -0.2040259,\n		-0.4985314,  0.0415560,  1.0572252\n	);\n	vec3 Fresnel0ToIor( vec3 fresnel0 ) {\n		vec3 sqrtF0 = sqrt( fresnel0 );\n		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );\n	}\n	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {\n		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );\n	}\n	float IorToFresnel0( float transmittedIor, float incidentIor ) {\n		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));\n	}\n	vec3 evalSensitivity( float OPD, vec3 shift ) {\n		float phase = 2.0 * PI * OPD * 1.0e-9;\n		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );\n		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );\n		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );\n		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );\n		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );\n		xyz /= 1.0685e-7;\n		vec3 rgb = XYZ_TO_REC709 * xyz;\n		return rgb;\n	}\n	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {\n		vec3 I;\n		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );\n		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );\n		float cosTheta2Sq = 1.0 - sinTheta2Sq;\n		if ( cosTheta2Sq < 0.0 ) {\n			return vec3( 1.0 );\n		}\n		float cosTheta2 = sqrt( cosTheta2Sq );\n		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );\n		float R12 = F_Schlick( R0, 1.0, cosTheta1 );\n		float T121 = 1.0 - R12;\n		float phi12 = 0.0;\n		if ( iridescenceIOR < outsideIOR ) phi12 = PI;\n		float phi21 = PI - phi12;\n		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );\n		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );\n		vec3 phi23 = vec3( 0.0 );\n		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;\n		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;\n		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;\n		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;\n		vec3 phi = vec3( phi21 ) + phi23;\n		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );\n		vec3 r123 = sqrt( R123 );\n		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );\n		vec3 C0 = R12 + Rs;\n		I = C0;\n		vec3 Cm = Rs - T121;\n		for ( int m = 1; m <= 2; ++ m ) {\n			Cm *= r123;\n			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );\n			I += Cm * Sm;\n		}\n		return max( I, vec3( 0.0 ) );\n	}\n#endif";
  var bumpmap_pars_fragment = "#ifdef USE_BUMPMAP\n	uniform sampler2D bumpMap;\n	uniform float bumpScale;\n	vec2 dHdxy_fwd() {\n		vec2 dSTdx = dFdx( vBumpMapUv );\n		vec2 dSTdy = dFdy( vBumpMapUv );\n		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;\n		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;\n		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;\n		return vec2( dBx, dBy );\n	}\n	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {\n		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );\n		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );\n		vec3 vN = surf_norm;\n		vec3 R1 = cross( vSigmaY, vN );\n		vec3 R2 = cross( vN, vSigmaX );\n		float fDet = dot( vSigmaX, R1 ) * faceDirection;\n		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );\n		return normalize( abs( fDet ) * surf_norm - vGrad );\n	}\n#endif";
  var clipping_planes_fragment = "#if NUM_CLIPPING_PLANES > 0\n	vec4 plane;\n	#ifdef ALPHA_TO_COVERAGE\n		float distanceToPlane, distanceGradient;\n		float clipOpacity = 1.0;\n		#pragma unroll_loop_start\n		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n			plane = clippingPlanes[ i ];\n			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;\n			distanceGradient = fwidth( distanceToPlane ) / 2.0;\n			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n			if ( clipOpacity == 0.0 ) discard;\n		}\n		#pragma unroll_loop_end\n		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n			float unionClipOpacity = 1.0;\n			#pragma unroll_loop_start\n			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n				plane = clippingPlanes[ i ];\n				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;\n				distanceGradient = fwidth( distanceToPlane ) / 2.0;\n				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n			}\n			#pragma unroll_loop_end\n			clipOpacity *= 1.0 - unionClipOpacity;\n		#endif\n		diffuseColor.a *= clipOpacity;\n		if ( diffuseColor.a == 0.0 ) discard;\n	#else\n		#pragma unroll_loop_start\n		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n			plane = clippingPlanes[ i ];\n			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;\n		}\n		#pragma unroll_loop_end\n		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n			bool clipped = true;\n			#pragma unroll_loop_start\n			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n				plane = clippingPlanes[ i ];\n				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;\n			}\n			#pragma unroll_loop_end\n			if ( clipped ) discard;\n		#endif\n	#endif\n#endif";
  var clipping_planes_pars_fragment = "#if NUM_CLIPPING_PLANES > 0\n	varying vec3 vClipPosition;\n	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];\n#endif";
  var clipping_planes_pars_vertex = "#if NUM_CLIPPING_PLANES > 0\n	varying vec3 vClipPosition;\n#endif";
  var clipping_planes_vertex = "#if NUM_CLIPPING_PLANES > 0\n	vClipPosition = - mvPosition.xyz;\n#endif";
  var color_fragment = "#if defined( USE_COLOR_ALPHA )\n	diffuseColor *= vColor;\n#elif defined( USE_COLOR )\n	diffuseColor.rgb *= vColor;\n#endif";
  var color_pars_fragment = "#if defined( USE_COLOR_ALPHA )\n	varying vec4 vColor;\n#elif defined( USE_COLOR )\n	varying vec3 vColor;\n#endif";
  var color_pars_vertex = "#if defined( USE_COLOR_ALPHA )\n	varying vec4 vColor;\n#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\n	varying vec3 vColor;\n#endif";
  var color_vertex = "#if defined( USE_COLOR_ALPHA )\n	vColor = vec4( 1.0 );\n#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\n	vColor = vec3( 1.0 );\n#endif\n#ifdef USE_COLOR\n	vColor *= color;\n#endif\n#ifdef USE_INSTANCING_COLOR\n	vColor.xyz *= instanceColor.xyz;\n#endif\n#ifdef USE_BATCHING_COLOR\n	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );\n	vColor.xyz *= batchingColor.xyz;\n#endif";
  var common = "#define PI 3.141592653589793\n#define PI2 6.283185307179586\n#define PI_HALF 1.5707963267948966\n#define RECIPROCAL_PI 0.3183098861837907\n#define RECIPROCAL_PI2 0.15915494309189535\n#define EPSILON 1e-6\n#ifndef saturate\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\n#define whiteComplement( a ) ( 1.0 - saturate( a ) )\nfloat pow2( const in float x ) { return x*x; }\nvec3 pow2( const in vec3 x ) { return x*x; }\nfloat pow3( const in float x ) { return x*x*x; }\nfloat pow4( const in float x ) { float x2 = x*x; return x2*x2; }\nfloat max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }\nfloat average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }\nhighp float rand( const in vec2 uv ) {\n	const highp float a = 12.9898, b = 78.233, c = 43758.5453;\n	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );\n	return fract( sin( sn ) * c );\n}\n#ifdef HIGH_PRECISION\n	float precisionSafeLength( vec3 v ) { return length( v ); }\n#else\n	float precisionSafeLength( vec3 v ) {\n		float maxComponent = max3( abs( v ) );\n		return length( v / maxComponent ) * maxComponent;\n	}\n#endif\nstruct IncidentLight {\n	vec3 color;\n	vec3 direction;\n	bool visible;\n};\nstruct ReflectedLight {\n	vec3 directDiffuse;\n	vec3 directSpecular;\n	vec3 indirectDiffuse;\n	vec3 indirectSpecular;\n};\n#ifdef USE_ALPHAHASH\n	varying vec3 vPosition;\n#endif\nvec3 transformDirection( in vec3 dir, in mat4 matrix ) {\n	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );\n}\nvec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {\n	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );\n}\nmat3 transposeMat3( const in mat3 m ) {\n	mat3 tmp;\n	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );\n	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );\n	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );\n	return tmp;\n}\nbool isPerspectiveMatrix( mat4 m ) {\n	return m[ 2 ][ 3 ] == - 1.0;\n}\nvec2 equirectUv( in vec3 dir ) {\n	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;\n	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;\n	return vec2( u, v );\n}\nvec3 BRDF_Lambert( const in vec3 diffuseColor ) {\n	return RECIPROCAL_PI * diffuseColor;\n}\nvec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {\n	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );\n	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );\n}\nfloat F_Schlick( const in float f0, const in float f90, const in float dotVH ) {\n	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );\n	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );\n} // validated";
  var cube_uv_reflection_fragment = "#ifdef ENVMAP_TYPE_CUBE_UV\n	#define cubeUV_minMipLevel 4.0\n	#define cubeUV_minTileSize 16.0\n	float getFace( vec3 direction ) {\n		vec3 absDirection = abs( direction );\n		float face = - 1.0;\n		if ( absDirection.x > absDirection.z ) {\n			if ( absDirection.x > absDirection.y )\n				face = direction.x > 0.0 ? 0.0 : 3.0;\n			else\n				face = direction.y > 0.0 ? 1.0 : 4.0;\n		} else {\n			if ( absDirection.z > absDirection.y )\n				face = direction.z > 0.0 ? 2.0 : 5.0;\n			else\n				face = direction.y > 0.0 ? 1.0 : 4.0;\n		}\n		return face;\n	}\n	vec2 getUV( vec3 direction, float face ) {\n		vec2 uv;\n		if ( face == 0.0 ) {\n			uv = vec2( direction.z, direction.y ) / abs( direction.x );\n		} else if ( face == 1.0 ) {\n			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );\n		} else if ( face == 2.0 ) {\n			uv = vec2( - direction.x, direction.y ) / abs( direction.z );\n		} else if ( face == 3.0 ) {\n			uv = vec2( - direction.z, direction.y ) / abs( direction.x );\n		} else if ( face == 4.0 ) {\n			uv = vec2( - direction.x, direction.z ) / abs( direction.y );\n		} else {\n			uv = vec2( direction.x, direction.y ) / abs( direction.z );\n		}\n		return 0.5 * ( uv + 1.0 );\n	}\n	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {\n		float face = getFace( direction );\n		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );\n		mipInt = max( mipInt, cubeUV_minMipLevel );\n		float faceSize = exp2( mipInt );\n		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;\n		if ( face > 2.0 ) {\n			uv.y += faceSize;\n			face -= 3.0;\n		}\n		uv.x += face * faceSize;\n		uv.x += filterInt * 3.0 * cubeUV_minTileSize;\n		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );\n		uv.x *= CUBEUV_TEXEL_WIDTH;\n		uv.y *= CUBEUV_TEXEL_HEIGHT;\n		#ifdef texture2DGradEXT\n			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;\n		#else\n			return texture2D( envMap, uv ).rgb;\n		#endif\n	}\n	#define cubeUV_r0 1.0\n	#define cubeUV_m0 - 2.0\n	#define cubeUV_r1 0.8\n	#define cubeUV_m1 - 1.0\n	#define cubeUV_r4 0.4\n	#define cubeUV_m4 2.0\n	#define cubeUV_r5 0.305\n	#define cubeUV_m5 3.0\n	#define cubeUV_r6 0.21\n	#define cubeUV_m6 4.0\n	float roughnessToMip( float roughness ) {\n		float mip = 0.0;\n		if ( roughness >= cubeUV_r1 ) {\n			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;\n		} else if ( roughness >= cubeUV_r4 ) {\n			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;\n		} else if ( roughness >= cubeUV_r5 ) {\n			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;\n		} else if ( roughness >= cubeUV_r6 ) {\n			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;\n		} else {\n			mip = - 2.0 * log2( 1.16 * roughness );		}\n		return mip;\n	}\n	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {\n		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );\n		float mipF = fract( mip );\n		float mipInt = floor( mip );\n		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );\n		if ( mipF == 0.0 ) {\n			return vec4( color0, 1.0 );\n		} else {\n			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );\n			return vec4( mix( color0, color1, mipF ), 1.0 );\n		}\n	}\n#endif";
  var defaultnormal_vertex = "vec3 transformedNormal = objectNormal;\n#ifdef USE_TANGENT\n	vec3 transformedTangent = objectTangent;\n#endif\n#ifdef USE_BATCHING\n	mat3 bm = mat3( batchingMatrix );\n	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );\n	transformedNormal = bm * transformedNormal;\n	#ifdef USE_TANGENT\n		transformedTangent = bm * transformedTangent;\n	#endif\n#endif\n#ifdef USE_INSTANCING\n	mat3 im = mat3( instanceMatrix );\n	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );\n	transformedNormal = im * transformedNormal;\n	#ifdef USE_TANGENT\n		transformedTangent = im * transformedTangent;\n	#endif\n#endif\ntransformedNormal = normalMatrix * transformedNormal;\n#ifdef FLIP_SIDED\n	transformedNormal = - transformedNormal;\n#endif\n#ifdef USE_TANGENT\n	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;\n	#ifdef FLIP_SIDED\n		transformedTangent = - transformedTangent;\n	#endif\n#endif";
  var displacementmap_pars_vertex = "#ifdef USE_DISPLACEMENTMAP\n	uniform sampler2D displacementMap;\n	uniform float displacementScale;\n	uniform float displacementBias;\n#endif";
  var displacementmap_vertex = "#ifdef USE_DISPLACEMENTMAP\n	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );\n#endif";
  var emissivemap_fragment = "#ifdef USE_EMISSIVEMAP\n	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );\n	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE\n		emissiveColor = sRGBTransferEOTF( emissiveColor );\n	#endif\n	totalEmissiveRadiance *= emissiveColor.rgb;\n#endif";
  var emissivemap_pars_fragment = "#ifdef USE_EMISSIVEMAP\n	uniform sampler2D emissiveMap;\n#endif";
  var colorspace_fragment = "gl_FragColor = linearToOutputTexel( gl_FragColor );";
  var colorspace_pars_fragment = "vec4 LinearTransferOETF( in vec4 value ) {\n	return value;\n}\nvec4 sRGBTransferEOTF( in vec4 value ) {\n	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );\n}\nvec4 sRGBTransferOETF( in vec4 value ) {\n	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );\n}";
  var envmap_fragment = "#ifdef USE_ENVMAP\n	#ifdef ENV_WORLDPOS\n		vec3 cameraToFrag;\n		if ( isOrthographic ) {\n			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );\n		} else {\n			cameraToFrag = normalize( vWorldPosition - cameraPosition );\n		}\n		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n		#ifdef ENVMAP_MODE_REFLECTION\n			vec3 reflectVec = reflect( cameraToFrag, worldNormal );\n		#else\n			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );\n		#endif\n	#else\n		vec3 reflectVec = vReflect;\n	#endif\n	#ifdef ENVMAP_TYPE_CUBE\n		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );\n	#else\n		vec4 envColor = vec4( 0.0 );\n	#endif\n	#ifdef ENVMAP_BLENDING_MULTIPLY\n		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );\n	#elif defined( ENVMAP_BLENDING_MIX )\n		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );\n	#elif defined( ENVMAP_BLENDING_ADD )\n		outgoingLight += envColor.xyz * specularStrength * reflectivity;\n	#endif\n#endif";
  var envmap_common_pars_fragment = "#ifdef USE_ENVMAP\n	uniform float envMapIntensity;\n	uniform float flipEnvMap;\n	uniform mat3 envMapRotation;\n	#ifdef ENVMAP_TYPE_CUBE\n		uniform samplerCube envMap;\n	#else\n		uniform sampler2D envMap;\n	#endif\n	\n#endif";
  var envmap_pars_fragment = "#ifdef USE_ENVMAP\n	uniform float reflectivity;\n	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )\n		#define ENV_WORLDPOS\n	#endif\n	#ifdef ENV_WORLDPOS\n		varying vec3 vWorldPosition;\n		uniform float refractionRatio;\n	#else\n		varying vec3 vReflect;\n	#endif\n#endif";
  var envmap_pars_vertex = "#ifdef USE_ENVMAP\n	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )\n		#define ENV_WORLDPOS\n	#endif\n	#ifdef ENV_WORLDPOS\n		\n		varying vec3 vWorldPosition;\n	#else\n		varying vec3 vReflect;\n		uniform float refractionRatio;\n	#endif\n#endif";
  var envmap_vertex = "#ifdef USE_ENVMAP\n	#ifdef ENV_WORLDPOS\n		vWorldPosition = worldPosition.xyz;\n	#else\n		vec3 cameraToVertex;\n		if ( isOrthographic ) {\n			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );\n		} else {\n			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );\n		}\n		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );\n		#ifdef ENVMAP_MODE_REFLECTION\n			vReflect = reflect( cameraToVertex, worldNormal );\n		#else\n			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );\n		#endif\n	#endif\n#endif";
  var fog_vertex = "#ifdef USE_FOG\n	vFogDepth = - mvPosition.z;\n#endif";
  var fog_pars_vertex = "#ifdef USE_FOG\n	varying float vFogDepth;\n#endif";
  var fog_fragment = "#ifdef USE_FOG\n	#ifdef FOG_EXP2\n		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );\n	#else\n		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );\n	#endif\n	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );\n#endif";
  var fog_pars_fragment = "#ifdef USE_FOG\n	uniform vec3 fogColor;\n	varying float vFogDepth;\n	#ifdef FOG_EXP2\n		uniform float fogDensity;\n	#else\n		uniform float fogNear;\n		uniform float fogFar;\n	#endif\n#endif";
  var gradientmap_pars_fragment = "#ifdef USE_GRADIENTMAP\n	uniform sampler2D gradientMap;\n#endif\nvec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {\n	float dotNL = dot( normal, lightDirection );\n	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );\n	#ifdef USE_GRADIENTMAP\n		return vec3( texture2D( gradientMap, coord ).r );\n	#else\n		vec2 fw = fwidth( coord ) * 0.5;\n		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );\n	#endif\n}";
  var lightmap_pars_fragment = "#ifdef USE_LIGHTMAP\n	uniform sampler2D lightMap;\n	uniform float lightMapIntensity;\n#endif";
  var lights_lambert_fragment = "LambertMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.specularStrength = specularStrength;";
  var lights_lambert_pars_fragment = "varying vec3 vViewPosition;\nstruct LambertMaterial {\n	vec3 diffuseColor;\n	float specularStrength;\n};\nvoid RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {\n	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n	vec3 irradiance = dotNL * directLight.color;\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct				RE_Direct_Lambert\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert";
  var lights_pars_begin = "uniform bool receiveShadow;\nuniform vec3 ambientLightColor;\n#if defined( USE_LIGHT_PROBES )\n	uniform vec3 lightProbe[ 9 ];\n#endif\nvec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {\n	float x = normal.x, y = normal.y, z = normal.z;\n	vec3 result = shCoefficients[ 0 ] * 0.886227;\n	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;\n	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;\n	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;\n	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;\n	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;\n	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );\n	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;\n	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );\n	return result;\n}\nvec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {\n	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );\n	return irradiance;\n}\nvec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {\n	vec3 irradiance = ambientLightColor;\n	return irradiance;\n}\nfloat getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {\n	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );\n	if ( cutoffDistance > 0.0 ) {\n		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );\n	}\n	return distanceFalloff;\n}\nfloat getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {\n	return smoothstep( coneCosine, penumbraCosine, angleCosine );\n}\n#if NUM_DIR_LIGHTS > 0\n	struct DirectionalLight {\n		vec3 direction;\n		vec3 color;\n	};\n	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];\n	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {\n		light.color = directionalLight.color;\n		light.direction = directionalLight.direction;\n		light.visible = true;\n	}\n#endif\n#if NUM_POINT_LIGHTS > 0\n	struct PointLight {\n		vec3 position;\n		vec3 color;\n		float distance;\n		float decay;\n	};\n	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];\n	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {\n		vec3 lVector = pointLight.position - geometryPosition;\n		light.direction = normalize( lVector );\n		float lightDistance = length( lVector );\n		light.color = pointLight.color;\n		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );\n		light.visible = ( light.color != vec3( 0.0 ) );\n	}\n#endif\n#if NUM_SPOT_LIGHTS > 0\n	struct SpotLight {\n		vec3 position;\n		vec3 direction;\n		vec3 color;\n		float distance;\n		float decay;\n		float coneCos;\n		float penumbraCos;\n	};\n	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];\n	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {\n		vec3 lVector = spotLight.position - geometryPosition;\n		light.direction = normalize( lVector );\n		float angleCos = dot( light.direction, spotLight.direction );\n		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );\n		if ( spotAttenuation > 0.0 ) {\n			float lightDistance = length( lVector );\n			light.color = spotLight.color * spotAttenuation;\n			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );\n			light.visible = ( light.color != vec3( 0.0 ) );\n		} else {\n			light.color = vec3( 0.0 );\n			light.visible = false;\n		}\n	}\n#endif\n#if NUM_RECT_AREA_LIGHTS > 0\n	struct RectAreaLight {\n		vec3 color;\n		vec3 position;\n		vec3 halfWidth;\n		vec3 halfHeight;\n	};\n	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;\n	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];\n#endif\n#if NUM_HEMI_LIGHTS > 0\n	struct HemisphereLight {\n		vec3 direction;\n		vec3 skyColor;\n		vec3 groundColor;\n	};\n	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];\n	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {\n		float dotNL = dot( normal, hemiLight.direction );\n		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;\n		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );\n		return irradiance;\n	}\n#endif";
  var envmap_physical_pars_fragment = "#ifdef USE_ENVMAP\n	vec3 getIBLIrradiance( const in vec3 normal ) {\n		#ifdef ENVMAP_TYPE_CUBE_UV\n			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );\n			return PI * envMapColor.rgb * envMapIntensity;\n		#else\n			return vec3( 0.0 );\n		#endif\n	}\n	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {\n		#ifdef ENVMAP_TYPE_CUBE_UV\n			vec3 reflectVec = reflect( - viewDir, normal );\n			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );\n			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );\n			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );\n			return envMapColor.rgb * envMapIntensity;\n		#else\n			return vec3( 0.0 );\n		#endif\n	}\n	#ifdef USE_ANISOTROPY\n		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {\n			#ifdef ENVMAP_TYPE_CUBE_UV\n				vec3 bentNormal = cross( bitangent, viewDir );\n				bentNormal = normalize( cross( bentNormal, bitangent ) );\n				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );\n				return getIBLRadiance( viewDir, bentNormal, roughness );\n			#else\n				return vec3( 0.0 );\n			#endif\n		}\n	#endif\n#endif";
  var lights_toon_fragment = "ToonMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;";
  var lights_toon_pars_fragment = "varying vec3 vViewPosition;\nstruct ToonMaterial {\n	vec3 diffuseColor;\n};\nvoid RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {\n	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct				RE_Direct_Toon\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon";
  var lights_phong_fragment = "BlinnPhongMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.specularColor = specular;\nmaterial.specularShininess = shininess;\nmaterial.specularStrength = specularStrength;";
  var lights_phong_pars_fragment = "varying vec3 vViewPosition;\nstruct BlinnPhongMaterial {\n	vec3 diffuseColor;\n	vec3 specularColor;\n	float specularShininess;\n	float specularStrength;\n};\nvoid RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {\n	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n	vec3 irradiance = dotNL * directLight.color;\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;\n}\nvoid RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct				RE_Direct_BlinnPhong\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong";
  var lights_physical_fragment = "PhysicalMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );\nvec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );\nfloat geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );\nmaterial.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;\nmaterial.roughness = min( material.roughness, 1.0 );\n#ifdef IOR\n	material.ior = ior;\n	#ifdef USE_SPECULAR\n		float specularIntensityFactor = specularIntensity;\n		vec3 specularColorFactor = specularColor;\n		#ifdef USE_SPECULAR_COLORMAP\n			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;\n		#endif\n		#ifdef USE_SPECULAR_INTENSITYMAP\n			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;\n		#endif\n		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );\n	#else\n		float specularIntensityFactor = 1.0;\n		vec3 specularColorFactor = vec3( 1.0 );\n		material.specularF90 = 1.0;\n	#endif\n	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );\n#else\n	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );\n	material.specularF90 = 1.0;\n#endif\n#ifdef USE_CLEARCOAT\n	material.clearcoat = clearcoat;\n	material.clearcoatRoughness = clearcoatRoughness;\n	material.clearcoatF0 = vec3( 0.04 );\n	material.clearcoatF90 = 1.0;\n	#ifdef USE_CLEARCOATMAP\n		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;\n	#endif\n	#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;\n	#endif\n	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );\n	material.clearcoatRoughness += geometryRoughness;\n	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );\n#endif\n#ifdef USE_DISPERSION\n	material.dispersion = dispersion;\n#endif\n#ifdef USE_IRIDESCENCE\n	material.iridescence = iridescence;\n	material.iridescenceIOR = iridescenceIOR;\n	#ifdef USE_IRIDESCENCEMAP\n		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;\n	#endif\n	#ifdef USE_IRIDESCENCE_THICKNESSMAP\n		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;\n	#else\n		material.iridescenceThickness = iridescenceThicknessMaximum;\n	#endif\n#endif\n#ifdef USE_SHEEN\n	material.sheenColor = sheenColor;\n	#ifdef USE_SHEEN_COLORMAP\n		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;\n	#endif\n	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );\n	#ifdef USE_SHEEN_ROUGHNESSMAP\n		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;\n	#endif\n#endif\n#ifdef USE_ANISOTROPY\n	#ifdef USE_ANISOTROPYMAP\n		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );\n		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;\n		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;\n	#else\n		vec2 anisotropyV = anisotropyVector;\n	#endif\n	material.anisotropy = length( anisotropyV );\n	if( material.anisotropy == 0.0 ) {\n		anisotropyV = vec2( 1.0, 0.0 );\n	} else {\n		anisotropyV /= material.anisotropy;\n		material.anisotropy = saturate( material.anisotropy );\n	}\n	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );\n	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;\n	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;\n#endif";
  var lights_physical_pars_fragment = "struct PhysicalMaterial {\n	vec3 diffuseColor;\n	float roughness;\n	vec3 specularColor;\n	float specularF90;\n	float dispersion;\n	#ifdef USE_CLEARCOAT\n		float clearcoat;\n		float clearcoatRoughness;\n		vec3 clearcoatF0;\n		float clearcoatF90;\n	#endif\n	#ifdef USE_IRIDESCENCE\n		float iridescence;\n		float iridescenceIOR;\n		float iridescenceThickness;\n		vec3 iridescenceFresnel;\n		vec3 iridescenceF0;\n	#endif\n	#ifdef USE_SHEEN\n		vec3 sheenColor;\n		float sheenRoughness;\n	#endif\n	#ifdef IOR\n		float ior;\n	#endif\n	#ifdef USE_TRANSMISSION\n		float transmission;\n		float transmissionAlpha;\n		float thickness;\n		float attenuationDistance;\n		vec3 attenuationColor;\n	#endif\n	#ifdef USE_ANISOTROPY\n		float anisotropy;\n		float alphaT;\n		vec3 anisotropyT;\n		vec3 anisotropyB;\n	#endif\n};\nvec3 clearcoatSpecularDirect = vec3( 0.0 );\nvec3 clearcoatSpecularIndirect = vec3( 0.0 );\nvec3 sheenSpecularDirect = vec3( 0.0 );\nvec3 sheenSpecularIndirect = vec3(0.0 );\nvec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {\n    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );\n    float x2 = x * x;\n    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );\n    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );\n}\nfloat V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {\n	float a2 = pow2( alpha );\n	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );\n	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );\n	return 0.5 / max( gv + gl, EPSILON );\n}\nfloat D_GGX( const in float alpha, const in float dotNH ) {\n	float a2 = pow2( alpha );\n	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;\n	return RECIPROCAL_PI * a2 / pow2( denom );\n}\n#ifdef USE_ANISOTROPY\n	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {\n		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );\n		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );\n		float v = 0.5 / ( gv + gl );\n		return saturate(v);\n	}\n	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {\n		float a2 = alphaT * alphaB;\n		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );\n		highp float v2 = dot( v, v );\n		float w2 = a2 / v2;\n		return RECIPROCAL_PI * a2 * pow2 ( w2 );\n	}\n#endif\n#ifdef USE_CLEARCOAT\n	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {\n		vec3 f0 = material.clearcoatF0;\n		float f90 = material.clearcoatF90;\n		float roughness = material.clearcoatRoughness;\n		float alpha = pow2( roughness );\n		vec3 halfDir = normalize( lightDir + viewDir );\n		float dotNL = saturate( dot( normal, lightDir ) );\n		float dotNV = saturate( dot( normal, viewDir ) );\n		float dotNH = saturate( dot( normal, halfDir ) );\n		float dotVH = saturate( dot( viewDir, halfDir ) );\n		vec3 F = F_Schlick( f0, f90, dotVH );\n		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );\n		float D = D_GGX( alpha, dotNH );\n		return F * ( V * D );\n	}\n#endif\nvec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {\n	vec3 f0 = material.specularColor;\n	float f90 = material.specularF90;\n	float roughness = material.roughness;\n	float alpha = pow2( roughness );\n	vec3 halfDir = normalize( lightDir + viewDir );\n	float dotNL = saturate( dot( normal, lightDir ) );\n	float dotNV = saturate( dot( normal, viewDir ) );\n	float dotNH = saturate( dot( normal, halfDir ) );\n	float dotVH = saturate( dot( viewDir, halfDir ) );\n	vec3 F = F_Schlick( f0, f90, dotVH );\n	#ifdef USE_IRIDESCENCE\n		F = mix( F, material.iridescenceFresnel, material.iridescence );\n	#endif\n	#ifdef USE_ANISOTROPY\n		float dotTL = dot( material.anisotropyT, lightDir );\n		float dotTV = dot( material.anisotropyT, viewDir );\n		float dotTH = dot( material.anisotropyT, halfDir );\n		float dotBL = dot( material.anisotropyB, lightDir );\n		float dotBV = dot( material.anisotropyB, viewDir );\n		float dotBH = dot( material.anisotropyB, halfDir );\n		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );\n		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );\n	#else\n		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );\n		float D = D_GGX( alpha, dotNH );\n	#endif\n	return F * ( V * D );\n}\nvec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {\n	const float LUT_SIZE = 64.0;\n	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;\n	const float LUT_BIAS = 0.5 / LUT_SIZE;\n	float dotNV = saturate( dot( N, V ) );\n	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );\n	uv = uv * LUT_SCALE + LUT_BIAS;\n	return uv;\n}\nfloat LTC_ClippedSphereFormFactor( const in vec3 f ) {\n	float l = length( f );\n	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );\n}\nvec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {\n	float x = dot( v1, v2 );\n	float y = abs( x );\n	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;\n	float b = 3.4175940 + ( 4.1616724 + y ) * y;\n	float v = a / b;\n	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;\n	return cross( v1, v2 ) * theta_sintheta;\n}\nvec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {\n	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];\n	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];\n	vec3 lightNormal = cross( v1, v2 );\n	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );\n	vec3 T1, T2;\n	T1 = normalize( V - N * dot( V, N ) );\n	T2 = - cross( N, T1 );\n	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );\n	vec3 coords[ 4 ];\n	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );\n	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );\n	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );\n	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );\n	coords[ 0 ] = normalize( coords[ 0 ] );\n	coords[ 1 ] = normalize( coords[ 1 ] );\n	coords[ 2 ] = normalize( coords[ 2 ] );\n	coords[ 3 ] = normalize( coords[ 3 ] );\n	vec3 vectorFormFactor = vec3( 0.0 );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );\n	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );\n	return vec3( result );\n}\n#if defined( USE_SHEEN )\nfloat D_Charlie( float roughness, float dotNH ) {\n	float alpha = pow2( roughness );\n	float invAlpha = 1.0 / alpha;\n	float cos2h = dotNH * dotNH;\n	float sin2h = max( 1.0 - cos2h, 0.0078125 );\n	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );\n}\nfloat V_Neubelt( float dotNV, float dotNL ) {\n	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );\n}\nvec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {\n	vec3 halfDir = normalize( lightDir + viewDir );\n	float dotNL = saturate( dot( normal, lightDir ) );\n	float dotNV = saturate( dot( normal, viewDir ) );\n	float dotNH = saturate( dot( normal, halfDir ) );\n	float D = D_Charlie( sheenRoughness, dotNH );\n	float V = V_Neubelt( dotNV, dotNL );\n	return sheenColor * ( D * V );\n}\n#endif\nfloat IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {\n	float dotNV = saturate( dot( normal, viewDir ) );\n	float r2 = roughness * roughness;\n	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;\n	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;\n	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );\n	return saturate( DG * RECIPROCAL_PI );\n}\nvec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {\n	float dotNV = saturate( dot( normal, viewDir ) );\n	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );\n	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );\n	vec4 r = roughness * c0 + c1;\n	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;\n	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;\n	return fab;\n}\nvec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {\n	vec2 fab = DFGApprox( normal, viewDir, roughness );\n	return specularColor * fab.x + specularF90 * fab.y;\n}\n#ifdef USE_IRIDESCENCE\nvoid computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {\n#else\nvoid computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {\n#endif\n	vec2 fab = DFGApprox( normal, viewDir, roughness );\n	#ifdef USE_IRIDESCENCE\n		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );\n	#else\n		vec3 Fr = specularColor;\n	#endif\n	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;\n	float Ess = fab.x + fab.y;\n	float Ems = 1.0 - Ess;\n	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );\n	singleScatter += FssEss;\n	multiScatter += Fms * Ems;\n}\n#if NUM_RECT_AREA_LIGHTS > 0\n	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n		vec3 normal = geometryNormal;\n		vec3 viewDir = geometryViewDir;\n		vec3 position = geometryPosition;\n		vec3 lightPos = rectAreaLight.position;\n		vec3 halfWidth = rectAreaLight.halfWidth;\n		vec3 halfHeight = rectAreaLight.halfHeight;\n		vec3 lightColor = rectAreaLight.color;\n		float roughness = material.roughness;\n		vec3 rectCoords[ 4 ];\n		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;\n		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;\n		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;\n		vec2 uv = LTC_Uv( normal, viewDir, roughness );\n		vec4 t1 = texture2D( ltc_1, uv );\n		vec4 t2 = texture2D( ltc_2, uv );\n		mat3 mInv = mat3(\n			vec3( t1.x, 0, t1.y ),\n			vec3(    0, 1,    0 ),\n			vec3( t1.z, 0, t1.w )\n		);\n		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );\n		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );\n		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );\n	}\n#endif\nvoid RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n	vec3 irradiance = dotNL * directLight.color;\n	#ifdef USE_CLEARCOAT\n		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );\n		vec3 ccIrradiance = dotNLcc * directLight.color;\n		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );\n	#endif\n	#ifdef USE_SHEEN\n		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );\n	#endif\n	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {\n	#ifdef USE_CLEARCOAT\n		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );\n	#endif\n	#ifdef USE_SHEEN\n		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );\n	#endif\n	vec3 singleScattering = vec3( 0.0 );\n	vec3 multiScattering = vec3( 0.0 );\n	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;\n	#ifdef USE_IRIDESCENCE\n		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );\n	#else\n		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );\n	#endif\n	vec3 totalScattering = singleScattering + multiScattering;\n	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );\n	reflectedLight.indirectSpecular += radiance * singleScattering;\n	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;\n	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;\n}\n#define RE_Direct				RE_Direct_Physical\n#define RE_Direct_RectArea		RE_Direct_RectArea_Physical\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical\n#define RE_IndirectSpecular		RE_IndirectSpecular_Physical\nfloat computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {\n	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );\n}";
  var lights_fragment_begin = "\nvec3 geometryPosition = - vViewPosition;\nvec3 geometryNormal = normal;\nvec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );\nvec3 geometryClearcoatNormal = vec3( 0.0 );\n#ifdef USE_CLEARCOAT\n	geometryClearcoatNormal = clearcoatNormal;\n#endif\n#ifdef USE_IRIDESCENCE\n	float dotNVi = saturate( dot( normal, geometryViewDir ) );\n	if ( material.iridescenceThickness == 0.0 ) {\n		material.iridescence = 0.0;\n	} else {\n		material.iridescence = saturate( material.iridescence );\n	}\n	if ( material.iridescence > 0.0 ) {\n		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );\n		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );\n	}\n#endif\nIncidentLight directLight;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\n	PointLight pointLight;\n	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0\n	PointLightShadow pointLightShadow;\n	#endif\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {\n		pointLight = pointLights[ i ];\n		getPointLightInfo( pointLight, geometryPosition, directLight );\n		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )\n		pointLightShadow = pointLightShadows[ i ];\n		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;\n		#endif\n		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )\n	SpotLight spotLight;\n	vec4 spotColor;\n	vec3 spotLightCoord;\n	bool inSpotLightMap;\n	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0\n	SpotLightShadow spotLightShadow;\n	#endif\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {\n		spotLight = spotLights[ i ];\n		getSpotLightInfo( spotLight, geometryPosition, directLight );\n		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )\n		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX\n		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS\n		#else\n		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )\n		#endif\n		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )\n			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;\n			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );\n			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );\n			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;\n		#endif\n		#undef SPOT_LIGHT_MAP_INDEX\n		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n		spotLightShadow = spotLightShadows[ i ];\n		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n		#endif\n		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )\n	DirectionalLight directionalLight;\n	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\n	DirectionalLightShadow directionalLightShadow;\n	#endif\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {\n		directionalLight = directionalLights[ i ];\n		getDirectionalLightInfo( directionalLight, directLight );\n		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )\n		directionalLightShadow = directionalLightShadows[ i ];\n		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n		#endif\n		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )\n	RectAreaLight rectAreaLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {\n		rectAreaLight = rectAreaLights[ i ];\n		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if defined( RE_IndirectDiffuse )\n	vec3 iblIrradiance = vec3( 0.0 );\n	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );\n	#if defined( USE_LIGHT_PROBES )\n		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );\n	#endif\n	#if ( NUM_HEMI_LIGHTS > 0 )\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {\n			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );\n		}\n		#pragma unroll_loop_end\n	#endif\n#endif\n#if defined( RE_IndirectSpecular )\n	vec3 radiance = vec3( 0.0 );\n	vec3 clearcoatRadiance = vec3( 0.0 );\n#endif";
  var lights_fragment_maps = "#if defined( RE_IndirectDiffuse )\n	#ifdef USE_LIGHTMAP\n		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;\n		irradiance += lightMapIrradiance;\n	#endif\n	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )\n		iblIrradiance += getIBLIrradiance( geometryNormal );\n	#endif\n#endif\n#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )\n	#ifdef USE_ANISOTROPY\n		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );\n	#else\n		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );\n	#endif\n	#ifdef USE_CLEARCOAT\n		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );\n	#endif\n#endif";
  var lights_fragment_end = "#if defined( RE_IndirectDiffuse )\n	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n#endif\n#if defined( RE_IndirectSpecular )\n	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n#endif";
  var logdepthbuf_fragment = "#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )\n	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;\n#endif";
  var logdepthbuf_pars_fragment = "#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )\n	uniform float logDepthBufFC;\n	varying float vFragDepth;\n	varying float vIsPerspective;\n#endif";
  var logdepthbuf_pars_vertex = "#ifdef USE_LOGARITHMIC_DEPTH_BUFFER\n	varying float vFragDepth;\n	varying float vIsPerspective;\n#endif";
  var logdepthbuf_vertex = "#ifdef USE_LOGARITHMIC_DEPTH_BUFFER\n	vFragDepth = 1.0 + gl_Position.w;\n	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );\n#endif";
  var map_fragment = "#ifdef USE_MAP\n	vec4 sampledDiffuseColor = texture2D( map, vMapUv );\n	#ifdef DECODE_VIDEO_TEXTURE\n		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );\n	#endif\n	diffuseColor *= sampledDiffuseColor;\n#endif";
  var map_pars_fragment = "#ifdef USE_MAP\n	uniform sampler2D map;\n#endif";
  var map_particle_fragment = "#if defined( USE_MAP ) || defined( USE_ALPHAMAP )\n	#if defined( USE_POINTS_UV )\n		vec2 uv = vUv;\n	#else\n		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;\n	#endif\n#endif\n#ifdef USE_MAP\n	diffuseColor *= texture2D( map, uv );\n#endif\n#ifdef USE_ALPHAMAP\n	diffuseColor.a *= texture2D( alphaMap, uv ).g;\n#endif";
  var map_particle_pars_fragment = "#if defined( USE_POINTS_UV )\n	varying vec2 vUv;\n#else\n	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )\n		uniform mat3 uvTransform;\n	#endif\n#endif\n#ifdef USE_MAP\n	uniform sampler2D map;\n#endif\n#ifdef USE_ALPHAMAP\n	uniform sampler2D alphaMap;\n#endif";
  var metalnessmap_fragment = "float metalnessFactor = metalness;\n#ifdef USE_METALNESSMAP\n	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );\n	metalnessFactor *= texelMetalness.b;\n#endif";
  var metalnessmap_pars_fragment = "#ifdef USE_METALNESSMAP\n	uniform sampler2D metalnessMap;\n#endif";
  var morphinstance_vertex = "#ifdef USE_INSTANCING_MORPH\n	float morphTargetInfluences[ MORPHTARGETS_COUNT ];\n	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;\n	}\n#endif";
  var morphcolor_vertex = "#if defined( USE_MORPHCOLORS )\n	vColor *= morphTargetBaseInfluence;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		#if defined( USE_COLOR_ALPHA )\n			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];\n		#elif defined( USE_COLOR )\n			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];\n		#endif\n	}\n#endif";
  var morphnormal_vertex = "#ifdef USE_MORPHNORMALS\n	objectNormal *= morphTargetBaseInfluence;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];\n	}\n#endif";
  var morphtarget_pars_vertex = "#ifdef USE_MORPHTARGETS\n	#ifndef USE_INSTANCING_MORPH\n		uniform float morphTargetBaseInfluence;\n		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];\n	#endif\n	uniform sampler2DArray morphTargetsTexture;\n	uniform ivec2 morphTargetsTextureSize;\n	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {\n		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;\n		int y = texelIndex / morphTargetsTextureSize.x;\n		int x = texelIndex - y * morphTargetsTextureSize.x;\n		ivec3 morphUV = ivec3( x, y, morphTargetIndex );\n		return texelFetch( morphTargetsTexture, morphUV, 0 );\n	}\n#endif";
  var morphtarget_vertex = "#ifdef USE_MORPHTARGETS\n	transformed *= morphTargetBaseInfluence;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];\n	}\n#endif";
  var normal_fragment_begin = "float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;\n#ifdef FLAT_SHADED\n	vec3 fdx = dFdx( vViewPosition );\n	vec3 fdy = dFdy( vViewPosition );\n	vec3 normal = normalize( cross( fdx, fdy ) );\n#else\n	vec3 normal = normalize( vNormal );\n	#ifdef DOUBLE_SIDED\n		normal *= faceDirection;\n	#endif\n#endif\n#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )\n	#ifdef USE_TANGENT\n		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );\n	#else\n		mat3 tbn = getTangentFrame( - vViewPosition, normal,\n		#if defined( USE_NORMALMAP )\n			vNormalMapUv\n		#elif defined( USE_CLEARCOAT_NORMALMAP )\n			vClearcoatNormalMapUv\n		#else\n			vUv\n		#endif\n		);\n	#endif\n	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )\n		tbn[0] *= faceDirection;\n		tbn[1] *= faceDirection;\n	#endif\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	#ifdef USE_TANGENT\n		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );\n	#else\n		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );\n	#endif\n	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )\n		tbn2[0] *= faceDirection;\n		tbn2[1] *= faceDirection;\n	#endif\n#endif\nvec3 nonPerturbedNormal = normal;";
  var normal_fragment_maps = "#ifdef USE_NORMALMAP_OBJECTSPACE\n	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;\n	#ifdef FLIP_SIDED\n		normal = - normal;\n	#endif\n	#ifdef DOUBLE_SIDED\n		normal = normal * faceDirection;\n	#endif\n	normal = normalize( normalMatrix * normal );\n#elif defined( USE_NORMALMAP_TANGENTSPACE )\n	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;\n	mapN.xy *= normalScale;\n	normal = normalize( tbn * mapN );\n#elif defined( USE_BUMPMAP )\n	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );\n#endif";
  var normal_pars_fragment = "#ifndef FLAT_SHADED\n	varying vec3 vNormal;\n	#ifdef USE_TANGENT\n		varying vec3 vTangent;\n		varying vec3 vBitangent;\n	#endif\n#endif";
  var normal_pars_vertex = "#ifndef FLAT_SHADED\n	varying vec3 vNormal;\n	#ifdef USE_TANGENT\n		varying vec3 vTangent;\n		varying vec3 vBitangent;\n	#endif\n#endif";
  var normal_vertex = "#ifndef FLAT_SHADED\n	vNormal = normalize( transformedNormal );\n	#ifdef USE_TANGENT\n		vTangent = normalize( transformedTangent );\n		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );\n	#endif\n#endif";
  var normalmap_pars_fragment = "#ifdef USE_NORMALMAP\n	uniform sampler2D normalMap;\n	uniform vec2 normalScale;\n#endif\n#ifdef USE_NORMALMAP_OBJECTSPACE\n	uniform mat3 normalMatrix;\n#endif\n#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )\n	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {\n		vec3 q0 = dFdx( eye_pos.xyz );\n		vec3 q1 = dFdy( eye_pos.xyz );\n		vec2 st0 = dFdx( uv.st );\n		vec2 st1 = dFdy( uv.st );\n		vec3 N = surf_norm;\n		vec3 q1perp = cross( q1, N );\n		vec3 q0perp = cross( N, q0 );\n		vec3 T = q1perp * st0.x + q0perp * st1.x;\n		vec3 B = q1perp * st0.y + q0perp * st1.y;\n		float det = max( dot( T, T ), dot( B, B ) );\n		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );\n		return mat3( T * scale, B * scale, N );\n	}\n#endif";
  var clearcoat_normal_fragment_begin = "#ifdef USE_CLEARCOAT\n	vec3 clearcoatNormal = nonPerturbedNormal;\n#endif";
  var clearcoat_normal_fragment_maps = "#ifdef USE_CLEARCOAT_NORMALMAP\n	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;\n	clearcoatMapN.xy *= clearcoatNormalScale;\n	clearcoatNormal = normalize( tbn2 * clearcoatMapN );\n#endif";
  var clearcoat_pars_fragment = "#ifdef USE_CLEARCOATMAP\n	uniform sampler2D clearcoatMap;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	uniform sampler2D clearcoatNormalMap;\n	uniform vec2 clearcoatNormalScale;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	uniform sampler2D clearcoatRoughnessMap;\n#endif";
  var iridescence_pars_fragment = "#ifdef USE_IRIDESCENCEMAP\n	uniform sampler2D iridescenceMap;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	uniform sampler2D iridescenceThicknessMap;\n#endif";
  var opaque_fragment = "#ifdef OPAQUE\ndiffuseColor.a = 1.0;\n#endif\n#ifdef USE_TRANSMISSION\ndiffuseColor.a *= material.transmissionAlpha;\n#endif\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );";
  var packing = "vec3 packNormalToRGB( const in vec3 normal ) {\n	return normalize( normal ) * 0.5 + 0.5;\n}\nvec3 unpackRGBToNormal( const in vec3 rgb ) {\n	return 2.0 * rgb.xyz - 1.0;\n}\nconst float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;\nconst float Inv255 = 1. / 255.;\nconst vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );\nconst vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );\nconst vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );\nconst vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );\nvec4 packDepthToRGBA( const in float v ) {\n	if( v <= 0.0 )\n		return vec4( 0., 0., 0., 0. );\n	if( v >= 1.0 )\n		return vec4( 1., 1., 1., 1. );\n	float vuf;\n	float af = modf( v * PackFactors.a, vuf );\n	float bf = modf( vuf * ShiftRight8, vuf );\n	float gf = modf( vuf * ShiftRight8, vuf );\n	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );\n}\nvec3 packDepthToRGB( const in float v ) {\n	if( v <= 0.0 )\n		return vec3( 0., 0., 0. );\n	if( v >= 1.0 )\n		return vec3( 1., 1., 1. );\n	float vuf;\n	float bf = modf( v * PackFactors.b, vuf );\n	float gf = modf( vuf * ShiftRight8, vuf );\n	return vec3( vuf * Inv255, gf * PackUpscale, bf );\n}\nvec2 packDepthToRG( const in float v ) {\n	if( v <= 0.0 )\n		return vec2( 0., 0. );\n	if( v >= 1.0 )\n		return vec2( 1., 1. );\n	float vuf;\n	float gf = modf( v * 256., vuf );\n	return vec2( vuf * Inv255, gf );\n}\nfloat unpackRGBAToDepth( const in vec4 v ) {\n	return dot( v, UnpackFactors4 );\n}\nfloat unpackRGBToDepth( const in vec3 v ) {\n	return dot( v, UnpackFactors3 );\n}\nfloat unpackRGToDepth( const in vec2 v ) {\n	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;\n}\nvec4 pack2HalfToRGBA( const in vec2 v ) {\n	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );\n	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );\n}\nvec2 unpackRGBATo2Half( const in vec4 v ) {\n	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );\n}\nfloat viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {\n	return ( viewZ + near ) / ( near - far );\n}\nfloat orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {\n	return depth * ( near - far ) - near;\n}\nfloat viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {\n	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );\n}\nfloat perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {\n	return ( near * far ) / ( ( far - near ) * depth - far );\n}";
  var premultiplied_alpha_fragment = "#ifdef PREMULTIPLIED_ALPHA\n	gl_FragColor.rgb *= gl_FragColor.a;\n#endif";
  var project_vertex = "vec4 mvPosition = vec4( transformed, 1.0 );\n#ifdef USE_BATCHING\n	mvPosition = batchingMatrix * mvPosition;\n#endif\n#ifdef USE_INSTANCING\n	mvPosition = instanceMatrix * mvPosition;\n#endif\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;";
  var dithering_fragment = "#ifdef DITHERING\n	gl_FragColor.rgb = dithering( gl_FragColor.rgb );\n#endif";
  var dithering_pars_fragment = "#ifdef DITHERING\n	vec3 dithering( vec3 color ) {\n		float grid_position = rand( gl_FragCoord.xy );\n		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );\n		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );\n		return color + dither_shift_RGB;\n	}\n#endif";
  var roughnessmap_fragment = "float roughnessFactor = roughness;\n#ifdef USE_ROUGHNESSMAP\n	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );\n	roughnessFactor *= texelRoughness.g;\n#endif";
  var roughnessmap_pars_fragment = "#ifdef USE_ROUGHNESSMAP\n	uniform sampler2D roughnessMap;\n#endif";
  var shadowmap_pars_fragment = "#if NUM_SPOT_LIGHT_COORDS > 0\n	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];\n#endif\n#if NUM_SPOT_LIGHT_MAPS > 0\n	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];\n#endif\n#ifdef USE_SHADOWMAP\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];\n		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n		struct DirectionalLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_SPOT_LIGHT_SHADOWS > 0\n		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];\n		struct SpotLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];\n		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];\n		struct PointLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n			float shadowCameraNear;\n			float shadowCameraFar;\n		};\n		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];\n	#endif\n	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {\n		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );\n		#ifdef USE_REVERSED_DEPTH_BUFFER\n			return step( depth, compare );\n		#else\n			return step( compare, depth );\n		#endif\n	}\n	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {\n		return unpackRGBATo2Half( texture2D( shadow, uv ) );\n	}\n	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {\n		float occlusion = 1.0;\n		vec2 distribution = texture2DDistribution( shadow, uv );\n		#ifdef USE_REVERSED_DEPTH_BUFFER\n			float hard_shadow = step( distribution.x, compare );\n		#else\n			float hard_shadow = step( compare, distribution.x );\n		#endif\n		if ( hard_shadow != 1.0 ) {\n			float distance = compare - distribution.x;\n			float variance = max( 0.00000, distribution.y * distribution.y );\n			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );\n		}\n		return occlusion;\n	}\n	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {\n		float shadow = 1.0;\n		shadowCoord.xyz /= shadowCoord.w;\n		shadowCoord.z += shadowBias;\n		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;\n		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;\n		if ( frustumTest ) {\n		#if defined( SHADOWMAP_TYPE_PCF )\n			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n			float dx0 = - texelSize.x * shadowRadius;\n			float dy0 = - texelSize.y * shadowRadius;\n			float dx1 = + texelSize.x * shadowRadius;\n			float dy1 = + texelSize.y * shadowRadius;\n			float dx2 = dx0 / 2.0;\n			float dy2 = dy0 / 2.0;\n			float dx3 = dx1 / 2.0;\n			float dy3 = dy1 / 2.0;\n			shadow = (\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )\n			) * ( 1.0 / 17.0 );\n		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n			float dx = texelSize.x;\n			float dy = texelSize.y;\n			vec2 uv = shadowCoord.xy;\n			vec2 f = fract( uv * shadowMapSize + 0.5 );\n			uv -= f * texelSize;\n			shadow = (\n				texture2DCompare( shadowMap, uv, shadowCoord.z ) +\n				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +\n				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +\n				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),\n					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),\n					 f.x ) +\n				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),\n					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),\n					 f.x ) +\n				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),\n					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),\n					 f.y ) +\n				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),\n					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),\n					 f.y ) +\n				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),\n						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),\n						  f.x ),\n					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),\n						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),\n						  f.x ),\n					 f.y )\n			) * ( 1.0 / 9.0 );\n		#elif defined( SHADOWMAP_TYPE_VSM )\n			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );\n		#else\n			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );\n		#endif\n		}\n		return mix( 1.0, shadow, shadowIntensity );\n	}\n	vec2 cubeToUV( vec3 v, float texelSizeY ) {\n		vec3 absV = abs( v );\n		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );\n		absV *= scaleToCube;\n		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );\n		vec2 planar = v.xy;\n		float almostATexel = 1.5 * texelSizeY;\n		float almostOne = 1.0 - almostATexel;\n		if ( absV.z >= almostOne ) {\n			if ( v.z > 0.0 )\n				planar.x = 4.0 - v.x;\n		} else if ( absV.x >= almostOne ) {\n			float signX = sign( v.x );\n			planar.x = v.z * signX + 2.0 * signX;\n		} else if ( absV.y >= almostOne ) {\n			float signY = sign( v.y );\n			planar.x = v.x + 2.0 * signY + 2.0;\n			planar.y = v.z * signY - 2.0;\n		}\n		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );\n	}\n	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {\n		float shadow = 1.0;\n		vec3 lightToPosition = shadowCoord.xyz;\n		\n		float lightToPositionLength = length( lightToPosition );\n		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {\n			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;\n			vec3 bd3D = normalize( lightToPosition );\n			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );\n			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )\n				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;\n				shadow = (\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +\n					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )\n				) * ( 1.0 / 9.0 );\n			#else\n				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );\n			#endif\n		}\n		return mix( 1.0, shadow, shadowIntensity );\n	}\n#endif";
  var shadowmap_pars_vertex = "#if NUM_SPOT_LIGHT_COORDS > 0\n	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];\n	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];\n#endif\n#ifdef USE_SHADOWMAP\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n		struct DirectionalLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_SPOT_LIGHT_SHADOWS > 0\n		struct SpotLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];\n		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];\n		struct PointLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n			float shadowCameraNear;\n			float shadowCameraFar;\n		};\n		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];\n	#endif\n#endif";
  var shadowmap_vertex = "#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )\n	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );\n	vec4 shadowWorldPosition;\n#endif\n#if defined( USE_SHADOWMAP )\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {\n			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );\n			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;\n		}\n		#pragma unroll_loop_end\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {\n			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );\n			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;\n		}\n		#pragma unroll_loop_end\n	#endif\n#endif\n#if NUM_SPOT_LIGHT_COORDS > 0\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {\n		shadowWorldPosition = worldPosition;\n		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;\n		#endif\n		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;\n	}\n	#pragma unroll_loop_end\n#endif";
  var shadowmask_pars_fragment = "float getShadowMask() {\n	float shadow = 1.0;\n	#ifdef USE_SHADOWMAP\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n	DirectionalLightShadow directionalLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {\n		directionalLight = directionalLightShadows[ i ];\n		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n	}\n	#pragma unroll_loop_end\n	#endif\n	#if NUM_SPOT_LIGHT_SHADOWS > 0\n	SpotLightShadow spotLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {\n		spotLight = spotLightShadows[ i ];\n		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n	}\n	#pragma unroll_loop_end\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n	PointLightShadow pointLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {\n		pointLight = pointLightShadows[ i ];\n		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;\n	}\n	#pragma unroll_loop_end\n	#endif\n	#endif\n	return shadow;\n}";
  var skinbase_vertex = "#ifdef USE_SKINNING\n	mat4 boneMatX = getBoneMatrix( skinIndex.x );\n	mat4 boneMatY = getBoneMatrix( skinIndex.y );\n	mat4 boneMatZ = getBoneMatrix( skinIndex.z );\n	mat4 boneMatW = getBoneMatrix( skinIndex.w );\n#endif";
  var skinning_pars_vertex = "#ifdef USE_SKINNING\n	uniform mat4 bindMatrix;\n	uniform mat4 bindMatrixInverse;\n	uniform highp sampler2D boneTexture;\n	mat4 getBoneMatrix( const in float i ) {\n		int size = textureSize( boneTexture, 0 ).x;\n		int j = int( i ) * 4;\n		int x = j % size;\n		int y = j / size;\n		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );\n		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );\n		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );\n		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );\n		return mat4( v1, v2, v3, v4 );\n	}\n#endif";
  var skinning_vertex = "#ifdef USE_SKINNING\n	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );\n	vec4 skinned = vec4( 0.0 );\n	skinned += boneMatX * skinVertex * skinWeight.x;\n	skinned += boneMatY * skinVertex * skinWeight.y;\n	skinned += boneMatZ * skinVertex * skinWeight.z;\n	skinned += boneMatW * skinVertex * skinWeight.w;\n	transformed = ( bindMatrixInverse * skinned ).xyz;\n#endif";
  var skinnormal_vertex = "#ifdef USE_SKINNING\n	mat4 skinMatrix = mat4( 0.0 );\n	skinMatrix += skinWeight.x * boneMatX;\n	skinMatrix += skinWeight.y * boneMatY;\n	skinMatrix += skinWeight.z * boneMatZ;\n	skinMatrix += skinWeight.w * boneMatW;\n	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;\n	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;\n	#ifdef USE_TANGENT\n		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;\n	#endif\n#endif";
  var specularmap_fragment = "float specularStrength;\n#ifdef USE_SPECULARMAP\n	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );\n	specularStrength = texelSpecular.r;\n#else\n	specularStrength = 1.0;\n#endif";
  var specularmap_pars_fragment = "#ifdef USE_SPECULARMAP\n	uniform sampler2D specularMap;\n#endif";
  var tonemapping_fragment = "#if defined( TONE_MAPPING )\n	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );\n#endif";
  var tonemapping_pars_fragment = "#ifndef saturate\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\nuniform float toneMappingExposure;\nvec3 LinearToneMapping( vec3 color ) {\n	return saturate( toneMappingExposure * color );\n}\nvec3 ReinhardToneMapping( vec3 color ) {\n	color *= toneMappingExposure;\n	return saturate( color / ( vec3( 1.0 ) + color ) );\n}\nvec3 CineonToneMapping( vec3 color ) {\n	color *= toneMappingExposure;\n	color = max( vec3( 0.0 ), color - 0.004 );\n	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );\n}\nvec3 RRTAndODTFit( vec3 v ) {\n	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;\n	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;\n	return a / b;\n}\nvec3 ACESFilmicToneMapping( vec3 color ) {\n	const mat3 ACESInputMat = mat3(\n		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),\n		vec3( 0.04823, 0.01566, 0.83777 )\n	);\n	const mat3 ACESOutputMat = mat3(\n		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),\n		vec3( -0.07367, -0.00605,  1.07602 )\n	);\n	color *= toneMappingExposure / 0.6;\n	color = ACESInputMat * color;\n	color = RRTAndODTFit( color );\n	color = ACESOutputMat * color;\n	return saturate( color );\n}\nconst mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(\n	vec3( 1.6605, - 0.1246, - 0.0182 ),\n	vec3( - 0.5876, 1.1329, - 0.1006 ),\n	vec3( - 0.0728, - 0.0083, 1.1187 )\n);\nconst mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(\n	vec3( 0.6274, 0.0691, 0.0164 ),\n	vec3( 0.3293, 0.9195, 0.0880 ),\n	vec3( 0.0433, 0.0113, 0.8956 )\n);\nvec3 agxDefaultContrastApprox( vec3 x ) {\n	vec3 x2 = x * x;\n	vec3 x4 = x2 * x2;\n	return + 15.5 * x4 * x2\n		- 40.14 * x4 * x\n		+ 31.96 * x4\n		- 6.868 * x2 * x\n		+ 0.4298 * x2\n		+ 0.1191 * x\n		- 0.00232;\n}\nvec3 AgXToneMapping( vec3 color ) {\n	const mat3 AgXInsetMatrix = mat3(\n		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),\n		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),\n		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )\n	);\n	const mat3 AgXOutsetMatrix = mat3(\n		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),\n		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),\n		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )\n	);\n	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;\n	color *= toneMappingExposure;\n	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;\n	color = AgXInsetMatrix * color;\n	color = max( color, 1e-10 );	color = log2( color );\n	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );\n	color = clamp( color, 0.0, 1.0 );\n	color = agxDefaultContrastApprox( color );\n	color = AgXOutsetMatrix * color;\n	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );\n	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;\n	color = clamp( color, 0.0, 1.0 );\n	return color;\n}\nvec3 NeutralToneMapping( vec3 color ) {\n	const float StartCompression = 0.8 - 0.04;\n	const float Desaturation = 0.15;\n	color *= toneMappingExposure;\n	float x = min( color.r, min( color.g, color.b ) );\n	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;\n	color -= offset;\n	float peak = max( color.r, max( color.g, color.b ) );\n	if ( peak < StartCompression ) return color;\n	float d = 1. - StartCompression;\n	float newPeak = 1. - d * d / ( peak + d - StartCompression );\n	color *= newPeak / peak;\n	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );\n	return mix( color, vec3( newPeak ), g );\n}\nvec3 CustomToneMapping( vec3 color ) { return color; }";
  var transmission_fragment = "#ifdef USE_TRANSMISSION\n	material.transmission = transmission;\n	material.transmissionAlpha = 1.0;\n	material.thickness = thickness;\n	material.attenuationDistance = attenuationDistance;\n	material.attenuationColor = attenuationColor;\n	#ifdef USE_TRANSMISSIONMAP\n		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;\n	#endif\n	#ifdef USE_THICKNESSMAP\n		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;\n	#endif\n	vec3 pos = vWorldPosition;\n	vec3 v = normalize( cameraPosition - pos );\n	vec3 n = inverseTransformDirection( normal, viewMatrix );\n	vec4 transmitted = getIBLVolumeRefraction(\n		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,\n		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,\n		material.attenuationColor, material.attenuationDistance );\n	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );\n	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );\n#endif";
  var transmission_pars_fragment = "#ifdef USE_TRANSMISSION\n	uniform float transmission;\n	uniform float thickness;\n	uniform float attenuationDistance;\n	uniform vec3 attenuationColor;\n	#ifdef USE_TRANSMISSIONMAP\n		uniform sampler2D transmissionMap;\n	#endif\n	#ifdef USE_THICKNESSMAP\n		uniform sampler2D thicknessMap;\n	#endif\n	uniform vec2 transmissionSamplerSize;\n	uniform sampler2D transmissionSamplerMap;\n	uniform mat4 modelMatrix;\n	uniform mat4 projectionMatrix;\n	varying vec3 vWorldPosition;\n	float w0( float a ) {\n		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );\n	}\n	float w1( float a ) {\n		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );\n	}\n	float w2( float a ){\n		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );\n	}\n	float w3( float a ) {\n		return ( 1.0 / 6.0 ) * ( a * a * a );\n	}\n	float g0( float a ) {\n		return w0( a ) + w1( a );\n	}\n	float g1( float a ) {\n		return w2( a ) + w3( a );\n	}\n	float h0( float a ) {\n		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );\n	}\n	float h1( float a ) {\n		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );\n	}\n	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {\n		uv = uv * texelSize.zw + 0.5;\n		vec2 iuv = floor( uv );\n		vec2 fuv = fract( uv );\n		float g0x = g0( fuv.x );\n		float g1x = g1( fuv.x );\n		float h0x = h0( fuv.x );\n		float h1x = h1( fuv.x );\n		float h0y = h0( fuv.y );\n		float h1y = h1( fuv.y );\n		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;\n		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;\n		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;\n		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;\n		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +\n			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );\n	}\n	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {\n		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );\n		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );\n		vec2 fLodSizeInv = 1.0 / fLodSize;\n		vec2 cLodSizeInv = 1.0 / cLodSize;\n		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );\n		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );\n		return mix( fSample, cSample, fract( lod ) );\n	}\n	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {\n		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );\n		vec3 modelScale;\n		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );\n		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );\n		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );\n		return normalize( refractionVector ) * thickness * modelScale;\n	}\n	float applyIorToRoughness( const in float roughness, const in float ior ) {\n		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );\n	}\n	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {\n		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );\n		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );\n	}\n	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {\n		if ( isinf( attenuationDistance ) ) {\n			return vec3( 1.0 );\n		} else {\n			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;\n			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;\n		}\n	}\n	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,\n		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,\n		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,\n		const in vec3 attenuationColor, const in float attenuationDistance ) {\n		vec4 transmittedLight;\n		vec3 transmittance;\n		#ifdef USE_DISPERSION\n			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;\n			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );\n			for ( int i = 0; i < 3; i ++ ) {\n				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );\n				vec3 refractedRayExit = position + transmissionRay;\n				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );\n				vec2 refractionCoords = ndcPos.xy / ndcPos.w;\n				refractionCoords += 1.0;\n				refractionCoords /= 2.0;\n				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );\n				transmittedLight[ i ] = transmissionSample[ i ];\n				transmittedLight.a += transmissionSample.a;\n				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];\n			}\n			transmittedLight.a /= 3.0;\n		#else\n			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );\n			vec3 refractedRayExit = position + transmissionRay;\n			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );\n			vec2 refractionCoords = ndcPos.xy / ndcPos.w;\n			refractionCoords += 1.0;\n			refractionCoords /= 2.0;\n			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );\n			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );\n		#endif\n		vec3 attenuatedColor = transmittance * transmittedLight.rgb;\n		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );\n		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;\n		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );\n	}\n#endif";
  var uv_pars_fragment = "#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n	varying vec2 vUv;\n#endif\n#ifdef USE_MAP\n	varying vec2 vMapUv;\n#endif\n#ifdef USE_ALPHAMAP\n	varying vec2 vAlphaMapUv;\n#endif\n#ifdef USE_LIGHTMAP\n	varying vec2 vLightMapUv;\n#endif\n#ifdef USE_AOMAP\n	varying vec2 vAoMapUv;\n#endif\n#ifdef USE_BUMPMAP\n	varying vec2 vBumpMapUv;\n#endif\n#ifdef USE_NORMALMAP\n	varying vec2 vNormalMapUv;\n#endif\n#ifdef USE_EMISSIVEMAP\n	varying vec2 vEmissiveMapUv;\n#endif\n#ifdef USE_METALNESSMAP\n	varying vec2 vMetalnessMapUv;\n#endif\n#ifdef USE_ROUGHNESSMAP\n	varying vec2 vRoughnessMapUv;\n#endif\n#ifdef USE_ANISOTROPYMAP\n	varying vec2 vAnisotropyMapUv;\n#endif\n#ifdef USE_CLEARCOATMAP\n	varying vec2 vClearcoatMapUv;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	varying vec2 vClearcoatNormalMapUv;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	varying vec2 vClearcoatRoughnessMapUv;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n	varying vec2 vIridescenceMapUv;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	varying vec2 vIridescenceThicknessMapUv;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n	varying vec2 vSheenColorMapUv;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n	varying vec2 vSheenRoughnessMapUv;\n#endif\n#ifdef USE_SPECULARMAP\n	varying vec2 vSpecularMapUv;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n	varying vec2 vSpecularColorMapUv;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n	varying vec2 vSpecularIntensityMapUv;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n	uniform mat3 transmissionMapTransform;\n	varying vec2 vTransmissionMapUv;\n#endif\n#ifdef USE_THICKNESSMAP\n	uniform mat3 thicknessMapTransform;\n	varying vec2 vThicknessMapUv;\n#endif";
  var uv_pars_vertex = "#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n	varying vec2 vUv;\n#endif\n#ifdef USE_MAP\n	uniform mat3 mapTransform;\n	varying vec2 vMapUv;\n#endif\n#ifdef USE_ALPHAMAP\n	uniform mat3 alphaMapTransform;\n	varying vec2 vAlphaMapUv;\n#endif\n#ifdef USE_LIGHTMAP\n	uniform mat3 lightMapTransform;\n	varying vec2 vLightMapUv;\n#endif\n#ifdef USE_AOMAP\n	uniform mat3 aoMapTransform;\n	varying vec2 vAoMapUv;\n#endif\n#ifdef USE_BUMPMAP\n	uniform mat3 bumpMapTransform;\n	varying vec2 vBumpMapUv;\n#endif\n#ifdef USE_NORMALMAP\n	uniform mat3 normalMapTransform;\n	varying vec2 vNormalMapUv;\n#endif\n#ifdef USE_DISPLACEMENTMAP\n	uniform mat3 displacementMapTransform;\n	varying vec2 vDisplacementMapUv;\n#endif\n#ifdef USE_EMISSIVEMAP\n	uniform mat3 emissiveMapTransform;\n	varying vec2 vEmissiveMapUv;\n#endif\n#ifdef USE_METALNESSMAP\n	uniform mat3 metalnessMapTransform;\n	varying vec2 vMetalnessMapUv;\n#endif\n#ifdef USE_ROUGHNESSMAP\n	uniform mat3 roughnessMapTransform;\n	varying vec2 vRoughnessMapUv;\n#endif\n#ifdef USE_ANISOTROPYMAP\n	uniform mat3 anisotropyMapTransform;\n	varying vec2 vAnisotropyMapUv;\n#endif\n#ifdef USE_CLEARCOATMAP\n	uniform mat3 clearcoatMapTransform;\n	varying vec2 vClearcoatMapUv;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	uniform mat3 clearcoatNormalMapTransform;\n	varying vec2 vClearcoatNormalMapUv;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	uniform mat3 clearcoatRoughnessMapTransform;\n	varying vec2 vClearcoatRoughnessMapUv;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n	uniform mat3 sheenColorMapTransform;\n	varying vec2 vSheenColorMapUv;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n	uniform mat3 sheenRoughnessMapTransform;\n	varying vec2 vSheenRoughnessMapUv;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n	uniform mat3 iridescenceMapTransform;\n	varying vec2 vIridescenceMapUv;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	uniform mat3 iridescenceThicknessMapTransform;\n	varying vec2 vIridescenceThicknessMapUv;\n#endif\n#ifdef USE_SPECULARMAP\n	uniform mat3 specularMapTransform;\n	varying vec2 vSpecularMapUv;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n	uniform mat3 specularColorMapTransform;\n	varying vec2 vSpecularColorMapUv;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n	uniform mat3 specularIntensityMapTransform;\n	varying vec2 vSpecularIntensityMapUv;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n	uniform mat3 transmissionMapTransform;\n	varying vec2 vTransmissionMapUv;\n#endif\n#ifdef USE_THICKNESSMAP\n	uniform mat3 thicknessMapTransform;\n	varying vec2 vThicknessMapUv;\n#endif";
  var uv_vertex = "#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n	vUv = vec3( uv, 1 ).xy;\n#endif\n#ifdef USE_MAP\n	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ALPHAMAP\n	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_LIGHTMAP\n	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_AOMAP\n	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_BUMPMAP\n	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_NORMALMAP\n	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_DISPLACEMENTMAP\n	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_EMISSIVEMAP\n	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_METALNESSMAP\n	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ROUGHNESSMAP\n	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ANISOTROPYMAP\n	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOATMAP\n	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULARMAP\n	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_THICKNESSMAP\n	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;\n#endif";
  var worldpos_vertex = "#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\n	vec4 worldPosition = vec4( transformed, 1.0 );\n	#ifdef USE_BATCHING\n		worldPosition = batchingMatrix * worldPosition;\n	#endif\n	#ifdef USE_INSTANCING\n		worldPosition = instanceMatrix * worldPosition;\n	#endif\n	worldPosition = modelMatrix * worldPosition;\n#endif";
  var vertex$h = "varying vec2 vUv;\nuniform mat3 uvTransform;\nvoid main() {\n	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;\n	gl_Position = vec4( position.xy, 1.0, 1.0 );\n}";
  var fragment$h = "uniform sampler2D t2D;\nuniform float backgroundIntensity;\nvarying vec2 vUv;\nvoid main() {\n	vec4 texColor = texture2D( t2D, vUv );\n	#ifdef DECODE_VIDEO_TEXTURE\n		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );\n	#endif\n	texColor.rgb *= backgroundIntensity;\n	gl_FragColor = texColor;\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}";
  var vertex$g = "varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vWorldDirection = transformDirection( position, modelMatrix );\n	#include <begin_vertex>\n	#include <project_vertex>\n	gl_Position.z = gl_Position.w;\n}";
  var fragment$g = "#ifdef ENVMAP_TYPE_CUBE\n	uniform samplerCube envMap;\n#elif defined( ENVMAP_TYPE_CUBE_UV )\n	uniform sampler2D envMap;\n#endif\nuniform float flipEnvMap;\nuniform float backgroundBlurriness;\nuniform float backgroundIntensity;\nuniform mat3 backgroundRotation;\nvarying vec3 vWorldDirection;\n#include <cube_uv_reflection_fragment>\nvoid main() {\n	#ifdef ENVMAP_TYPE_CUBE\n		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );\n	#elif defined( ENVMAP_TYPE_CUBE_UV )\n		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );\n	#else\n		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );\n	#endif\n	texColor.rgb *= backgroundIntensity;\n	gl_FragColor = texColor;\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}";
  var vertex$f = "varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vWorldDirection = transformDirection( position, modelMatrix );\n	#include <begin_vertex>\n	#include <project_vertex>\n	gl_Position.z = gl_Position.w;\n}";
  var fragment$f = "uniform samplerCube tCube;\nuniform float tFlip;\nuniform float opacity;\nvarying vec3 vWorldDirection;\nvoid main() {\n	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );\n	gl_FragColor = texColor;\n	gl_FragColor.a *= opacity;\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}";
  var vertex$e = "#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvarying vec2 vHighPrecisionZW;\nvoid main() {\n	#include <uv_vertex>\n	#include <batching_vertex>\n	#include <skinbase_vertex>\n	#include <morphinstance_vertex>\n	#ifdef USE_DISPLACEMENTMAP\n		#include <beginnormal_vertex>\n		#include <morphnormal_vertex>\n		#include <skinnormal_vertex>\n	#endif\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vHighPrecisionZW = gl_Position.zw;\n}";
  var fragment$e = "#if DEPTH_PACKING == 3200\n	uniform float opacity;\n#endif\n#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvarying vec2 vHighPrecisionZW;\nvoid main() {\n	vec4 diffuseColor = vec4( 1.0 );\n	#include <clipping_planes_fragment>\n	#if DEPTH_PACKING == 3200\n		diffuseColor.a = opacity;\n	#endif\n	#include <map_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <logdepthbuf_fragment>\n	#ifdef USE_REVERSED_DEPTH_BUFFER\n		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];\n	#else\n		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;\n	#endif\n	#if DEPTH_PACKING == 3200\n		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );\n	#elif DEPTH_PACKING == 3201\n		gl_FragColor = packDepthToRGBA( fragCoordZ );\n	#elif DEPTH_PACKING == 3202\n		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );\n	#elif DEPTH_PACKING == 3203\n		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );\n	#endif\n}";
  var vertex$d = "#define DISTANCE\nvarying vec3 vWorldPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <batching_vertex>\n	#include <skinbase_vertex>\n	#include <morphinstance_vertex>\n	#ifdef USE_DISPLACEMENTMAP\n		#include <beginnormal_vertex>\n		#include <morphnormal_vertex>\n		#include <skinnormal_vertex>\n	#endif\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <worldpos_vertex>\n	#include <clipping_planes_vertex>\n	vWorldPosition = worldPosition.xyz;\n}";
  var fragment$d = "#define DISTANCE\nuniform vec3 referencePosition;\nuniform float nearDistance;\nuniform float farDistance;\nvarying vec3 vWorldPosition;\n#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main () {\n	vec4 diffuseColor = vec4( 1.0 );\n	#include <clipping_planes_fragment>\n	#include <map_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	float dist = length( vWorldPosition - referencePosition );\n	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );\n	dist = saturate( dist );\n	gl_FragColor = packDepthToRGBA( dist );\n}";
  var vertex$c = "varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vWorldDirection = transformDirection( position, modelMatrix );\n	#include <begin_vertex>\n	#include <project_vertex>\n}";
  var fragment$c = "uniform sampler2D tEquirect;\nvarying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vec3 direction = normalize( vWorldDirection );\n	vec2 sampleUV = equirectUv( direction );\n	gl_FragColor = texture2D( tEquirect, sampleUV );\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}";
  var vertex$b = "uniform float scale;\nattribute float lineDistance;\nvarying float vLineDistance;\n#include <common>\n#include <uv_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	vLineDistance = scale * lineDistance;\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <fog_vertex>\n}";
  var fragment$b = "uniform vec3 diffuse;\nuniform float opacity;\nuniform float dashSize;\nuniform float totalSize;\nvarying float vLineDistance;\n#include <common>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	if ( mod( vLineDistance, totalSize ) > dashSize ) {\n		discard;\n	}\n	vec3 outgoingLight = vec3( 0.0 );\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	outgoingLight = diffuseColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n}";
  var vertex$a = "#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )\n		#include <beginnormal_vertex>\n		#include <morphnormal_vertex>\n		#include <skinbase_vertex>\n		#include <skinnormal_vertex>\n		#include <defaultnormal_vertex>\n	#endif\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <worldpos_vertex>\n	#include <envmap_vertex>\n	#include <fog_vertex>\n}";
  var fragment$a = "uniform vec3 diffuse;\nuniform float opacity;\n#ifndef FLAT_SHADED\n	varying vec3 vNormal;\n#endif\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <specularmap_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	#ifdef USE_LIGHTMAP\n		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;\n	#else\n		reflectedLight.indirectDiffuse += vec3( 1.0 );\n	#endif\n	#include <aomap_fragment>\n	reflectedLight.indirectDiffuse *= diffuseColor.rgb;\n	vec3 outgoingLight = reflectedLight.indirectDiffuse;\n	#include <envmap_fragment>\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}";
  var vertex$9 = "#define LAMBERT\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <envmap_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}";
  var fragment$9 = "#define LAMBERT\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_lambert_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <specularmap_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_lambert_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;\n	#include <envmap_fragment>\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}";
  var vertex$8 = "#define MATCAP\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <color_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <fog_vertex>\n	vViewPosition = - mvPosition.xyz;\n}";
  var fragment$8 = "#define MATCAP\nuniform vec3 diffuse;\nuniform float opacity;\nuniform sampler2D matcap;\nvarying vec3 vViewPosition;\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <normal_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	vec3 viewDir = normalize( vViewPosition );\n	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );\n	vec3 y = cross( viewDir, x );\n	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;\n	#ifdef USE_MATCAP\n		vec4 matcapColor = texture2D( matcap, uv );\n	#else\n		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );\n	#endif\n	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}";
  var vertex$7 = "#define NORMAL\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n	varying vec3 vViewPosition;\n#endif\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphinstance_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n	vViewPosition = - mvPosition.xyz;\n#endif\n}";
  var fragment$7 = "#define NORMAL\nuniform float opacity;\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n	varying vec3 vViewPosition;\n#endif\n#include <packing>\n#include <uv_pars_fragment>\n#include <normal_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );\n	#include <clipping_planes_fragment>\n	#include <logdepthbuf_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );\n	#ifdef OPAQUE\n		gl_FragColor.a = 1.0;\n	#endif\n}";
  var vertex$6 = "#define PHONG\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphinstance_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <envmap_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}";
  var fragment$6 = "#define PHONG\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform vec3 specular;\nuniform float shininess;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_phong_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <specularmap_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_phong_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;\n	#include <envmap_fragment>\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}";
  var vertex$5 = "#define STANDARD\nvarying vec3 vViewPosition;\n#ifdef USE_TRANSMISSION\n	varying vec3 vWorldPosition;\n#endif\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n#ifdef USE_TRANSMISSION\n	vWorldPosition = worldPosition.xyz;\n#endif\n}";
  var fragment$5 = "#define STANDARD\n#ifdef PHYSICAL\n	#define IOR\n	#define USE_SPECULAR\n#endif\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float roughness;\nuniform float metalness;\nuniform float opacity;\n#ifdef IOR\n	uniform float ior;\n#endif\n#ifdef USE_SPECULAR\n	uniform float specularIntensity;\n	uniform vec3 specularColor;\n	#ifdef USE_SPECULAR_COLORMAP\n		uniform sampler2D specularColorMap;\n	#endif\n	#ifdef USE_SPECULAR_INTENSITYMAP\n		uniform sampler2D specularIntensityMap;\n	#endif\n#endif\n#ifdef USE_CLEARCOAT\n	uniform float clearcoat;\n	uniform float clearcoatRoughness;\n#endif\n#ifdef USE_DISPERSION\n	uniform float dispersion;\n#endif\n#ifdef USE_IRIDESCENCE\n	uniform float iridescence;\n	uniform float iridescenceIOR;\n	uniform float iridescenceThicknessMinimum;\n	uniform float iridescenceThicknessMaximum;\n#endif\n#ifdef USE_SHEEN\n	uniform vec3 sheenColor;\n	uniform float sheenRoughness;\n	#ifdef USE_SHEEN_COLORMAP\n		uniform sampler2D sheenColorMap;\n	#endif\n	#ifdef USE_SHEEN_ROUGHNESSMAP\n		uniform sampler2D sheenRoughnessMap;\n	#endif\n#endif\n#ifdef USE_ANISOTROPY\n	uniform vec2 anisotropyVector;\n	#ifdef USE_ANISOTROPYMAP\n		uniform sampler2D anisotropyMap;\n	#endif\n#endif\nvarying vec3 vViewPosition;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <iridescence_fragment>\n#include <cube_uv_reflection_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_physical_pars_fragment>\n#include <fog_pars_fragment>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_physical_pars_fragment>\n#include <transmission_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <clearcoat_pars_fragment>\n#include <iridescence_pars_fragment>\n#include <roughnessmap_pars_fragment>\n#include <metalnessmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <roughnessmap_fragment>\n	#include <metalnessmap_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <clearcoat_normal_fragment_begin>\n	#include <clearcoat_normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_physical_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\n	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;\n	#include <transmission_fragment>\n	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;\n	#ifdef USE_SHEEN\n		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );\n		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;\n	#endif\n	#ifdef USE_CLEARCOAT\n		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );\n		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );\n		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;\n	#endif\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}";
  var vertex$4 = "#define TOON\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}";
  var fragment$4 = "#define TOON\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <gradientmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_toon_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_toon_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}";
  var vertex$3 = "uniform float size;\nuniform float scale;\n#include <common>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n#ifdef USE_POINTS_UV\n	varying vec2 vUv;\n	uniform mat3 uvTransform;\n#endif\nvoid main() {\n	#ifdef USE_POINTS_UV\n		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;\n	#endif\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <project_vertex>\n	gl_PointSize = size;\n	#ifdef USE_SIZEATTENUATION\n		bool isPerspective = isPerspectiveMatrix( projectionMatrix );\n		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );\n	#endif\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <worldpos_vertex>\n	#include <fog_vertex>\n}";
  var fragment$3 = "uniform vec3 diffuse;\nuniform float opacity;\n#include <common>\n#include <color_pars_fragment>\n#include <map_particle_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	vec3 outgoingLight = vec3( 0.0 );\n	#include <logdepthbuf_fragment>\n	#include <map_particle_fragment>\n	#include <color_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	outgoingLight = diffuseColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n}";
  var vertex$2 = "#include <common>\n#include <batching_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <shadowmap_pars_vertex>\nvoid main() {\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphinstance_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <worldpos_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}";
  var fragment$2 = "uniform vec3 color;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <logdepthbuf_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\nvoid main() {\n	#include <logdepthbuf_fragment>\n	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n}";
  var vertex$1 = "uniform float rotation;\nuniform vec2 center;\n#include <common>\n#include <uv_pars_vertex>\n#include <fog_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	vec4 mvPosition = modelViewMatrix[ 3 ];\n	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );\n	#ifndef USE_SIZEATTENUATION\n		bool isPerspective = isPerspectiveMatrix( projectionMatrix );\n		if ( isPerspective ) scale *= - mvPosition.z;\n	#endif\n	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;\n	vec2 rotatedPosition;\n	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;\n	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;\n	mvPosition.xy += rotatedPosition;\n	gl_Position = projectionMatrix * mvPosition;\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <fog_vertex>\n}";
  var fragment$1 = "uniform vec3 diffuse;\nuniform float opacity;\n#include <common>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	vec3 outgoingLight = vec3( 0.0 );\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	outgoingLight = diffuseColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n}";
  var ShaderChunk = {
    alphahash_fragment,
    alphahash_pars_fragment,
    alphamap_fragment,
    alphamap_pars_fragment,
    alphatest_fragment,
    alphatest_pars_fragment,
    aomap_fragment,
    aomap_pars_fragment,
    batching_pars_vertex,
    batching_vertex,
    begin_vertex,
    beginnormal_vertex,
    bsdfs,
    iridescence_fragment,
    bumpmap_pars_fragment,
    clipping_planes_fragment,
    clipping_planes_pars_fragment,
    clipping_planes_pars_vertex,
    clipping_planes_vertex,
    color_fragment,
    color_pars_fragment,
    color_pars_vertex,
    color_vertex,
    common,
    cube_uv_reflection_fragment,
    defaultnormal_vertex,
    displacementmap_pars_vertex,
    displacementmap_vertex,
    emissivemap_fragment,
    emissivemap_pars_fragment,
    colorspace_fragment,
    colorspace_pars_fragment,
    envmap_fragment,
    envmap_common_pars_fragment,
    envmap_pars_fragment,
    envmap_pars_vertex,
    envmap_physical_pars_fragment,
    envmap_vertex,
    fog_vertex,
    fog_pars_vertex,
    fog_fragment,
    fog_pars_fragment,
    gradientmap_pars_fragment,
    lightmap_pars_fragment,
    lights_lambert_fragment,
    lights_lambert_pars_fragment,
    lights_pars_begin,
    lights_toon_fragment,
    lights_toon_pars_fragment,
    lights_phong_fragment,
    lights_phong_pars_fragment,
    lights_physical_fragment,
    lights_physical_pars_fragment,
    lights_fragment_begin,
    lights_fragment_maps,
    lights_fragment_end,
    logdepthbuf_fragment,
    logdepthbuf_pars_fragment,
    logdepthbuf_pars_vertex,
    logdepthbuf_vertex,
    map_fragment,
    map_pars_fragment,
    map_particle_fragment,
    map_particle_pars_fragment,
    metalnessmap_fragment,
    metalnessmap_pars_fragment,
    morphinstance_vertex,
    morphcolor_vertex,
    morphnormal_vertex,
    morphtarget_pars_vertex,
    morphtarget_vertex,
    normal_fragment_begin,
    normal_fragment_maps,
    normal_pars_fragment,
    normal_pars_vertex,
    normal_vertex,
    normalmap_pars_fragment,
    clearcoat_normal_fragment_begin,
    clearcoat_normal_fragment_maps,
    clearcoat_pars_fragment,
    iridescence_pars_fragment,
    opaque_fragment,
    packing,
    premultiplied_alpha_fragment,
    project_vertex,
    dithering_fragment,
    dithering_pars_fragment,
    roughnessmap_fragment,
    roughnessmap_pars_fragment,
    shadowmap_pars_fragment,
    shadowmap_pars_vertex,
    shadowmap_vertex,
    shadowmask_pars_fragment,
    skinbase_vertex,
    skinning_pars_vertex,
    skinning_vertex,
    skinnormal_vertex,
    specularmap_fragment,
    specularmap_pars_fragment,
    tonemapping_fragment,
    tonemapping_pars_fragment,
    transmission_fragment,
    transmission_pars_fragment,
    uv_pars_fragment,
    uv_pars_vertex,
    uv_vertex,
    worldpos_vertex,
    background_vert: vertex$h,
    background_frag: fragment$h,
    backgroundCube_vert: vertex$g,
    backgroundCube_frag: fragment$g,
    cube_vert: vertex$f,
    cube_frag: fragment$f,
    depth_vert: vertex$e,
    depth_frag: fragment$e,
    distanceRGBA_vert: vertex$d,
    distanceRGBA_frag: fragment$d,
    equirect_vert: vertex$c,
    equirect_frag: fragment$c,
    linedashed_vert: vertex$b,
    linedashed_frag: fragment$b,
    meshbasic_vert: vertex$a,
    meshbasic_frag: fragment$a,
    meshlambert_vert: vertex$9,
    meshlambert_frag: fragment$9,
    meshmatcap_vert: vertex$8,
    meshmatcap_frag: fragment$8,
    meshnormal_vert: vertex$7,
    meshnormal_frag: fragment$7,
    meshphong_vert: vertex$6,
    meshphong_frag: fragment$6,
    meshphysical_vert: vertex$5,
    meshphysical_frag: fragment$5,
    meshtoon_vert: vertex$4,
    meshtoon_frag: fragment$4,
    points_vert: vertex$3,
    points_frag: fragment$3,
    shadow_vert: vertex$2,
    shadow_frag: fragment$2,
    sprite_vert: vertex$1,
    sprite_frag: fragment$1
  };
  var UniformsLib = {
    common: {
      diffuse: { value: /* @__PURE__ */ new Color(16777215) },
      opacity: { value: 1 },
      map: { value: null },
      mapTransform: { value: /* @__PURE__ */ new Matrix3() },
      alphaMap: { value: null },
      alphaMapTransform: { value: /* @__PURE__ */ new Matrix3() },
      alphaTest: { value: 0 }
    },
    specularmap: {
      specularMap: { value: null },
      specularMapTransform: { value: /* @__PURE__ */ new Matrix3() }
    },
    envmap: {
      envMap: { value: null },
      envMapRotation: { value: /* @__PURE__ */ new Matrix3() },
      flipEnvMap: { value: -1 },
      reflectivity: { value: 1 },
      // basic, lambert, phong
      ior: { value: 1.5 },
      // physical
      refractionRatio: { value: 0.98 }
      // basic, lambert, phong
    },
    aomap: {
      aoMap: { value: null },
      aoMapIntensity: { value: 1 },
      aoMapTransform: { value: /* @__PURE__ */ new Matrix3() }
    },
    lightmap: {
      lightMap: { value: null },
      lightMapIntensity: { value: 1 },
      lightMapTransform: { value: /* @__PURE__ */ new Matrix3() }
    },
    bumpmap: {
      bumpMap: { value: null },
      bumpMapTransform: { value: /* @__PURE__ */ new Matrix3() },
      bumpScale: { value: 1 }
    },
    normalmap: {
      normalMap: { value: null },
      normalMapTransform: { value: /* @__PURE__ */ new Matrix3() },
      normalScale: { value: /* @__PURE__ */ new Vector2(1, 1) }
    },
    displacementmap: {
      displacementMap: { value: null },
      displacementMapTransform: { value: /* @__PURE__ */ new Matrix3() },
      displacementScale: { value: 1 },
      displacementBias: { value: 0 }
    },
    emissivemap: {
      emissiveMap: { value: null },
      emissiveMapTransform: { value: /* @__PURE__ */ new Matrix3() }
    },
    metalnessmap: {
      metalnessMap: { value: null },
      metalnessMapTransform: { value: /* @__PURE__ */ new Matrix3() }
    },
    roughnessmap: {
      roughnessMap: { value: null },
      roughnessMapTransform: { value: /* @__PURE__ */ new Matrix3() }
    },
    gradientmap: {
      gradientMap: { value: null }
    },
    fog: {
      fogDensity: { value: 25e-5 },
      fogNear: { value: 1 },
      fogFar: { value: 2e3 },
      fogColor: { value: /* @__PURE__ */ new Color(16777215) }
    },
    lights: {
      ambientLightColor: { value: [] },
      lightProbe: { value: [] },
      directionalLights: { value: [], properties: {
        direction: {},
        color: {}
      } },
      directionalLightShadows: { value: [], properties: {
        shadowIntensity: 1,
        shadowBias: {},
        shadowNormalBias: {},
        shadowRadius: {},
        shadowMapSize: {}
      } },
      directionalShadowMap: { value: [] },
      directionalShadowMatrix: { value: [] },
      spotLights: { value: [], properties: {
        color: {},
        position: {},
        direction: {},
        distance: {},
        coneCos: {},
        penumbraCos: {},
        decay: {}
      } },
      spotLightShadows: { value: [], properties: {
        shadowIntensity: 1,
        shadowBias: {},
        shadowNormalBias: {},
        shadowRadius: {},
        shadowMapSize: {}
      } },
      spotLightMap: { value: [] },
      spotShadowMap: { value: [] },
      spotLightMatrix: { value: [] },
      pointLights: { value: [], properties: {
        color: {},
        position: {},
        decay: {},
        distance: {}
      } },
      pointLightShadows: { value: [], properties: {
        shadowIntensity: 1,
        shadowBias: {},
        shadowNormalBias: {},
        shadowRadius: {},
        shadowMapSize: {},
        shadowCameraNear: {},
        shadowCameraFar: {}
      } },
      pointShadowMap: { value: [] },
      pointShadowMatrix: { value: [] },
      hemisphereLights: { value: [], properties: {
        direction: {},
        skyColor: {},
        groundColor: {}
      } },
      // TODO (abelnation): RectAreaLight BRDF data needs to be moved from example to main src
      rectAreaLights: { value: [], properties: {
        color: {},
        position: {},
        width: {},
        height: {}
      } },
      ltc_1: { value: null },
      ltc_2: { value: null }
    },
    points: {
      diffuse: { value: /* @__PURE__ */ new Color(16777215) },
      opacity: { value: 1 },
      size: { value: 1 },
      scale: { value: 1 },
      map: { value: null },
      alphaMap: { value: null },
      alphaMapTransform: { value: /* @__PURE__ */ new Matrix3() },
      alphaTest: { value: 0 },
      uvTransform: { value: /* @__PURE__ */ new Matrix3() }
    },
    sprite: {
      diffuse: { value: /* @__PURE__ */ new Color(16777215) },
      opacity: { value: 1 },
      center: { value: /* @__PURE__ */ new Vector2(0.5, 0.5) },
      rotation: { value: 0 },
      map: { value: null },
      mapTransform: { value: /* @__PURE__ */ new Matrix3() },
      alphaMap: { value: null },
      alphaMapTransform: { value: /* @__PURE__ */ new Matrix3() },
      alphaTest: { value: 0 }
    }
  };
  var ShaderLib = {
    basic: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.common,
        UniformsLib.specularmap,
        UniformsLib.envmap,
        UniformsLib.aomap,
        UniformsLib.lightmap,
        UniformsLib.fog
      ]),
      vertexShader: ShaderChunk.meshbasic_vert,
      fragmentShader: ShaderChunk.meshbasic_frag
    },
    lambert: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.common,
        UniformsLib.specularmap,
        UniformsLib.envmap,
        UniformsLib.aomap,
        UniformsLib.lightmap,
        UniformsLib.emissivemap,
        UniformsLib.bumpmap,
        UniformsLib.normalmap,
        UniformsLib.displacementmap,
        UniformsLib.fog,
        UniformsLib.lights,
        {
          emissive: { value: /* @__PURE__ */ new Color(0) }
        }
      ]),
      vertexShader: ShaderChunk.meshlambert_vert,
      fragmentShader: ShaderChunk.meshlambert_frag
    },
    phong: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.common,
        UniformsLib.specularmap,
        UniformsLib.envmap,
        UniformsLib.aomap,
        UniformsLib.lightmap,
        UniformsLib.emissivemap,
        UniformsLib.bumpmap,
        UniformsLib.normalmap,
        UniformsLib.displacementmap,
        UniformsLib.fog,
        UniformsLib.lights,
        {
          emissive: { value: /* @__PURE__ */ new Color(0) },
          specular: { value: /* @__PURE__ */ new Color(1118481) },
          shininess: { value: 30 }
        }
      ]),
      vertexShader: ShaderChunk.meshphong_vert,
      fragmentShader: ShaderChunk.meshphong_frag
    },
    standard: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.common,
        UniformsLib.envmap,
        UniformsLib.aomap,
        UniformsLib.lightmap,
        UniformsLib.emissivemap,
        UniformsLib.bumpmap,
        UniformsLib.normalmap,
        UniformsLib.displacementmap,
        UniformsLib.roughnessmap,
        UniformsLib.metalnessmap,
        UniformsLib.fog,
        UniformsLib.lights,
        {
          emissive: { value: /* @__PURE__ */ new Color(0) },
          roughness: { value: 1 },
          metalness: { value: 0 },
          envMapIntensity: { value: 1 }
        }
      ]),
      vertexShader: ShaderChunk.meshphysical_vert,
      fragmentShader: ShaderChunk.meshphysical_frag
    },
    toon: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.common,
        UniformsLib.aomap,
        UniformsLib.lightmap,
        UniformsLib.emissivemap,
        UniformsLib.bumpmap,
        UniformsLib.normalmap,
        UniformsLib.displacementmap,
        UniformsLib.gradientmap,
        UniformsLib.fog,
        UniformsLib.lights,
        {
          emissive: { value: /* @__PURE__ */ new Color(0) }
        }
      ]),
      vertexShader: ShaderChunk.meshtoon_vert,
      fragmentShader: ShaderChunk.meshtoon_frag
    },
    matcap: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.common,
        UniformsLib.bumpmap,
        UniformsLib.normalmap,
        UniformsLib.displacementmap,
        UniformsLib.fog,
        {
          matcap: { value: null }
        }
      ]),
      vertexShader: ShaderChunk.meshmatcap_vert,
      fragmentShader: ShaderChunk.meshmatcap_frag
    },
    points: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.points,
        UniformsLib.fog
      ]),
      vertexShader: ShaderChunk.points_vert,
      fragmentShader: ShaderChunk.points_frag
    },
    dashed: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.common,
        UniformsLib.fog,
        {
          scale: { value: 1 },
          dashSize: { value: 1 },
          totalSize: { value: 2 }
        }
      ]),
      vertexShader: ShaderChunk.linedashed_vert,
      fragmentShader: ShaderChunk.linedashed_frag
    },
    depth: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.common,
        UniformsLib.displacementmap
      ]),
      vertexShader: ShaderChunk.depth_vert,
      fragmentShader: ShaderChunk.depth_frag
    },
    normal: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.common,
        UniformsLib.bumpmap,
        UniformsLib.normalmap,
        UniformsLib.displacementmap,
        {
          opacity: { value: 1 }
        }
      ]),
      vertexShader: ShaderChunk.meshnormal_vert,
      fragmentShader: ShaderChunk.meshnormal_frag
    },
    sprite: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.sprite,
        UniformsLib.fog
      ]),
      vertexShader: ShaderChunk.sprite_vert,
      fragmentShader: ShaderChunk.sprite_frag
    },
    background: {
      uniforms: {
        uvTransform: { value: /* @__PURE__ */ new Matrix3() },
        t2D: { value: null },
        backgroundIntensity: { value: 1 }
      },
      vertexShader: ShaderChunk.background_vert,
      fragmentShader: ShaderChunk.background_frag
    },
    backgroundCube: {
      uniforms: {
        envMap: { value: null },
        flipEnvMap: { value: -1 },
        backgroundBlurriness: { value: 0 },
        backgroundIntensity: { value: 1 },
        backgroundRotation: { value: /* @__PURE__ */ new Matrix3() }
      },
      vertexShader: ShaderChunk.backgroundCube_vert,
      fragmentShader: ShaderChunk.backgroundCube_frag
    },
    cube: {
      uniforms: {
        tCube: { value: null },
        tFlip: { value: -1 },
        opacity: { value: 1 }
      },
      vertexShader: ShaderChunk.cube_vert,
      fragmentShader: ShaderChunk.cube_frag
    },
    equirect: {
      uniforms: {
        tEquirect: { value: null }
      },
      vertexShader: ShaderChunk.equirect_vert,
      fragmentShader: ShaderChunk.equirect_frag
    },
    distanceRGBA: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.common,
        UniformsLib.displacementmap,
        {
          referencePosition: { value: /* @__PURE__ */ new Vector3() },
          nearDistance: { value: 1 },
          farDistance: { value: 1e3 }
        }
      ]),
      vertexShader: ShaderChunk.distanceRGBA_vert,
      fragmentShader: ShaderChunk.distanceRGBA_frag
    },
    shadow: {
      uniforms: /* @__PURE__ */ mergeUniforms([
        UniformsLib.lights,
        UniformsLib.fog,
        {
          color: { value: /* @__PURE__ */ new Color(0) },
          opacity: { value: 1 }
        }
      ]),
      vertexShader: ShaderChunk.shadow_vert,
      fragmentShader: ShaderChunk.shadow_frag
    }
  };
  ShaderLib.physical = {
    uniforms: /* @__PURE__ */ mergeUniforms([
      ShaderLib.standard.uniforms,
      {
        clearcoat: { value: 0 },
        clearcoatMap: { value: null },
        clearcoatMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        clearcoatNormalMap: { value: null },
        clearcoatNormalMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        clearcoatNormalScale: { value: /* @__PURE__ */ new Vector2(1, 1) },
        clearcoatRoughness: { value: 0 },
        clearcoatRoughnessMap: { value: null },
        clearcoatRoughnessMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        dispersion: { value: 0 },
        iridescence: { value: 0 },
        iridescenceMap: { value: null },
        iridescenceMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        iridescenceIOR: { value: 1.3 },
        iridescenceThicknessMinimum: { value: 100 },
        iridescenceThicknessMaximum: { value: 400 },
        iridescenceThicknessMap: { value: null },
        iridescenceThicknessMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        sheen: { value: 0 },
        sheenColor: { value: /* @__PURE__ */ new Color(0) },
        sheenColorMap: { value: null },
        sheenColorMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        sheenRoughness: { value: 1 },
        sheenRoughnessMap: { value: null },
        sheenRoughnessMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        transmission: { value: 0 },
        transmissionMap: { value: null },
        transmissionMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        transmissionSamplerSize: { value: /* @__PURE__ */ new Vector2() },
        transmissionSamplerMap: { value: null },
        thickness: { value: 0 },
        thicknessMap: { value: null },
        thicknessMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        attenuationDistance: { value: 0 },
        attenuationColor: { value: /* @__PURE__ */ new Color(0) },
        specularColor: { value: /* @__PURE__ */ new Color(1, 1, 1) },
        specularColorMap: { value: null },
        specularColorMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        specularIntensity: { value: 1 },
        specularIntensityMap: { value: null },
        specularIntensityMapTransform: { value: /* @__PURE__ */ new Matrix3() },
        anisotropyVector: { value: /* @__PURE__ */ new Vector2() },
        anisotropyMap: { value: null },
        anisotropyMapTransform: { value: /* @__PURE__ */ new Matrix3() }
      }
    ]),
    vertexShader: ShaderChunk.meshphysical_vert,
    fragmentShader: ShaderChunk.meshphysical_frag
  };
  var PHI = (1 + Math.sqrt(5)) / 2;
  var INV_PHI = 1 / PHI;
  var _axisDirections = [
    /* @__PURE__ */ new Vector3(-PHI, INV_PHI, 0),
    /* @__PURE__ */ new Vector3(PHI, INV_PHI, 0),
    /* @__PURE__ */ new Vector3(-INV_PHI, 0, PHI),
    /* @__PURE__ */ new Vector3(INV_PHI, 0, PHI),
    /* @__PURE__ */ new Vector3(0, PHI, -INV_PHI),
    /* @__PURE__ */ new Vector3(0, PHI, INV_PHI),
    /* @__PURE__ */ new Vector3(-1, 1, -1),
    /* @__PURE__ */ new Vector3(1, 1, -1),
    /* @__PURE__ */ new Vector3(-1, 1, 1),
    /* @__PURE__ */ new Vector3(1, 1, 1)
  ];
  var mat4array = new Float32Array(16);
  var mat3array = new Float32Array(9);
  var mat2array = new Float32Array(4);
  var reversedFuncs = {
    [NeverDepth]: AlwaysDepth,
    [LessDepth]: GreaterDepth,
    [EqualDepth]: NotEqualDepth,
    [LessEqualDepth]: GreaterEqualDepth,
    [AlwaysDepth]: NeverDepth,
    [GreaterDepth]: LessDepth,
    [NotEqualDepth]: EqualDepth,
    [GreaterEqualDepth]: LessEqualDepth
  };

  // src/highway-view.js
  var fretRow = (gap, z = 0) => [-gap * 0.9, z + 0.04];
  function fretCuePosition(view, item) {
    const { project: P, gap, width } = view;
    const { x, z, step } = item;
    const row = P(x, ...fretRow(gap, z)), high = P(x, 0, z);
    const spacing = high.y - P(x, gap, z).y;
    const size = MathUtils.clamp(step * 0.44, 8, Math.min(37, width * 0.038));
    const h = Math.min(Math.max(3, step * 0.61 * 0.47), Math.max(4, spacing * 0.81));
    const edge = Math.max(0.9, h * 0.15);
    const clearance = 0.5 * h + edge + Math.max(0.5, h * 0.045) + step * 0.015 + size * 0.46 + 1;
    const neckTop = P(x, gap * 5, 0).y;
    const bridge = P(x, 0, 0).y;
    const visible = MathUtils.clamp((bridge - high.y) / Math.max(1, bridge - neckTop), 0, 1);
    return { x: row.x, y: row.y + visible * Math.max(0, high.y + clearance - row.y), size };
  }
  function positionHighwayCamera(camera, framing) {
    const gap = MathUtils.clamp((0.397 + framing.span * 0.012) / camera.aspect, 0.14, 0.7), top = gap * 5;
    const vertical = Math.max(framing.span / camera.aspect, gap * 14);
    camera.fov = 40;
    const distance = vertical / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)));
    camera.far = Math.max(110, distance + 105);
    const pitch2 = MathUtils.lerp(Math.atan(14.5 / 37), Math.atan(46.55 / 101.07), Math.min(1, Math.max(0, (framing.span - 10) / 18)));
    const targetY = gap * 2.5;
    const center = Math.max(0.35 + vertical * camera.aspect * 0.5, framing.center);
    camera.position.set(center, targetY, distance);
    camera.up.set(0, 1, 0);
    camera.lookAt(center, targetY, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const m = camera.projectionMatrix.elements;
    const slope = Math.min(0.046, 0.078 / camera.aspect);
    m[1] = -m[0] * camera.aspect * slope;
    const tilt = m[5] * Math.sin(pitch2) * 1.1;
    m[5] *= Math.cos(pitch2);
    m[9] = -tilt;
    m[13] = -tilt * distance;
    const label3 = new Vector3(center, ...fretRow(gap)).project(camera);
    m[9] += label3.y + 0.84;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    return { gap, top, center, slope };
  }

  // src/speaker-input.js
  var clamp5 = (x) => Math.max(0, Math.min(1, x));
  var TRACE_SIZE = 144;
  function createSpeakerInput() {
    let analyser, buffer, rate2, lastTime, state, source2;
    function reset() {
      state = {
        level: 0,
        attack: 0,
        bass: 0,
        treble: 0,
        revision: 0,
        low: new Float32Array(TRACE_SIZE),
        high: new Float32Array(TRACE_SIZE)
      };
      lastTime = void 0;
    }
    function disconnect() {
      if (analyser) {
        source2.disconnect(analyser);
        analyser.disconnect();
        source2 = null;
      }
      analyser = null;
      buffer = null;
      reset();
    }
    function connect2(context2, input) {
      disconnect();
      rate2 = context2.sampleRate;
      analyser = context2.createAnalyser();
      analyser.fftSize = 2 ** Math.ceil(Math.log2(rate2 * 0.04));
      buffer = new Float32Array(analyser.fftSize);
      source2 = input;
      input.connect(analyser);
    }
    function sample(now) {
      if (!analyser) return null;
      if (analyser.context.state !== "running") {
        if (state.level) reset();
        return null;
      }
      const dt = lastTime === void 0 ? 1 / 60 : Math.max(0, Math.min(0.12, (now - lastTime) / 1e3));
      lastTime = now;
      analyser.getFloatTimeDomainData(buffer);
      return traceInput(state, buffer, rate2, dt);
    }
    return { connect: connect2, disconnect, reset, sample };
  }
  function traceInput(s, x, rate2, dt) {
    const end = x.length, start = end - Math.round(0.016 * rate2);
    let dc = 0;
    for (let i = 0; i < end; i++) dc += x[i];
    dc /= end;
    let peak = 0, power = 0, bass = 0, treble = 0, low = 0;
    const mix = 1 - Math.exp(-2 * Math.PI * 240 / rate2);
    for (let i = 0; i < end; i++) {
      const v = x[i] - dc;
      low += mix * (v - low);
      if (i < start) continue;
      peak = Math.max(peak, Math.abs(v));
      power += v * v;
      bass += low * low;
      treble += (v - low) ** 2;
    }
    const rms = Math.sqrt(power / (end - start));
    const amount = 0.78 * rms + 0.22 * peak;
    const open = amount > (s.level > 0.06 ? 16e-4 : 3e-3);
    const target = open ? clamp5((20 * Math.log10(amount) + 57) / 46) : 0;
    const rise = Math.max(0, target - s.level);
    s.attack = Math.max(clamp5(rise * 1.9), s.attack * Math.exp(-dt / 0.085));
    s.level += (target - s.level) * (1 - Math.exp(-dt / (rise > 0 ? 8e-3 : 0.092)));
    if (!open && s.level < 7e-3) {
      if (s.level) {
        s.level = s.attack = s.bass = s.treble = 0;
        s.low.fill(0);
        s.high.fill(0);
      }
      return null;
    }
    if (open) {
      const strength = Math.sqrt(Math.max(power, 1e-12));
      const approach = 1 - Math.exp(-dt / 0.036);
      s.bass += (clamp5(Math.sqrt(bass) / strength) - s.bass) * approach;
      s.treble += (clamp5(Math.sqrt(treble) / strength) - s.treble) * approach;
      const span = Math.floor(rate2 * 0.024);
      const latest = end - span - 1, earliest = Math.max(0, latest - Math.floor(rate2 * 0.014));
      let offset = latest;
      for (let i = latest; i > earliest; i--) {
        if (x[i - 1] <= dc && x[i] > dc) {
          offset = i;
          break;
        }
      }
      const scale2 = 1 / Math.max(2e-3, peak, 1.6 * rms);
      const smoothing = 1 - Math.exp(-dt / 0.023);
      low = 0;
      let j = 0;
      for (let k = 0; k < TRACE_SIZE; k++) {
        const next = Math.floor((k + 1) * span / TRACE_SIZE);
        let sum = 0;
        const count = next - j;
        for (; j < next; j++) {
          const v2 = x[offset + j] - dc;
          low += mix * (v2 - low);
          sum += v2;
        }
        const v = sum / Math.max(1, count);
        const edge = clamp5(Math.min(k, TRACE_SIZE - k) / 8);
        s.low[k] += (edge * Math.tanh((low * 0.85 + v * 0.35) * scale2) - s.low[k]) * smoothing;
        s.high[k] += (edge * Math.tanh((v * 1.35 - low * 0.75) * scale2) - s.high[k]) * smoothing;
      }
    }
    s.revision++;
    return s;
  }

  // src/stage-art.js
  var circle = Array.from({ length: TRACE_SIZE }, (_, i) => {
    const a = i * Math.PI * 2 / TRACE_SIZE;
    return [Math.cos(a), Math.sin(a)];
  });
  function fade(ctx2, x, y, r, color) {
    const g = ctx2.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    ctx2.fillStyle = g;
    ctx2.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function speaker(c, x, y, r) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    const box = c.createLinearGradient(-1, -1, 1, 1);
    box.addColorStop(0, "#62432b");
    box.addColorStop(0.07, "#291e1b");
    box.addColorStop(0.65, "#14121a");
    box.addColorStop(1, "#080a10");
    c.fillStyle = box;
    c.strokeStyle = "#a5744266";
    c.lineWidth = 0.025;
    c.beginPath();
    c.roundRect(-1.32, -1.24, 2.64, 2.48, 0.12);
    c.fill();
    c.stroke();
    c.fillStyle = "#0e0d11";
    c.fillRect(-1.22, -1.12, 2.44, 2.24);
    const cone = c.createRadialGradient(-0.16, -0.08, 0.03, 0, 0, 1.04);
    for (const [p, v] of [[0, "#84623f"], [0.25, "#221616"], [0.3, "#06080d"], [0.34, "#19141a"], [0.74, "#513524"], [0.79, "#09090f"], [0.91, "#422517"], [0.96, "#130f13"], [1, "#493024"]]) cone.addColorStop(p, v);
    c.fillStyle = cone;
    c.beginPath();
    c.arc(0, 0, 1.04, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#c5793433";
    c.lineWidth = 0.018;
    for (let j = 1; j <= 6; j++) {
      c.beginPath();
      c.arc(0, 0, 0.33 + j * 0.064, Math.PI * 0.7, Math.PI * 1.85);
      c.stroke();
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      c.beginPath();
      c.arc(i * 1.1, j, 0.034, 0, Math.PI * 2);
      c.fillStyle = "#7d6047";
      c.fill();
    }
    c.restore();
  }
  function createStage() {
    let w, h, back, stacks;
    function build(width, height) {
      w = width;
      h = height;
      back = document.createElement("canvas");
      back.width = w;
      back.height = h;
      const c = back.getContext("2d");
      const base = c.createLinearGradient(0, 0, 0, h);
      for (const [p, color] of [[0, "#0d0c16"], [0.21, "#45312b"], [0.37, "#5d4231"], [0.57, "#241f24"], [0.78, "#0b0c15"], [1, "#05060a"]]) base.addColorStop(p, color);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      let seed = 193;
      function random() {
        seed = seed * 16807 % 2147483647;
        return seed / 2147483647;
      }
      for (const side of [-1, 1]) {
        c.save();
        c.translate(w / 2, h * 0.31);
        c.scale(side, 1);
        c.strokeStyle = "#06070c66";
        c.lineWidth = h * 8e-3;
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(w * (0.52 - i * 0.075), -h * 0.34);
          c.stroke();
        }
        c.fillStyle = "#0f0d1199";
        c.fillRect(0, -h * 0.157, w * 0.52, h * 0.015);
        c.restore();
      }
      const lights = [0.034, 0.118, 0.194, 0.265, 0.36, 0.452, 0.55, 0.652, 0.741, 0.83, 0.92, 0.978];
      for (const f of lights) {
        const x = f * w, y = h * (0.115 + 0.145 * Math.sin(Math.PI * f) + random() * 0.022), r2 = h * (8e-3 + 9e-3 * random());
        c.save();
        c.translate(x, y);
        c.rotate((f - 0.5) * 1.24);
        c.fillStyle = "#0b0a10ba";
        c.fillRect(-r2 * 1.35, -r2 * 3, r2 * 2.7, r2 * 3);
        const light = c.createLinearGradient(0, 0, 0, h * 0.48);
        light.addColorStop(0, "#ffbf5f54");
        light.addColorStop(0.55, "#ffbd5721");
        light.addColorStop(1, "#e59c2b00");
        for (let j = 0; j < 7; j++) {
          c.globalAlpha = 0.17;
          c.fillStyle = light;
          c.beginPath();
          c.moveTo(-r2, 0);
          c.lineTo(r2, 0);
          const fw = h * (0.05 + 0.014 * j);
          c.lineTo(fw, h * 0.48);
          c.lineTo(-fw, h * 0.48);
          c.fill();
        }
        c.globalAlpha = 1;
        c.globalCompositeOperation = "lighter";
        fade(c, 0, 0, r2 * 8, "#ff822a65");
        fade(c, 0, 0, r2 * 3.7, "#ffb12bbf");
        fade(c, 0, 0, r2 * 1.55, "#fff3a9e0");
        c.restore();
      }
      for (let i = 0; i < 180; i++) {
        const x = random() * w, y = (0.17 + random() * 0.44) * h;
        fade(c, x, y, h * (0.02 + 0.17 * random()), random() > 0.5 ? "#ffac440f" : "#fff1ac08");
      }
      for (let i = 0; i < 420; i++) {
        c.fillStyle = "rgba(255,200,120," + random() * 0.28 + ")";
        c.fillRect(random() * w, h * (0.24 + 0.4 * random()), 0.5 + random() * 1.4, 1);
      }
      stacks = [];
      const r = Math.min(w * 0.057, h * 0.104);
      for (const side of [-1, 1]) {
        const x = w * (0.5 + side * 0.416), y = h * 0.47;
        const stack = { x, y, r, side };
        stacks.push(stack);
        c.save();
        c.translate(x, y);
        c.transform(1, -0.055 * side, 0, 1, 0, 0);
        speaker(c, 0, 0, r);
        speaker(c, 0, 2.49 * r, r);
        c.fillStyle = "#181219";
        c.fillRect(-r * 1.2, -r * 1.91, 2.4 * r, r * 0.66);
        c.fillStyle = "#c68b4780";
        c.fillRect(-r * 1.18, -r * 1.53, 2.36 * r, r * 0.17);
        for (let k = 0; k < 9; k++) {
          c.fillStyle = "#20191a";
          c.beginPath();
          c.arc(r * (k * 0.19 - 0.82), -r * 1.45, r * 0.047, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
        fade(c, x, y, r * 2.3, "#ff83352b");
      }
      const shade = c.createLinearGradient(0, 0, 0, h);
      for (const [k, v] of [[0, 0.5], [0.14, 0.43], [0.19, 0.34], [0.29, 0.03], [0.38, 0], [0.53, 0.19], [0.76, 0.8], [1, 0.95]]) shade.addColorStop(k, "rgba(6,6,15," + v + ")");
      c.fillStyle = shade;
      c.fillRect(0, 0, w, h);
      fade(c, w / 2, h * 0.45, w * 0.32, "#0d101d85");
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    return function stage(ctx2, width, height, signal) {
      const size = Math.min(1.5, 1920 / width);
      const W = Math.max(1, Math.round(width * size)), H = Math.max(1, Math.round(height * size));
      if (w !== W || h !== H) build(W, H);
      ctx2.drawImage(back, 0, 0, width, height);
      if (!signal) return;
      const { level, attack } = signal;
      ctx2.save();
      ctx2.scale(width / w, height / h);
      ctx2.globalCompositeOperation = "lighter";
      for (const { x, y, r, side } of stacks) {
        for (let i = 0; i < 2; i++) {
          const cy = y + i * 2.49 * r;
          const wave = i ? signal.low : signal.high;
          const response = i ? signal.bass : signal.treble;
          const strength = level * (0.32 + 0.76 * response);
          const motion = reduced.matches ? 0 : strength;
          const kick = reduced.matches ? 0 : attack;
          const intensity = Math.min(1, strength + 0.32 * attack) * (i ? 0.84 : 1);
          ctx2.globalAlpha = intensity;
          fade(ctx2, x, cy, r * (1.8 + motion * 0.55), "#ff701948");
          fade(ctx2, x, cy, r * (0.62 + motion * 0.3), "#ffb83b98");
          for (let j = 0; j < 4; j++) {
            const radius = r * (0.28 + j * 0.265 + motion * (0.06 + j * 0.048) + 0.14 * kick);
            ctx2.beginPath();
            for (let k = 0; k < TRACE_SIZE; k++) {
              const [u, v] = circle[k];
              const d = radius + r * motion * (0.12 + 0.032 * j) * wave[k];
              ctx2.lineTo(x + side * d * u, cy + d * v);
            }
            ctx2.closePath();
            ctx2.globalAlpha = intensity * (j === 3 ? 0.72 : 1);
            ctx2.strokeStyle = j === 1 || j === 2 ? "#ffb448" : "#ff7d2a";
            ctx2.lineWidth = Math.max(1, r * (0.013 + 0.01 * motion));
            ctx2.stroke();
            ctx2.globalAlpha *= 0.19;
            ctx2.lineWidth = r * (0.058 + 0.042 * motion);
            ctx2.stroke();
          }
        }
      }
      ctx2.restore();
    };
  }

  // src/paint.js
  var clamp6 = (v, min, max) => Math.max(min, Math.min(max, v));
  function path(c, pts, fill, stroke, width = 1) {
    c.beginPath();
    c.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y);
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function line(c, a, b, color, width) {
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  function gradient(c, x, y, u, v, ...stops) {
    const g = c.createLinearGradient(x, y, u, v);
    for (let i = 0; i < stops.length; i++) g.addColorStop(i / (stops.length - 1), stops[i]);
    return g;
  }
  function glow(c, x, y, w, h, color) {
    if (w <= 0 || h <= 0) return;
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function label2(c, text, x, y, size, color, align = "center") {
    c.font = "900 " + Math.round(size) + "px Arial, sans-serif";
    c.textAlign = align;
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.lineWidth = Math.max(1.5, size * 0.12);
    c.strokeStyle = "#070713be";
    c.fillStyle = color;
    c.strokeText(text, x, y);
    c.fillText(text, x, y);
  }
  function overlap(a, b, space = 2) {
    return a.left < b.right + space && a.right > b.left - space && a.top < b.bottom + space && a.bottom > b.top - space;
  }

  // src/neck.js
  var dots = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
  function neck(c, view, front, colors, active, capo = 0) {
    const { project: P, top, gap, width } = view;
    const start = P(0.5, top + gap * 0.48, 0), end = P(24.5, top + gap * 0.48, 0);
    const bottom = P(12, 0, 0);
    c.save();
    const shadow = gradient(c, 0, start.y, 0, bottom.y, "#09061123", "#08050c78", "#05050ddd");
    path(c, [start, end, P(24.5, -gap * 1.5, 0), P(0.5, -gap * 1.5, 0)], shadow);
    const pitch2 = P(2, 0, 0).x - P(1, 0, 0).x;
    const spacing = Math.abs(P(12, gap, 0).y - bottom.y);
    const size = clamp6(Math.min(spacing * 0.8, pitch2 * 0.47), 10, 42);
    for (const f of dots) {
      const p = P(f, gap * 0.5, 0);
      if (p.x < -size || p.x > width + size) continue;
      const lit = front.left < f && f < front.right;
      const r = clamp6(spacing * 0.19, 1.8, 11);
      for (const dx of f % 12 === 0 ? [-1.45, 1.45] : [0]) {
        c.beginPath();
        c.arc(p.x + dx * r, p.y, r, 0, Math.PI * 2);
        c.fillStyle = lit ? "#b0762875" : "#20646770";
        c.fill();
        c.strokeStyle = lit ? "#eebb48" : "#347d79";
        c.lineWidth = Math.max(0.7, r * 0.15);
        c.stroke();
      }
    }
    for (let s = 0; s < 6; s++) {
      const y = (5 - s) * gap, a = P(0.5, y, 0), b = P(24.5, y, 0), color = colors[s];
      const sw = clamp6(spacing * (0.115 - s * 0.011), 1, 7);
      const playing2 = active.has(s);
      c.save();
      for (const [w, alpha] of [[5, 0.045], [2.6, 0.085], [1.45, 0.21]]) {
        c.globalAlpha = alpha * (playing2 ? 2 : 1);
        line(c, a, b, color, sw * w);
      }
      c.globalAlpha = playing2 ? 1 : 0.83;
      line(c, a, b, color, sw);
      const offset = (v, dy) => ({ x: v.x, y: v.y + dy });
      line(c, offset(a, -sw * 0.23), offset(b, -sw * 0.23), "#ffffff69", Math.max(0.45, sw * 0.25));
      if (s < 3 && sw > 1.4) {
        c.setLineDash([sw * 0.29, sw * 0.38]);
        line(c, a, b, "#17092388", sw);
      }
      c.restore();
    }
    for (let fret = 1; fret <= 25; fret++) {
      const x = fret - 0.5, a = P(x, top + gap * 0.42, 0), b = P(x, -gap * 0.45, 0);
      if (Math.max(a.x, b.x) < -10 || Math.min(a.x, b.x) > width + 10) continue;
      const w = clamp6(pitch2 * 0.073, 2.5, 14);
      const lit = x >= front.left - 0.1 && x <= front.right + 0.1;
      line(c, a, b, "#06050a", w);
      const inset = (pt) => ({ x: pt.x + w * 0.17, y: pt.y });
      line(c, inset(a), inset(b), gradient(c, a.x, a.y, b.x, b.y, lit ? "#ffc26a" : "#ad895b", "#251a16", "#08070b", "#2f211d", "#988265"), w * 0.48);
      line(c, a, b, lit ? "#e29c596e" : "#91795f50", Math.max(0.65, w * 0.12));
      path(c, [{ x: a.x - w * 0.54, y: a.y }, { x: a.x + w * 0.54, y: a.y }, { x: a.x, y: a.y + w * 1.26 }], lit ? "#fbc475" : "#89684c");
      if (fret > 24) break;
      const p = P(fret, ...fretRow(gap));
      const focused = fret >= front.left && fret < front.right;
      if (focused || dots.includes(fret) || fret === 1 || fret === capo) {
        if (focused) glow(c, p.x, p.y, size * 1.2, size * 0.78, "#f5992126");
        label2(c, String(fret), p.x, p.y, focused ? size : size * 0.86, fret === capo ? "#ffde9c" : focused ? "#ffc14e" : "#4e9c9e");
      }
    }
    const rails = (position2, opacity) => {
      c.globalAlpha = opacity;
      for (const x of [position2.left, position2.right]) {
        const a = P(x, top + gap * 0.55, 0), b = P(x, -gap * 0.55, 0);
        const w = clamp6(pitch2 * 0.043, 1.5, 9);
        for (const [factor, color] of [[5, "#ff42651c"], [3, "#fa594632"], [1.9, "#ff943d6b"], [1.3, "#ff9348"], [0.62, "#fffce3"]])
          line(c, a, b, gradient(c, a.x, a.y, b.x, b.y, "#fff7e000", color, color, color, "#fff7e000"), w * factor);
      }
    };
    rails(front, 1 - (front.mix || 0));
    if (front.mix) rails(front.other, front.mix);
    c.restore();
  }

  // src/fret-feedback.js
  function playFeedback(c, view, focus, colors, feedback, reduced = false) {
    if (!feedback?.effects.length) return;
    const { gap, project: P } = view;
    for (const { n, result, at, duration } of feedback.effects) {
      const u = (feedback.now - at) / duration;
      if (u < 0 || u >= 1) continue;
      const hit = result === "hit";
      const f = n.fret ? null : focusAt(focus, n.time);
      const x = n.fret || (f.left + f.right) / 2;
      const y = (5 - n.string) * gap + (hit ? tailPoint(n, 0, gap).y : 0);
      const p = P(x, y, 0), q = P(x + 1, y, 0);
      const h = Math.abs(P(x, y + gap, 0).y - p.y);
      const pitch2 = q.x - p.x, ink = colors[n.string];
      c.save();
      c.translate(p.x, p.y);
      c.rotate(Math.atan2(q.y - p.y, q.x - p.x));
      c.lineCap = "round";
      if (hit) {
        const a = 1 - (1 - u) ** 3, r = clamp6(Math.min(h * 0.38, pitch2 * 0.21), 4, 19);
        c.globalAlpha = (1 - u) ** 1.5;
        glow(c, 0, 0, r * 2.25, r * 1.85, ink + "ad");
        c.strokeStyle = "#fcffed";
        c.lineWidth = Math.max(1.3, r * 0.2);
        c.beginPath();
        c.arc(0, 0, r * (reduced ? 0.76 : 0.28 + a * 0.96), 0, Math.PI * 2);
        c.stroke();
        if (!reduced) {
          for (let i = 0; i < 6; i++) {
            const t = i * Math.PI / 3 + 0.12, dx = Math.cos(t) * r, dy = Math.sin(t) * r;
            const k = 0.55 + 1.15 * a;
            line(c, { x: dx * k, y: dy * k }, { x: dx * (k + 0.38), y: dy * (k + 0.38) }, "#fff9d6", Math.max(1.5, r * 0.19));
          }
        }
      } else {
        const size = Math.round(clamp6(Math.min(h * 0.58, pitch2 * 0.34), 11, 26));
        const width = Math.max(22, pitch2 * 0.9);
        const t = clamp6((1 - u) * 2, 0, 1), fade2 = t * t * (3 - 2 * t);
        c.font = "700 " + size + "px Arial, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.lineJoin = "round";
        c.globalAlpha = 0.94 * fade2;
        c.lineWidth = Math.max(2.5, size * 0.2);
        c.strokeStyle = "#0b0814";
        c.strokeText(result, 0, 0, width);
        c.globalAlpha = 0.8 * fade2;
        c.fillStyle = ink;
        c.fillText(result, 0, 0, width);
      }
      c.restore();
    }
  }
  function drawCapo(c, view, capo) {
    if (!(capo > 0 && capo <= 24)) return;
    const { gap, top, project: P, width } = view;
    const x = capo + 0.24;
    const a = P(x, top + gap * 0.32, 0), b = P(x, -gap * 0.32, 0);
    const w = clamp6((P(x + 1, 0, 0).x - b.x) * 0.235, 6, 31), h = Math.hypot(b.y - a.y, b.x - a.x);
    if (a.x < -w || a.x > width + w) return;
    c.save();
    c.translate(a.x, a.y);
    c.rotate(-Math.atan2(b.x - a.x, b.y - a.y));
    const bar = (x2, y, width2, height, r, fill, stroke) => {
      c.beginPath();
      c.roundRect(x2, y, width2, height, r);
      c.fillStyle = fill;
      c.fill();
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = Math.max(1, w * 0.065);
        c.stroke();
      }
    };
    c.shadowColor = "#000b";
    c.shadowBlur = w * 0.52;
    c.shadowOffsetX = -w * 0.16;
    c.shadowOffsetY = w * 0.18;
    bar(-w * 0.68, 0, 1.36 * w, h, 0.27 * w, "#161720", "#06080c");
    c.shadowColor = "transparent";
    c.shadowOffsetX = c.shadowOffsetY = 0;
    const steel = gradient(c, -w * 0.54, 0, w * 0.52, 0, "#656675", "#d6e5e9", "#fcfeef", "#a7bbc4", "#72828f", "#263540");
    bar(-w * 0.54, -w * 0.12, 1.08 * w, h + w * 0.24, 0.26 * w, steel, "#12141f");
    bar(-w * 0.16, w * 0.5, w * 0.27, Math.max(2, h - w), w * 0.1, "#536471a8");
    for (const y of [0, h]) {
      bar(-w * 0.67, y - w * 0.29, w * 1.34, w * 0.65, w * 0.19, "#30404b", "#0a1014");
      bar(-w * 0.52, y - w * 0.18, w * 1.04, w * 0.22, w * 0.08, "#ffcf76");
    }
    c.beginPath();
    c.arc(0, 0, w * 0.34, 0, Math.PI * 2);
    c.fillStyle = steel;
    c.fill();
    c.lineWidth = 1.4;
    c.strokeStyle = "#101819";
    c.stroke();
    line(c, { x: -w * 0.13, y: 0.12 * w }, { x: w * 0.13, y: -w * 0.12 }, "#243342", w * 0.105);
    c.restore();
  }

  // src/road.js
  function road(c, view, song, focus) {
    const { project: P, time, speed, horizon, trackY, width } = view;
    const front = focusAt(focus, time);
    const point = (x, t) => P(x, trackY, -(t - time) * speed);
    const far = time + horizon;
    const end = point(front.left, far), near = point(front.left, time);
    const y = end.y, h = near.y - y;
    c.save();
    for (let f = 0.5; f <= 24.5; f++) {
      const a = point(f, time), b = point(f, far);
      if (Math.max(a.x, b.x) < 0 || Math.min(a.x, b.x) > width) continue;
      line(c, a, b, gradient(c, a.x, a.y, b.x, b.y, "#419eac33", "#58c5d144", "#669dab08"), clamp6(width * 1e-3, 1, 2.5));
    }
    const sections = [[{ t: time, ...front }]];
    const times = [far], cuts = /* @__PURE__ */ new Map();
    for (let i = Math.max(indexAt(focus, time), 0); i < focus.length && focus[i].time < far; i++) {
      const f = focus[i], next = focus[i + 1];
      if (f.time > time) times.push(f.time);
      if (f.lastTime > time && f.lastTime < far) times.push(f.lastTime);
      if (!next) break;
      const lift = handLift(f, next);
      if (lift !== null) {
        if (lift > time && lift < far) {
          times.push(lift);
          cuts.set(lift, [f, next]);
        }
      } else {
        const span = Math.min(0.75, (next.time - f.lastTime) * 0.9);
        for (let j = 0; j < 12; j++) {
          const t = next.time - span * (1 - j / 12);
          if (t > time && t < far) times.push(t);
        }
      }
    }
    times.sort((a, b) => a - b);
    for (const t of times) {
      if (cuts.has(t)) {
        const [a, b] = cuts.get(t);
        sections.at(-1).push({ t, left: a.left, right: a.right });
        sections.push([{ t, left: b.left, right: b.right }]);
      } else sections.at(-1).push({ t, ...focusAt(focus, t) });
    }
    const vp = point(0, time + 1e7);
    const angle = (p) => Math.atan2(p.y - vp.y, p.x - vp.x);
    const pools = /* @__PURE__ */ new Map();
    function pool(f, a, b) {
      if (pools.has(f)) return pools.get(f);
      let color = "#104269";
      if (c.createConicGradient) {
        const start = angle(b), range = angle(a) - start;
        color = c.createConicGradient(start - range * 0.1, vp.x, vp.y);
        for (const [position2, tint] of [[0, "#0a233e"], [0.16, "#0d3457"], [0.5, "#185584"], [0.84, "#0d3457"], [1, "#0a233e"]])
          color.addColorStop((position2 + 0.1) * range / (2 * Math.PI), tint);
      }
      pools.set(f, color);
      return color;
    }
    for (const samples of sections) {
      const lane = (a, b, fill) => {
        const sideA = samples.map((f) => point(a(f), f.t));
        const sideB = samples.map((f) => point(b(f), f.t)).reverse();
        path(c, sideA.concat(sideB), fill);
      };
      for (const side of [-1, 1]) {
        const offset = (f) => side < 0 ? f.left : f.right;
        for (let j = 0; j < 3; j++) {
          const edge = (f) => clamp6(offset(f) + side * (j + 1), 0.5, 24.5);
          lane((f) => clamp6(offset(f) + side * j, 0.5, 24.5), edge, ["#03233776", "#0922355e", "#09192942"][j]);
          path(c, samples.map((f) => point(edge(f), f.t)), null, ["#419eac77", "#3f919c55", "#337e8933"][j], clamp6(width * 98e-5, 0.65, 1.8));
        }
      }
      const left = samples.map((f) => point(f.left, f.t)), right = samples.map((f) => point(f.right, f.t));
      c.save();
      path(c, left.concat([...right].reverse()), gradient(c, 0, y, 0, y + h, "#0c1c3299", "#04152df5", "#050d1d"));
      c.clip();
      const lo = Math.max(0.5, Math.floor(Math.min(...samples.map((s) => s.left)) - 0.5) + 0.5);
      const hi = Math.min(24.5, Math.ceil(Math.max(...samples.map((s) => s.right)) - 0.5) + 0.5);
      for (let f = lo; f < hi; f++) {
        const a = point(f, time), b = point(f + 1, time), u = point(f, far), v = point(f + 1, far);
        path(c, [a, b, v, u], pool(f, a, b));
        const bright = gradient(c, a.x, a.y, u.x, u.y, "#0586af4a", "#20d5ffc9", "#35e1ffbe", "#25cbe444");
        line(c, a, u, "#14acce22", clamp6(width * 5e-3, 2, 8));
        line(c, a, u, bright, clamp6(width * 14e-4, 1, 2.3));
      }
      c.fillStyle = gradient(c, 0, y, 0, y + h, "#06102085", "#1438540b", "#080d1b42");
      c.fillRect(0, 0, width, view.height);
      c.restore();
      for (const edge of [left, right]) {
        path(c, edge, null, "#00d4ff2e", clamp6(width * 45e-4, 2, 8));
        path(c, edge, null, gradient(c, 0, y, 0, y + h, "#76eaf73b", "#39edffed", "#0be6fff8", "#07647f77"), clamp6(width * 18e-4, 1.1, 3));
      }
      for (const j of [0, samples.length - 1]) {
        if (samples[j].t !== time && samples[j].t !== far)
          line(c, left[j], right[j], "#69deee79", clamp6(width * 13e-4, 1, 2.2));
      }
    }
    for (let i = Math.max(0, indexAt(song.beats, time)); i < song.beats.length; i++) {
      const b = song.beats[i];
      if (b.time < time) continue;
      if (b.time > far) break;
      const f = focusAt(focus, b.time), a = point(f.left, b.time), d = point(f.right, b.time);
      const weight = clamp6((d.x - a.x) * 7e-3, 0.75, 5);
      line(c, a, d, b.beat === 0 ? "#96e1f450" : "#6ab3cb38", weight * (b.beat === 0 ? 1.25 : 0.6));
    }
    c.restore();
    return front;
  }

  // src/notes-art.js
  var glyphs = ["palmMute", "fretMute", "harmonic", "pinch", "tap", "slap", "pop", "hammer", "pull"];
  function glyph(c, n, t, w, h, color) {
    const marks = glyphs.filter((k) => t[k]);
    const size = Math.min(w * 1.3 / Math.max(1, marks.length), h * 1.68);
    for (let i = 0; i < marks.length; i++) {
      c.save();
      c.translate((i - (marks.length - 1) * 0.5) * size * 0.83 - size * 0.5, -size * 0.5);
      c.scale(size / 100, size / 100);
      drawTechnique(c, marks[i], color);
      c.restore();
    }
    if (n.bend > 0) {
      const direction = n.string < 2 ? 1 : -1;
      const count = Math.min(3, Math.ceil(n.bend));
      for (let j = 0; j < count; j++) {
        const y = direction * (0.57 + j * 0.34) * h;
        const points = [{ x: -h * 0.36, y }, { x: 0, y: y + direction * h * 0.2 }, { x: h * 0.36, y }];
        path(c, points, null, "#170b1a", Math.max(2, h * 0.23));
        path(c, points, null, color, Math.max(1, h * 0.115));
      }
    }
  }
  function face(c, item, receiver = false) {
    const { n, p, w, h, color, hit, alpha, angle, tech } = item;
    c.save();
    c.translate(p.x, p.y);
    c.rotate(angle);
    c.globalAlpha *= alpha;
    const open = n.fret === 0;
    if (receiver || hit || tech.accent) {
      glow(c, 0, 0, w * 0.89, h * 1.5, hit ? "#fffdeeaa" : color + (receiver ? "88" : "4e"));
    }
    if (open) {
      const v = h / 2, k = Math.min(w * 0.08, h * 1.5);
      const shape = [{ x: -w / 2, y: 0 }, { x: -w / 2 + k, y: -v }, { x: w / 2 - k, y: -v }, { x: w / 2, y: 0 }, { x: w / 2 - k, y: v }, { x: -w / 2 + k, y: v }];
      path(c, shape, gradient(c, 0, -v, 0, v, color, "#070411", color), tech.accent ? "#fff" : color, Math.max(0.8, h * 0.17));
      if (receiver) line(c, { x: -w / 2, y: 0 }, { x: w / 2, y: 0 }, color, 1);
    } else {
      const x = -w / 2, y = -h / 2, edge = Math.max(0.9, h * 0.15);
      if (tech.accent || hit) {
        c.lineWidth = Math.max(1, h * 0.09);
        c.strokeStyle = "#fffaff";
        c.strokeRect(x - edge, y - edge, w + edge * 2, h + edge * 2);
      }
      if (!receiver) {
        c.fillStyle = gradient(c, 0, y, 0, -y, "#080815", color + "a0", "#070613");
        c.fillRect(x, y, w, h);
      }
      c.strokeStyle = "#0d0714";
      c.lineWidth = edge * 1.8;
      c.strokeRect(x, y, w, h);
      c.strokeStyle = gradient(c, 0, y, 0, -y, color, "#ffffff", color);
      c.lineWidth = edge;
      c.strokeRect(x, y, w, h);
      c.strokeStyle = color;
      c.lineWidth = Math.max(0.9, edge * 0.72);
      c.strokeRect(x, y, w, h);
      if (h > 8) {
        c.strokeStyle = color + "94";
        c.lineWidth = edge * 0.48;
        c.strokeRect(x + edge, y + edge, w - edge * 2, h - edge * 2);
        line(c, { x: x + edge, y: y + edge * 0.48 }, { x: -x - edge, y: y + edge * 0.48 }, "#ffffff80", edge * 0.34);
      }
      if (receiver) {
        for (const s of [-1, 1]) {
          for (const v of [-1, 1]) {
            path(c, [{ x: s * w * 0.29, y: v * h * 0.5 }, { x: s * w * 0.5, y: v * h * 0.5 }, { x: s * w * 0.5, y: v * h * 0.14 }], null, color, edge * 1.2);
          }
        }
        if (n.slide > 0 || n.slideUnpitchTo > 0) {
          const side = (n.slide > 0 ? n.slide : n.slideUnpitchTo) > n.fret ? 1 : -1;
          const dx = side * (w * 0.5 + h * 0.24);
          path(c, [{ x: dx, y: -h * 0.35 }, { x: dx + side * h * 0.2, y: 0 }, { x: dx, y: h * 0.35 }], null, color, Math.max(1.2, h * 0.13));
        }
      }
    }
    if (!receiver) glyph(c, n, tech, w, open ? Math.max(8, h * 3) : h, color);
    else if (n.bend > 0) glyph(c, n, {}, w, h, color);
    c.restore();
  }
  function drawTail(c, view, item) {
    const { n, color, center, span, tech } = item;
    const { project: P, time, horizon, gap, speed } = view;
    const age = Math.max(0, time - n.time), end = Math.min(n.sustain, time + horizon - n.time);
    if (!(end > age + 1e-3) || n.chordRepeat) return;
    const steps = clamp6(Math.ceil((end - age) * (tech.tremolo ? 96 : tech.vibrato ? 72 : 28)), 5, 320);
    const l = [], r = [], open = n.fret === 0;
    const bend = n.bend > 0, guide = bend ? [] : null, curve = bend ? [] : null;
    const points = bend ? n.bends : null;
    let knot = 0, peak = 0, lift = 0, peakTime = age;
    while (points && knot < points.length && points[knot].time - n.time <= age) knot++;
    for (let i = 0; i <= steps; ) {
      let t = age + (end - age) * i / steps;
      if (points && knot < points.length && points[knot].time - n.time < t) t = points[knot++].time - n.time;
      else i++;
      const tail = tailPoint(n, t, gap);
      const z = -(n.time + t - time) * speed;
      const w = (open ? span * 0.478 : 0.103) * tail.taper, y = (5 - n.string) * gap + tail.y;
      const x = (open ? center : n.fret) + tail.x;
      l.push(P(x - w, y, z));
      r.push(P(x + w, y, z));
      if (bend) {
        guide.push(P(x, (5 - n.string) * gap, z));
        curve.push(P(x, y, z));
        if (Math.abs(tail.y) > lift) {
          lift = Math.abs(tail.y);
          peak = curve.length - 1;
          peakTime = t;
        }
      }
    }
    const width = clamp6((r[0].x - l[0].x) * (open ? 4e-3 : 0.12), 0.72, 3.2);
    c.save();
    c.globalAlpha = item.alpha;
    const endFade = clamp6((n.time + end - time) / horizon, 0, 1);
    if (bend) {
      const fade2 = endFade > 0.98;
      const shade = gradient(c, l[0].x, l[0].y, l.at(-1).x, l.at(-1).y, color + "46", color + "36", color + (fade2 ? "00" : "30"));
      path(c, curve.concat([...guide].reverse()), shade);
      path(c, guide, null, gradient(c, l[0].x, l[0].y, l.at(-1).x, l.at(-1).y, color + "92", color + "80", color + (fade2 ? "00" : "72")), Math.max(1, width * 0.55));
    }
    const tint = gradient(c, l[0].x, l[0].y, l.at(-1).x, l.at(-1).y, color + (open ? "32" : bend ? "da" : "a0"), color + (open ? "19" : bend ? "b8" : "78"), color + (endFade > 0.98 ? "00" : open ? "23" : bend ? "a8" : "64"));
    path(c, l.concat([...r].reverse()), tint);
    for (const edge of [l, r]) {
      const fade2 = (opacity) => endFade > 0.98 ? gradient(
        c,
        edge[0].x,
        edge[0].y,
        edge.at(-1).x,
        edge.at(-1).y,
        color + opacity,
        color + opacity,
        color + "00"
      ) : color + opacity;
      path(c, edge, null, fade2("42"), width * 2.5);
      path(c, edge, null, fade2(open ? "88" : "ef"), width);
    }
    if (bend) {
      const a = guide[peak], b = curve[peak], diff = b.y - a.y;
      if (Math.abs(diff) > 7 && !open) {
        const dir = Math.sign(diff), s = clamp6(Math.abs(diff) * 0.21, 2.5, 6);
        const x = b.x + (r[peak].x - l[peak].x) * 0.5 + s * 1.55;
        const arrow = [{ x, y: a.y }, { x, y: b.y }, { x: x - s, y: b.y - dir * s * 1.35 }, { x, y: b.y }, { x: x + s, y: b.y - dir * s * 1.35 }];
        c.globalAlpha *= clamp6((horizon - (n.time + peakTime - time)) / (0.16 * horizon), 0, 1);
        path(c, arrow, null, "#091424da", s * 0.48 + 2);
        path(c, arrow, null, color, s * 0.48);
      }
    }
    c.restore();
  }
  function chordPanel(c, view, f, z, repeat, t, arpeggio = false) {
    const { project: P, gap, top } = view;
    const high = repeat ? gap * 1.21 : top + gap * 0.45, low = -gap * 0.31;
    const a = P(f.left, high, z), b = P(f.right, high, z), d = P(f.left, low, z), e = P(f.right, low, z);
    const color = arpeggio ? "#b597ff" : "#14f5f4", size = clamp6((b.x - a.x) * 9e-3, 1, 5);
    const outline = [a, b, e, d, a];
    c.save();
    const leveled = gradient(c, 0, a.y, 0, d.y, color + "20", arpeggio ? "#20153748" : "#05161d50", color + "15");
    path(c, outline, leveled, color + "68", size * 0.62);
    for (const [p, q] of [[a, d], [b, e]]) {
      line(c, p, q, color + "23", size * 3.7);
      line(c, p, q, gradient(c, p.x, p.y, q.x, q.y, color + "50", color + "96", color + "ed"), size);
    }
    for (const [p, q] of [[a, b], [d, e]]) {
      line(c, p, q, gradient(c, p.x, p.y, q.x, q.y, color + "a8", color + "2b", color + "a8"), size);
    }
    if (t?.accent) path(c, outline, null, "#ffffffcc", size * 0.75);
    if (repeat && (t.palmMute || t.fretMute)) {
      const stroke = t.fretMute ? "#f2fffc" : "#288d98";
      for (const [p, q] of [[a, e], [b, d]]) {
        line(c, p, q, "#00161c", size * 1.35);
        line(c, p, q, stroke, Math.max(1, size * 0.7));
      }
    }
    c.restore();
    return { a, b, d, e };
  }

  // src/highway.js
  var STRING_COLORS = ["#ff243d", "#ffe62e", "#139eff", "#ff861b", "#54f427", "#ce34ff"];
  function projection(camera, width, height) {
    const m = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
    return (x, y, z) => {
      const d = 1 / (m[3] * x + m[7] * y + m[11] * z + m[15]);
      return {
        x: width * 0.5 * (1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) * d),
        y: height * 0.5 * (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) * d)
      };
    };
  }
  function noteItem(n, index, view, focus, resolved) {
    const { project: P, time, speed, horizon, gap } = view;
    const f = focusAt(focus, n.time), center = (f.left + f.right) / 2, span = f.right - f.left;
    const dt = n.time - time, z = -Math.max(0, dt) * speed;
    const x = n.fret || center, tech = n.tech || techniques(n);
    const y = (5 - n.string) * gap + tailPoint(n, 0, gap).y;
    const p = P(x, y, z), right = P(x + 0.5, y, z), step = 2 * (right.x - p.x);
    const w = n.fret ? Math.max(5, step * 0.61) : step * (span - 0.13);
    const h = n.fret ? clamp6(w * 0.47, 3, Math.max(4, (p.y - P(x, y + gap, z).y) * 0.81)) : clamp6(step * 0.046, 1.45, 8);
    const angle = Math.atan2(right.y - p.y, right.x - p.x);
    const alpha = clamp6((horizon - dt) / (0.16 * horizon), 0, 1);
    const done = resolved.has(n.originalIndex ?? index);
    return {
      n,
      index,
      dt,
      p,
      x,
      y,
      z,
      step,
      w,
      h,
      angle,
      alpha,
      center,
      span,
      f,
      tech,
      done,
      color: STRING_COLORS[n.string],
      head: !done && dt >= -0.04 && !n.chordRepeat && !tech.linked
    };
  }
  function drawHand(c, view, shape, focus) {
    const { time, speed, horizon, trackY, project: P, gap } = view;
    const start = Math.max(time, shape.time), end = Math.min(time + horizon, shape.end);
    const f = focusAt(focus, shape.time), z = -(start - time) * speed;
    const color = shape.arpeggio ? "#9686fc" : "#29e7ee";
    c.save();
    c.globalAlpha = clamp6((end - start) * 7, 0.12, 1);
    const farZ = -(end - time) * speed;
    if (!shape.arpeggio && end > start) {
      const a = P(f.left, trackY, z), b = P(f.right, trackY, z);
      const d = P(f.left, trackY, farZ), e = P(f.right, trackY, farZ);
      path(c, [a, b, e, d], gradient(c, a.x, a.y, d.x, d.y, "#38dfff55", "#1daaff45", "#44e5ff50"));
      line(c, d, e, "#73eaff96", clamp6((e.x - d.x) * 6e-3, 1, 2.5));
    }
    for (const x of [f.left, f.right]) {
      const a = P(x, trackY, z), b = P(x, trackY, farZ);
      const w = clamp6((P(x + 1, trackY, z).x - a.x) * 0.064, 1, 9);
      line(c, a, b, color + "38", w * 2.25);
      line(c, a, b, color + "ae", w * 0.74);
    }
    if (shape.arpeggio) {
      chordPanel(c, view, f, z, false, null, true);
      shape.frets.forEach((fret, i) => {
        if (fret < 0) return;
        const x = fret || (f.left + f.right) * 0.5, y = (5 - i) * gap;
        const p = P(x, y, z), w = (P(x + 1, y, z).x - p.x) * (fret ? 0.31 : (f.right - f.left) * 0.48);
        const h = (p.y - P(x, y + gap, z).y) * 0.29;
        for (const side of [-1, 1]) {
          const dx = p.x + w * side;
          path(c, [{ x: dx - side * h * 0.72, y: p.y - h }, { x: dx, y: p.y - h }, { x: dx, y: p.y + h }, { x: dx - side * h * 0.72, y: p.y + h }], null, STRING_COLORS[i] + "c9", Math.max(0.9, h * 0.18));
        }
      });
    }
    c.restore();
  }
  function stems(c, view, items) {
    const { project: P, trackY } = view;
    for (const { n, x, p, z, step, color, alpha, head, f } of items) {
      if (!head) continue;
      c.save();
      c.globalAlpha = alpha;
      const targets = n.fret ? [x] : [f.left, f.right];
      for (const foot of targets) {
        const b = P(foot, trackY, z);
        const a = n.fret ? p : P(foot, (5 - n.string) * view.gap, z);
        const k = clamp6(step * 0.022, 0.65, 3);
        if (!n.chord) {
          line(c, a, b, gradient(c, a.x, a.y, b.x, b.y, color + "12", color + "59", color + "af"), k);
          line(c, a, b, color + "22", k * 3);
        }
        const pad = n.fret ? step * 0.43 : step * 0.075;
        line(c, { x: b.x - pad, y: b.y }, { x: b.x + pad, y: b.y }, n.fret ? "#66bed458" : color + "ac", k * 2.4);
      }
      c.restore();
    }
  }
  function fretNumbers(c, view, items, cues) {
    const { project: P, top, gap, trackY } = view;
    const spacing = P(1, top - gap, 0).y - P(1, top, 0).y;
    c.save();
    for (const item of items) {
      const { n, index, x, dt, alpha, head } = item;
      if (!head || !cues[index] || dt <= 0) continue;
      const q = fretCuePosition(view, item), size = q.size;
      const neckY = P(x, top, 0).y;
      const roadY = P(x, trackY, item.z).y;
      const t = clamp6((neckY + spacing * 0.38 - roadY) / Math.max(spacing * 1.45, size * 1.4), 0, 1);
      if (t === 0) continue;
      c.globalAlpha = alpha * t * t * (3 - 2 * t);
      label2(c, String(n.fret), q.x, q.y, size, "#ffbe49");
    }
    c.restore();
  }
  function annotate(c, view, items) {
    const { width, height, project: P, trackY, horizon, gap } = view;
    const occupied = [], chordTimes = /* @__PURE__ */ new Set();
    const names2 = [];
    for (const item of items) {
      if (!item.head || item.alpha < 0.1) continue;
      const { p, w, h } = item;
      occupied.push({ left: p.x - w / 2, right: p.x + w / 2, top: p.y - h * 0.55, bottom: p.y + h * 0.55 });
    }
    const topLimit = height * 0.198;
    function available(b) {
      return b.left > 1 && b.right < width - 1 && b.top >= topLimit && b.bottom < height * 0.94 && !occupied.some((r) => overlap(r, b, 2));
    }
    let lastName;
    for (const item of items) {
      const { n, p, f, z, step, dt, alpha, head } = item;
      if (!head || dt < 0 || alpha < 0.1) continue;
      if (n.chord && !chordTimes.has(n.time)) {
        chordTimes.add(n.time);
        if (n.chord !== lastName && n.chord !== "Chord") {
          const size = clamp6(step * 0.46, Math.min(14, width * 0.032), Math.min(38, width * 0.043));
          const text = n.chord;
          c.font = "900 " + Math.round(size) + "px Arial, sans-serif";
          const w = c.measureText(text).width;
          for (const side of [-1, 1]) {
            const q = P(side < 0 ? f.left : f.right, view.top + gap * 0.43, z);
            const left = side < 0 ? q.x - w - size * 0.48 : q.x + size * 0.48;
            const b = { left, right: left + w, top: q.y - size * 0.75, bottom: q.y + size * 0.45 };
            if (!available(b)) continue;
            occupied.push(b);
            names2.push({ text, left, y: q.y - size * 0.15, size, alpha });
            lastName = n.chord;
            break;
          }
        }
      } else if (!n.chord) lastName = null;
    }
    for (const { text, left, y, size, alpha } of names2) {
      c.globalAlpha = alpha;
      label2(c, text, left, y, size, "#fff6df", "left");
    }
    c.globalAlpha = 1;
  }
  function createHighway(canvas) {
    const c = canvas.getContext("2d", { alpha: false });
    const camera = new PerspectiveCamera(40, 1, 0.1, 200);
    const stage = createStage();
    const views = /* @__PURE__ */ new WeakMap();
    function prepare(a, data) {
      if (!views.has(a)) views.set(a, data || (a.originalChart ? practiceView(a, prepare(a.originalChart)) : prepareView(a)));
      return views.get(a);
    }
    let song, focus, plan, cues, maxSustain, mode = "song", dirty = true, lastTime, lastHits, lastRevision = 0, lastSignal;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const empty = /* @__PURE__ */ new Set();
    let activeEffects = false;
    function render(next, time, feedback = null, signal = null) {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!(width > 0 && height > 0)) return;
      const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(53e5 / (width * height)));
      const w = Math.round(width * ratio), h = Math.round(height * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        dirty = true;
      }
      if (song !== next) {
        song = next;
        ({ focus, plan, cues, maxSustain } = prepare(next));
        dirty = true;
      }
      const revision = signal?.revision ?? 0;
      const hits = feedback?.resolved ?? empty, serial = feedback?.serial ?? 0;
      if (!dirty && !activeEffects && !feedback?.effects.length && lastTime === time && lastHits === serial && lastSignal === signal && lastRevision === revision) return;
      activeEffects = !!feedback?.effects.length;
      dirty = true;
      camera.aspect = width / height;
      const framing = cameraAt(plan, time);
      const { gap, top } = positionHighwayCamera(camera, framing);
      const { speed, horizon } = noteSpacing(song, mode);
      const project = projection(camera, width, height);
      const view = { project, time, speed, horizon, trackY: -gap * 0.32, width, height, top, gap };
      c.setTransform(w / width, 0, 0, h / height, 0, 0);
      c.globalAlpha = 1;
      c.lineJoin = "round";
      c.lineCap = "butt";
      stage(c, width, height, signal);
      const front = road(c, view, song, focus);
      const items = [], active = /* @__PURE__ */ new Set(), targets = /* @__PURE__ */ new Map();
      const late = feedback?.late ?? 0.16;
      const notes = song.notes;
      for (let i = Math.max(0, indexAt(notes, time - maxSustain - late)); i < notes.length; i++) {
        const n = notes[i], dt = n.time - time;
        if (dt >= horizon) break;
        if (dt < -Math.max(0.04, late) && dt + (n.sustain || 0) <= 0) continue;
        const item = noteItem(n, i, view, focus, hits);
        items.push(item);
        if (item.done || n.chordRepeat || item.tech.linked) continue;
        if (dt >= -late && dt < 0.29) {
          const key = n.string + "-" + n.fret;
          if (!targets.has(key) || Math.abs(targets.get(key).dt) > Math.abs(dt)) targets.set(key, item);
          if (dt <= 0.065) active.add(n.string);
        }
      }
      for (const shape of song.handShapes || []) {
        if (shape.end < time) continue;
        if (shape.time > time + horizon) break;
        drawHand(c, view, shape, focus);
      }
      fretNumbers(c, view, items, cues);
      neck(c, view, front, STRING_COLORS, active, song.capo);
      drawCapo(c, view, song.capo);
      for (let end = items.length; end > 0; ) {
        let start = end - 1;
        while (start > 0 && items[start - 1].n.time === items[end - 1].n.time) start--;
        const group = items.slice(start, end), first = group[0];
        if (first.n.chord && first.dt >= 0 && group.some((item) => !item.done)) {
          c.save();
          c.globalAlpha = first.alpha;
          chordPanel(c, view, first.f, first.z, first.n.chordRepeat, first.tech);
          c.restore();
        }
        for (const item of group) if (!item.done || feedback?.held.has(item.n.originalIndex ?? item.index)) drawTail(c, view, item);
        stems(c, view, group);
        for (const item of group) if (item.head) face(c, item);
        end = start;
      }
      annotate(c, view, items);
      for (const item of targets.values()) {
        const { n, x, y, dt, hit, color, span } = item;
        const p = project(x, y, 0), right = project(x + 0.5, y, 0);
        const step = (right.x - p.x) * 2;
        const alpha = clamp6(1 - Math.abs(dt) / (dt < 0 ? late : 0.29), 0, 1);
        const size = n.fret ? step * 0.61 : step * (span - 0.13);
        const hh = n.fret ? clamp6(size * 0.47, 3, (p.y - project(x, y + gap, 0).y) * 0.81) : clamp6(step * 0.046, 1.45, 8);
        if (Math.abs(dt) < 0.065 || hit) glow(c, p.x, p.y, size * 0.86, hh * 1.6, hit ? "#fffadc9f" : color + "57");
        face(c, { ...item, p, w: size, h: hh, alpha }, true);
      }
      playFeedback(c, view, focus, STRING_COLORS, feedback, reduced.matches);
      lastSignal = signal;
      lastRevision = revision;
      lastHits = serial;
      lastTime = time;
      dirty = false;
    }
    return { render, prepare, setSpacing(value) {
      mode = value;
      dirty = true;
    } };
  }

  // src/app.js
  var speakerInput = createSpeakerInput();
  var $ = (id2) => document.getElementById(id2);
  var amps;
  var retainSongData = mountSongData();
  var syncSpacing = mountSpacing($, (value) => highway?.setSpacing(value));
  var standard = [40, 45, 50, 55, 59, 64];
  var ctx;
  var backingGain;
  var stream;
  var source;
  var splitter;
  var meter;
  var pre;
  var monitor;
  var master;
  var audioBuffer;
  var player;
  var playing = false;
  var started = 0;
  var position = 0;
  var arrangements = [];
  var arrangement;
  var busy = false;
  var connectionBusy = false;
  var connected = false;
  var demoNotes = Array.from({ length: 24 }, (_, i) => ({ time: 1 + i * 0.6, string: [0, 0, 1, 1, 2, 2, 3, 2][i % 8], fret: [0, 3, 0, 2, 0, 2, 0, 2][i % 8], sustain: 0.32 }));
  var demo = { name: "Lead \xB7 demo", title: "First light", artist: "An original warm-up \xB7 try the player before plugging in", duration: 17, tuning: [0, 0, 0, 0, 0, 0], capo: 0, notes: demoNotes, beats: Array.from({ length: 29 }, (_, i) => ({ time: i * 0.6, beat: i % 4, measure: Math.floor(i / 4) })), sections: [{ name: "Warm-up", time: 0 }], phrases: Array.from({ length: 6 }, (_, i) => ({ time: i ? 1 + i * 2.4 : 0, end: i === 5 ? 17 : 1 + (i + 1) * 2.4 })) };
  arrangements = [demo];
  arrangement = demo;
  function status(message, error = false) {
    $("songStatus").textContent = message;
    $("songStatus").classList.toggle("error", error);
  }
  var sounds;
  async function context(resume = true) {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 5e-3 });
      backingGain = ctx.createGain();
      backingGain.gain.value = +$("backingVolume").value;
      backingGain.connect(ctx.destination);
      sounds = tapeSounds(ctx, () => $("deckSounds")?.checked);
    }
    if (resume && ctx.state !== "running") await ctx.resume();
    return ctx;
  }
  var audition = createAudition(() => ctx, () => backingGain, (active, region) => {
    const button2 = $("preview");
    button2.setAttribute("aria-pressed", String(active));
    button2.querySelector("span").textContent = active ? "Stop preview" : "Preview";
    button2.querySelector("time").textContent = region ? Math.ceil(region.length) + "s" : "";
    button2.title = region?.embedded ? "Embedded song preview" : "Short excerpt from the current track";
  });
  var charts = /* @__PURE__ */ new WeakMap();
  var densityMemory = /* @__PURE__ */ new Map();
  var archiveId = "warmup";
  var chart;
  var score;
  var scoreLabel = "";
  var rate = 1;
  var desiredRate = 1;
  var speedUI;
  var speedVersion = 0;
  var stretch = stretchPlayer((node2) => {
    if (!playing || player !== node2) return;
    pause();
    rate = desiredRate = 1;
    speedUI.show(100, "Practice speed stopped. Playing at normal speed.");
    startPlayback();
  });
  function chartFor(song) {
    if (!charts.has(song)) {
      const key = archiveId + "-" + partId(song, arrangements);
      const result = practiceChart(song, densityMemory.get(key));
      result.key = key;
      charts.set(song, result);
    }
    return charts.get(song);
  }
  function chartEdited(active) {
    if (active !== chart) return;
    if (active.view === active.song) densityMemory.delete(active.key);
    else densityMemory.set(active.key, active.phrases.map((p) => p.kept));
    $("noteCount").textContent = active.visible.length.toLocaleString() + " attacks";
    score.reindex(clock2(), activeLoop($, arrangement.duration)?.b);
  }
  function updateScore() {
    if (!score) return;
    const { hits, late, misses, mastery, available } = score.stats();
    const stamp3 = [hits, late, misses, mastery, available, connected].join("/");
    if (stamp3 === scoreLabel) return;
    scoreLabel = stamp3;
    $("hitTotal").textContent = hits;
    $("missTotal").textContent = misses;
    $("practiceTally").hidden = !connected;
    const tally = hits + (hits === 1 ? " hit" : " hits") + " (" + late + " late), " + misses + (misses === 1 ? " miss" : " misses") + " this pass";
    $("practiceTally").setAttribute("aria-label", tally);
    $("practiceTally").title = tally + ". Late notes count as hits.";
    $("mastery").textContent = mastery + "%";
    $("masteryBadge").setAttribute("aria-label", "Mastery " + mastery + "% for this arrangement");
    $("masteryBadge").title = (available ? "Best per phrase in this arrangement." : "Browser storage unavailable. This session only.") + " Full notes at 100% speed earn full credit." + (connected ? "" : " Connect an input to score.");
  }
  function restartScore(t, options) {
    score?.reset(t, activeLoop($, arrangement.duration)?.b, options);
    updateScore();
  }
  function setBacking(buffer) {
    if (audioBuffer !== buffer) {
      speedVersion++;
      stretch.release();
      audioBuffer = buffer;
    }
  }
  async function prepareSpeed() {
    const version2 = ++speedVersion, buffer = audioBuffer;
    if (!buffer || desiredRate === 1) return true;
    try {
      if (!stretch.available(buffer)) {
        speedUI.show(Math.round(desiredRate * 100), "Preparing pitch-preserving playback\u2026");
        await stretch.prepare(ctx, buffer);
      }
      if (version2 !== speedVersion || buffer !== audioBuffer) return false;
      speedUI.show(Math.round(desiredRate * 100));
    } catch {
      if (version2 !== speedVersion || buffer !== audioBuffer) return false;
      desiredRate = 1;
      speedUI.show(100, "Could not load practice speed. Try Chrome or Edge and reload.");
      deck.notice("Practice speed unavailable. Using 100%.");
    }
    return true;
  }
  async function changeSpeed(value) {
    desiredRate = value / 100;
    if (!await prepareSpeed()) return;
    if (playing && rate !== desiredRate) {
      const now = ctx.currentTime;
      position = loopTime(atRate(position, started, now, rate), sourceLoop);
      started = now;
      rate = desiredRate;
      if (stretch.owns(player) && rate !== 1) stretch.schedule(now, position, rate, sourceLoop);
      else {
        stopSource();
        playing = false;
        startPlayback();
      }
    } else if (!playing) rate = desiredRate;
  }
  var countdown = countIn($("highwayView"), startPlayback);
  var hasPlayed = false;
  var sourceLoop = null;
  function clock2() {
    return playing ? loopTime(atRate(position, started, ctx.currentTime, rate), sourceLoop) : position;
  }
  function setSourceLoop(source2, range) {
    sourceLoop = range;
    if (stretch.owns(source2)) {
      stretch.schedule(started, position, rate, range);
      return;
    }
    if (range) {
      source2.loopStart = range.a;
      source2.loopEnd = range.b;
    }
    source2.loop = !!range;
  }
  function loopChanged() {
    const range = activeLoop($, arrangement.duration), now = clock2();
    score?.reindex(now, range?.b);
    if (range && (now < range.a || now >= range.b)) {
      seek(range.a);
      return;
    }
    if (!playing) return;
    position = now;
    started = ctx.currentTime;
    setSourceLoop(player, range);
  }
  for (const id2 of ["loop", "loopA", "loopB"]) $(id2).onchange = loopChanged;
  function stopSource() {
    if (player) {
      if (!stretch.owns(player)) player.onended = null;
      try {
        player.stop();
      } catch {
      }
      player.disconnect();
      player = null;
    }
  }
  function pause() {
    countdown.cancel();
    if (!playing) return;
    position = clock2();
    playing = false;
    score?.flush();
    stopSource();
    deck.playing(false);
  }
  function finished() {
    if (connected) score?.advance(arrangement.duration, rate, ctx.currentTime * 1e3, true);
    pause();
    position = 0;
    hasPlayed = false;
    deck.show();
  }
  function startPlayback() {
    if (playing || !audioBuffer) return;
    audition.stop();
    deck.hide();
    const range = activeLoop($, arrangement.duration);
    if (range) {
      if (position < range.a || position >= range.b) position = range.a;
    } else if (position >= arrangement.duration - 2e-3) position = 0;
    if (!hasPlayed && position === 0 && score?.last > 0) restartScore(0);
    rate = desiredRate !== 1 && stretch.available(audioBuffer) ? desiredRate : 1;
    started = ctx.currentTime;
    sourceLoop = range;
    if (rate !== 1) {
      player = stretch.start(backingGain, started, position, rate, range);
    } else {
      const next = ctx.createBufferSource();
      next.buffer = audioBuffer;
      next.connect(backingGain);
      setSourceLoop(next, range);
      next.onended = () => {
        if (player === next && playing) finished();
      };
      next.start(started, Math.min(position, audioBuffer.duration - 1e-3));
      player = next;
    }
    playing = true;
    hasPlayed = true;
    deck.playing(true);
  }
  function preview(t) {
    amps.resetPreview();
    position = Math.max(0, Math.min(arrangement.duration, t));
  }
  function seek(t) {
    const was = playing;
    pause();
    preview(t);
    restartScore(position);
    if (was && position < arrangement.duration) startPlayback();
  }
  function demoAudio() {
    const b = ctx.createBuffer(1, Math.ceil(demo.duration * ctx.sampleRate), ctx.sampleRate), out = b.getChannelData(0);
    for (const n of demo.notes) {
      const f = 440 * 2 ** ((standard[n.string] + n.fret - 69) / 12), start = Math.floor(n.time * ctx.sampleRate);
      for (let i = 0; i < ctx.sampleRate * 0.48; i++) {
        const t = i / ctx.sampleRate;
        out[start + i] += 0.23 * (1 - Math.exp(-t * 160)) * Math.exp(-t * 8) * (Math.sin(2 * Math.PI * f * t) + 0.28 * Math.sin(4 * Math.PI * f * t) + 0.1 * Math.sin(6 * Math.PI * f * t));
      }
    }
    return b;
  }
  function preparePart(a, view) {
    highway?.prepare(a, view);
    strip.prepare(a, amps.timeline(a));
  }
  function chooseArrangement(i, newSong = false) {
    const next = arrangements[i];
    if (!next || !newSong && arrangement === next) return;
    const reset = newSong || songKey(next) !== songKey(arrangement);
    if (reset) {
      strip.cancel();
      pause();
      position = 0;
      hasPlayed = false;
      $("loopA").value = 0;
      $("loopB").value = next.duration;
      $("loop").checked = false;
    }
    score?.flush();
    arrangement = next;
    chart = chartFor(next);
    score = chart.score ??= assess(chart, chart.key);
    restartScore(clock2());
    const capo = Number(next.capo);
    $("capoBadge").hidden = !(capo > 0);
    $("capoBadge").textContent = capo > 0 ? "Capo " + capo : "";
    $("capoBadge").title = capo > 0 ? "Place a capo behind fret " + capo : "";
    $("arrangement").value = String(i);
    $("songTitle").textContent = next.title;
    $("songArtist").textContent = next.artist;
    $("noteCount").textContent = chart.visible.length.toLocaleString() + " attacks";
    const tuning = next.tuning || [];
    $("tuningLabel").textContent = tuning.every((n) => n === 0) ? "STANDARD TUNING" : tuning.map((n) => (n > 0 ? "+" : "") + n).join(" / ");
    if (next.capo > 0) $("tuningLabel").textContent += " \xB7 CAPO " + next.capo;
    syncSpacing(next, authoredDensity(next.dynamicVisualDensity));
    amps.follow(arrangement, clock2());
  }
  async function togglePlayback() {
    if (busy || strip.scrubbing() || deck.loading()) return;
    strip.closeControls();
    speedUI.close();
    if (playing || countdown.active()) {
      deck.show();
      return;
    }
    try {
      await context();
      if (!audioBuffer && arrangement === demo) setBacking(demoAudio());
      if (!audioBuffer || playing || countdown.active() || busy || deck.loading() || strip.scrubbing()) return;
      if (!await prepareSpeed() || playing || countdown.active() || busy || deck.loading() || strip.scrubbing()) return;
      if (hasPlayed || position > 0) {
        audition.stop();
        deck.hide();
        countdown.begin();
      } else startPlayback();
    } catch (e) {
      status(e.message, true);
      deck.notice(e.message);
    }
  }
  $("play").onclick = togglePlayback;
  $("restart").onclick = () => {
    if (!busy && !deck.loading() && !strip.scrubbing()) seek(activeLoop($, arrangement.duration)?.a ?? 0);
  };
  $("arrangement").onchange = (e) => {
    if (!busy && !deck.loading()) chooseArrangement(+e.target.value);
  };
  function workerTask(url, data, { timeout = 6e4, awaitReady = false, onTape } = {}) {
    return new Promise((resolve, reject) => {
      const w = new Worker(assetURL(url));
      const finish = (fn, v) => {
        clearTimeout(timer);
        w.terminate();
        fn(v);
      };
      const timer = setTimeout(() => finish(reject, Error("Song processing took too long. Try a smaller song file.")), timeout);
      w.onerror = (e) => finish(reject, Error(e.message || "Song worker failed."));
      w.onmessage = (e) => {
        if (e.data.ready) {
          w.postMessage(data, [data]);
          return;
        }
        if (e.data.tape) {
          onTape?.(e.data.tape);
          return;
        }
        if (e.data.error) finish(reject, Error(e.data.error));
        else finish(resolve, e.data);
      };
      if (!awaitReady) w.postMessage(data);
    });
  }
  async function decodeAudio(wem) {
    const { wav } = await workerTask("decode-worker.js", wem.buffer, { timeout: 9e4, awaitReady: true });
    return ctx.decodeAudioData(wav);
  }
  async function loadFile(entry, flight) {
    const { file, key } = entry;
    if (file.size > 160 * 1024 * 1024) {
      status("Choose an individual song PSARC under 160 MB.", true);
      return;
    }
    strip.cancel();
    pause();
    busy = true;
    $("load").disabled = $("play").disabled = $("arrangement").disabled = true;
    status("Reading " + file.name + " locally\u2026");
    let open = true, restorePreview;
    try {
      const [{ song, views, archive }] = await Promise.all([
        workerTask("song-worker.js", { file, key, cover: entry.cover }, { onTape: flight.update }),
        context()
      ]);
      if (entry.needsCover) {
        entry.cover = song.cover;
        entry.needsCover = false;
      }
      status("Arrangements loaded. Decoding backing audio in your browser\u2026");
      const indices = song.arrangements.map((a, i) => i).filter((i) => !key || songKey(song.arrangements[i]) === key);
      if (!indices.length) throw Error("Song unavailable. Rescan the folder.");
      const preview2 = song.previewWem ? decodeAudio(song.previewWem).catch(() => null) : Promise.resolve(null);
      Promise.all([preview2, flight.finished]).then(([clip2]) => {
        if (!open || !clip2) return;
        restorePreview = audition.early(clip2);
        $("preview").disabled = false;
        $("loadedTape").textContent = song.arrangements[indices[0]].title;
      });
      const [decoded, clip, toneFile] = await Promise.all([
        decodeAudio(song.wem).catch(() => {
          throw Error("Could not play this backing track. Choose a different song PSARC.");
        }),
        preview2,
        openToneFile(entry, archive)
      ]);
      archiveId = archive;
      arrangements = indices.map((i) => song.arrangements[i]);
      setBacking(decoded);
      alignDurations(arrangements, audioBuffer.duration);
      retainSongData(file, song);
      amps.attach(arrangements, toneFile);
      $("arrangement").replaceChildren(...choiceLabels(arrangements).map((name, i) => new Option(name, i)));
      arrangements.forEach((a, i) => {
        preparePart(a, views[indices[i]]);
      });
      const part2 = defaultArrangement(arrangements, deck.preferredArrangement(), entry);
      chooseArrangement(part2, true);
      $("songBadge").textContent = "LOCAL SONG";
      if (!entry.key) Object.assign(entry, {
        cover: song.cover,
        album: arrangement.source.attributes.AlbumName,
        key: songKey(arrangement),
        asset: arrangement.source.attributes.SongAsset,
        title: arrangement.title,
        artist: arrangement.artist,
        duration: arrangement.duration,
        tuning: arrangementTuning(arrangement)
      });
      if (!restorePreview) audition.set(clip, audioBuffer, arrangement);
      status("Ready \xB7 " + arrangements.length + " arrangements \xB7 " + (song.warnings.join(" ") || "Song files stay on this device."));
      return { previewed: !!restorePreview };
    } catch (err) {
      restorePreview?.();
      status(err.message, true);
    } finally {
      open = false;
      busy = false;
      $("load").disabled = $("play").disabled = $("arrangement").disabled = false;
    }
  }
  async function refreshDevices() {
    const list = await navigator.mediaDevices.enumerateDevices(), selected = $("device").value;
    $("device").replaceChildren(new Option("System default", ""));
    list.filter((d) => d.kind === "audioinput").forEach((d, i) => $("device").add(new Option(d.label || "Input " + (i + 1), d.deviceId)));
    if ([...$("device").options].some((o) => o.value === selected)) $("device").value = selected;
  }
  function cleanupInput() {
    speakerInput.disconnect();
    monitor?.disconnect();
    monitor = null;
    connected = false;
    stream?.getTracks().forEach((t) => t.stop());
    [source, splitter, meter, pre, master].forEach((n) => {
      try {
        n?.disconnect();
      } catch {
      }
    });
    if (meter) {
      meter.port.onmessage = null;
      meter.port.postMessage({ dispose: true });
      meter.port.close();
    }
    stream = source = splitter = meter = pre = master = null;
    $("disconnect").disabled = true;
    $("inputBadge").textContent = "OFFLINE";
    $("inputBadge").classList.remove("accent");
    $("connect").textContent = "Connect guitar \u2197";
    $("note").textContent = "\u2014";
    $("frequency").textContent = "\u2014 Hz";
    $("cents").textContent = "Play one string at a time";
    $("meterFill").style.width = "0%";
    $("levelText").textContent = "\u2014 dB";
  }
  var workletLoaded = false;
  async function connect(auto = false) {
    if (connectionBusy) return;
    connectionBusy = true;
    $("connect").disabled = true;
    $("device").disabled = true;
    $("channel").disabled = true;
    cleanupInput();
    $("inputStatus").textContent = "Waiting for audio input permission\u2026";
    try {
      await context(false);
      if (!navigator.mediaDevices?.getUserMedia) throw Error("Audio input requires Chrome or Edge over HTTPS or localhost.");
      let device = $("device").value;
      if (auto) {
        await refreshDevices();
        let saved = "";
        try {
          saved = localStorage.getItem(storageKey("input")) || "";
        } catch {
        }
        const devices = await navigator.mediaDevices.enumerateDevices();
        const preferred = devices.find((d) => d.kind === "audioinput" && d.deviceId === saved) || devices.find((d) => d.kind === "audioinput" && /rocksmith|real.?tone/i.test(d.label)) || devices.find((d) => d.kind === "audioinput" && /evo/i.test(d.label));
        device = preferred?.deviceId || "";
        $("device").value = device;
      }
      stream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: device ? { exact: device } : void 0, channelCount: { ideal: 2 }, echoCancellation: false, noiseSuppression: false, autoGainControl: false, latency: { ideal: 0 }, sampleRate: { ideal: ctx.sampleRate } }, video: false });
      if (auto && !device) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const preferred = devices.find((d) => d.kind === "audioinput" && /rocksmith|real.?tone/i.test(d.label)) || devices.find((d) => d.kind === "audioinput" && /evo/i.test(d.label));
        if (preferred && preferred.deviceId !== stream.getAudioTracks()[0].getSettings().deviceId) {
          const next = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: { exact: preferred.deviceId }, channelCount: { ideal: 2 }, echoCancellation: false, noiseSuppression: false, autoGainControl: false, latency: { ideal: 0 } }, video: false });
          stream.getTracks().forEach((t) => t.stop());
          stream = next;
          device = preferred.deviceId;
        }
      }
      const track = stream.getAudioTracks()[0], settings = track.getSettings();
      try {
        localStorage.setItem(storageKey("input"), settings.deviceId || device);
      } catch {
      }
      if (!workletLoaded) {
        await Promise.all(["pitch-worklet.js", "rig-worklet.js"].map((file) => ctx.audioWorklet.addModule(assetURL(file))));
        workletLoaded = true;
      }
      source = ctx.createMediaStreamSource(stream);
      splitter = ctx.createChannelSplitter(2);
      pre = ctx.createGain();
      meter = new AudioWorkletNode(ctx, "guitar-meter", { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: "explicit" });
      master = ctx.createGain();
      master.gain.value = 0;
      source.connect(splitter);
      if (settings.channelCount === 1) $("channel").value = "0";
      splitter.connect(pre, +$("channel").value, 0);
      pre.connect(meter);
      speakerInput.connect(ctx, pre);
      monitor = monitorRoute(ctx, meter, master, amps);
      master.connect(ctx.destination);
      meter.port.onmessage = (e) => meterReading(e.data);
      connected = true;
      restartScore(clock2());
      applyEffects();
      ctx.resume().catch(() => {
      });
      ctx.onstatechange = () => {
        if (connected && ctx.state === "running") $("inputStatus").textContent = (stream?.getAudioTracks()[0]?.label || "Guitar") + " \xB7 Monitoring " + ($("monitor").checked ? "on" : "off") + ".";
      };
      track.onended = () => {
        cleanupInput();
        $("inputStatus").textContent = "The input disconnected. Reconnect the cable and try again.";
      };
      await refreshDevices();
      if (settings.deviceId) $("device").value = settings.deviceId;
      $("disconnect").disabled = false;
      $("inputBadge").textContent = "CONNECTED";
      $("inputBadge").classList.add("accent");
      $("connect").textContent = "Reconnect guitar \u2197";
      $("inputStatus").textContent = (track.label || "Audio input") + " \xB7 " + (settings.channelCount || "?") + " channel(s). " + (ctx.state === "running" ? "Play a string to check the meter." : "Click anywhere or press a key to enable audio.");
      $("latency").textContent = "Output estimate: " + Math.round(((ctx.baseLatency || 0) + (ctx.outputLatency || 0)) * 1e3) + " ms \xB7 " + Math.round(ctx.sampleRate / 1e3) + " kHz. " + (settings.latency ? "Input reports " + Math.round(settings.latency * 1e3) + " ms. " : "Input latency not reported. ") + "Browser shared audio; no exclusive/ASIO mode.";
    } catch (e) {
      cleanupInput();
      $("inputStatus").textContent = e.name === "NotAllowedError" ? "Microphone permission was denied. Allow it in the browser\u2019s site settings, then reconnect." : e.message;
    } finally {
      connectionBusy = false;
      $("connect").disabled = false;
      $("device").disabled = false;
      $("channel").disabled = false;
    }
  }
  $("connect").onclick = () => connect();
  $("disconnect").onclick = () => {
    cleanupInput();
    $("inputStatus").textContent = "Disconnected. Reconnect when you\u2019re ready.";
  };
  $("device").onchange = () => {
    if (connected) connect();
  };
  $("channel").onchange = () => {
    if (splitter && pre) {
      speakerInput.reset();
      restartScore(clock2());
      splitter.disconnect();
      splitter.connect(pre, +$("channel").value, 0);
    }
  };
  function applyEffects() {
    for (const id2 of ["drive", "tone", "echo", "delay", "output", "offset", "inputTrim"]) {
      const unit2 = id2 === "inputTrim" ? " dB" : ["delay", "offset"].includes(id2) ? " ms" : "%";
      $(id2 + "Value").textContent = $(id2).value + unit2;
    }
    monitor?.apply($);
  }
  function setBackingVolume() {
    const value = +$("backingVolume").value;
    $("backingVolumeValue").textContent = Math.round(value * 100) + "%";
    $("backingVolume").setAttribute("aria-valuetext", Math.round(value * 100) + "%");
    if (backingGain) backingGain.gain.setTargetAtTime(value, ctx.currentTime, 0.02);
  }
  function meterReading(frame) {
    const { rms, peak, hz, confidence } = frame;
    if (playing && connected) {
      const at = frame.time || ctx.currentTime;
      if (at >= started) {
        const time = atRate(position, started, at, rate);
        if (!sourceLoop || time < sourceLoop.b) score.hear(frame, time + rate * +$("offset").value / 1e3, rate, at * 1e3);
      }
    }
    const db = 20 * Math.log10(Math.max(rms, 1e-5));
    $("levelText").textContent = peak > 0.98 ? "CLIPPING" : Math.round(db) + " dB";
    $("meterFill").style.width = Math.max(0, Math.min(100, (db + 60) / 60 * 100)) + "%";
    if (hz > 0 && confidence > 0.8) {
      const midi = 69 + 12 * Math.log2(hz / 440), nearest = Math.round(midi), cents = (midi - nearest) * 100, last = ["C", "C\u266F", "D", "D\u266F", "E", "F", "F\u266F", "G", "G\u266F", "A", "A\u266F", "B"][(nearest % 12 + 12) % 12];
      $("note").textContent = last + String(Math.floor(nearest / 12) - 1);
      $("frequency").textContent = hz.toFixed(1) + " Hz";
      $("cents").textContent = Math.abs(cents) < 5 ? "In tune" : (cents > 0 ? "+" : "") + Math.round(cents) + " cents";
      $("needle").style.left = 50 + Math.max(-48, Math.min(48, cents)) + "%";
    } else {
      $("note").textContent = "\u2014";
      $("frequency").textContent = "\u2014 Hz";
      $("cents").textContent = rms > 3e-3 ? "Play a clear single note" : "Play one string at a time";
    }
  }
  var strip = mountPhraseStrip($, {
    pause,
    preview,
    seek,
    clock: clock2,
    loopChanged,
    start: startPlayback,
    chart: chartFor,
    edited: chartEdited,
    speedControls: (row) => {
      speedUI = mountSpeed(row, changeSpeed);
    },
    selectTone: (i) => {
      if (!playing && !deck.loading()) {
        deck.show();
        amps.choose(i);
      }
    },
    selectedTone: () => amps.selected(),
    duration: () => arrangement.duration,
    playing: () => playing,
    ready: () => !busy && !countdown.active() && !deck.loading() && arrangement.duration > 0
  });
  var highway;
  try {
    highway = createHighway($("tab"));
  } catch (e) {
    status("3D graphics could not start. Reload in Chrome or Edge. " + e.message, true);
  }
  function draw(frameTime = performance.now()) {
    requestAnimationFrame(draw);
    countdown.tick();
    let time = position;
    if (playing) {
      const now = ctx.currentTime;
      time = atRate(position, started, now, rate);
      if (sourceLoop && time >= sourceLoop.b) {
        time = loopTime(time, sourceLoop);
        if (connected) score.advance(sourceLoop.b, rate, now * 1e3, true);
        position = time;
        started = now;
        restartScore(sourceLoop.a, { wrap: true });
      } else if (time >= arrangement.duration) {
        finished();
        time = 0;
      }
    }
    syncSpacing(arrangement, authoredDensity(arrangement.dynamicVisualDensity));
    const events = amps.follow(arrangement, time);
    strip.draw(arrangement, time, events);
    if (!playing) {
      const label3 = time > 0.01 && time < arrangement.duration - 2e-3 ? "\u25B6 Resume" : "\u25B6 Play";
      const button2 = $("play").firstElementChild;
      if (button2.textContent !== label3) button2.textContent = label3;
      const left = audition.remaining();
      if (left > 0) {
        const counter = $("preview").querySelector("time"), text = Math.ceil(left) + "s";
        if (counter.textContent !== text) counter.textContent = text;
      }
    }
    const boardTime = time + rate * +$("offset").value / 1e3;
    const audioNow = (ctx?.currentTime || 0) * 1e3;
    if (playing && connected) score.advance(boardTime, rate, audioNow);
    updateScore();
    highway?.render(chart.view, boardTime, score.sample(audioNow, rate), speakerInput.sample(frameTime));
    const section = arrangement.sections[indexAt(arrangement.sections, time)];
    const title2 = (section?.name || "INTRO").replaceAll("_", " ").toUpperCase();
    if ($("sectionLabel").textContent !== title2) $("sectionLabel").textContent = title2;
  }
  $("expandHighway").onclick = () => {
    document.body.classList.toggle("highway-focus");
    $("expandHighway").textContent = document.body.classList.contains("highway-focus") ? "\u2199 Compact view" : "\u26F6 Expand highway";
  };
  for (const [button2, dialog] of [["help", "helpDialog"], ["about", "aboutDialog"]]) $(button2).onclick = () => $(dialog).showModal();
  document.querySelectorAll("dialog .close, .close-help").forEach((b) => b.onclick = () => b.closest("dialog").close());
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && countdown.active()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      deck.show();
      return;
    }
    if (e.code !== "Space" || e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
    if (e.target.closest("input:not([type=range]),textarea,[contenteditable=true],dialog") || document.querySelector("dialog[open]")) return;
    e.preventDefault();
    if (!e.repeat) togglePlayback();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && countdown.active()) deck.show();
  });
  window.addEventListener("pagehide", () => {
    score?.flush();
    audition.stop();
    cleanupInput();
    pause();
    ctx?.close();
  });
  $("arrangement").options[0].value = "0";
  function unlockAudio() {
    if (ctx?.state === "suspended") ctx.resume().catch(() => {
    });
  }
  window.addEventListener("pointerdown", unlockAudio);
  window.addEventListener("keydown", unlockAudio);
  var fullscreenButton = $("fullscreenHighway");
  var fullscreenPanel = document.querySelector(".player-panel");
  fullscreenButton.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await fullscreenPanel.requestFullscreen();
    } catch (error) {
      $("songStatus").textContent = "Fullscreen is unavailable here. Open the app in Edge or Chrome, or use Expand highway.";
    }
  };
  document.addEventListener("fullscreenchange", () => {
    const active = document.fullscreenElement === fullscreenPanel;
    fullscreenButton.textContent = active ? "Exit fullscreen" : "\u26F6 Fullscreen";
    fullscreenButton.setAttribute("aria-pressed", String(active));
  });
  mountNotationGuide();
  var deck = mountDeck($, {
    pause,
    counting: countdown.active,
    blocked: () => busy || strip.scrubbing(),
    onShow: () => amps?.reveal(),
    onHide: () => {
      amps?.resetPreview();
      strip.closeControls();
      speedUI?.close();
    },
    hover: () => sounds?.hover(),
    latch: () => sounds?.latch(),
    stopPreview: () => audition.stop(),
    startPreview: () => audition.play(),
    async audition() {
      if (playing || $("preview").disabled) return;
      await context();
      if (!deck.loading() && !audioBuffer && arrangement === demo) {
        setBacking(demoAudio());
        audition.set(null, audioBuffer, demo);
      }
      audition.toggle();
    },
    async load(s, flight) {
      if (s.file) return loadFile(s, flight);
      await context();
      $("showSongData").disabled = true;
      pause();
      archiveId = "warmup";
      arrangements = [demo];
      setBacking(demoAudio());
      $("arrangement").replaceChildren(new Option(demo.name, "0"));
      chooseArrangement(0, true);
      audition.set(null, audioBuffer, demo);
      $("songBadge").textContent = "DEMO RIFF";
      status("Ready \xB7 Warm-up");
      return { previewed: false };
    }
  });
  countdown.onCancel(() => deck.show());
  rememberAudio($);
  amps = mountAmps($, applyEffects, () => audition.stop());
  $("backingVolume").oninput = setBackingVolume;
  for (const id2 of ["output", "offset", "monitor"]) $(id2).oninput = applyEffects;
  setBackingVolume();
  chooseArrangement(0, true);
  applyEffects();
  connect(true);
  draw();
})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
