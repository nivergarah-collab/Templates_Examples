const socket = io();

socket.on("publishProducts", (products) => {
  const container = document.getElementById("product-list");
  container.innerHTML = products
    .map(
      (p) =>
        `<div class="product-card" data-id="${p._id || p.id}">
          <h3>${p.title}</h3>
          <p class="description">${p.description}</p>
          <p class="price">$${p.price}</p>
          <p class="stock">Stock: ${p.stock}</p>
          <p class="category">${p.category}</p>
          <button class="delete-btn" onclick="deleteProduct('${p._id || p.id}')">Eliminar</button>
        </div>`
    )
    .join("");
});

socket.on("statusError", (data) => {
  alert(data.message);
});

document.getElementById("productForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData.entries());
  socket.emit("createProduct", data);
  e.target.reset();
});

async function deleteProduct(pid) {
  if (confirm("¿Eliminar este producto?")) {
    socket.emit("deleteProduct", pid);
  }
}
