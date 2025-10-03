// Main application logic

// Show selected form type
function showForm(type) {
  document.getElementById("formSection").style.display = "block";
  document.getElementById("formTitle").innerText = type;
  document.getElementById("formType").value = type;
  document.getElementById("formChoice").style.display = "none";
  document.getElementById("welcomeCard").style.display = "none";

  document.getElementById("saleFields").style.display =
    type === "New Sale" ? "block" : "none";
  document.getElementById("balanceFields").style.display =
    type === "Balance Form" ? "block" : "none";
  document.getElementById("productPage").style.display = "none";
}

// Go back to main menu
function goBack() {
  document.getElementById("formSection").style.display = "none";
  document.getElementById("formChoice").style.display = "flex";
  document.getElementById("welcomeCard").style.display = "block";
  document.getElementById("mainForm").reset();
  const container = document.getElementById("productContainer");
  container.innerHTML = "";
}

// Navigate to product page
function goToProductPage() {
  document.getElementById("saleFields").style.display = "none";
  document.getElementById("productPage").style.display = "block";
  const container = document.getElementById("productContainer");
  if (container.children.length === 0) {
    addProductRow();
  }
}

// Go back to sale form page
function backToSalePage() {
  document.getElementById("productPage").style.display = "none";
  document.getElementById("saleFields").style.display = "block";
}

// Update product dropdown based on selected category
function updateProductList(categorySelect) {
  const category = categorySelect.value;
  const productDropdown =
    categorySelect.parentElement.nextElementSibling.querySelector(
      ".productName"
    );

  productDropdown.innerHTML =
    '<option value="">-- Select Product Name --</option>';

  if (PRODUCTS[category]) {
    PRODUCTS[category].forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item;
      opt.textContent = item;
      productDropdown.appendChild(opt);
    });
  }
}

// Add a new product row
function addProductRow() {
  const container = document.getElementById("productContainer");

  if (container.children.length >= MAX_PRODUCTS) {
    alert(`You can only add up to ${MAX_PRODUCTS} products.`);
    return;
  }

  const row = document.createElement("div");
  row.className = "product-row";
  row.innerHTML = `
        <div>
            <select class="productCategory" name="productCategory[]" onchange="updateProductList(this)">
                <option value="">-- Select Product --</option>
                <option value="MDVR">MDVR</option>
                <option value="Monitor & Monitor Kit">Monitor & Monitor Kit</option>
                <option value="Dashcam">Dashcam</option>
                <option value="Cameras">Cameras</option>
                <option value="GPS">GPS</option>
                <option value="Storage">Storage</option>
                <option value="RFID Tags">RFID Tags</option>
                <option value="RFID Reader">RFID Reader</option>
                <option value="MDVR Accessories">MDVR Accessories</option>
                <option value="Other product and Accessories">Other product and Accessories</option>
            </select>
        </div>
        <div>
            <select class="productName" name="productName[]">
                <option value="">-- Select Product Name --</option>
            </select>
        </div>
        <div>
            <input type="number" class="unit" name="unit[]" placeholder="Units" min="1" value="1" onchange="calculatePrice(this)">
        </div>
        <div>
            <input type="number" class="unitPrice" name="unitPrice[]" placeholder="Unit Price" min="0" onchange="calculatePrice(this)">
        </div>
        <div>
            <input type="text" class="totalPrice" name="totalPrice[]" placeholder="Total Price" readonly>
        </div>
        <div>
            <button type="button" class="remove-product" onclick="removeProductRow(this)" title="Remove product">×</button>
        </div>
    `;

  container.appendChild(row);
}

// Remove a product row
function removeProductRow(button) {
  const container = document.getElementById("productContainer");

  if (container.children.length <= 1) {
    alert("At least one product row is required.");
    return;
  }

  button.closest(".product-row").remove();
}

// Calculate total price for a product
function calculatePrice(input) {
  const row = input.closest(".product-row");
  const unit = parseFloat(row.querySelector(".unit").value) || 0;
  const unitPrice = parseFloat(row.querySelector(".unitPrice").value) || 0;
  const totalPrice = (unit * unitPrice).toFixed(2);
  row.querySelector(".totalPrice").value = totalPrice;
}

