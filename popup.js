// State management
let detectedVideos = [];
let settings = {
    autoDetect: true,
    detectM3U8: true,
    detectMPD: true,
    minSize: 1
};

// DOM Elements
const elements = {
    statusIcon: null,
    statusText: null,
    videoCount: null,
    videoList: null,
    noVideos: null,
    directUrl: null,
    downloadUrlBtn: null,
    advancedToggle: null,
    advancedSection: null,
    refreshBtn: null,
    clearBtn: null,
    totalDownloads: null,
    activeTab: null,
    autoDetect: null,
    detectM3U8: null,
    detectMPD: null,
    minSize: null
};

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
    initializeElements();
    loadSettings();
    setupEventListeners();
    await scanForVideos();
    updateStats();
});

// Initialize DOM elements
function initializeElements() {
    elements.statusIcon = document.getElementById('statusIcon');
    elements.statusText = document.getElementById('statusText');
    elements.videoCount = document.getElementById('videoCount');
    elements.videoList = document.getElementById('videoList');
    elements.noVideos = document.getElementById('noVideos');
    elements.directUrl = document.getElementById('directUrl');
    elements.downloadUrlBtn = document.getElementById('downloadUrlBtn');
    elements.advancedToggle = document.getElementById('advancedToggle');
    elements.advancedSection = document.getElementById('advancedSection');
    elements.refreshBtn = document.getElementById('refreshBtn');
    elements.clearBtn = document.getElementById('clearBtn');
    elements.totalDownloads = document.getElementById('totalDownloads');
    elements.activeTab = document.getElementById('activeTab');
    elements.autoDetect = document.getElementById('autoDetect');
    elements.detectM3U8 = document.getElementById('detectM3U8');
    elements.detectMPD = document.getElementById('detectMPD');
    elements.minSize = document.getElementById('minSize');
}

// Load settings from storage
async function loadSettings() {
    try {
        const stored = await chrome.storage.local.get(['settings', 'totalDownloads']);
        if (stored.settings) {
            settings = { ...settings, ...stored.settings };
        }
        
        // Update UI with loaded settings
        elements.autoDetect.checked = settings.autoDetect;
        elements.detectM3U8.checked = settings.detectM3U8;
        elements.detectMPD.checked = settings.detectMPD;
        elements.minSize.value = settings.minSize;
        
        // Update download count
        if (stored.totalDownloads) {
            elements.totalDownloads.textContent = stored.totalDownloads;
        }
    } catch (error) {
        console.error('Error loading settings:', error);
    }
}

// Save settings to storage
async function saveSettings() {
    try {
        await chrome.storage.local.set({ settings });
    } catch (error) {
        console.error('Error saving settings:', error);
    }
}

// Setup event listeners
function setupEventListeners() {
    // Direct URL download
    elements.downloadUrlBtn.addEventListener('click', handleDirectDownload);
    elements.directUrl.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleDirectDownload();
    });
    
    // Advanced options toggle
    elements.advancedToggle.addEventListener('click', () => {
        elements.advancedSection.classList.toggle('collapsed');
    });
    
    // Settings changes
    elements.autoDetect.addEventListener('change', (e) => {
        settings.autoDetect = e.target.checked;
        saveSettings();
    });
    
    elements.detectM3U8.addEventListener('change', (e) => {
        settings.detectM3U8 = e.target.checked;
        saveSettings();
    });
    
    elements.detectMPD.addEventListener('change', (e) => {
        settings.detectMPD = e.target.checked;
        saveSettings();
    });
    
    elements.minSize.addEventListener('change', (e) => {
        settings.minSize = parseFloat(e.target.value) || 0;
        saveSettings();
    });
    
    // Action buttons
    elements.refreshBtn.addEventListener('click', async () => {
        await scanForVideos();
    });
    
    elements.clearBtn.addEventListener('click', () => {
        detectedVideos = [];
        updateVideoList();
        updateStatus('🔍', 'Cleared. Ready to scan...');
    });
}

// Scan for videos in current tab
async function scanForVideos() {
    try {
        updateStatus('🔍', 'Scanning for videos...');
        
        // Get current tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        if (!tab) {
            updateStatus('❌', 'No active tab found');
            return;
        }
        
        // Update active tab display
        const url = new URL(tab.url);
        elements.activeTab.textContent = url.hostname;
        
        // Send message to content script
        try {
            const response = await chrome.tabs.sendMessage(tab.id, {
                action: 'getVideos',
                settings: settings
            });
            
            if (response && response.videos) {
                detectedVideos = response.videos;
                updateVideoList();
                
                if (detectedVideos.length > 0) {
                    updateStatus('✅', `Found ${detectedVideos.length} video${detectedVideos.length > 1 ? 's' : ''}`);
                } else {
                    updateStatus('ℹ️', 'No videos detected');
                }
            } else {
                updateStatus('ℹ️', 'No videos detected');
            }
        } catch (error) {
            console.error('Error communicating with content script:', error);
            updateStatus('⚠️', 'Page not ready. Try refreshing the page.');
        }
    } catch (error) {
        console.error('Error scanning for videos:', error);
        updateStatus('❌', 'Error scanning page');
    }
}

