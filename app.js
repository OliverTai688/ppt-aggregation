// State management
let uploadedFiles = [];
let mergedBlob = null;

// DOM elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const filesSection = document.getElementById('filesSection');
const fileList = document.getElementById('fileList');
const mergeBtn = document.getElementById('mergeBtn');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const statusMessage = document.getElementById('statusMessage');

// Initialize Sortable for drag-and-drop reordering
const sortable = new Sortable(fileList, {
    animation: 150,
    ghostClass: 'sortable-ghost',
    handle: '.drag-handle',
    onEnd: function (evt) {
        // Reorder the uploadedFiles array
        const movedFile = uploadedFiles.splice(evt.oldIndex, 1)[0];
        uploadedFiles.splice(evt.newIndex, 0, movedFile);
        updateFileList();
    }
});

// Event listeners
uploadArea.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileSelect);
mergeBtn.addEventListener('click', handleMergeClick);

// Drag and drop events
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter(f => f.name.endsWith('.pptx'));
    addFiles(files);
});

// Handle file selection
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    addFiles(files);
    fileInput.value = ''; // Reset input
}

// Add files to the list
function addFiles(files) {
    files.forEach(file => {
        if (!uploadedFiles.find(f => f.name === file.name)) {
            uploadedFiles.push(file);
        }
    });
    updateFileList();
    updateUI();
}

// Update file list display
function updateFileList() {
    fileList.innerHTML = '';

    uploadedFiles.forEach((file, index) => {
        const li = document.createElement('li');
        li.className = 'file-item';
        li.innerHTML = `
            <div class="file-info">
                <span class="drag-handle">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="3" y1="12" x2="21" y2="12"/>
                        <line x1="3" y1="6" x2="21" y2="6"/>
                        <line x1="3" y1="18" x2="21" y2="18"/>
                    </svg>
                </span>
                <svg class="file-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                </svg>
                <div class="file-details">
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${formatFileSize(file.size)}</div>
                </div>
            </div>
            <button class="remove-btn" onclick="removeFile(${index})">
                <svg class="remove-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
            </button>
        `;
        fileList.appendChild(li);
    });
}

// Remove file from list
function removeFile(index) {
    uploadedFiles.splice(index, 1);
    mergedBlob = null; // Reset merged blob
    updateFileList();
    updateUI();
}

// Update UI state
function updateUI() {
    if (uploadedFiles.length > 0) {
        filesSection.style.display = 'block';
        mergeBtn.disabled = uploadedFiles.length < 2;
    } else {
        filesSection.style.display = 'none';
        mergeBtn.disabled = true;
    }

    // Update button text based on state
    updateButtonState();
}

// Update button state
function updateButtonState() {
    if (mergedBlob) {
        mergeBtn.innerHTML = `
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            下載合併後的簡報
        `;
        mergeBtn.disabled = false;
        mergeBtn.classList.add('btn-success');
        mergeBtn.classList.remove('btn-primary');
    } else {
        mergeBtn.innerHTML = `
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                <polyline points="7.5 4.21 12 6.81 16.5 4.21"/>
                <polyline points="7.5 19.79 7.5 14.6 3 12"/>
                <polyline points="21 12 16.5 14.6 16.5 19.79"/>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                <line x1="12" y1="22.08" x2="12" y2="12"/>
            </svg>
            合併簡報
        `;
        mergeBtn.classList.add('btn-primary');
        mergeBtn.classList.remove('btn-success');
    }
}

// Handle merge button click
function handleMergeClick() {
    if (mergedBlob) {
        // Download the already merged file
        downloadMergedFile();
    } else {
        // Start merging
        mergePresentations();
    }
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Show status message
function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
    setTimeout(() => {
        statusMessage.className = 'status-message';
    }, 5000);
}

// Update progress
function updateProgress(percent, text) {
    progressFill.style.width = percent + '%';
    progressText.textContent = text;
}

// --- Robust PPTX Merger Implementation ---

