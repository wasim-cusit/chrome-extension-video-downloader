// Background service worker for media downloader extension
console.log('Media Downloader: Background script loaded');

// Create context menu on installation
chrome.runtime.onInstalled.addListener(() => {
    // Create context menu for images
    chrome.contextMenus.create({
        id: 'downloadImage',
        title: 'Download this image',
        contexts: ['image']
    });
    
    // Create context menu for videos
    chrome.contextMenus.create({
        id: 'downloadVideo',
        title: 'Download this video',
        contexts: ['video']
    });
    
    // Create context menu for links
    chrome.contextMenus.create({
        id: 'downloadLink',
        title: 'Download media from link',
        contexts: ['link']
    });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'downloadImage' && info.srcUrl) {
        handleDownload(info.srcUrl, generateFilename(info.srcUrl));
    } else if (info.menuItemId === 'downloadVideo' && info.srcUrl) {
        handleDownload(info.srcUrl, generateFilename(info.srcUrl));
    } else if (info.menuItemId === 'downloadLink' && info.linkUrl) {
        handleDownload(info.linkUrl, generateFilename(info.linkUrl));
    }
});

// Store detected videos globally
let globalVideos = new Map();
let downloadHistory = [];

// Initialize extension
chrome.runtime.onInstalled.addListener((details) => {
    console.log('Extension installed:', details);
    
    if (details.reason === 'install') {
        // First time installation
        chrome.storage.local.set({
            totalDownloads: 0,
            settings: {
                autoDetect: true,
                detectM3U8: true,
                detectMPD: true,
                minSize: 1
            }
        });
        
        // Open welcome page
        chrome.tabs.create({
            url: 'https://www.youtube.com'
        });
    }
});

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Background received message:', message);
    
    if (message.action === 'download') {
        handleDownload(message.url, message.filename)
            .then(() => sendResponse({ success: true }))
            .catch(error => sendResponse({ success: false, error: error.message }));
        return true; // Keep channel open for async response
    }
    
    if (message.action === 'videoDetected') {
        handleVideoDetected(message.video, sender.tab);
        sendResponse({ success: true });
        return true;
    }
    
    if (message.action === 'getVideos') {
        const videos = Array.from(globalVideos.values());
        sendResponse({ videos: videos });
        return true;
    }
    
    if (message.action === 'clearVideos') {
        globalVideos.clear();
        sendResponse({ success: true });
        return true;
    }
});

// Handle video download
async function handleDownload(url, filename) {
    try {
        console.log('Starting download:', url);
        
        // Validate URL
        if (!url || !isValidUrl(url)) {
            throw new Error('Invalid URL');
        }
        
        // Generate filename if not provided
        if (!filename) {
            filename = generateFilename(url);
        }
        
        // Sanitize filename
        filename = sanitizeFilename(filename);
        
        // Start download
        const downloadId = await chrome.downloads.download({
            url: url,
            filename: filename,
            saveAs: false,
            conflictAction: 'uniquify'
        });
        
        console.log('Download started with ID:', downloadId);
        
        // Track download
        trackDownload(downloadId, url, filename);
        
        // Update statistics
        await updateDownloadStats();
        
        return downloadId;
    } catch (error) {
        console.error('Download error:', error);
        throw error;
    }
}

// Handle video detection from content script
function handleVideoDetected(video, tab) {
    if (!video || !video.url) return;
    
    // Add tab information
    video.tabId = tab?.id;
    video.tabUrl = tab?.url;
    video.tabTitle = tab?.title;
    video.detectedAt = Date.now();
    
    // Store video
    globalVideos.set(video.url, video);
    
    console.log('Video detected and stored:', video);
    
    // Notify popup if it's open
    notifyPopup();
}

// Notify popup of video updates
function notifyPopup() {
    const videos = Array.from(globalVideos.values());
    
    chrome.runtime.sendMessage({
        action: 'updateVideos',
        videos: videos
    }).catch(err => {
        // Popup might not be open, ignore error
    });
}

// Track download in history
function trackDownload(downloadId, url, filename) {
    const download = {
        id: downloadId,
        url: url,
        filename: filename,
        timestamp: Date.now(),
        status: 'in_progress'
    };
    
    downloadHistory.push(download);
    
    // Keep only last 100 downloads
    if (downloadHistory.length > 100) {
        downloadHistory.shift();
    }
    
    // Listen for download completion
    chrome.downloads.onChanged.addListener(function listener(delta) {
        if (delta.id === downloadId) {
            if (delta.state && delta.state.current === 'complete') {
                download.status = 'complete';
                console.log('Download completed:', filename);
                chrome.downloads.onChanged.removeListener(listener);
            } else if (delta.error) {
                download.status = 'error';
                download.error = delta.error.current;
                console.error('Download error:', delta.error.current);
                chrome.downloads.onChanged.removeListener(listener);
            }
        }
    });
}

// Update download statistics
async function updateDownloadStats() {
    try {
        const result = await chrome.storage.local.get(['totalDownloads']);
        const totalDownloads = (result.totalDownloads || 0) + 1;
        await chrome.storage.local.set({ totalDownloads });
    } catch (error) {
        console.error('Error updating download stats:', error);
    }
}

