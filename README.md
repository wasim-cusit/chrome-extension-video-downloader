# 📹 Video Downloader Pro - Chrome Extension

A powerful Chrome extension that can download videos from any website, including support for streaming formats like M3U8 (HLS) and MPD (DASH).

## ✨ Features

- 🎯 **Universal Video Detection** - Automatically detects videos on any webpage
- 📥 **Multiple Format Support** - MP4, WebM, OGG, AVI, MOV, MKV, FLV, and more
- 🌊 **Streaming Support** - Detects M3U8 (HLS) and MPD (DASH) streams
- 🔍 **Smart Detection** - Monitors network requests to find hidden videos
- 🎨 **Beautiful Modern UI** - Clean, intuitive interface with gradient design
- ⚙️ **Advanced Options** - Customize detection settings and filters
- 📊 **Statistics Tracking** - Keep track of your download history
- 🚀 **Direct URL Download** - Paste any video URL for direct download
- 🔄 **Real-time Updates** - Detects videos as they load on the page

## 🚀 Installation

### Method 1: Load Unpacked Extension (For Development/Testing)

1. **Generate Icons First:**
   - Open `icons/generate-icons.html` in your browser
   - Click "Download All Icons" button
   - Save all three PNG files to the `icons` folder

2. **Open Chrome Extensions Page:**
   - Open Google Chrome
   - Navigate to `chrome://extensions/`
   - Or click Menu (⋮) → More Tools → Extensions

3. **Enable Developer Mode:**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the Extension:**
   - Click "Load unpacked" button
   - Select the extension folder: `chrome video downloader any type even 526`
   - The extension will now appear in your extensions list

5. **Pin the Extension:**
   - Click the Extensions icon (puzzle piece) in Chrome toolbar
   - Find "Video Downloader Pro - Any Type"
   - Click the pin icon to keep it visible

### Method 2: Create a .crx Package (For Distribution)

1. Follow steps 1-3 from Method 1
2. Click "Pack extension" button
3. Select the extension directory
4. Chrome will create a `.crx` file
5. Share this file with others for easy installation

## 📖 How to Use

### Basic Usage

1. **Navigate to any website** with videos (YouTube, Vimeo, etc.)
2. **Click the extension icon** in your Chrome toolbar
3. **Wait for detection** - Videos will appear automatically
4. **Click "Download"** on any detected video
5. **The video will start downloading** to your default download folder

### Advanced Features

#### Direct URL Download
- Click the extension icon
- Paste a video URL in the "Direct URL Download" section
- Click the Download button
- Works with any direct video link

#### Advanced Options
- Click "Advanced Options" to expand settings
- **Auto-detect**: Automatically scan pages for videos
- **Detect M3U8**: Include HLS streaming videos
- **Detect MPD**: Include DASH streaming videos
- **Minimum Size**: Set minimum file size to filter out thumbnails

#### Refresh Detection
- Click the "🔄 Refresh" button to re-scan the current page
- Useful when videos load after page navigation

#### Clear List
- Click "🗑️ Clear" to remove all detected videos from the list
- Starts fresh for new detection

## 🎯 Supported Websites

This extension works on virtually any website that serves video content:

### Popular Video Platforms
- ✅ YouTube
- ✅ Vimeo
- ✅ Dailymotion
- ✅ Facebook Videos
- ✅ Twitter/X Videos
- ✅ Instagram Videos
- ✅ TikTok
- ✅ Twitch
- ✅ Reddit Videos

### Streaming Sites
- ✅ Any HLS (M3U8) streaming site
- ✅ Any DASH (MPD) streaming site
- ✅ Direct video links
- ✅ Embedded videos

### Video Formats Supported
- MP4 (H.264, H.265)
- WebM (VP8, VP9)
- OGG/OGV (Theora)
- AVI
- MOV (QuickTime)
- WMV (Windows Media)
- FLV (Flash Video)
- MKV (Matroska)
- M3U8 (HLS Streams)
- MPD (DASH Streams)
- MPEG/MPG
- 3GP

## 🛠️ Technical Details

### Architecture

The extension consists of three main components:

1. **Content Script** (`content.js`)
   - Runs on every webpage
   - Detects videos in DOM elements
   - Monitors video elements and network requests
   - Intercepts XHR and fetch requests for video URLs

2. **Background Script** (`background.js`)
   - Service worker that runs in the background
   - Monitors all network requests for video files
   - Handles download operations
   - Manages video storage and statistics

3. **Popup Interface** (`popup.html`, `popup.js`, `styles.css`)
   - Beautiful modern UI for user interaction
   - Displays detected videos
   - Provides download controls and settings

### Detection Methods

The extension uses multiple detection strategies:

1. **DOM Scanning**
   - Scans for `<video>` elements
   - Checks `<source>` tags
   - Monitors `<iframe>` embeds
   - Searches links for video URLs

2. **Network Monitoring**
   - Intercepts XMLHttpRequest calls
   - Monitors Fetch API requests
   - Analyzes webRequest events
   - Checks response headers

3. **Pattern Matching**
   - Identifies video file extensions
   - Detects streaming manifests (M3U8, MPD)
   - Recognizes video MIME types
   - Matches URL patterns

