// Assignment 2 - Part 1: Node.js Core Modules
const fs = require('fs');
const path = require('path');
const os = require('os');
const { EventEmitter } = require('events');
const { pipeline } = require('stream');
const zlib = require('zlib');

function getCurrentFileInfo() {
  return { File: __filename, Dir: __dirname };
}

function getFileName(filePath) {
  return path.basename(filePath);
}

function buildPathFromObject({ dir, name, ext }) {
  return path.format({ dir, name, ext });
}

function getExtension(filePath) {
  return path.extname(filePath);
}

function getNameAndExt(filePath) {
  const parsed = path.parse(filePath);
  return { Name: parsed.name, Ext: parsed.ext };
}

function isAbsolutePath(filePath) {
  return path.isAbsolute(filePath);
}

function joinSegments(...segments) {
  return path.join(...segments);
}

function resolveToAbsolute(relativePath) {
  return path.resolve(relativePath);
}

function joinTwoPaths(firstPath, secondPath) {
  return path.join(firstPath, secondPath);
}

function deleteFileAsync(filePath) {
  return new Promise((resolve, reject) => {
    fs.unlink(filePath, (err) => {
      if (err) return reject(err);
      console.log(`The ${path.basename(filePath)} is deleted.`);
      resolve();
    });
  });
}

function createFolderSync(folderPath) {
  fs.mkdirSync(folderPath, { recursive: true });
  return 'Success';
}

const emitter = new EventEmitter();
emitter.on('start', () => console.log('Welcome event triggered!'));

emitter.on('login', (username) => console.log(`User logged in:${username}`));
function emitLogin(username) {
  emitter.emit('login', username);
}

function readFileSyncAndLog(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  console.log(`the file content =>${content}`);
  return content;
}

function writeFileAsync(filePath, content) {
  return new Promise((resolve, reject) => {
    fs.writeFile(filePath, content, 'utf8', (err) => (err ? reject(err) : resolve()));
  });
}

function pathExists(targetPath) {
  return fs.existsSync(targetPath);
}

function getOSInfo() {
  return { Platform: os.platform(), Arch: os.arch() };
}

function readFileInChunks(filePath) {
  return new Promise((resolve, reject) => {
    const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
    stream.on('data', (chunk) => console.log(chunk));
    stream.on('end', resolve);
    stream.on('error', reject);
  });
}

function copyWithStreams(sourcePath, destPath) {
  return new Promise((resolve, reject) => {
    const readable = fs.createReadStream(sourcePath);
    const writable = fs.createWriteStream(destPath);
    writable.on('finish', () => {
      console.log('File copied using streams');
      resolve();
    });
    readable.on('error', reject);
    writable.on('error', reject);
    readable.pipe(writable);
  });
}

function compressFile(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    pipeline(
      fs.createReadStream(inputPath),
      zlib.createGzip(),
      fs.createWriteStream(outputPath),
      (err) => (err ? reject(err) : resolve())
    );
  });
}

module.exports = {
  getCurrentFileInfo,
  getFileName,
  buildPathFromObject,
  getExtension,
  getNameAndExt,
  isAbsolutePath,
  joinSegments,
  resolveToAbsolute,
  joinTwoPaths,
  deleteFileAsync,
  createFolderSync,
  emitter,
  emitLogin,
  readFileSyncAndLog,
  writeFileAsync,
  pathExists,
  getOSInfo,
  readFileInChunks,
  copyWithStreams,
  compressFile,
};