// Show loading overlay
function showLoading() {
  const overlay = document.createElement('div');
  overlay.id = 'loadingOverlay';
  overlay.innerHTML = `
    <div class="loading-content">
      <div class="spinner"></div>
      <p>Submitting your form...</p>
      <p class="loading-subtext">Please wait, do not close this page</p>
    </div>
  `;
  document.body.appendChild(overlay);
}

// Hide loading overlay
function hideLoading() {
  const overlay = document.getElementById('loadingOverlay');
  if (overlay) {
    overlay.remove();
  }
}

// Form submission handler
document.getElementById("mainForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const type = document.getElementById("formType").value;
  const submitBtn = e.target.querySelector(".submit-btn");

  // Validate Balance Form fields
  if (type === "Balance Form") {
    const orderId = document.getElementById("orderId").value.trim();
    const balanceDate = document.getElementById("balanceDate").value;
    const account = document.getElementById("account").value;
    const balanceAmount = document.getElementById("balanceAmount").value;
    const balancePaymentRef = document
      .getElementById("balancePaymentRef")
      .value.trim();

    if (
      !orderId ||
      !balanceDate ||
      !account ||
      !balanceAmount ||
      !balancePaymentRef
    ) {
      alert("⚠️ Please fill in all required fields!");
      return;
    }
  }

  // Validate New Sale form fields
  if (type === "New Sale") {
    const rows = document.querySelectorAll("#productContainer .product-row");
    if (rows.length === 0) {
      alert("Please add at least one product.");
      return;
    }

    for (let r of rows) {
      const categoryEl = r.querySelector(".productCategory");
      const nameEl = r.querySelector(".productName");
      const unitEl = r.querySelector(".unit");
      const unitPriceEl = r.querySelector(".unitPrice");

      if (
        !categoryEl.value ||
        !nameEl.value ||
        !unitEl.value ||
        !unitPriceEl.value
      ) {
        alert("Please fill in all product details for all rows.");
        return;
      }
    }
  }

  let data = { formType: type };

  if (type === "Balance Form") {
    data.orderId = document.getElementById("orderId").value;
    data.date = document.getElementById("balanceDate").value;
    data.account = document.getElementById("account").value;
    data.amount = document.getElementById("balanceAmount").value;
    data.paymentRef = document.getElementById("balancePaymentRef").value;
  } else {
    data.customerCode = document.getElementById("customerCode").value;
    data.date = document.getElementById("saleDate").value;
    data.billType = document.getElementById("billType").value;
    data.saleDoneBy = document.getElementById("saleDoneBy").value;
    data.shippingCost = document.getElementById("shippingCost").value;
    data.paymentRef = document.getElementById("salePaymentRef").value;
    data.amountReceived = document.getElementById("amountReceived").value;
    data.remarks = document.getElementById("remarks").value;

    const rows = document.querySelectorAll("#productContainer .product-row");
    const productsSelected = [];

    for (let r of rows) {
      const categoryEl = r.querySelector(".productCategory");
      const nameEl = r.querySelector(".productName");
      const unitEl = r.querySelector(".unit");
      const unitPriceEl = r.querySelector(".unitPrice");
      const totalPriceEl = r.querySelector(".totalPrice");

      productsSelected.push({
        category: categoryEl.value,
        productName: nameEl.value,
        unit: unitEl.value,
        unitPrice: unitPriceEl.value,
        totalPrice: totalPriceEl.value,
      });
    }

    data.products = productsSelected;
  }

  // Show loading overlay
  showLoading();
  submitBtn.disabled = true;

  fetch(SCRIPT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
    mode: "no-cors",
  })
    .then(() => {
      hideLoading();
      alert("✅ Form submitted successfully!");
      document.getElementById("mainForm").reset();
      const container = document.getElementById("productContainer");
      container.innerHTML = "";
      goBack();
    })
    .catch((err) => {
      hideLoading();
      console.error(err);
      alert("❌ Error submitting form! Please try again.");
    })
    .finally(() => {
      submitBtn.disabled = false;
    });
});

// Initialize with one product row on page load
(function init() {
  const container = document.getElementById("productContainer");
  if (container && container.children.length === 0) {
    addProductRow();
  }
})();