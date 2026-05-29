
const { chromium } = require('playwright');
const path = require('path');

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const filePath = 'file://' + path.resolve('diagnostic_map.html');
    console.log('Opening ' + filePath);
    await page.goto(filePath);
    
    // Wait for the script to finish
    await page.waitForFunction(() => document.getElementById('results').innerText.includes('Résultats'));
    
    const results = await page.evaluate(() => {
        const dots = Array.from(document.querySelectorAll('.dot-info'));
        return dots.map(d => d.innerText);
    });
    
    console.log(JSON.stringify(results, null, 2));
    await browser.close();
})();
