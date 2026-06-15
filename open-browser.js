const { exec } = require('child_process');

const url = 'http://localhost';
console.log(`Opening ${url} in your default browser...`);

// Select command based on platform
const startCmd = process.platform === 'win32'
  ? `start ${url}`
  : process.platform === 'darwin'
    ? `open ${url}`
    : `xdg-open ${url}`;

exec(startCmd, (err) => {
  if (err) {
    console.error(`Failed to open browser automatically: ${err.message}`);
    console.log(`Please open your browser manually and go to: ${url}`);
  } else {
    console.log('Browser launch triggered successfully!');
  }
});