// Monitor web requests for video detection
chrome.webRequest.onBeforeRequest.addListener(
    (details) => {
        const url = details.url;
        
        // Check if URL is a video
        if (isVideoRequest(url)) {
            console.log('Video request detected:', url);
            
            // Get tab information
            if (details.tabId >= 0) {
                chrome.tabs.get(details.tabId).then(tab => {
                    const video = {
                        url: url,
                        type: getVideoType(url),
                        name: getVideoName(url),
                        source: 'network',
                        method: details.method,
                        tabId: tab.id,
                        tabUrl: tab.url,
                        tabTitle: tab.title,
                        detectedAt: Date.now()
                    };
                    
                    globalVideos.set(url, video);
                    notifyPopup();
                }).catch(err => console.error('Error getting tab:', err));
            }
        }
    },
    {
        urls: ["<all_urls>"],
        types: ["xmlhttprequest", "media", "other"]
    }
);

// Monitor web requests for video headers
chrome.webRequest.onResponseStarted.addListener(
    (details) => {
        const contentType = getHeader(details.responseHeaders, 'content-type');
        const contentLength = getHeader(details.responseHeaders, 'content-length');
        
        if (isVideoContentType(contentType) || isVideoRequest(details.url)) {
            const url = details.url;
            
            if (globalVideos.has(url)) {
                // Update existing video info
                const video = globalVideos.get(url);
                if (contentLength) {
                    video.size = parseInt(contentLength);
                }
                video.contentType = contentType;
            } else {
                // Add new video
                const video = {
                    url: url,
                    type: getVideoType(url),
                    name: getVideoName(url),
                    source: 'network-response',
                    contentType: contentType,
                    detectedAt: Date.now()
                };
                
                if (contentLength) {
                    video.size = parseInt(contentLength);
                }
                
                globalVideos.set(url, video);
            }
            
            notifyPopup();
        }
    },
    {
        urls: ["<all_urls>"],
        types: ["xmlhttprequest", "media", "other"]
    },
    ["responseHeaders"]
);

// Utility functions
function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

function isVideoRequest(url) {
    if (!url) return false;
    
    const urlLower = url.toLowerCase();
    
    // Video file extensions
    const videoExtensions = [
        '.mp4', '.webm', '.ogg', '.ogv', '.avi', '.mov', '.wmv', '.flv',
        '.mkv', '.m4v', '.3gp', '.mpg', '.mpeg', '.ts', '.m3u8', '.mpd'
    ];
    
    // Check extensions
    if (videoExtensions.some(ext => urlLower.includes(ext))) {
        return true;
    }
    
    // Check patterns
    const videoPatterns = [
        /video[s]?\//i,
        /stream[s]?\//i,
        /media\//i,
        /\.mp4/i,
        /\.webm/i,
        /\.m3u8/i,
        /\.mpd/i,
        /\/hls\//i,
        /\/dash\//i
    ];
    
    return videoPatterns.some(pattern => pattern.test(url));
}

function isVideoContentType(contentType) {
    if (!contentType) return false;
    
    const videoTypes = [
        'video/',
        'application/x-mpegurl',
        'application/vnd.apple.mpegurl',
        'application/dash+xml'
    ];
    
    return videoTypes.some(type => contentType.toLowerCase().includes(type));
}

function getVideoType(url) {
    const urlLower = url.toLowerCase();
    
    if (urlLower.includes('.m3u8')) return 'm3u8';
    if (urlLower.includes('.mpd')) return 'mpd';
    if (urlLower.includes('.mp4')) return 'mp4';
    if (urlLower.includes('.webm')) return 'webm';
    if (urlLower.includes('.ogg') || urlLower.includes('.ogv')) return 'ogg';
    if (urlLower.includes('.avi')) return 'avi';
    if (urlLower.includes('.mov')) return 'mov';
    if (urlLower.includes('.wmv')) return 'wmv';
    if (urlLower.includes('.flv')) return 'flv';
    if (urlLower.includes('.mkv')) return 'mkv';
    if (urlLower.includes('.ts')) return 'ts';
    
    return 'mp4';
}

function getVideoName(url) {
    try {
        const urlObj = new URL(url);
        const pathname = urlObj.pathname;
        const filename = pathname.substring(pathname.lastIndexOf('/') + 1);
        return filename || 'video';
    } catch {
        return 'video';
    }
}

function generateFilename(url) {
    const name = getVideoName(url);
    const timestamp = Date.now();
    const type = getVideoType(url);
    
    if (name && name !== 'video') {
        return name;
    }
    
    return `video_${timestamp}.${type}`;
}

function sanitizeFilename(filename) {
    // Remove invalid characters
    return filename.replace(/[<>:"/\\|?*]/g, '_');
}

function getHeader(headers, name) {
    if (!headers) return null;
    
    const header = headers.find(h => h.name.toLowerCase() === name.toLowerCase());
    return header ? header.value : null;
}

// Clean up old videos periodically
setInterval(() => {
    const now = Date.now();
    const maxAge = 30 * 60 * 1000; // 30 minutes
    
    for (const [url, video] of globalVideos.entries()) {
        if (video.detectedAt && (now - video.detectedAt) > maxAge) {
            globalVideos.delete(url);
        }
    }
}, 5 * 60 * 1000); // Check every 5 minutes

console.log('Video Downloader: Background script initialized');

