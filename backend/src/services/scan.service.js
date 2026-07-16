const net = require("net");

const SCAN_TIMEOUT_MS = 15_000;

function isClamAvEnabled() {
  return String(process.env.CLAMAV_ENABLED || "").toLowerCase() === "true";
}

/**
 * Escanea un buffer con clamd usando INSTREAM.
 * Si CLAMAV_ENABLED != true, se omite silenciosamente.
 * @returns {Promise<{ clean: boolean, skipped?: boolean, response?: string }>}
 */
async function scanBuffer(buffer) {
  if (!isClamAvEnabled()) {
    return { clean: true, skipped: true };
  }

  const host = process.env.CLAMAV_HOST || "127.0.0.1";
  const port = Number(process.env.CLAMAV_PORT) || 3310;

  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    const chunks = [];

    const timeout = setTimeout(() => {
      socket.destroy();
      reject(new Error("ClamAV no respondió dentro del tiempo esperado"));
    }, SCAN_TIMEOUT_MS);

    function finish() {
      clearTimeout(timeout);
    }

    socket.on("connect", () => {
      socket.write("zINSTREAM\0");

      const chunkSize = 64 * 1024;
      for (let offset = 0; offset < buffer.length; offset += chunkSize) {
        const chunk = buffer.subarray(offset, offset + chunkSize);
        const length = Buffer.alloc(4);
        length.writeUInt32BE(chunk.length, 0);
        socket.write(length);
        socket.write(chunk);
      }

      socket.write(Buffer.alloc(4));
    });

    socket.on("data", (chunk) => chunks.push(chunk));
    socket.on("error", (error) => {
      finish();
      reject(error);
    });
    socket.on("end", () => {
      finish();
      const response = Buffer.concat(chunks).toString("utf8").replace(/\0/g, "");
      if (/\bOK\s*$/i.test(response)) {
        resolve({ clean: true, response });
        return;
      }
      if (/\bFOUND\s*$/i.test(response)) {
        resolve({ clean: false, response });
        return;
      }
      reject(
        new Error(
          `ClamAV devolvió una respuesta no reconocida: ${response || "vacía"}`
        )
      );
    });
  });
}

module.exports = {
  isClamAvEnabled,
  scanBuffer,
};
