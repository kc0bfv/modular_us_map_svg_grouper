// Function to attach onclick events to all SVG elements
// Also, disable HREF links
function attachClickEventsToSVG() {
    const svg = document.querySelector('#in_svg');

    if (!svg) {
        console.error("SVG element not found in the document.");
        return;
    }

    const id_list = document.querySelector("#id_list");
    if ( !id_list ) {
        console.error("Didn't find #id_list");
        return;
    }

    const svgElements = svg.querySelectorAll('*'); // Select all child elements within the SVG
    console.log(svgElements);

    inc_item = 0;

    svgElements.forEach(element => {
        if ( "" == element.id ) {
            element.setAttribute("id", `found_elem_${inc_item}`);
            inc_item += 1;
        }
        element.removeAttribute("href");

        element.addEventListener('click', old_svg_elem_click, true);
    });
}

// Click function for elements in the old SVG
function old_svg_elem_click(ev) {
    const elem = ev.currentTarget;
    console.log(`Clicked element: ${elem.id}`);
    
    const item_id = elem.getAttribute("id");
    const parent_id = elem.parentNode.getAttribute("id");

    const already_listed = Array.from(id_list.querySelectorAll("*")).reduce(
        (found_already, element) => {
            return found_already || element.getAttribute("data") == item_id;
        },
        false
    );

    if ( already_listed ) {
        console.log(`Found element ${item_id}, skipping`);
        return;
    }

    const id_entry = document.createElement("div");
    id_entry.setAttribute("data", `${item_id}`);
    id_entry.innerHTML = `<h2>${item_id} (${parent_id})</h2>`;
    id_entry.addEventListener("click", copy_id);
    id_list.appendChild(id_entry);
}

const create_new_g = function () {
    new_g_count = 0;
    return () => {
        const new_g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        new_g.setAttribute("id", `new_svg_elem_${copy_id.new_g_count}`);
        copy_id.new_g_count += 1;
        return new_g;
    }
}();

// Click function for list elements in the id_list
// Copy the item by ID into the new SVG
function copy_id() {
    if ( undefined === copy_id.new_g_count ) {
        copy_id.new_g_count = 0;
    }

    const to_copy_id = this.getAttribute("data");
    console.log(`Clicked element data ${to_copy_id}: ${this}`);
    
    const insvg = document.querySelector('#in_svg');

    if (!insvg) {
        console.error("SVG element not found in the document.");
        return;
    }

    const outsvg = document.querySelector('#out_svg');

    if (!outsvg) {
        console.error("SVG element not found in the document.");
        return;
    }

    const in_box = insvg.getBoundingClientRect();
    outsvg.setAttribute("height", in_box.height);
    outsvg.setAttribute("width", in_box.width);
    //outsvg.setAttribute("viewBox", insvg.getAttribute("viewBox"));

    const to_copy = document.getElementById( to_copy_id );
    console.log(to_copy);
    const new_copy = to_copy.cloneNode(true);
    [new_copy, ...new_copy.querySelectorAll('[id]')].forEach(el => el.removeAttribute('id'));

    const ctm = to_copy.getCTM();
    const new_g = create_new_g();

    new_g.setAttribute("transform", `matrix(${ctm.a} ${ctm.b} ${ctm.c} ${ctm.d} ${ctm.e} ${ctm.f})`);

    new_g.appendChild(new_copy);
    new_g.addEventListener("click", new_svg_elem_click);
    outsvg.appendChild(new_g);
}

function new_svg_elem_click(ev) {
    const target = ev.currentTarget;
    console.log(target.id);
    target.classList.toggle("svg_selected");
}

// Attach new_svg_elem_click to elements in an imported output svg
function attach_click_out_svg() {
    const outsvg = document.querySelector('#out_svg');
    outsvg.querySelectorAll("[name]")
        .forEach( (name_el) => {
            console.log("here", name_el);
            name_el.childNodes
                .forEach( (g_el) => {
                    console.log("here2", g_el);
                    if ( g_el.tagName != "g" ) {
                        return;
                    }
                    g_el.addEventListener("click", new_svg_elem_click);
                });
        });
}

function clear_id_list() {
    const id_list = document.querySelector("#id_list");
    if ( !id_list ) {
        console.error("Didn't find #id_list");
        return;
    }

    id_list.innerHTML = "";
}

// Delete selected items
function delete_sel() {
    const outsvg = document.querySelector('#out_svg');
    outsvg.querySelectorAll(".svg_selected").forEach( el => { el.remove(); } );
}

// Group selected items
function group_sel() {
    const outsvg = document.querySelector('#out_svg');

    const new_g = create_new_g();
    outsvg.appendChild(new_g);
    new_g.setAttribute("name", prompt("Name?"));

    outsvg.querySelectorAll(".svg_selected").forEach( el => { new_g.appendChild(el); } );
}


// Run that func after full loading
if (document.readyState === "loading") {
    // Loading hasn't finished yet
    document.addEventListener("DOMContentLoaded", attachClickEventsToSVG);
} else {
    // `DOMContentLoaded` has already fired
    attachClickEventsToSVG();
}
