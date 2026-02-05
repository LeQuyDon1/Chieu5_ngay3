const API = "https://api.escuelajs.co/api/v1/products";

let page = 0;
let limit = 10;
let search = "";
let sortField = "";
let sortAsc = true;
let currentData = [];

document.getElementById("pageSize").onchange = e => {
    limit = Number(e.target.value);
    page = 0;
    loadData();
};

document.getElementById("searchInput").oninput = e => {
    search = e.target.value;
    page = 0;
    loadData();
};

async function loadData() {
    let url = `${API}?offset=${page * limit}&limit=${limit}`;
    if (search) url += `&title=${search}`;

    const res = await fetch(url);
    let data = await res.json();

    if (sortField) {
        data.sort((a, b) => {
            if (sortAsc) return a[sortField] > b[sortField] ? 1 : -1;
            else return a[sortField] < b[sortField] ? 1 : -1;
        });
    }

    currentData = data;
    renderTable(data);
    document.getElementById("pageInfo").innerText = `Page ${page + 1}`;
}

function renderTable(data) {
    let html = "";
    data.forEach(p => {
        html += `
<tr title="${p.description}" onclick='openDetail(${JSON.stringify(p)})'>
<td>${p.id}</td>
<td>${p.title}</td>
<td>$${p.price}</td>
<td>${p.category?.name}</td>
<td><img src="${p.images?.[0]}" class="product-img"></td>
</tr>
`;
    });
    document.getElementById("tableBody").innerHTML = html;
}

function sortData(field) {
    if (sortField === field) sortAsc = !sortAsc;
    else sortAsc = true;
    sortField = field;
    loadData();
}

function nextPage() {
    page++;
    loadData();
}

function prevPage() {
    if (page > 0) page--;
    loadData();
}

function exportCSV() {
    let csv = "id,title,price,category\n";
    currentData.forEach(p => {
        csv += `${p.id},${p.title},${p.price},${p.category?.name}\n`;
    });
    let blob = new Blob([csv]);
    let a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "products.csv";
    a.click();
}

function openDetail(p) {
    let modal = new bootstrap.Modal(document.getElementById("detailModal"));
    modal.show();

    editId.value = p.id;
    editTitle.value = p.title;
    editPrice.value = p.price;
    editDesc.value = p.description;
    editCategory.value = p.category?.id;
    editImage.value = p.images?.[0];
}

async function updateProduct() {
    let id = editId.value;

    await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: editTitle.value,
            price: Number(editPrice.value),
            description: editDesc.value,
            categoryId: Number(editCategory.value),
            images: [editImage.value]
        })
    });

    loadData();
    alert("Updated!");
}

async function createProduct() {
    await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: cTitle.value,
            price: Number(cPrice.value),
            description: cDesc.value,
            categoryId: Number(cCategory.value),
            images: [cImage.value]
        })
    });

    loadData();
    alert("Created!");
}

loadData();
