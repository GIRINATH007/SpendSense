const nativewindBabel = require("react-native-css-interop/babel");

module.exports = function (api) {
  api.cache(true);

  const nativewindConfig = nativewindBabel();
  const nativewindPlugins = nativewindConfig.plugins
    .map((plugin) =>
      plugin === "react-native-worklets/plugin"
        ? require("react-native-worklets/plugin")
        : plugin
    );

  return {
    presets: [["babel-preset-expo", { jsxImportSource: "nativewind", worklets: false }]],
    // nativewindConfig already includes the Worklets/Reanimated transform.
    plugins: [...nativewindPlugins],
  };
};
