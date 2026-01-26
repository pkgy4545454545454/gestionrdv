// fix-deps.js - Fix ajv compatibility issues
const fs = require('fs');
const path = require('path');

const fixPaths = [
  'node_modules/fork-ts-checker-webpack-plugin/node_modules',
  'node_modules/react-scripts/node_modules/fork-ts-checker-webpack-plugin/node_modules'
];

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function fixDeps() {
  const mainAjv = path.join(__dirname, '..', 'node_modules', 'ajv');
  const mainAjvKeywords = path.join(__dirname, '..', 'node_modules', 'ajv-keywords');
  
  if (!fs.existsSync(mainAjv)) {
    console.log('Main ajv not found, skipping fix');
    return;
  }
  
  for (const fixPath of fixPaths) {
    const fullPath = path.join(__dirname, '..', fixPath);
    
    if (fs.existsSync(fullPath)) {
      const nestedAjv = path.join(fullPath, 'ajv');
      const nestedAjvKeywords = path.join(fullPath, 'ajv-keywords');
      const nestedSchemaUtils = path.join(fullPath, 'schema-utils');
      
      // Remove nested ajv and ajv-keywords
      if (fs.existsSync(nestedAjv)) {
        fs.rmSync(nestedAjv, { recursive: true, force: true });
        console.log(`Removed ${nestedAjv}`);
      }
      if (fs.existsSync(nestedAjvKeywords)) {
        fs.rmSync(nestedAjvKeywords, { recursive: true, force: true });
        console.log(`Removed ${nestedAjvKeywords}`);
      }
      if (fs.existsSync(nestedSchemaUtils)) {
        fs.rmSync(nestedSchemaUtils, { recursive: true, force: true });
        console.log(`Removed ${nestedSchemaUtils}`);
      }
    }
  }
  
  console.log('Dependencies fixed!');
}

fixDeps();
