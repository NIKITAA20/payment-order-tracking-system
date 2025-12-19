// Connect to tracking-service
const socket = io("http://localhost:5002");

const ordersContainer = document.getElementById("orders-container");

socket.on("connect", () => console.log("✅ Connected to tracking-service"));
socket.on("connect_error", (err) => console.error("Socket connection error:", err));
socket.on("disconnect", (reason) => console.warn("Socket disconnected:", reason));

// Listen for order updates
socket.on("order_update", (data) => {
  console.log("Order update received:", data);
  updateStatusUI(data);
});

// On initial connection, populate existing orders
socket.on("current_status", (allData) => {
  console.log("Current tracking data:", allData);
  Object.entries(allData).forEach(([orderId, status]) => {
    updateStatusUI({ orderId, status });
  });
});

// UI update function
function updateStatusUI({ orderId, status }) {
  if (!ordersContainer || !orderId) return;

  let orderElement = document.getElementById(`order-${orderId}`);

  if (!orderElement) {
    orderElement = document.createElement("div");
    orderElement.id = `order-${orderId}`;
    orderElement.className = "order-card";
    ordersContainer.appendChild(orderElement);
  }

  orderElement.innerHTML = `
    <strong>Order ID:</strong> ${orderId} <br/>
    <strong>Status:</strong> ${status} <br/>
    <strong>Updated at:</strong> ${new Date().toLocaleTimeString()}
  `;

  // Color coding
  if (status === "CONFIRMED") {
    orderElement.style.backgroundColor = "#d4edda";
    orderElement.style.color = "#155724";
  } else if (status === "PAYMENT_FAILED") {
    orderElement.style.backgroundColor = "#f8d7da";
    orderElement.style.color = "#721c24";
  } else {
    orderElement.style.backgroundColor = "#fff3cd";
    orderElement.style.color = "#856404";
  }

  ordersContainer.scrollTop = ordersContainer.scrollHeight;
}
