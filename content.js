// Video detection in content pages
(() => {
    // Store detected videos
    let detectedVideos = new Map();
    let capturedRequests = new Map();
    
    // Media file extensions and MIME types
    const VIDEO_EXTENSIONS = [
        '.mp4', '.webm', '.ogg', '.ogv', '.avi', '.mov', '.wmv', '.flv', 
        '.mkv', '.m4v', '.3gp', '.3g2', '.mpg', '.mpeg', '.m2v', '.m4v',
        '.ts', '.m3u8', '.mpd'
    ];
    
    const IMAGE_EXTENSIONS = [
        '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg',
        '.ico', '.tiff', '.tif', '.heic', '.heif'
    ];
    
    const AUDIO_EXTENSIONS = [
        '.mp3', '.wav', '.ogg', '.m4a', '.flac', '.aac', '.wma'
    ];
    
    const DOCUMENT_EXTENSIONS = [
        '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
        '.txt', '.zip', '.rar', '.7z'
    ];
    
    const VIDEO_MIME_TYPES = [
        'video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/quicktime',
        'video/x-msvideo', 'video/x-flv', 'video/x-matroska', 'video/3gpp',
        'application/x-mpegurl', 'application/vnd.apple.mpegurl',
        'application/dash+xml', 'video/mp2t'
    ];
    
    const IMAGE_MIME_TYPES = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
        'image/bmp', 'image/tiff', 'image/x-icon'
    ];
    
    const STREAM_FORMATS = {
        m3u8: ['m3u8', 'application/x-mpegurl', 'application/vnd.apple.mpegurl'],
        mpd: ['mpd', 'application/dash+xml']
    };
    
    // Initialize media detection
    function init() {
        console.log('Media Downloader: Content script initialized');
        
        // Detect videos in DOM
        detectVideosInDOM();
        
        // Detect images in DOM
        detectImagesInDOM();
        
        // Monitor DOM changes
        observeDOMChanges();
        
        // Intercept network requests
        interceptNetworkRequests();
        
        // Listen for messages from popup
        chrome.runtime.onMessage.addListener(handleMessage);
    }
    
    // Detect videos in DOM
    function detectVideosInDOM() {
        // Find all video elements
        const videoElements = document.querySelectorAll('video');
        videoElements.forEach(video => {
            extractVideoFromElement(video);
        });
        
        // Find all source elements
        const sourceElements = document.querySelectorAll('source');
        sourceElements.forEach(source => {
            if (source.src && isVideoUrl(source.src)) {
                addVideo(source.src, 'source');
            }
        });
        
        // Find videos in links
        const links = document.querySelectorAll('a[href]');
        links.forEach(link => {
            if (isVideoUrl(link.href)) {
                addVideo(link.href, 'link');
            }
        });
        
        // Check for embedded videos (iframes)
        const iframes = document.querySelectorAll('iframe');
        iframes.forEach(iframe => {
            if (iframe.src) {
                extractVideoFromIframe(iframe);
            }
        });
    }
    
    // Detect images in DOM
    function detectImagesInDOM() {
        // Find all image elements
        const imageElements = document.querySelectorAll('img');
        imageElements.forEach(img => {
            if (img.src && isImageUrl(img.src)) {
                // Only add high-quality images (skip tiny icons/thumbnails)
                if (img.naturalWidth > 200 || img.width > 200) {
                    addVideo(img.src, {
                        url: img.src,
                        type: 'image',
                        name: getMediaName(img.src),
                        source: 'img-element',
                        dimensions: `${img.naturalWidth}x${img.naturalHeight}`
                    });
                }
            }
        });
        
        // Find images in background styles
        const allElements = document.querySelectorAll('*');
        allElements.forEach(el => {
            const bgImage = window.getComputedStyle(el).backgroundImage;
            if (bgImage && bgImage !== 'none') {
                const urlMatch = bgImage.match(/url\(['"]?(.+?)['"]?\)/);
                if (urlMatch && urlMatch[1]) {
                    const imageUrl = urlMatch[1];
                    if (isImageUrl(imageUrl)) {
                        addVideo(imageUrl, {
                            url: imageUrl,
                            type: 'image',
                            name: getMediaName(imageUrl),
                            source: 'background-image'
                        });
                    }
                }
            }
        });
    }
    
    // Extract video from video element
    function extractVideoFromElement(videoElement) {
        // Get video source
        let videoSrc = videoElement.src || videoElement.currentSrc;
        
        if (!videoSrc) {
            // Check for source elements
            const sources = videoElement.querySelectorAll('source');
            if (sources.length > 0) {
                videoSrc = sources[0].src;
            }
        }
        
        if (videoSrc && !videoSrc.startsWith('blob:')) {
            const videoInfo = {
                url: videoSrc,
                type: getVideoType(videoSrc),
                name: getVideoName(videoSrc) || document.title,
                size: null,
                source: 'video-element'
            };
            
            // Try to get video dimensions
            if (videoElement.videoWidth && videoElement.videoHeight) {
                videoInfo.dimensions = `${videoElement.videoWidth}x${videoElement.videoHeight}`;
            }
            
            // Try to get duration
            if (videoElement.duration && !isNaN(videoElement.duration)) {
                videoInfo.duration = videoElement.duration;
            }
            
            addVideo(videoSrc, videoInfo);
        }
        
        // Handle blob URLs
        if (videoSrc && videoSrc.startsWith('blob:')) {
            // Try to find the actual video URL from network requests
            console.log('Blob URL detected:', videoSrc);
        }
    }
    
    // Extract video from iframe
    function extractVideoFromIframe(iframe) {
        const src = iframe.src;
        
        // Check for common video platforms
        const platforms = {
            'youtube.com': extractYouTubeUrl,
            'youtu.be': extractYouTubeUrl,
            'vimeo.com': extractVimeoUrl,
            'dailymotion.com': extractDailymotionUrl,
            'facebook.com': () => src,
            'twitter.com': () => src,
            'twitch.tv': () => src
        };
        
        for (const [platform, extractor] of Object.entries(platforms)) {
            if (src.includes(platform)) {
                const videoUrl = extractor(src);
                if (videoUrl) {
                    addVideo(videoUrl, {
                        url: videoUrl,
                        type: 'embedded',
                        name: document.title,
                        source: platform
                    });
                }
                break;
            }
        }
    }
    
    // Platform-specific URL extractors
    function extractYouTubeUrl(url) {
        return url; // Placeholder - would need YouTube API
    }
    
    function extractVimeoUrl(url) {
        return url; // Placeholder - would need Vimeo API
    }
    
    function extractDailymotionUrl(url) {
        return url; // Placeholder
    }
    
    // Monitor DOM changes for dynamically loaded videos
    function observeDOMChanges() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) { // Element node
                        if (node.tagName === 'VIDEO') {
                            extractVideoFromElement(node);
                        } else if (node.tagName === 'IFRAME') {
                            extractVideoFromIframe(node);
                        }
                        
                        // Check children
                        if (node.querySelectorAll) {
                            const videos = node.querySelectorAll('video');
                            videos.forEach(video => extractVideoFromElement(video));
                            
                            const iframes = node.querySelectorAll('iframe');
                            iframes.forEach(iframe => extractVideoFromIframe(iframe));
                        }
                    }
                });
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
    
    // Intercept network requests
    function interceptNetworkRequests() {
        // Override XMLHttpRequest
        const originalXHROpen = XMLHttpRequest.prototype.open;
        XMLHttpRequest.prototype.open = function(method, url, ...args) {
            if (isVideoUrl(url)) {
                capturedRequests.set(url, {
                    url: url,
                    method: method,
                    timestamp: Date.now()
                });
            }
            return originalXHROpen.apply(this, [method, url, ...args]);
        };
        
        const originalXHRSend = XMLHttpRequest.prototype.send;
        XMLHttpRequest.prototype.send = function(...args) {
            this.addEventListener('load', function() {
                const url = this.responseURL;
                if (isVideoUrl(url)) {
                    addVideo(url, 'xhr');
                }
            });
            return originalXHRSend.apply(this, args);
        };
        
        // Override fetch
        const originalFetch = window.fetch;
        window.fetch = function(url, ...args) {
            const urlString = typeof url === 'string' ? url : url.url;
            if (isVideoUrl(urlString)) {
                capturedRequests.set(urlString, {
                    url: urlString,
                    method: 'fetch',
                    timestamp: Date.now()
                });
                
                return originalFetch.apply(this, [url, ...args]).then(response => {
                    if (response.ok && isVideoUrl(urlString)) {
                        addVideo(urlString, 'fetch');
                    }
                    return response;
                });
            }
            return originalFetch.apply(this, [url, ...args]);
        };
    }
    
    // Add video to detected list
    function addVideo(url, sourceInfo) {
        if (!url || url.startsWith('blob:') || url.startsWith('data:')) {
            return;
        }
        
        // Normalize URL
        const normalizedUrl = normalizeUrl(url);
        
        // Check if already detected
        if (detectedVideos.has(normalizedUrl)) {
            return;
        }
        
        const videoInfo = typeof sourceInfo === 'string' ? {
            url: normalizedUrl,
            type: getVideoType(normalizedUrl),
            name: getVideoName(normalizedUrl) || document.title,
            source: sourceInfo
        } : sourceInfo;
        
        detectedVideos.set(normalizedUrl, videoInfo);
        console.log('Video detected:', videoInfo);
        
        // Notify background script
        chrome.runtime.sendMessage({
            action: 'videoDetected',
            video: videoInfo
        }).catch(err => console.error('Error sending message:', err));
    }
    
    // Check if URL is a video
    function isVideoUrl(url) {
        if (!url) return false;
        
        const urlLower = url.toLowerCase();
        
        // Check extensions
        const hasVideoExtension = VIDEO_EXTENSIONS.some(ext => urlLower.includes(ext));
        if (hasVideoExtension) return true;
        
        // Check for streaming formats
        if (urlLower.includes('m3u8') || urlLower.includes('.mpd') || urlLower.includes('.ts')) {
            return true;
        }
        
        // Check for common video patterns
        const videoPatterns = [
            /video[s]?\//i,
            /stream[s]?\//i,
            /media\//i,
            /\.mp4/i,
            /\.webm/i,
            /\.m3u8/i,
            /\.mpd/i
        ];
        
        return videoPatterns.some(pattern => pattern.test(url));
    }
    
    // Check if URL is an image
    function isImageUrl(url) {
        if (!url) return false;
        
        const urlLower = url.toLowerCase();
        
        // Check extensions
        return IMAGE_EXTENSIONS.some(ext => urlLower.includes(ext));
    }
    
    // Check if URL is media (video, image, audio, document)
    function isMediaUrl(url) {
        return isVideoUrl(url) || isImageUrl(url) || isAudioUrl(url) || isDocumentUrl(url);
    }
    
    // Check if URL is audio
    function isAudioUrl(url) {
        if (!url) return false;
        const urlLower = url.toLowerCase();
        return AUDIO_EXTENSIONS.some(ext => urlLower.includes(ext));
    }
    
    // Check if URL is document
    function isDocumentUrl(url) {
        if (!url) return false;
        const urlLower = url.toLowerCase();
        return DOCUMENT_EXTENSIONS.some(ext => urlLower.includes(ext));
    }
    
    // Get video type from URL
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
        
        return 'mp4'; // Default
    }
    
    // Get video name from URL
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
    
    // Get media name from URL
    function getMediaName(url) {
        try {
            const urlObj = new URL(url);
            const pathname = urlObj.pathname;
            const filename = pathname.substring(pathname.lastIndexOf('/') + 1);
            return filename || 'media';
        } catch {
            return 'media';
        }
    }
    
    // Normalize URL
    function normalizeUrl(url) {
        try {
            const urlObj = new URL(url, window.location.href);
            return urlObj.href;
        } catch {
            return url;
        }
    }
    
    // Handle messages from popup
    function handleMessage(message, sender, sendResponse) {
        if (message.action === 'getVideos') {
            // Return all detected videos
            const videos = Array.from(detectedVideos.values());
            
            // Filter by settings
            const settings = message.settings || {};
            const filteredVideos = videos.filter(video => {
                if (!settings.detectM3U8 && video.type === 'm3u8') return false;
                if (!settings.detectMPD && video.type === 'mpd') return false;
                if (settings.minSize && video.size && video.size < settings.minSize * 1024 * 1024) return false;
                return true;
            });
            
            sendResponse({ videos: filteredVideos });
            return true;
        }
        
        if (message.action === 'clearVideos') {
            detectedVideos.clear();
            sendResponse({ success: true });
            return true;
        }
    }
    
    // Initialize when page loads
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

