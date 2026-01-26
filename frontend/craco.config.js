// craco.config.js
const path = require("path");

const webpackConfig = {
  eslint: {
    enable: false, // Disable ESLint during build
  },
  webpack: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
    configure: (webpackConfig) => {
      // Disable fork-ts-checker-webpack-plugin to avoid ajv issues
      webpackConfig.plugins = webpackConfig.plugins.filter(
        plugin => plugin.constructor.name !== 'ForkTsCheckerWebpackPlugin'
      );
      return webpackConfig;
    },
  },
};

module.exports = webpackConfig;
