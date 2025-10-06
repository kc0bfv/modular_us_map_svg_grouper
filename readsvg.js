// From ChatGPT

// Utility: remove all IDs from an element subtree (including root)
function removeAllIds(root) {
    [root, ...root.querySelectorAll('[id]')].forEach(el => el.removeAttribute('id'));
}

// Utility: remove <script> elements to avoid executing embedded scripts
function removeScripts(root) {
    root.querySelectorAll('script').forEach(s => s.remove());
}

// Insert a loaded SVG element into a target container. We import node to current document
function insertSvgElement(svgElement, targetContainer) {
    // If the svgElement belongs to a different document (from DOMParser), import it
    const imported = document.importNode(svgElement, true);
    // Optionally wrap in a container (keeps original viewBox/size)
    // Clear previous content
    targetContainer.innerHTML = '';
    targetContainer.appendChild(imported);
    return imported;
}

// Parse SVG text into an SVGElement using DOMParser
function parseSvgText(svgText) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgText, 'image/svg+xml');
    // check for parsererror
    const err = doc.querySelector('parsererror');
    if (err) throw new Error('Error parsing SVG: ' + err.textContent);
    const svg = doc.documentElement;
    if (!svg || svg.nodeName.toLowerCase() !== 'svg') {
        // Sometimes users drop an HTML file with embedded svg; try to find first <svg>
        const found = doc.querySelector('svg');
        if (!found) throw new Error('No <svg> element found in file');
        return found;
    }
    return svg;
}

// Main handler: given text content of an SVG file, process and insert it
function handleSvgText(svgText, dest_div_id, dest_svg_id, after_load_func) {
    try {
        const svgElement = parseSvgText(svgText);

        // Example: ensure the loaded svg has explicit width/height or preserve viewBox
        // (you can customize this block as needed)
        if (!svgElement.getAttribute('width') && !svgElement.getAttribute('height')) {
            svgElement.setAttribute('width', '100%');
        }

        svgElement.setAttribute("id", dest_svg_id);

        insertSvgElement(svgElement, document.getElementById(dest_div_id));
        after_load_func();
    } catch (err) {
        console.error(`Failed to load SVG: ${err.message}`);
        console.error(err);
    }
}

// Wire up file input
function load_out_svg(ev, after_load_func) {
    load_file(ev, "out_svg_div", "out_svg", after_load_func);
}
function load_in_svg(ev, after_load_func) {
    load_file(ev, "in_svg_div", "in_svg", after_load_func);
}

function load_file(ev, dest_div_id, dest_svg_id, after_load_func) {
    const file = ev.files && ev.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        handleSvgText(reader.result, dest_div_id, dest_svg_id, after_load_func);
    };
    reader.onerror = (e) => {
        console.error("Could not read file");
    };
    reader.readAsText(file, "utf-8");
}
