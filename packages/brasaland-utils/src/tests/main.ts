import {
  filterActiveLocations,
  filterMenuItemsByCategory,
  filterSalesByDateRange,
  filterSalesByLocation,
  sortLocationsByCapacity,
  sortMenuItemsByPrice
} from "../utils/collections.js";
import {
  binarySearchLocationByCapacity,
  findLocationById,
  findMenuItemByName
} from "../utils/search.js";
import {
  calculateAverageTicket,
  calculateCountryComparison,
  calculateDailyRevenue,
  calculateLocationMargin,
  countSalesByPaymentMethod,
  convertCurrency,
  findTopSellingItems
} from "../utils/transformations.js";
import {
  validateLocation,
  validateMenuItem,
  validateSaleTransaction
} from "../utils/validations.js";
import {
  sampleLocations,
  sampleMenuItems,
  sampleSales
} from "./data.js";

function dateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function initializeFixtureControls(): void {
  document
    .querySelectorAll<HTMLSelectElement>("#sales-location, #margin-location")
    .forEach((select) => {
      for (const location of sampleLocations) {
        const option = document.createElement("option");
        option.value = location.id;
        option.textContent = `${location.name} (${location.id})`;
        select.append(option);
      }
    });

  if (sampleSales.length > 0) {
    const timestamps = sampleSales.map((sale) => sale.timestamp.getTime());
    const startDate = dateInputValue(new Date(Math.min(...timestamps)));
    const endDate = dateInputValue(new Date(Math.max(...timestamps)));

    document.querySelector<HTMLInputElement>('[name="date"]')!.value = startDate;
    document.querySelector<HTMLInputElement>('[name="startDate"]')!.value = startDate;
    document.querySelector<HTMLInputElement>('[name="endDate"]')!.value = endDate;
  }

  const productSearch = document.querySelector<HTMLInputElement>("#product-name");
  if (productSearch && sampleMenuItems[0]) {
    productSearch.placeholder = sampleMenuItems[0].name;
  }

  const locationSearch = document.querySelector<HTMLInputElement>("#location-id");
  if (locationSearch && sampleLocations[0]) {
    locationSearch.placeholder = sampleLocations[0].id;
  }

  const status = document.querySelector<HTMLElement>("[data-demo-status]");
  if (status) {
    status.textContent = `Datos disponibles: ${sampleMenuItems.length} productos, ${sampleSales.length} ventas y ${sampleLocations.length} locaciones.`;
  }
}

function runOperation(operation: string, formData: FormData | null): unknown {
  const value = (name: string): string => {
    const field = formData?.get(name);
    if (typeof field !== "string" || field.trim() === "") {
      throw new Error(`Completa el campo ${name}.`);
    }
    return field;
  };

  switch (operation) {
    case "filterMenuItemsByCategory":
      return filterMenuItemsByCategory(sampleMenuItems, value("category") as "Meat" | "Side" | "Beverage" | "Dessert" | "Combo");
    case "filterSalesByLocation":
      return filterSalesByLocation(sampleSales, value("locationId"));
    case "filterSalesByDateRange":
      return filterSalesByDateRange(
        sampleSales,
        new Date(`${value("startDate")}T00:00:00`),
        new Date(`${value("endDate")}T23:59:59.999`)
      );
    case "filterActiveLocations":
      return filterActiveLocations(sampleLocations);
    case "sortMenuItemsByPrice":
      return sortMenuItemsByPrice(
        sampleMenuItems,
        value("currency") as "USD" | "COP",
        value("order") as "asc" | "desc"
      );
    case "sortLocationsByCapacity":
      return sortLocationsByCapacity(sampleLocations, value("order") as "asc" | "desc");
    case "findMenuItemByName":
      return findMenuItemByName(sampleMenuItems, value("name"));
    case "findLocationById":
      return findLocationById(sampleLocations, value("id"));
    case "binarySearchLocationByCapacity": {
      const sortedLocations = sortLocationsByCapacity(sampleLocations, "asc");
      const index = binarySearchLocationByCapacity(sortedLocations, Number(value("capacity")));
      const location = sortedLocations[index];
      return location ? { found: true, index, location } : { found: false, index };
    }
    case "calculateDailyRevenue":
      return calculateDailyRevenue(
        sampleSales,
        new Date(`${value("date")}T00:00:00`),
        value("currency") as "USD" | "COP"
      );
    case "calculateLocationMargin":
      return calculateLocationMargin(
        sampleSales,
        sampleMenuItems,
        value("locationId"),
        value("currency") as "USD" | "COP"
      );
    case "convertCurrency":
      return convertCurrency(
        Number(value("amount")),
        value("fromCurrency") as "USD" | "COP",
        value("toCurrency") as "USD" | "COP"
      );
    case "calculateAverageTicket":
      return calculateAverageTicket(sampleSales, value("currency") as "USD" | "COP");
    case "countSalesByPaymentMethod":
      return countSalesByPaymentMethod(sampleSales);
    case "findTopSellingItems":
      return findTopSellingItems(sampleSales, sampleMenuItems, Number(value("topN")));
    case "calculateCountryComparison":
      return calculateCountryComparison(sampleSales, sampleLocations, sampleMenuItems);
    case "validateMenuItem":
      return sampleMenuItems.map((item) => ({ id: item.id, ...validateMenuItem(item) }));
    case "validateSaleTransaction":
      return sampleSales.map((sale) => ({ id: sale.id, ...validateSaleTransaction(sale) }));
    case "validateLocation":
      return sampleLocations.map((location) => ({ id: location.id, ...validateLocation(location) }));
    default:
      throw new Error(`Operación no reconocida: ${operation}`);
  }
}

function displayResult(container: HTMLElement, operation: string, result: unknown): void {
  const output = container.querySelector<HTMLElement>(`[data-result="${operation}"]`);
  if (!output) return;

  if (operation === "binarySearchLocationByCapacity" && typeof result === "object" && result !== null && "found" in result && result.found === false) {
    output.textContent = "No se encontró una locación con esa capacidad.";
    return;
  }

  if (result === null || (Array.isArray(result) && result.length === 0)) {
    output.textContent = "Sin resultados.";
    return;
  }

  output.textContent = typeof result === "string" ? result : JSON.stringify(result, null, 2);
}

function executeOperation(container: HTMLElement, operation: string, formData: FormData | null): void {
  const output = container.querySelector<HTMLElement>(`[data-result="${operation}"]`);

  try {
    displayResult(container, operation, runOperation(operation, formData));
  } catch (error) {
    if (output) {
      output.textContent = error instanceof Error ? `Error: ${error.message}` : "Error inesperado.";
    }
  }
}

initializeFixtureControls();

document.querySelectorAll<HTMLElement>("[data-operation]").forEach((container) => {
  const operation = container.dataset.operation;
  if (!operation) return;

  if (container instanceof HTMLFormElement) {
    container.addEventListener("submit", (event) => {
      event.preventDefault();
      executeOperation(container, operation, new FormData(container));
    });
    return;
  }

  container.querySelector("button")?.addEventListener("click", () => {
    executeOperation(container, operation, null);
  });
});
