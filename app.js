const tabButtons = document.querySelectorAll('.nav-btn');
const taskPanels = document.querySelectorAll('.task-panel');

tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        taskPanels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.getAttribute('data-target');
        document.getElementById(target).classList.add('active');
    });
});

let t1ActiveIndex = 1;
const t1Slides = document.querySelectorAll('.slider-item');
const t1Total = t1Slides.length;
const t1Pagination = document.getElementById('sliderPagination');

for (let i = 0; i < t1Total; i++) {
    const dot = document.createElement('div');
    dot.classList.add('pagination-dot');
    if (i === t1ActiveIndex) dot.classList.add('active');
    dot.addEventListener('click', () => {
        t1ActiveIndex = i;
        updateCoverflowTransforms();
    });
    t1Pagination.appendChild(dot);
}

function updateCoverflowTransforms() {
    const dots = document.querySelectorAll('.pagination-dot');
    dots.forEach((dot, idx) => {
        if (idx === t1ActiveIndex) dot.classList.add('active');
        else dot.classList.remove('active');
    });

    t1Slides.forEach((slide, idx) => {
        let offset = idx - t1ActiveIndex;
        
        if (offset === 0) {
            slide.style.transform = 'translateX(0) rotateY(0deg) scale(1) translateZ(0)';
            slide.style.opacity = '1';
            slide.style.zIndex = '10';
            slide.style.pointerEvents = 'auto';
        } else if (offset === 1 || (offset === -(t1Total - 1) && idx > t1ActiveIndex)) {
            slide.style.transform = 'translateX(90px) rotateY(-25deg) scale(0.85) translateZ(-150px)';
            slide.style.opacity = '0.7';
            slide.style.zIndex = '5';
            slide.style.pointerEvents = 'none';
        } else if (offset === -1 || (offset === (t1Total - 1) && idx < t1ActiveIndex)) {
            slide.style.transform = 'translateX(-90px) rotateY(25deg) scale(0.85) translateZ(-150px)';
            slide.style.opacity = '0.7';
            slide.style.zIndex = '5';
            slide.style.pointerEvents = 'none';
        } else {
            if (offset > 1) {
                slide.style.transform = 'translateX(180px) rotateY(-25deg) scale(0.7) translateZ(-300px)';
            } else {
                slide.style.transform = 'translateX(-180px) rotateY(25deg) scale(0.7) translateZ(-300px)';
            }
            slide.style.opacity = '0';
            slide.style.zIndex = '1';
            slide.style.pointerEvents = 'none';
        }
    });
}

document.getElementById('nextSlide').addEventListener('click', () => {
    t1ActiveIndex = (t1ActiveIndex + 1) % t1Total;
    updateCoverflowTransforms();
});

document.getElementById('prevSlide').addEventListener('click', () => {
    t1ActiveIndex = (t1ActiveIndex - 1 + t1Total) % t1Total;
    updateCoverflowTransforms();
});

updateCoverflowTransforms();

const t2VideoDataset = [
    {
        id: 'RJTCAL1DRro',
        title: 'L30 Penthouse | Pursuit of a Radical Rhapsody',
        chapters: [
            { time: 0, label: 'Architectural Vision & Foyer' },
            { time: 42, label: 'Double-Height Living Space' },
            { time: 115, label: 'Integrated Master Suite' },
            { time: 184, label: 'Sky-Gardens & Deck' }
        ]
    },
    {
        id: 'jj_aUFX8SV8',
        title: 'After the Rain | Luxury Earth-Sheltered Villas',
        chapters: [
            { time: 0, label: 'The Organic Roof Concept' },
            { time: 55, label: 'Central Living Pavilion' },
            { time: 140, label: 'Gourmet Kitchen Assembly' },
            { time: 220, label: 'Courtyard & Private Pool' }
        ]
    },
    {
        id: 'xmmxkmVSiq0',
        title: 'V40 Courtyard Homes | Radical Design Tour',
        chapters: [
            { time: 0, label: 'Courtyard Centric Layout' },
            { time: 38, label: 'Natural Lighting Corridors' },
            { time: 92, label: 'Bespoke Finished Woodwork' },
            { time: 165, label: 'Subterranean Utility Engine' }
        ]
    }
];

let t2CurrentPointer = 0;
let task2PlayerElement = null;
let task3PlayerElement = null;
let activeTrackingInterval = null;
let formTriggeredLock = sessionStorage.getItem('leadShown') === 'true';
const scriptsLoaded = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
if (!scriptsLoaded) {
    const apiTag = document.createElement('script');
    apiTag.src = "https://www.youtube.com/iframe_api";
    const primaryScript = document.getElementsByTagName('script')[0];
    primaryScript.parentNode.insertBefore(apiTag, primaryScript);
}

function onYouTubeIframeAPIReady() {
    buildTask2CarouselPlayer();
    buildTask3InterceptionPlayer();
}

function buildTask2CarouselPlayer() {
    const activeTarget = t2VideoDataset[t2CurrentPointer];
    document.getElementById('currentVideoTitle').innerText = activeTarget.title;
    populateChaptersUI(activeTarget.chapters);

    task2PlayerElement = new YT.Player('task2Player', {
        height: '100%',
        width: '100%',
        videoId: activeTarget.id,
        playerVars: {
            'playsinline': 1,
            'rel': 0,
            'modestbranding': 1
        },
        events: {
            'onStateChange': handleCarouselStateTracking
        }
    });
}

