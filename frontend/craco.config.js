// craco.config.js
const path = require("path");

const webpackConfig = {
  webpack: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
    configure: (webpackConfig, { env }) => {
      // Remove ForkTsCheckerWebpackPlugin to avoid ajv compatibility issues
      if (env === 'production') {
        webpackConfig.plugins = webpackConfig.plugins.filter(
          plugin => {
            const name = plugin.constructor.name;
            return name !== 'ForkTsCheckerWebpackPlugin';
          }
        );
      }
      return webpackConfig;
    },
  },
};

module.exports = webpackConfig;
