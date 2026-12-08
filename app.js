(function () {
  const formatRub = (num) =>
    new Intl.NumberFormat("ru-RU").format(num) + " ₽";

  // Фильтрация прайса на services.html
  const filterButtons = document.querySelectorAll(".filter-btn");
  const serviceRows = document.querySelectorAll("tbody tr[data-category]");

  if (filterButtons.length && serviceRows.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.dataset.filter;

        filterButtons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        serviceRows.forEach((row) => {
          const match = category === "all" || row.dataset.category === category;
          row.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  // Калькулятор на calculator.html
  const calcContainer = document.getElementById("calc-app");
  if (!calcContainer) return;

  const deviceRadios = calcContainer.querySelectorAll('input[name="device"]');
  const serviceChecks = calcContainer.querySelectorAll(".calc-service");
  const urgentCheck = document.getElementById("calc-urgent");
  const summaryList = document.getElementById("calc-summary-list");
  const summaryDevice = document.getElementById("calc-device-label");
  const totalEl = document.getElementById("calc-total");
  const copyBtn = document.getElementById("calc-copy");
  const resetBtn = document.getElementById("calc-reset");
  const copyStatus = document.getElementById("calc-copy-status");

  const getDevice = () => {
    const checked = calcContainer.querySelector('input[name="device"]:checked');
    return checked ? checked.value : "laptop";
  };

  const updateCalculator = () => {
    const device = getDevice();
    const deviceText = device === "laptop" ? "Ноутбук" : "Стационарный ПК";
    if (summaryDevice) summaryDevice.textContent = deviceText;

    let total = 0;
    const selected = [];

    serviceChecks.forEach((input) => {
      const price = Number(input.dataset[device] || 0);
      const priceLabel = input.closest(".calc-item").querySelector(".item-price");
      if (priceLabel) {
        priceLabel.textContent = formatRub(price);
      }

      if (input.checked) {
        total += price;
        selected.push({
          name: input.dataset.name,
          price: price,
        });
      }
    });

    if (urgentCheck && urgentCheck.checked && selected.length > 0) {
      const urgentPrice = Number(urgentCheck.dataset.price || 800);
      total += urgentPrice;
      selected.push({
        name: "Срочное выполнение (в день обращения)",
        price: urgentPrice,
      });
    }

    summaryList.innerHTML = "";
    if (selected.length === 0) {
      const li = document.createElement("li");
      li.className = "summary-empty";
      li.textContent = "Выберите нужные позиции слева";
      summaryList.appendChild(li);
    } else {
      selected.forEach((item) => {
        const li = document.createElement("li");
        const nameSpan = document.createElement("span");
        nameSpan.textContent = item.name;
        const priceSpan = document.createElement("span");
        priceSpan.className = "price";
        priceSpan.textContent = formatRub(item.price);
        li.append(nameSpan, priceSpan);
        summaryList.appendChild(li);
      });
    }

    totalEl.textContent = formatRub(total);
    copyBtn.disabled = selected.length === 0;
    return { deviceText, selected, total };
  };

  deviceRadios.forEach((radio) => radio.addEventListener("change", updateCalculator));
  serviceChecks.forEach((input) => input.addEventListener("change", updateCalculator));
  if (urgentCheck) urgentCheck.addEventListener("change", updateCalculator);

  resetBtn.addEventListener("click", () => {
    serviceChecks.forEach((input) => {
      input.checked = false;
    });
    if (urgentCheck) urgentCheck.checked = false;
    copyStatus.textContent = "";
    updateCalculator();
  });

  copyBtn.addEventListener("click", async () => {
    const { deviceText, selected, total } = updateCalculator();
    if (selected.length === 0) return;

    const lines = [
      "Предварительный расчёт — мастерская «Шлейф»",
      `Устройство: ${deviceText}`,
      "Работы:",
      ...selected.map((item) => `- ${item.name}: ${formatRub(item.price)}`),
      `Итого: ${formatRub(total)} (без учёта комплектующих)`,
    ];
    const text = lines.join("\n");

    try {
      await navigator.clipboard.writeText(text);
      copyStatus.textContent = "Смета скопирована в буфер обмена.";
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      copyStatus.textContent = "Смета скопирована.";
    }
  });

  updateCalculator();
})();
