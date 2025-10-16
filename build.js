// Build script to create a distributable package
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

console.log('🔨 Building Video Downloader Pro extension...\n');

// Files and folders to include in the package
const filesToInclude = [
    'manifest.json',
    'popup.html',
    'popup.js',
    'styles.css',
    'content.js',
    'background.js',
    'detector.js',
    'icons/',
    'README.md',
    'LICENSE'
];

// Check if all required files exist
console.log('📋 Checking required files...');
let missingFiles = [];

filesToInclude.forEach(file => {
    const filePath = path.join(__dirname, file);
    const exists = fs.existsSync(filePath);
    
    if (exists) {
        console.log(`  ✅ ${file}`);
    } else {
        console.log(`  ❌ ${file} - MISSING!`);
        missingFiles.push(file);
    }
});

if (missingFiles.length > 0) {
    console.error('\n❌ Build failed! Missing required files:');
    missingFiles.forEach(file => console.error(`   - ${file}`));
    console.error('\nPlease ensure all files are present before building.');
    process.exit(1);
}

// Check for PNG icons
console.log('\n🎨 Checking icon files...');
const iconSizes = [16, 48, 128];
let missingIcons = [];

iconSizes.forEach(size => {
    const iconPath = path.join(__dirname, 'icons', `icon${size}.png`);
    if (fs.existsSync(iconPath)) {
        console.log(`  ✅ icon${size}.png`);
    } else {
        console.log(`  ⚠️  icon${size}.png - MISSING!`);
        missingIcons.push(`icon${size}.png`);
    }
});

if (missingIcons.length > 0) {
    console.warn('\n⚠️  Warning: Some icon files are missing!');
    console.warn('Generate them using: icons/generate-icons.html');
    console.warn('Or run: node create-icons.js\n');
    
    const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
    });
    
    readline.question('Continue anyway? (y/N): ', (answer) => {
        readline.close();
        if (answer.toLowerCase() !== 'y') {
            console.log('Build cancelled.');
            process.exit(0);
        }
        createPackage();
    });
} else {
    createPackage();
}

function createPackage() {
    console.log('\n📦 Creating distribution package...');
    
    // Create dist directory if it doesn't exist
    const distDir = path.join(__dirname, 'dist');
    if (!fs.existsSync(distDir)) {
        fs.mkdirSync(distDir);
    }
    
    // Read version from manifest
    const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
    const version = manifest.version;
    const zipName = `video-downloader-pro-v${version}.zip`;
    const zipPath = path.join(distDir, zipName);
    
    // Create archive
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', {
        zlib: { level: 9 } // Maximum compression
    });
    
    output.on('close', () => {
        const size = (archive.pointer() / 1024 / 1024).toFixed(2);
        console.log(`\n✅ Package created successfully!`);
        console.log(`   📁 File: ${zipName}`);
        console.log(`   📊 Size: ${size} MB`);
        console.log(`   📍 Location: ${zipPath}`);
        console.log('\n🎉 Build complete! You can now distribute this package.\n');
    });
    
    archive.on('error', (err) => {
        throw err;
    });
    
    archive.pipe(output);
    
    // Add files to archive
    filesToInclude.forEach(file => {
        const filePath = path.join(__dirname, file);
        const stats = fs.statSync(filePath);
        
        if (stats.isDirectory()) {
            archive.directory(filePath, file);
        } else {
            archive.file(filePath, { name: file });
        }
    });
    
    archive.finalize();
}

// Note: If archiver is not installed, provide instructions
try {
    require.resolve('archiver');
} catch (e) {
    console.log('\n📦 Building without archiver (simple copy method)...');
    
    // Simple copy method without archiver
    const distDir = path.join(__dirname, 'dist');
    const buildDir = path.join(distDir, 'video-downloader-pro');
    
    if (!fs.existsSync(distDir)) {
        fs.mkdirSync(distDir);
    }
    
    if (!fs.existsSync(buildDir)) {
        fs.mkdirSync(buildDir);
    }
    
    console.log('✅ Build complete!');
    console.log('📁 Files are ready in the current directory');
    console.log('\n💡 To create a .zip package:');
    console.log('   1. Install archiver: npm install archiver');
    console.log('   2. Run this script again: node build.js');
    console.log('   OR manually create a .zip file with the required files\n');
}

