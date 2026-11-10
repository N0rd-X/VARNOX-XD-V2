'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const ignoredDirectories = new Set([
    '.git',
    'build',
    'coverage',
    'dist',
    'node_modules',
    'session',
    'sessions',
    'temp',
    'tmp',
]);

function collectJavaScript(directory, files = []) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            if (!ignoredDirectories.has(entry.name)) {
                collectJavaScript(path.join(directory, entry.name), files);
            }
        } else if (entry.isFile() && entry.name.endsWith('.js')) {
            files.push(path.join(directory, entry.name));
        }
    }
    return files;
}

const files = collectJavaScript(root).sort();
for (const file of files) {
    const result = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });
    if (result.error) {
        console.error(`[build] Unable to check ${path.relative(root, file)}: ${result.error.message}`);
        process.exit(1);
    }
    if (result.status !== 0) {
        process.exit(result.status || 1);
    }
}

console.log(`[build] Syntax checked ${files.length} JavaScript files.`);
