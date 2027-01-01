const display = document.getElementById("display");
const keys = document.querySelector(".keys");
let expression = "";

function updateDisplay() {
  display.value = expression || "0";
}

function addValue(value) {
  const last = expression.slice(-1);
  if (["+", "-", "*", "/", "%"].includes(value)) {
    if (!expression && value !== "-") return;
    if (["+", "-", "*", "/", "%"].includes(last)) {
      expression = expression.slice(0, -1);
    }
  }
  if (value === ".") {
    const currentNumber = expression.split(/[+*/%-]/).pop();
    if (currentNumber.includes(".")) return;
    if (!currentNumber) value = "0.";
  }
  expression += value;
  updateDisplay();
}

function calculate() {
  if (!expression) return;

  try {
    const tokens = expression.match(
      /(?:\d+\.?\d*|\.\d+)|[+\-*/%]/g
    );

    if (!tokens || tokens.join("") !== expression) {
      throw new Error("Invalid");
    }

    let result = Number(tokens[0]);

    for (let i = 1; i < tokens.length; i += 2) {
      const operator = tokens[i];
      const number = Number(tokens[i + 1]);

      if (!Number.isFinite(number)) throw new Error("Invalid");

      if (operator === "+") result += number;
      else if (operator === "-") result -= number;
      else if (operator === "*") result *= number;
      else if (operator === "/") {
        if (number === 0) throw new Error("Cannot divide by zero");
        result /= number;
      }
      else if (operator === "%") result %= number;
    }

    expression = String(Number(result.toFixed(8)));
    updateDisplay();

  } catch {
    display.value = "Error";
    expression = "";
  }
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const action = button.dataset.action;
  const value = button.dataset.value;
  if (action === "clear") {
    expression = "";
    updateDisplay();
  } else if (action === "delete") {
    expression = expression.slice(0, -1);
    updateDisplay();
  } else if (action === "calculate") {
    calculate();
  } else if (action === "sign") {
    if (expression) {
      expression = expression.startsWith("-") ? expression.slice(1) : "-" + expression;
      updateDisplay();
    }
  } else if (value) {
    addValue(value);
  }
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9.]$/.test(event.key)) addValue(event.key);
  else if (["+", "-", "*", "/", "%"].includes(event.key)) addValue(event.key);
  else if (event.key === "Enter" || event.key === "=") calculate();
  else if (event.key === "Backspace") {
    expression = expression.slice(0, -1);
    updateDisplay();
  } else if (event.key === "Escape") {
    expression = "";
    updateDisplay();
  }
});
