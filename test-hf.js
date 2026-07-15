import https from 'node:https';

function requestHttps(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log(`SUCCESS ${url}`);
        resolve();
      });
    }).on('error', (err) => {
      console.log(`FULL ERROR ${url}`);
      console.error(err.stack || err.message || err);
      resolve();
    });
  });
}

async function runFetch(url) {
  try {
    const response = await fetch(url);
    console.log(`SUCCESS ${url}`);
    console.log(`STATUS ${response.status}`);
  } catch (err) {
    console.log(`FULL ERROR ${url}`);
    console.error(err.stack || err.message || err);
  }
}

(async () => {
  await requestHttps('https://huggingface.co');
  await runFetch('https://huggingface.co');
  await runFetch('https://api-inference.huggingface.co');
})();
