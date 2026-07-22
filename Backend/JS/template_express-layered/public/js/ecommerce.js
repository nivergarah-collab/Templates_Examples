let cartId = localStorage.getItem("cartId");

async function checkSession() {
  try {
    const res = await fetch("/api/sessions/current");
    if (res.status === 401) {
      window.location.href = "/login";
    }
  } catch {
    window.location.href = "/login";
  }
}

async function restoreCartId() {
  const res = await fetch("/api/sessions/current");
  const result = await res.json();
  if (result.payload?.cart) {
    cartId = result.payload.cart;
    localStorage.setItem("cartId", cartId);
  }
}

async function addToCart(pid) {
  if (!cartId) {
    const res = await fetch("/api/carts", { method: "POST" });
    const result = await res.json();
    cartId = result.payload._id;
    localStorage.setItem("cartId", cartId);
  }
  await fetch(`/api/carts/${cartId}/product/${pid}`, { method: "POST" });
}

async function purchaseCart() {
  if (!cartId) return;
  const res = await fetch(`/api/carts/${cartId}/purchase`, { method: "POST" });
  const result = await res.json();
  if (result.status === "success") {
    alert("Compra realizada. Ticket: " + result.payload.ticket.code);
  } else {
    alert("Error: " + result.message);
  }
}

checkSession();
setInterval(checkSession, 5 * 60 * 1000);
