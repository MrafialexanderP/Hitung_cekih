module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
    ],
    // NativeWind v4 does not use a babel plugin —
    // styling is handled by metro.config.js (withNativeWind) instead.
  };
};