class PptxMerger {
    constructor(baseFile) {
        this.baseFile = baseFile;
        this.baseZip = null;
        this.contentTypes = null;
        this.slideCount = 0;
        // Maps to track imported resources: key = "fileIndex_originalPath", value = "newPath"
        this.importedResources = new Map();
        this.newContentTypes = [];
        this.newMasters = []; // Track imported masters to add to presentation.xml
    }

    async init() {
        this.baseZip = await JSZip.loadAsync(this.baseFile);

        // Load Content_Types
        const ctXml = await this.baseZip.file('[Content_Types].xml').async('string');
        this.contentTypes = new DOMParser().parseFromString(ctXml, 'text/xml');

        // Get Base Slide Size
        this.baseSlideSize = await this.getSlideSize(this.baseZip);
        console.log('Base Slide Size:', this.baseSlideSize);

        // Count existing slides
        this.baseZip.folder('ppt/slides').forEach((path) => {
            if (path.match(/^slide\d+\.xml$/)) this.slideCount++;
        });
    }

    async getSlideSize(zip) {
        try {
            const xml = await zip.file('ppt/presentation.xml').async('string');
            const doc = new DOMParser().parseFromString(xml, 'text/xml');
            const sldSz = doc.getElementsByTagName('p:sldSz')[0];
            return {
                cx: parseInt(sldSz.getAttribute('cx')),
                cy: parseInt(sldSz.getAttribute('cy'))
            };
        } catch (e) {
            console.warn('Could not determine slide size, defaulting to 16:9', e);
            return { cx: 12192000, cy: 6858000 }; // Default to 16:9 (10 inches x 5.625 inches in EMUs)
        }
    }

    async mergeFile(file, fileIndex) {
        const zip = await JSZip.loadAsync(file);
        const sourceSlideSize = await this.getSlideSize(zip);
        console.log(`File ${fileIndex} Slide Size:`, sourceSlideSize);

        // Calculate scale factors
        const scaleX = this.baseSlideSize.cx / sourceSlideSize.cx;
        const scaleY = this.baseSlideSize.cy / sourceSlideSize.cy;
        // Consider scaling if aspect ratio changes significantly or size is different
        const needsScaling = Math.abs(scaleX - 1) > 0.01 || Math.abs(scaleY - 1) > 0.01;

        // Get slides
        const slides = [];
        zip.folder('ppt/slides').forEach((path, file) => {
            if (path.match(/^slide\d+\.xml$/)) {
                slides.push({ path, file });
            }
        });

        // Sort slides
        slides.sort((a, b) => {
            const numA = parseInt(a.path.match(/\d+/)[0]);
            const numB = parseInt(b.path.match(/\d+/)[0]);
            return numA - numB;
        });

        for (const slide of slides) {
            this.slideCount++;
            const newSlideName = `ppt/slides/slide${this.slideCount}.xml`;

            // 1. Import Slide XML
            let slideXml = await slide.file.async('string');

            // Apply scaling if needed
            if (needsScaling) {
                slideXml = this.scaleSlideContent(slideXml, sourceSlideSize, this.baseSlideSize);
            }

            // 2. Process Slide Relationships (Layouts, Media, etc.)
            const relPath = `ppt/slides/_rels/${slide.path}.rels`;
            const relFile = zip.file(relPath);

            if (relFile) {
                let relXml = await relFile.async('string');
                relXml = await this.processRelationships(zip, relXml, fileIndex, 'ppt/slides');
                this.baseZip.file(`ppt/slides/_rels/slide${this.slideCount}.xml.rels`, relXml);
            }

            this.baseZip.file(newSlideName, slideXml);
            this.addContentType(`/ppt/slides/slide${this.slideCount}.xml`, 'application/vnd.openxmlformats-officedocument.presentationml.slide+xml');
        }
    }

    scaleSlideContent(xml, sourceSize, baseSize) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(xml, 'text/xml');
        const spTree = doc.getElementsByTagName('p:spTree')[0];

        if (!spTree) return xml;

        // Find the last property element to know where to insert the group
        // Usually p:nvGrpSpPr then p:grpSpPr
        let insertAfterNode = null;
        for (let i = 0; i < spTree.childNodes.length; i++) {
            const node = spTree.childNodes[i];
            if (node.nodeName === 'p:grpSpPr' || node.nodeName === 'p:nvGrpSpPr') {
                insertAfterNode = node;
            }
        }