function populateChaptersUI(chapterNodes) {
    const container = document.getElementById('chaptersContainer');
    container.innerHTML = '';
    
    chapterNodes.forEach((node, position) => {
        const itemButton = document.createElement('button');
        itemButton.classList.add('chapter-node');
        if (position === 0) itemButton.classList.add('active');
        
        const formatMinutes = Math.floor(node.time / 60).toString().padStart(2, '0');
        const formatSeconds = (node.time % 60).toString().padStart(2, '0');
        
        itemButton.innerHTML = `
            <span class="chapter-title-string">${node.label}</span>
            <span class="chapter-time-stamp">${formatMinutes}:${formatSeconds}</span>
        `;
        
        itemButton.addEventListener('click', () => {
            if (task2PlayerElement && typeof task2PlayerElement.seekTo === 'function') {
                task2PlayerElement.seekTo(node.time, true);
                task2PlayerElement.playVideo();
            }
        });
        
        container.appendChild(itemButton);
    });
}

let carouselUpdateTimer = null;
function handleCarouselStateTracking(event) {
    if (event.data === YT.PlayerState.PLAYING) {
        carouselUpdateTimer = setInterval(() => {
            const timePassed = task2PlayerElement.getCurrentTime();
            const chapters = t2VideoDataset[t2CurrentPointer].chapters;
            let activeIdx = 0;
            
            for (let i = 0; i < chapters.length; i++) {
                if (timePassed >= chapters[i].time) {
                    activeIdx = i;
                }
            }
            
            const renderedNodes = document.querySelectorAll('#chaptersContainer .chapter-node');
            renderedNodes.forEach((btn, idx) => {
                if (idx === activeIdx) btn.classList.add('active');
                else btn.classList.remove('active');
            });
        }, 250);
    } else {
        if (carouselUpdateTimer) clearInterval(carouselUpdateTimer);
    }
}

function rotateCarouselVideo(step) {
    t2CurrentPointer = (t2CurrentPointer + step + t2VideoDataset.length) % t2VideoDataset.length;
    const target = t2VideoDataset[t2CurrentPointer];
    document.getElementById('currentVideoTitle').innerText = target.title;
    populateChaptersUI(target.chapters);
    
    if (task2PlayerElement && typeof task2PlayerElement.loadVideoById === 'function') {
        task2PlayerElement.loadVideoById(target.id);
    }
}

document.getElementById('prevVideoBtn').addEventListener('click', () => rotateCarouselVideo(-1));
document.getElementById('nextVideoBtn').addEventListener('click', () => rotateCarouselVideo(1));

function buildTask3InterceptionPlayer() {
    task3PlayerElement = new YT.Player('task3Player', {
        height: '100%',
        width: '100%',
        videoId: 'RJTCAL1DRro',
        playerVars: {
            'playsinline': 1,
            'rel': 0,
            'controls': 1
        },
        events: {
            'onStateChange': handleLeadTrackingEngine
        }
    });
}

function handleLeadTrackingEngine(event) {
    if (event.data === YT.PlayerState.PLAYING) {
        activeTrackingInterval = setInterval(() => {
            if (!task3PlayerElement || typeof task3PlayerElement.getCurrentTime !== 'function') return;
            
            const currentTicks = task3PlayerElement.getCurrentTime();
            document.getElementById('liveTimerStatus').innerText = currentTicks.toFixed(1) + 's';
            
            if (currentTicks >= 6.0 && !formTriggeredLock) {
    formTriggeredLock = true;
    sessionStorage.setItem('leadShown', 'true');

    task3PlayerElement.pauseVideo();
    document.getElementById('leadCaptureModal').classList.add('active');
    document.getElementById('lockStatus').innerText = 'Triggered & Closed';

    clearInterval(activeTrackingInterval);
}
        }, 100);
    } else {
        if (activeTrackingInterval) clearInterval(activeTrackingInterval);
    }
}

function clearModalOverlay() {
    document.getElementById('leadCaptureModal').classList.remove('active');
    if (task3PlayerElement && typeof task3PlayerElement.playVideo === 'function') {
        task3PlayerElement.playVideo();
    }
}

document.getElementById('skipFormBtn').addEventListener('click', clearModalOverlay);

document.getElementById('leadGenerationForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const leadData = {
        name: document.getElementById('leadName').value,
        email: document.getElementById('leadEmail').value,
        phone: document.getElementById('leadPhone').value
    };

    console.log('Lead Captured:', leadData);

    alert('Thank you! Your details have been submitted successfully.');
    clearModalOverlay();
});

document.getElementById('generateChaptersBtn').addEventListener('click', () => {
    const directUrl = document.getElementById('targetYoutubeUrl').value.trim() || 'https://www.youtube.com/watch?v=RJTCAL1DRro';
    let computedId = '';
    
    if (directUrl.includes('v=')) {
        computedId = directUrl.split('v=')[1].split('&')[0];
    } else if (directUrl.includes('youtu.be/')) {
        computedId = directUrl.split('youtu.be/')[1].split('?')[0];
    } else {
        computedId = directUrl;
    }
    
    if (computedId.length !== 11) {
        alert('Invalid YouTube Identifier configuration detected.');
        return;
    }
    
    const textTimeline = `00:00 Architectural Primer & Arrival\n00:45 Structural Walkthrough Sequence\n01:30 Environmental Impact Overview\n02:15 Interior Ergonomics & Sizing\n03:00 Closing Valuation Review`;
    
    const stringEmbedCode = `<div class="embed-scope" style="max-width:640px; margin:0 auto;">
    <iframe width="100%" height="360" src="https://www.youtube.com/embed/${computedId}" frameborder="0" allowfullscreen></iframe>
</div>`;
    
    document.getElementById('ytDescriptionOutput').value = textTimeline;
    document.getElementById('htmlEmbedOutput').value = stringEmbedCode;
    document.getElementById('generatorOutputSplit').style.display = 'grid';
window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;});