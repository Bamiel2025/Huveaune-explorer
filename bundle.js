const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function copyRecursive(src, dest) {
    if (!fs.existsSync(src)) {
        console.warn(`Warning: Source ${src} not found. Skipping.`);
        return;
    }
    const stats = fs.statSync(src);
    if (stats.isDirectory()) {
        if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
        fs.readdirSync(src).forEach(child => copyRecursive(path.join(src, child), path.join(dest, child)));
    } else {
        fs.copyFileSync(src, dest);
    }
}

try {
    console.log('--- Building Animation Project ---');
    execSync('npm install && npm run build', { cwd: 'animation zone humide meandre', stdio: 'inherit' });

    console.log('--- Building Simulation Project ---');
    execSync('npm install && npm run build', { cwd: 'simulation zone humide', stdio: 'inherit' });

    console.log('--- Bundling Assets ---');
    if (!fs.existsSync('dist')) fs.mkdirSync('dist');

    // Use index.html as the entry point for Vercel
    fs.copyFileSync('huveaunekimi.html', 'dist/index.html');

    console.log('Copying images...');
    copyRecursive('images', 'dist/images');

    console.log('Copying Animation build...');
    copyRecursive('animation zone humide meandre/dist', 'dist/animation zone humide meandre/dist');

    console.log('Copying Simulation build...');
    copyRecursive('simulation zone humide/dist', 'dist/simulation zone humide/dist');

    console.log('Bundle complete! Output is in /dist');
} catch (err) {
    console.error('Build process failed:', err);
    process.exit(1);
}
