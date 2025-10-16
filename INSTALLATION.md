# 🚀 Quick Installation Guide

## Step-by-Step Installation

### 1️⃣ Generate Extension Icons

**IMPORTANT:** You must generate the icons first before installing the extension.

1. Navigate to the `icons` folder in the project
2. Open `generate-icons.html` in your web browser (Chrome, Firefox, Edge, etc.)
3. Click the **"Download All Icons"** button
4. Three PNG files will download: `icon16.png`, `icon48.png`, `icon128.png`
5. Move these files to the `icons` folder (replace any existing files)

> **Tip:** You can also run `node create-icons.js` to generate SVG icons, then convert them to PNG using an online tool.

### 2️⃣ Open Chrome Extensions Page

Choose one method:

- **Method A:** Type `chrome://extensions/` in your address bar
- **Method B:** Click the Chrome menu (⋮) → More Tools → Extensions
- **Method C:** Right-click the extension icon area → Manage Extensions

### 3️⃣ Enable Developer Mode

In the top-right corner of the Extensions page, toggle the **"Developer mode"** switch to ON.

### 4️⃣ Load the Extension

1. Click the **"Load unpacked"** button (top-left area)
2. Navigate to and select the project folder:
   ```
   C:\xampp\htdocs\chrome video downloader any type even 526
   ```
3. Click **"Select Folder"**

### 5️⃣ Verify Installation

You should see the extension appear in your extensions list:

- **Name:** Video Downloader Pro - Any Type
- **Version:** 1.0.0
- **Status:** Enabled ✓

### 6️⃣ Pin the Extension (Optional but Recommended)

1. Click the **Extensions** icon (puzzle piece 🧩) in Chrome's toolbar
2. Find **"Video Downloader Pro - Any Type"**
3. Click the **pin icon** (📌) to keep it visible in your toolbar

## ✅ Test the Extension

1. Navigate to a website with videos (try YouTube, Vimeo, etc.)
2. Click the extension icon in your toolbar
3. You should see the popup interface
4. Videos on the page should be detected automatically

## 🔧 Troubleshooting Installation

### Error: "Manifest file is missing or unreadable"
- ✅ Make sure you selected the correct folder
- ✅ Verify that `manifest.json` exists in the root of the folder
- ✅ Check that the file is not corrupted

### Error: "Failed to load extension - icons not found"
- ✅ Generate the PNG icons using `icons/generate-icons.html`
- ✅ Make sure all three icon files exist: `icon16.png`, `icon48.png`, `icon128.png`
- ✅ Verify they're in the `icons` folder

### Extension Icon Doesn't Appear
- ✅ Pin the extension (see Step 6 above)
- ✅ Reload the extension: Click the reload icon (🔄) on the Extensions page
- ✅ Restart Chrome

### No Videos Are Detected
- ✅ Reload the webpage you're trying to download from
- ✅ Click the extension's "🔄 Refresh" button
- ✅ Try playing the video first (some sites load URLs only after play)
- ✅ Check Advanced Options → ensure detection options are enabled

### "Service worker registration failed"
- ✅ Make sure you're using Chrome version 88 or later
- ✅ Check that `background.js` exists in the extension folder
- ✅ Try removing and re-adding the extension

## 🎯 First Time Use

Once installed, here's how to use the extension:

1. **Visit any video website** (YouTube, Vimeo, Twitter, etc.)
2. **Click the extension icon** 📹
3. **Wait a moment** for video detection (automatic)
4. **See detected videos** in the list
5. **Click "Download"** on the video you want

### Pro Tips:

- 💡 Use **Direct URL Download** for known video URLs
- 💡 Enable **Advanced Options** for M3U8 and MPD streams
- 💡 Set **Minimum Size** to filter out thumbnails and ads
- 💡 Click **Refresh** if videos don't appear immediately

## 🔄 Updating the Extension

When you make changes to the code:

1. Go to `chrome://extensions/`
2. Find your extension
3. Click the **reload icon** (🔄)
4. Refresh any open tabs where you want to use the extension

## 🗑️ Uninstalling

To remove the extension:

1. Go to `chrome://extensions/`
2. Find "Video Downloader Pro - Any Type"
3. Click **"Remove"**
4. Confirm the removal

## 📁 Project Structure

After installation, your folder should look like this:

```
chrome video downloader any type even 526/
├── manifest.json          ✅ Required
├── popup.html            ✅ Required
├── popup.js              ✅ Required
├── styles.css            ✅ Required
├── content.js            ✅ Required
├── background.js         ✅ Required
├── detector.js           ✅ Required
├── icons/
│   ├── icon16.png       ✅ Required - Generate first!
│   ├── icon48.png       ✅ Required - Generate first!
│   ├── icon128.png      ✅ Required - Generate first!
│   └── generate-icons.html
├── create-icons.js
├── README.md
└── INSTALLATION.md
```

## 🆘 Still Having Issues?

1. **Check browser console:**
   - Press F12 on the extension popup
   - Look for error messages

2. **Check content script:**
   - Open DevTools on any webpage (F12)
   - Look for "Video Downloader:" messages in Console

3. **Verify Chrome version:**
   - Type `chrome://version/` in address bar
   - Should be version 88 or higher

4. **Try clean reinstall:**
   - Remove the extension
   - Restart Chrome
   - Follow installation steps again

## ✨ You're All Set!

Enjoy downloading videos with Video Downloader Pro! 🎉

For more detailed information, see the main [README.md](README.md) file.

