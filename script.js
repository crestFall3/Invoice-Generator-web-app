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
      currency: "USD",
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
    currency: "USD",
  });

  totalEl.innerText = total.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });

  balance_dueEl.innerText = balance_due.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}
