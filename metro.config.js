const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Ensure TypeScript source files are resolved properly
// (needed for some packages like react-native-gesture-handler v3.x)
config.resolver.sourceExts = [
  ...config.resolver.sourceExts,
  "ts",
  "tsx",
];

module.exports = withNativeWind(config, {
  input: "./src/styles/global.css",
});
