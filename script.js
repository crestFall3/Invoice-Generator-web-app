/**
 * Gets the quantity and rate inputs and calculates the total amount.
 * @param {Event} event - Input event from the user.
 */

const subtotalEl = document.querySelector("#subtotal");
const discountEl = document.querySelector("#discount input");
const taxEl = document.querySelector("#tax input");
const shippingEl = document.querySelector("#shipping input");
const totalEl = document.querySelector("#total");
const amountEl = document.querySelector("#amount_paid input");
const balance_dueEl = document.querySelector("#balance_due");
const downloadBtn = document.querySelector("#download_btn");
const addFile = document.querySelector("#add_file");
const logoPreview = document.querySelector("#logo-preview");
const uploadPlaceholder = document.querySelector(".upload-placeholder");
const currencySelect = document.querySelector("#currency-options");
const themeSelect = document.querySelector("#theme-options");
const mainBody = document.querySelector(".main-body");

let currentCurrency = { symbol: "$", code: "USD" };

const currencyMap = {
  USD: "$", EUR: "€", GBP: "£", AUD: "$", CAD: "$", CHF: "CHF", 
  CNY: "¥", JPY: "¥", SGD: "$", NZD: "$", ZAR: "R", KRW: "₩", 
  TRY: "₺", RUB: "₽", INR: "₹", BRL: "R$", MXN: "$", PHP: "₱", 
  IDR: "Rp", DKK: "kr", SEK: "kr", NOK: "kr", PLN: "zł", NGN: "₦"
};

/**
 * Creates a new table row when the user clicks the add line button.
 * The new row contains input fields for quantity, rate, and amount.
 * @param {Event} event - Click event from the user.
 */

const addLineBtn = document.querySelector("#add_line");
const parentTable = document.querySelector("#parent_table");
const toggleRow = (id, button) => {
  const row = document.getElementById(id)
  if (row.style.display === "none") {
    row.style.display = "table-row"
    button.textContent = `X ${id}`
  } else {
    const input = row.querySelector("input")
    row.dataset.value = input.value;

    row.style.display = "none"
    button.textContent = `+ ${id}`
  }
};

// 🎯 Watch for changes in discount/tax/shipping/amount paid
[
  "#discount input",
  "#tax input",
  "#shipping input",
  "#amount_paid input",
].forEach((selector) => {
  document.querySelector(selector).addEventListener("input", updateSubtotal);
});

// 💱 Currency Change Logic
currencySelect.addEventListener("change", (e) => {
  const code = e.target.value;
  currentCurrency.code = code;
  currentCurrency.symbol = currencyMap[code] || "$";
  
  // Update all currency symbols in the table
  updateSubtotal();
  
  // Update symbols in existing rows if any
  document.querySelectorAll(".amount").forEach(el => {
    // Force a re-render of the amount text
    const row = el.closest("tr");
    if (row && row.querySelector(".quantity")) {
      const q = Number(row.querySelector(".quantity").value) || 0;
      const r = Number(row.querySelector(".rate").value) || 0;
      el.innerText = (q * r).toLocaleString("en-US", {
        style: "currency",
        currency: currentCurrency.code,
      });
    }
  });
});

// 🎨 Theme Change Logic
themeSelect.addEventListener("change", (e) => {
  const theme = e.target.value.toLowerCase();
  if (theme === "slate") {
    document.body.classList.add("theme-slate");
  } else {
    document.body.classList.remove("theme-slate");
  }
});

/**
 * Creates a new table row when the user clicks the add line button.
 * The new row contains input fields for quantity, rate, and amount.
 * @param {Object} params - Optional parameters for customizing the new row.
 */
