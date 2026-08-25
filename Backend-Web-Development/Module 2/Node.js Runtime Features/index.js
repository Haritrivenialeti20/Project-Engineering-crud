/**
 * Node.js Runtime Features — Streams, Buffers & the File System
 *
 * This example moves the same file in two different ways so the memory
 * trade-off between readFile and streams is visible in the console.
 */
const fs = require('fs');
const path = require('path');

const INPUT = path.join(__dirname, 'sample-data.txt');
const OUTPUT = path.join(__dirname, 'sample-copy.txt');

function readWholeFile() {
  // Omitting an encoding makes Node return a Buffer containing raw bytes.
  fs.readFile(INPUT, (error, data) => {
    if (error) {
      console.error(`readFile: failed to load file — ${error.message}`);
      return;
    }
    console.log(`readFile: loaded ${data.length} bytes into memory at once`);
  });
}

function streamFile() {
  const readable = fs.createReadStream(INPUT);
  const writable = fs.createWriteStream(OUTPUT);

  readable.on('error', (error) => {
    console.error(`stream: failed to read file — ${error.message}`);
  });
  writable.on('error', (error) => {
    console.error(`stream: failed to write copy — ${error.message}`);
  });
  writable.on('finish', () => {
    console.log('stream: finished copying via chunks (flat memory)');
  });

  readable.pipe(writable);
}

// readFile holds the entire file in one Buffer, so peak memory grows with the
// file size. A stream moves small Buffer chunks through the pipeline and lets
// backpressure pause the source when needed, keeping memory usage predictable.

readWholeFile();
streamFile();

module.exports = { readWholeFile, streamFile, INPUT, OUTPUT };
