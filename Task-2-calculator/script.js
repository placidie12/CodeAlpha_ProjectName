const display = document.querySelector("#display");
const history = document.querySelector("#history");
const keypad = document.querySelector(".keypad");
const memoryButtons = document.querySelectorAll(".memory-row button");

let current = "0";
let accumulator = null;
let pendingOperator = null;
let waitingForOperand = false;
let memoryValue = null;
let hasError = false;

const operatorSymbols = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷"
};

function showCurrent() {
    if (hasError) {
        display.textContent = current;
        return;
    }

    const value = Number(current);
    if (!Number.isFinite(value)) {
        display.textContent = current;
    } else if (current.includes("e")) {
        display.textContent = value.toLocaleString("en-US", { maximumFractionDigits: 12 });
    } else {
        const [integer, fraction] = current.split(".");
        const whole = Number(integer).toLocaleString("en-US");
        display.textContent = fraction === undefined ? whole : `${whole}.${fraction}`;
    }
}

function resetAfterError() {
    if (!hasError) return;
    current = "0";
    accumulator = null;
    pendingOperator = null;
    waitingForOperand = false;
    hasError = false;
    history.textContent = "";
}

function inputNumber(number) {
    resetAfterError();
    if (waitingForOperand) {
        current = number;
        waitingForOperand = false;
    } else if (current.replace("-", "").replace(".", "").length < 16) {
        current = current === "0" ? number : current + number;
    }
    showCurrent();
}

function inputDecimal() {
    resetAfterError();
    if (waitingForOperand) {
        current = "0.";
        waitingForOperand = false;
    } else if (!current.includes(".")) {
        current += ".";
    }
    showCurrent();
}

function calculate(left, right, operator) {
    switch (operator) {
        case "+":
            return left + right;
        case "-":
            return left - right;
        case "*":
            return left * right;
        case "/":
            return right === 0 ? null : left / right;
        default:
            return right;
    }
}

function showError(message) {
    current = message;
    hasError = true;
    pendingOperator = null;
    accumulator = null;
    waitingForOperand = true;
    showCurrent();
}

function chooseOperator(operator) {
    resetAfterError();
    const value = Number(current);

    if (pendingOperator && !waitingForOperand) {
        const result = calculate(accumulator, value, pendingOperator);
        if (result === null) {
            showError("Cannot divide by zero");
            return;
        }
        current = String(result);
        accumulator = result;
        showCurrent();
    } else {
        accumulator = value;
    }

    pendingOperator = operator;
    waitingForOperand = true;
    history.textContent = `${display.textContent} ${operatorSymbols[operator]}`;
}

function runCalculation() {
    if (!pendingOperator || accumulator === null) return;

    const right = Number(current);
    const left = accumulator;
    const result = calculate(left, right, pendingOperator);
    if (result === null) {
        showError("Cannot divide by zero");
        return;
    }

    history.textContent =
        `${left.toLocaleString("en-US")} ${operatorSymbols[pendingOperator]} ` +
        `${right.toLocaleString("en-US")} =`;
    current = String(result);
    accumulator = null;
    pendingOperator = null;
    waitingForOperand = true;
    showCurrent();
}

function applyUnary(action) {
    resetAfterError();
    const value = Number(current);
    let result;
    let symbol;

    switch (action) {
        case "percent":
            result = value / 100;
            symbol = "%";
            break;
        case "reciprocal":
            if (value === 0) {
                showError("Cannot divide by zero");
                return;
            }
            result = 1 / value;
            symbol = "1/";
            break;
        case "square":
            result = value * value;
            symbol = "sqr";
            break;
        case "sqrt":
            if (value < 0) {
                showError("Invalid input");
                return;
            }
            result = Math.sqrt(value);
            symbol = "√";
            break;
        case "sign":
            result = -value;
            symbol = "";
            break;
        default:
            return;
    }

    history.textContent = symbol ? `${symbol}(${display.textContent})` : "";
    current = String(result);
    waitingForOperand = true;
    showCurrent();
}

function clearAll() {
    current = "0";
    accumulator = null;
    pendingOperator = null;
    waitingForOperand = false;
    hasError = false;
    history.textContent = "";
    showCurrent();
}

function performAction(action) {
    switch (action) {
        case "clear":
            clearAll();
            break;
        case "clear-entry":
            current = "0";
            hasError = false;
            waitingForOperand = false;
            showCurrent();
            break;
        case "backspace":
            if (hasError) {
                clearAll();
            } else if (!waitingForOperand) {
                current = current.length > 1 ? current.slice(0, -1) : "0";
                if (current === "-") current = "0";
                showCurrent();
            }
            break;
        case "decimal":
            inputDecimal();
            break;
        case "calculate":
            runCalculation();
            break;
        case "percent":
        case "reciprocal":
        case "square":
        case "sqrt":
        case "sign":
            applyUnary(action);
            break;
        case "memory-clear":
            memoryValue = null;
            break;
        case "memory-recall":
            if (memoryValue !== null) {
                current = String(memoryValue);
                waitingForOperand = true;
                hasError = false;
                showCurrent();
            }
            break;
        case "memory-add":
            memoryValue = (memoryValue || 0) + Number(current);
            break;
        case "memory-subtract":
            memoryValue = (memoryValue || 0) - Number(current);
            break;
        case "memory-store":
            memoryValue = Number(current);
            break;
    }

    memoryButtons[0].disabled = memoryValue === null;
    memoryButtons[1].disabled = memoryValue === null;
}

keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.number !== undefined) {
        inputNumber(button.dataset.number);
    } else if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    } else if (button.dataset.action) {
        performAction(button.dataset.action);
    }
});

document.querySelector(".memory-row").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button && button.dataset.action) performAction(button.dataset.action);
});

document.addEventListener("keydown", (event) => {
    if (/^[0-9]$/.test(event.key)) {
        inputNumber(event.key);
    } else if (event.key === ".") {
        inputDecimal();
    } else if (["+", "-", "*", "/"].includes(event.key)) {
        chooseOperator(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        runCalculation();
    } else if (event.key === "Backspace") {
        performAction("backspace");
    } else if (event.key === "Escape") {
        clearAll();
    }
});

showCurrent();