function setupRow(params) {
  const row = document.createElement("tr");
  row.classList.add("row");
  row.innerHTML = `
  <td class="col">
    <input type="text" class="item-description" placeholder="Description of item/service...">
  </td>
  <td class="col">
    <input type="number" class="quantity" value="1">
  </td>
  <td class="col">
    <input type="number" class="rate" value="0">
  </td>
  <td class="col">
    <p class="amount">$0</p>
  </td>
  `;

  // append new row
  parentTable.appendChild(row);

  // get the inputs inside *this* row only
  const quantityInput = row.querySelector(".quantity");
  const rateInput = row.querySelector(".rate");
  const amountDisplay = row.querySelector(".amount");

  /**
   * Updates the total amount for this specific row.
   */
  const updateAmount = () => {
    const quantity = Number(quantityInput.value) || 0;
    const rate = Number(rateInput.value) || 0;
    const result = quantity * rate;
    amountDisplay.innerText = result.toLocaleString("en-US", {
      style: "currency",
      currency: currentCurrency.code,
    });

    updateSubtotal();
  };

  quantityInput.addEventListener("input", updateAmount);
  rateInput.addEventListener("input", updateAmount);
}
addLineBtn.addEventListener("click", setupRow);

setupRow(); //make one row on load

// run every time user changes rate or quantity

/**
 * Updates the total amount, and balance due
 * 
 * This function is called whenever the user changes the rate or quantity of an item.
 * It gets the total amount of all items, subtracts the discount, adds the tax, and
 * adds the shipping cost. Then it calculates the balance due by subtracting the
 * amount paid from the total amount.
 * 
 * @return {void}
 */
function updateSubtotal() {
  const allAmount = document.querySelectorAll(".amount");
  let total = 0;
  let subtotal = 0;

  allAmount.forEach((a) => {
    // remove $ and parse
    const num = Number(a.textContent.replace(/[^0-9.]/g, "")) || 0;
    total += num;
    subtotal += num;
  });

  let discount = (total * (Number(discountEl.value) || 0)) / 100;
  let tax = (total * (Number(taxEl.value) || 0)) / 100;
  let shipping = Number(shippingEl.value) || 0;
  let amount = Number(amountEl.value) || 0;
  total = total - discount + tax + shipping;
  let balance_due = total - amount;

  subtotalEl.innerText = subtotal.toLocaleString("en-US", {
    style: "currency",
    currency: currentCurrency.code,
  });

  totalEl.innerText = total.toLocaleString("en-US", {
    style: "currency",
    currency: currentCurrency.code,
  });

  balance_dueEl.innerText = balance_due.toLocaleString("en-US", {
    style: "currency",
    currency: currentCurrency.code,
  });
}

// 🖨️ Download (PDF Export) Logic
function syncInputsToDOM() {
  const inputs = document.querySelectorAll("input, textarea");
  inputs.forEach(input => {
    if (input.type === "checkbox" || input.type === "radio") {
      if (input.checked) input.setAttribute("checked", "");
      else input.removeAttribute("checked");
    } else {
      input.setAttribute("value", input.value);
      // For textareas, the "value" attribute doesn't reflect content in the same way, 
      // but html2pdf handles them better if we assign innerText or just rely on current state.
      if (input.tagName.toLowerCase() === "textarea") {
        input.innerHTML = input.value;
      }
    }
  });
}

downloadBtn.addEventListener("click", () => {
  const element = document.querySelector(".main-body");
  
  // 🚀 Prepare for PDF
  syncInputsToDOM();
  document.body.classList.add("is-generating");
  
  // Create a configuration object
  const opt = {
    margin:       10,
    filename:     `invoice_${Date.now()}.pdf`,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { 
      scale: 3, 
      useCORS: true, 
      letterRendering: true,
      windowWidth: 1200 // Ensure wide view for formatting
    },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  // Generate and download the PDF
  html2pdf().set(opt).from(element).save().then(() => {
    // 🔙 Cleanup
    document.body.classList.remove("is-generating");
  }).catch(err => {
    console.error("PDF Generation Error:", err);
    document.body.classList.remove("is-generating");
  });
});

// 🖼️ Logo Upload Preview
addFile.addEventListener("change", function () {
  const file = this.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      logoPreview.src = e.target.result;
      logoPreview.style.display = "block";
      uploadPlaceholder.style.display = "none";
    };
    reader.readAsDataURL(file);
  }
});
