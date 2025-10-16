// Advanced video detector - injected into page context
// This script has access to the actual page JavaScript and can detect videos
// that might be hidden from regular content scripts

(function() {
    'use strict';
    
    console.log('Video Downloader: Advanced detector loaded');
    
    // Store original functions
    const originalCreateElement = document.createElement;
    const originalSetAttribute = Element.prototype.setAttribute;
    const originalAppendChild = Node.prototype.appendChild;
    
    // Track video sources
    const detectedSources = new Set();
    
    // Intercept video element creation
    document.createElement = function(tagName) {
        const element = originalCreateElement.call(document, tagName);
        
        if (tagName.toLowerCase() === 'video') {
            console.log('Video element created');
            
            // Monitor src changes
            const srcDescriptor = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
            Object.defineProperty(element, 'src', {
                get: function() {
                    return srcDescriptor.get.call(this);
                },
                set: function(value) {
                    console.log('Video src set:', value);
                    if (value) {
                        detectedSources.add(value);
                        window.postMessage({
                            type: 'VIDEO_DETECTED',
                            source: 'element-creation',
                            url: value
                        }, '*');
                    }
                    return srcDescriptor.set.call(this, value);
                }
            });
        }
        
        return element;
    };
    
    // Intercept setAttribute for video elements
    Element.prototype.setAttribute = function(name, value) {
        if (this.tagName === 'VIDEO' && name.toLowerCase() === 'src') {
            console.log('Video src attribute set:', value);
            if (value) {
                detectedSources.add(value);
                window.postMessage({
                    type: 'VIDEO_DETECTED',
                    source: 'set-attribute',
                    url: value
                }, '*');
            }
        }
        return originalSetAttribute.call(this, name, value);
    };
    
    // Monitor MediaSource API
    if (window.MediaSource) {
        const originalAddSourceBuffer = MediaSource.prototype.addSourceBuffer;
        MediaSource.prototype.addSourceBuffer = function(mimeType) {
            console.log('MediaSource buffer added:', mimeType);
            
            window.postMessage({
                type: 'MEDIA_SOURCE_DETECTED',
                mimeType: mimeType
            }, '*');
            
            return originalAddSourceBuffer.call(this, mimeType);
        };
    }
    
    // Monitor Blob creation
    const originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = function(obj) {
        const url = originalCreateObjectURL.call(this, obj);
        
        if (obj instanceof Blob) {
            console.log('Blob URL created:', url, 'Type:', obj.type);
            
            if (obj.type.startsWith('video/')) {
                window.postMessage({
                    type: 'BLOB_VIDEO_DETECTED',
                    blobUrl: url,
                    mimeType: obj.type,
                    size: obj.size
                }, '*');
            }
        }
        
        return url;
    };
    
    // Monitor HLS.js if present
    function monitorHLS() {
        if (window.Hls) {
            const originalLoadSource = window.Hls.prototype.loadSource;
            window.Hls.prototype.loadSource = function(url) {
                console.log('HLS source loaded:', url);
                window.postMessage({
                    type: 'HLS_DETECTED',
                    url: url
                }, '*');
                return originalLoadSource.call(this, url);
            };
        }
    }
    
    // Monitor Dash.js if present
    function monitorDash() {
        if (window.dashjs && window.dashjs.MediaPlayer) {
            const originalInitialize = window.dashjs.MediaPlayer.prototype.initialize;
            window.dashjs.MediaPlayer.prototype.initialize = function(view, source) {
                if (source) {
                    console.log('DASH source loaded:', source);
                    window.postMessage({
                        type: 'DASH_DETECTED',
                        url: source
                    }, '*');
                }
                return originalInitialize.call(this, view, source);
            };
        }
    }
    
    // Monitor Video.js if present
    function monitorVideoJS() {
        if (window.videojs) {
            const originalSrc = window.videojs.prototype.src;
            window.videojs.prototype.src = function(source) {
                if (source) {
                    console.log('Video.js source:', source);
                    const url = typeof source === 'string' ? source : source.src;
                    if (url) {
                        window.postMessage({
                            type: 'VIDEOJS_DETECTED',
                            url: url
                        }, '*');
                    }
                }
                return originalSrc.call(this, source);
            };
        }
    }
    
    // Initialize monitoring
    setTimeout(() => {
        monitorHLS();
        monitorDash();
        monitorVideoJS();
    }, 1000);
    
    // Listen for DOMContentLoaded
    document.addEventListener('DOMContentLoaded', () => {
        console.log('Detector: DOM loaded, scanning for existing videos');
        
        // Scan for existing video elements
        const videos = document.querySelectorAll('video');
        videos.forEach(video => {
            if (video.src) {
                console.log('Existing video found:', video.src);
                window.postMessage({
                    type: 'VIDEO_DETECTED',
                    source: 'existing-element',
                    url: video.src
                }, '*');
            }
            
            // Check source elements
            const sources = video.querySelectorAll('source');
            sources.forEach(source => {
                if (source.src) {
                    console.log('Existing source found:', source.src);
                    window.postMessage({
                        type: 'VIDEO_DETECTED',
                        source: 'existing-source',
                        url: source.src
                    }, '*');
                }
            });
        });
    });
    
    console.log('Video Downloader: Advanced detector initialized');
})();