        // Collect all shapes to be grouped
        const shapesToGroup = [];
        let currentNode = insertAfterNode ? insertAfterNode.nextSibling : spTree.firstChild;

        while (currentNode) {
            const nextNode = currentNode.nextSibling;
            // Only group actual shape elements, not comments or text nodes
            if (currentNode.nodeType === 1) { // Node.ELEMENT_NODE
                shapesToGroup.push(currentNode);
            }
            currentNode = nextNode;
        }

        if (shapesToGroup.length === 0) return xml;

        // Create Group Shape
        const grpSp = doc.createElement('p:grpSp');

        // Group Properties
        const nvGrpSpPr = doc.createElement('p:nvGrpSpPr');
        nvGrpSpPr.innerHTML = `
            <p:cNvPr id="9999" name="ScaledGroup"/>
            <p:cNvGrpSpPr/>
            <p:nvPr/>
        `;
        grpSp.appendChild(nvGrpSpPr);

        const grpSpPr = doc.createElement('p:grpSpPr');
        grpSpPr.innerHTML = `
            <a:xfrm>
                <a:off x="0" y="0"/>
                <a:ext cx="${baseSize.cx}" cy="${baseSize.cy}"/>
                <a:chOff x="0" y="0"/>
                <a:chExt cx="${sourceSize.cx}" cy="${sourceSize.cy}"/>
            </a:xfrm>
        `;
        grpSp.appendChild(grpSpPr);

        // Move shapes into group
        shapesToGroup.forEach(shape => {
            spTree.removeChild(shape);
            grpSp.appendChild(shape);
        });

        spTree.appendChild(grpSp);