// Update video list UI
function updateVideoList() {
    elements.videoCount.textContent = detectedVideos.length;
    elements.videoList.innerHTML = '';
    
    if (detectedVideos.length === 0) {
        elements.videoList.style.display = 'none';
        elements.noVideos.style.display = 'block';
        return;
    }
    
    elements.videoList.style.display = 'flex';
    elements.noVideos.style.display = 'none';
    
    detectedVideos.forEach((video, index) => {
        const videoItem = createVideoItem(video, index);
        elements.videoList.appendChild(videoItem);
    });
}

// Create video item element
function createVideoItem(video, index) {
    const item = document.createElement('div');
    item.className = 'video-item';
    
    const info = document.createElement('div');
    info.className = 'video-info';
    
    const name = document.createElement('div');
    name.className = 'video-name';
    name.textContent = video.name || `Video ${index + 1}`;
    name.title = video.url;
    
    const details = document.createElement('div');
    details.className = 'video-details';
    
    const type = document.createElement('span');
    type.className = 'video-type';
    type.textContent = video.type.toUpperCase();
    
    details.appendChild(type);
    
    if (video.size) {
        const size = document.createElement('span');
        size.className = 'video-size';
        size.textContent = formatSize(video.size);
        details.appendChild(size);
    }
    
    info.appendChild(name);
    info.appendChild(details);
    
    const actions = document.createElement('div');
    actions.className = 'video-actions';
    
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'btn-download';
    downloadBtn.innerHTML = '<span>⬇️</span> Download';
    downloadBtn.addEventListener('click', () => downloadVideo(video));
    
    actions.appendChild(downloadBtn);
    
    item.appendChild(info);
    item.appendChild(actions);
    
    return item;
}

// Download video
async function downloadVideo(video) {
    try {
        // Send download request to background script
        await chrome.runtime.sendMessage({
            action: 'download',
            url: video.url,
            filename: video.name || generateFilename(video.type)
        });
        
        // Update download count
        const result = await chrome.storage.local.get(['totalDownloads']);
        const totalDownloads = (result.totalDownloads || 0) + 1;
        await chrome.storage.local.set({ totalDownloads });
        elements.totalDownloads.textContent = totalDownloads;
        
        updateStatus('✅', 'Download started!');
    } catch (error) {
        console.error('Error downloading video:', error);
        updateStatus('❌', 'Download failed');
    }
}

// Handle direct URL download
async function handleDirectDownload() {
    const url = elements.directUrl.value.trim();
    
    if (!url) {
        updateStatus('⚠️', 'Please enter a valid URL');
        return;
    }
    
    if (!isValidUrl(url)) {
        updateStatus('⚠️', 'Invalid URL format');
        return;
    }
    
    try {
        const type = getVideoTypeFromUrl(url);
        await downloadVideo({
            url: url,
            name: generateFilename(type),
            type: type
        });
        
        elements.directUrl.value = '';
    } catch (error) {
        console.error('Error downloading from URL:', error);
        updateStatus('❌', 'Download failed');
    }
}

// Update status display
function updateStatus(icon, text) {
    elements.statusIcon.textContent = icon;
    elements.statusText.textContent = text;
}

// Update statistics
async function updateStats() {
    try {
        const result = await chrome.storage.local.get(['totalDownloads']);
        if (result.totalDownloads) {
            elements.totalDownloads.textContent = result.totalDownloads;
        }
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

// Utility functions
function formatSize(bytes) {
    if (!bytes || bytes === 0) return 'Unknown';
    
    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));
    const size = (bytes / Math.pow(1024, index)).toFixed(2);
    
    return `${size} ${units[index]}`;
}

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

function getVideoTypeFromUrl(url) {
    const urlLower = url.toLowerCase();
    
    if (urlLower.includes('.m3u8')) return 'm3u8';
    if (urlLower.includes('.mpd')) return 'mpd';
    if (urlLower.includes('.mp4')) return 'mp4';
    if (urlLower.includes('.webm')) return 'webm';
    if (urlLower.includes('.avi')) return 'avi';
    if (urlLower.includes('.mov')) return 'mov';
    if (urlLower.includes('.mkv')) return 'mkv';
    if (urlLower.includes('.flv')) return 'flv';
    
    return 'mp4';
}

function generateFilename(type) {
    const timestamp = new Date().getTime();
    const extension = type === 'm3u8' || type === 'mpd' ? 'mp4' : type;
    return `video_${timestamp}.${extension}`;
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'updateVideos') {
        detectedVideos = message.videos || [];
        updateVideoList();
        updateStatus('✅', `Found ${detectedVideos.length} video${detectedVideos.length > 1 ? 's' : ''}`);
    }
});

