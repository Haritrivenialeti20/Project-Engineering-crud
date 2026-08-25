# Node.js Runtime Features — Changes

## Implementation

`readWholeFile()` now uses `fs.readFile(INPUT, callback)` without an encoding. Node therefore supplies a `Buffer`, and the implementation logs `data.length` as the exact number of bytes loaded into memory.

`streamFile()` now creates a readable stream with `fs.createReadStream(INPUT)` and a writable stream with `fs.createWriteStream(OUTPUT)`. The readable is connected to the writable with `.pipe()`, and the writable's `finish` event reports when the copy is complete. Read and write errors are reported explicitly.

## Why streams are preferable for large files

`readFile` holds the entire file in one Buffer, so peak memory grows with the file size; a very large file can exhaust the process heap. A stream moves the file through small Buffer chunks and uses backpressure when the destination is slower, so memory remains predictable while the copy is in progress.

## Verification

Running `npm start` produced:

```text
readFile: loaded 521625 bytes into memory at once
stream: finished copying via chunks (flat memory)
```

A byte-for-byte comparison confirmed that `sample-copy.txt` matches `sample-data.txt`.