## ⚙️ Configuration

### Settings Storage

Settings are stored locally using Chrome's storage API:

```javascript
{
  autoDetect: true,      // Auto-detect videos on page load
  detectM3U8: true,      // Detect HLS streams
  detectMPD: true,       // Detect DASH streams
  minSize: 1            // Minimum size in MB
}
```

### Permissions

The extension requires these permissions:

- `activeTab` - Access current tab for video detection
- `downloads` - Initiate file downloads
- `storage` - Save settings and statistics
- `tabs` - Get tab information
- `webRequest` - Monitor network requests
- `scripting` - Inject content scripts
- `<all_urls>` - Work on all websites

## 🔧 Development

### Project Structure

```
chrome video downloader any type even 526/
├── manifest.json           # Extension manifest
├── popup.html             # Extension popup UI
├── popup.js               # Popup logic
├── styles.css             # UI styling
├── content.js             # Content script for video detection
├── background.js          # Background service worker
├── icons/                 # Extension icons
│   ├── icon16.png        # 16x16 toolbar icon
│   ├── icon48.png        # 48x48 management icon
│   ├── icon128.png       # 128x128 store icon
│   └── generate-icons.html # Icon generator tool
├── create-icons.js        # Icon creation script
└── README.md             # This file
```

### Debugging

1. **Check Console Logs:**
   - Right-click extension icon → Inspect popup
   - Check Console tab for popup logs
   - Visit chrome://extensions → Background page for background logs

2. **Inspect Content Script:**
   - Open any webpage
   - Press F12 to open DevTools
   - Check Console for "Video Downloader:" messages

3. **Monitor Network:**
   - Open DevTools → Network tab
   - Filter by "media" or "xhr"
   - See what videos are being requested

### Customization

#### Change UI Colors

Edit `styles.css` and modify the gradient:

```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

#### Modify Detection Patterns

Edit `content.js` and update the `VIDEO_EXTENSIONS` or `VIDEO_MIME_TYPES` arrays:

```javascript
const VIDEO_EXTENSIONS = [
    '.mp4', '.webm', /* add more */
];
```

#### Add New Features

1. Edit the appropriate file (popup.js, content.js, or background.js)
2. Reload the extension in chrome://extensions
3. Test your changes

## 🐛 Troubleshooting

### No Videos Detected

1. **Refresh the page** - Some videos load dynamically
2. **Play the video** - Some sites only load URLs after play
3. **Check settings** - Ensure detection options are enabled
4. **Try direct URL** - Use the Direct URL Download feature

### Downloads Not Starting

1. **Check download permissions** - Allow Chrome to download files
2. **Verify URL** - Ensure the video URL is accessible
3. **Check browser settings** - Look for download blockers
4. **Try different video** - Some URLs may be restricted

### Extension Not Working

1. **Reload the extension** - Go to chrome://extensions and click reload
2. **Check for errors** - Look at the extension's console logs
3. **Update Chrome** - Ensure you're using a recent version
4. **Reinstall** - Remove and reinstall the extension

### Videos Are Blob URLs

- Blob URLs are temporary browser-generated URLs
- These indicate videos loaded in memory
- Try the direct URL download instead
- Some sites may block direct downloading

## 📝 Notes

### Legal & Ethical Use

⚠️ **Important:** This extension is for personal use only.

- ✅ Download videos you have permission to download
- ✅ Respect copyright and intellectual property rights
- ✅ Follow website terms of service
- ❌ Don't distribute downloaded content without permission
- ❌ Don't use for piracy or illegal purposes

### Limitations

1. **DRM Protected Content**
   - Cannot download DRM-protected videos (Netflix, Disney+, etc.)
   - These videos are encrypted and require authorization

2. **Blob URLs**
   - Some videos use blob URLs that are temporary
   - These may not be downloadable through the extension

3. **Live Streams**
   - Real-time streams cannot be directly downloaded
   - Consider screen recording instead

4. **Platform Restrictions**
   - Some websites actively block download attempts
   - May require additional tools or methods

## 🔄 Updates

### Version 1.0.0 (Current)

- ✨ Initial release
- 🎯 Universal video detection
- 📥 Multiple format support
- 🌊 Streaming format support (M3U8, MPD)
- 🎨 Modern UI design
- ⚙️ Advanced settings
- 📊 Statistics tracking

### Planned Features

- 🎥 Batch download support
- 📋 Download queue management
- 🎬 Video quality selection
- 🔄 Format conversion
- 📱 Mobile device support
- 🌐 Multiple language support
- 🎨 Theme customization

## 🤝 Contributing

This is an open-source project. Contributions are welcome!

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is provided as-is for educational and personal use.

## 💬 Support

If you encounter any issues:

1. Check the Troubleshooting section above
2. Review browser console for error messages
3. Ensure you have the latest version of Chrome
4. Try disabling other extensions temporarily

## 🌟 Credits

Created with ❤️ for the community

- Modern UI design inspired by contemporary web design trends
- Built with vanilla JavaScript (no frameworks required)
- Uses Chrome Extension Manifest V3 (latest version)

---

**Enjoy downloading videos with Video Downloader Pro! 📹✨**

