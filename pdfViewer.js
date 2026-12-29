
pdfjsLib.GlobalWorkerOptions.workerSrc =
'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

document.querySelectorAll('.pdfViewer').forEach(viewer => {

    const pdfPath = viewer.dataset.pdf;

    viewer.innerHTML = `
        <a href="${pdfPath}" target="_blank" class="pdfPopout" title="Open PDF in new tab">
            <svg xmlns="http://www.w3.org/2000/svg"
                width="20" height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round">

                <path d="M14 3h7v7"/>
                <path d="M10 14L21 3"/>
                <path d="M21 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h6"/>

            </svg>
        </a>

        <div class="pdfPages"></div>

        <div class="pdfToolbar">
            <span class="currentPage">1</span> /
            <span class="totalPages">?</span>

            <button class="zoomOut">−</button>
            <span class="zoomLevel">100%</span>
            <button class="zoomIn">+</button>
        </div>
    `;

    let pdf;
    let scale = 1;

    const pages = viewer.querySelector('.pdfPages');
    const zoomDisplay = viewer.querySelector('.zoomLevel');

    pdfjsLib.getDocument(encodeURI(pdfPath)).promise.then(doc => {
        pdf = doc;
        viewer.querySelector('.totalPages').textContent = pdf.numPages;
        renderPDF();
    }).catch(error => {
        console.error('Failed to load PDF:', pdfPath, error);
        pages.textContent = 'Unable to load PDF.';
    });

    async function renderPDF() {
        pages.innerHTML = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale });

            const outputScale = window.devicePixelRatio || 1;

            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            canvas.width = Math.floor(viewport.width * outputScale);
            canvas.height = Math.floor(viewport.height * outputScale);

            canvas.style.width = viewport.width + 'px';
            canvas.style.height = viewport.height + 'px';

            const pageWrapper = document.createElement('div');
            pageWrapper.style.display = 'flex';
            pageWrapper.style.justifyContent = 'center';
            pageWrapper.style.marginBottom = '25px';

            pageWrapper.appendChild(canvas);
            pages.appendChild(pageWrapper);

            await page.render({
                canvasContext: context,
                viewport: viewport,
                transform: [
                    outputScale, 0,
                    0, outputScale,
                    0, 0
                ]
            }).promise;
        }

        zoomDisplay.textContent = Math.round(scale * 100) + '%';
    }

    viewer.querySelector('.zoomIn').addEventListener('click', () => {
        scale = Math.min(3, scale + 0.1);
        renderPDF();
    });

    viewer.querySelector('.zoomOut').addEventListener('click', () => {
        scale = Math.max(0.3, scale - 0.1);
        renderPDF();
    });

});
