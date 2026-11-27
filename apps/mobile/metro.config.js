const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');
const contractsPkg = path.resolve(monorepoRoot, 'packages/contracts');

const config = getDefaultConfig(projectRoot);

// Watch only the contracts package, avoiding watching other app workspaces (api, web) or unneeded directories
config.watchFolders = [contractsPkg];

config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(contractsPkg, 'node_modules'),
];

module.exports = config;