        return new XMLSerializer().serializeToString(doc);
    }

    async processRelationships(zip, relXml, fileIndex, currentDir) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(relXml, 'text/xml');
        const rels = Array.from(doc.getElementsByTagName('Relationship'));

        console.log(`Processing ${rels.length} relationships for dir: ${currentDir}`);

        for (const rel of rels) {
            const target = rel.getAttribute('Target');
            const type = rel.getAttribute('Type');

            // Resolve relative path
            let absoluteTarget = target;
            if (!target.startsWith('/')) {
                // Simple path resolution (works for standard PPTX structure)
                if (target.startsWith('../')) {
                    absoluteTarget = 'ppt/' + target.substring(3);
                } else {
                    absoluteTarget = currentDir + '/' + target;
                }
            } else {
                absoluteTarget = target.substring(1); // Remove leading /
            }

            try {
                // Handle different resource types
                if (type.includes('/slideLayout')) {
                    const newPath = await this.importResource(zip, absoluteTarget, fileIndex, 'slideLayout');
                    rel.setAttribute('Target', '../slideLayouts/' + newPath.split('/').pop());
                } else if (type.includes('/slideMaster')) {
                    const newPath = await this.importResource(zip, absoluteTarget, fileIndex, 'slideMaster');
                    rel.setAttribute('Target', '../slideMasters/' + newPath.split('/').pop());
                } else if (type.includes('/theme')) {
                    const newPath = await this.importResource(zip, absoluteTarget, fileIndex, 'theme');
                    rel.setAttribute('Target', '../theme/' + newPath.split('/').pop());
                } else if (type.includes('/image') || type.includes('/video') || type.includes('/audio') || type.includes('/media')) {
                    const newPath = await this.importMedia(zip, absoluteTarget, fileIndex);
                    // Media paths are usually relative like "../media/image1.png"
                    rel.setAttribute('Target', '../media/' + newPath.split('/').pop());
                } else if (type.includes('/notesSlide')) {
                    // Skip notes for now to simplify
                    rel.parentNode.removeChild(rel);
                }
            } catch (err) {
                console.error(`Error processing relationship ${target}:`, err);
            }
        }

        return new XMLSerializer().serializeToString(doc);
    }

    async importResource(zip, path, fileIndex, type) {
        const key = `${fileIndex}_${path}`;
        if (this.importedResources.has(key)) {
            return this.importedResources.get(key);
        }

        console.log(`Importing resource: ${path} (Type: ${type})`);

        const file = zip.file(path);
        if (!file) {
            console.warn(`Resource not found: ${path}`);
            return path;
        }

        // Generate unique name
        const ext = path.split('.').pop();
        const name = path.split('/').pop().replace(`.${ext}`, '');
        const newName = `${name}_src${fileIndex}.${ext}`;

        let targetDir = '';
        let contentType = '';

        if (type === 'slideLayout') {
            targetDir = 'ppt/slideLayouts';
            contentType = 'application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml';
        } else if (type === 'slideMaster') {
            targetDir = 'ppt/slideMasters';
            contentType = 'application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml';
        } else if (type === 'theme') {
            targetDir = 'ppt/theme';
            contentType = 'application/vnd.openxmlformats-officedocument.presentationml.theme+xml';
        }

        const newPath = `${targetDir}/${newName}`;

        // Register EARLY to prevent infinite recursion if circular dependencies exist
        this.importedResources.set(key, newPath);

        // If it's a master, track it for presentation.xml update
        if (type === 'slideMaster') {
            this.newMasters.push(newPath);
        }

        try {
            // 1. Copy XML content
            let content = await file.async('string');
            this.baseZip.file(newPath, content);

            // 2. Process its relationships (Recursive!)
            const relPath = path.replace(/([^\/]+)$/, '_rels/$1.rels');
            const relFile = zip.file(relPath);

            if (relFile) {
                let relXml = await relFile.async('string');
                relXml = await this.processRelationships(zip, relXml, fileIndex, targetDir);
                this.baseZip.file(`${targetDir}/_rels/${newName}.rels`, relXml);
            }

            this.addContentType(`/${newPath}`, contentType);
            return newPath;
        } catch (err) {
            console.error(`Failed to import resource ${path}:`, err);
            throw err;
        }
    }

    async importMedia(zip, path, fileIndex) {
        const key = `${fileIndex}_${path}`;
        if (this.importedResources.has(key)) {
            return this.importedResources.get(key);
        }

        const file = zip.file(path);
        if (!file) return path;

        const ext = path.split('.').pop();
        const name = path.split('/').pop().replace(`.${ext}`, '');
        const newName = `${name}_src${fileIndex}.${ext}`;
        const newPath = `ppt/media/${newName}`;

        const content = await file.async('blob');
        this.baseZip.file(newPath, content);

        this.importedResources.set(key, newPath);
        return newPath;
    }

    addContentType(partName, contentType) {
        this.newContentTypes.push({ partName, contentType });
    }

    async finalize() {
        // 1. Update [Content_Types].xml
        const types = this.contentTypes.getElementsByTagName('Types')[0];
        this.newContentTypes.forEach(item => {
            // Check if override exists
            const exists = Array.from(types.getElementsByTagName('Override')).some(
                el => el.getAttribute('PartName') === item.partName
            );
            if (!exists) {
                const override = this.contentTypes.createElement('Override');
                override.setAttribute('PartName', item.partName);
                override.setAttribute('ContentType', item.contentType);
                types.appendChild(override);
            }
        });
        this.baseZip.file('[Content_Types].xml', new XMLSerializer().serializeToString(this.contentTypes));

        // 2. Update presentation.xml and its relationships
        const presXmlStr = await this.baseZip.file('ppt/presentation.xml').async('string');
        const presDoc = new DOMParser().parseFromString(presXmlStr, 'text/xml');

        const presRelStr = await this.baseZip.file('ppt/_rels/presentation.xml.rels').async('string');
        const presRelDoc = new DOMParser().parseFromString(presRelStr, 'text/xml');
        const relationships = presRelDoc.getElementsByTagName('Relationships')[0];

        // --- Handle Slides ---
        const sldIdLst = presDoc.getElementsByTagName('p:sldIdLst')[0];
        while (sldIdLst.firstChild) sldIdLst.removeChild(sldIdLst.firstChild);

        // Remove old slide relationships
        const rels = Array.from(relationships.getElementsByTagName('Relationship'));
        let maxRid = 0;
        rels.forEach(rel => {
            const ridMatch = rel.getAttribute('Id').match(/rId(\d+)/);
            if (ridMatch) maxRid = Math.max(maxRid, parseInt(ridMatch[1]));

            if (rel.getAttribute('Type').includes('/slide') && !rel.getAttribute('Type').includes('Master') && !rel.getAttribute('Type').includes('Layout')) {
                relationships.removeChild(rel);
            }
        });

        // Add slides
        for (let i = 1; i <= this.slideCount; i++) {
            maxRid++;
            const rId = `rId${maxRid}`;

            // Add to presentation.xml
            const sldId = presDoc.createElement('p:sldId');
            sldId.setAttribute('id', (255 + i).toString());
            sldId.setAttribute('r:id', rId);
            sldIdLst.appendChild(sldId);

            // Add to relationships
            const rel = presRelDoc.createElement('Relationship');
            rel.setAttribute('Id', rId);
            rel.setAttribute('Type', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide');
            rel.setAttribute('Target', `slides/slide${i}.xml`);
            relationships.appendChild(rel);
        }

        // --- Handle New Masters ---
        if (this.newMasters.length > 0) {
            const sldMasterIdLst = presDoc.getElementsByTagName('p:sldMasterIdLst')[0];

            // Find max master ID
            let maxMasterId = 2147483648; // Default starting ID for new masters
            Array.from(sldMasterIdLst.getElementsByTagName('p:sldMasterId')).forEach(el => {
                const id = parseInt(el.getAttribute('id'));
                if (id >= maxMasterId) maxMasterId = id + 1;
            });

            for (const masterPath of this.newMasters) {
                maxRid++;
                const rId = `rId${maxRid}`;

                // Add to presentation.xml
                const masterId = presDoc.createElement('p:sldMasterId');
                masterId.setAttribute('id', maxMasterId.toString());
                masterId.setAttribute('r:id', rId);
                sldMasterIdLst.appendChild(masterId);
                maxMasterId++;

                // Add to relationships
                const rel = presRelDoc.createElement('Relationship');
                rel.setAttribute('Id', rId);
                rel.setAttribute('Type', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster');
                // masterPath is like "ppt/slideMasters/master1_src2.xml"
                // Target should be "slideMasters/master1_src2.xml" relative to ppt/
                rel.setAttribute('Target', masterPath.replace('ppt/', ''));
                relationships.appendChild(rel);
            }
        }

        this.baseZip.file('ppt/presentation.xml', new XMLSerializer().serializeToString(presDoc));
        this.baseZip.file('ppt/_rels/presentation.xml.rels', new XMLSerializer().serializeToString(presRelDoc));

        return this.baseZip.generateAsync({
            type: 'blob',
            mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        });
    }
}

async function mergePresentations() {
    if (uploadedFiles.length < 2) {
        showStatus('請至少上傳 2 個 PPTX 檔案', 'error');
        return;
    }

    mergeBtn.disabled = true;
    mergeBtn.innerHTML = `
        <svg class="btn-icon spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
        </svg>
        處理中...
    `;
    progressSection.style.display = 'block';
    updateProgress(0, '初始化...');

    try {
        const merger = new PptxMerger(uploadedFiles[0]);
        await merger.init();

        // Process subsequent files
        for (let i = 1; i < uploadedFiles.length; i++) {
            updateProgress(10 + (i / uploadedFiles.length) * 80, `合併檔案 ${uploadedFiles[i].name}...`);
            await merger.mergeFile(uploadedFiles[i], i);
        }

        updateProgress(95, '最終打包...');
        mergedBlob = await merger.finalize();

        updateProgress(100, '完成！');
        showStatus('合併成功！', 'success');
        setTimeout(() => {
            progressSection.style.display = 'none';
        }, 1500);
        updateButtonState();

    } catch (error) {
        console.error('Merge error:', error);
        showStatus('合併失敗: ' + error.message, 'error');
        progressSection.style.display = 'none';
        mergedBlob = null;
        updateButtonState();
    }
}

function downloadMergedFile() {
    if (!mergedBlob) return;
    const url = URL.createObjectURL(mergedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `merged_presentation_${Date.now()}.pptx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
