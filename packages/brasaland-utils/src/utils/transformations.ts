// Función para calcular los ingresos diarios a partir de las transacciones de venta
export function calculateDailyRevenue(sales: SaleTransaction[], date: Date, currency: "USD" | "COP"): number {
    let totalRevenue = 0;

    for (const sale of sales) {
        if (sale.timestamp.toDateString() === date.toDateString()) {
            if (currency === "USD") {
                totalRevenue += sale.totalPrice.USD;
            } else {
                totalRevenue += sale.totalPrice.COP;
            }
        }
    }

    return Number(totalRevenue.toFixed(2));
}

// Función para calcular el margen de una locación a partir de las transacciones de venta y los ítems de menú
export function calculateLocationMargin(sales: SaleTransaction[], menuItems: MenuItem[], locationId: string, currency: "USD" | "COP"): number{ 
    let totalRevenue = 0;
    let totalCost = 0;

    for (const sale of sales) {
        if (sale.locationId === locationId) {
            if (currency === "USD") {
                totalRevenue += sale.totalPrice.USD;
            } else {
                totalRevenue += sale.totalPrice.COP;
            }
            const menuItem = menuItems.find(item => item.id === sale.itemId);
            if (menuItem) {
                if (currency === "USD") {
                    totalCost += menuItem.ingredientCost.USD * sale.quantity;
                } else {
                    totalCost += menuItem.ingredientCost.COP * sale.quantity;
                }
            }
        }
    }
    if (totalRevenue === 0) return 0;
    return Number(((totalRevenue - totalCost)*100/totalRevenue).toFixed(2));
}

// Función para calcular el costo de desperdicio de una locación
export function calculateWasteCost(wasteRecords: WasteRecord[], locationId: string, currency: "USD" | "COP"): number{
    let totalWasteCost = 0;
    for (const record of wasteRecords) {
        if (record.locationId === locationId) {
            if (currency === "USD") {
                totalWasteCost += record.cost.USD;
            } else {
                totalWasteCost += record.cost.COP;
            }
        }
    }
    return totalWasteCost;
}

// Función para convertir entre USD y COP
export function convertCurrency(amount: number, fromCurrency: "USD" | "COP", toCurrency: "USD" | "COP"): number {
    if (fromCurrency === toCurrency) {
        return amount;
    }

    const exchangeRate = 4000;

    if (fromCurrency === "USD" && toCurrency === "COP") {
        return Number((amount * exchangeRate).toFixed(2));
    } else if (fromCurrency === "COP" && toCurrency === "USD") {
        return Number((amount / exchangeRate).toFixed(2));
    }

    return amount;
}

// Función para calcular la puntuación de desempeño de una locación
// Calcula la puntuación de rendimiento de una locación sobre 100 puntos,
// combinando ingresos (40), eficiencia de ventas (30),
// control del desperdicio (20) y margen de beneficio (10).
export function scoreLocationPerformance(
    location: Location,
    sales: SaleTransaction[],
    wasteRecords: WasteRecord[],
    menuItems: MenuItem[]
): number {
    // 1. Calcular los ingresos totales de la locación en USD
    const totalRevenue = sales
        .filter(sale => sale.locationId === location.id)
        .reduce((total, sale) => total + sale.totalPrice.USD, 0);

    // 2. Calcular los días operativos aproximados desde su apertura
    const openingDate = new Date(location.openingYear, 0, 1);
    const today = new Date();
    const daysOpen = Math.max(
        1,
        Math.floor((today.getTime() - openingDate.getTime()) / (1000 * 60 * 60 * 24))
    );

    // 3. Puntuación por ingresos (máximo 40 puntos)
    const averageDailyRevenue = totalRevenue / daysOpen;
    const revenueScore = Math.min(40, (averageDailyRevenue / 1000) * 40);

    // 4. Puntuación por eficiencia de ventas (máximo 30 puntos)
    const locationSales = sales.filter(sale => sale.locationId === location.id);
    const totalSales = locationSales.length;
    const efficiencyScore = Math.min(
        30,
        (totalSales / location.seatingCapacity) * 30
    );

    // 5. Puntuación por desperdicio (máximo 20 puntos)
    const wasteCost = calculateWasteCost(wasteRecords, location.id, "USD");
    const wastePercentage = totalRevenue > 0
        ? (wasteCost / totalRevenue) * 100
        : 0;
    const wasteScore = Math.max(0, 20 - wastePercentage * 2);

    // 6. Puntuación por margen (máximo 10 puntos)
    const margin = calculateLocationMargin(
        sales,
        menuItems,
        location.id,
        "USD"
    );
    const marginScore = Math.min(10, Math.max(0, margin / 10));

    // 7. Puntuación total
    return Number(
        (revenueScore + efficiencyScore + wasteScore + marginScore).toFixed(2)
    );
}  



//5. Agregaciones y Reportes (src/utils/transformations.ts)
// Funciones de agregación y generación de informes:
// clasifican locaciones, cuentan ventas, calculan promedios,
// identifican los productos más vendidos y comparan resultados por país.
import type {
    Location,
    SaleTransaction,
    WasteRecord,
    MenuItem,
    Country,
    CountryMetrics,
    PaymentMethod,
    WasteReason
} from "../types/models.js";

// Función para rankear locaciones según su desempeño basado en la puntuación calculada.
export function rankLocationsByPerformance(
    locations: Location[],
    sales: SaleTransaction[],
    wasteRecords: WasteRecord[],
    menuItems: MenuItem[]
): { location: Location; score: number }[] {
    return locations
        .map(location => ({
            location,
            score: scoreLocationPerformance(location, sales, wasteRecords, menuItems)
        }))
        .sort((a, b) => b.score - a.score);
}


// Función para contar las ventas por método de pago.
export function countSalesByPaymentMethod(
    sales: SaleTransaction[]
): Record<PaymentMethod, number> {
    const counts: Record<PaymentMethod, number> = {
        "Cash": 0,
        "Credit card": 0,
        "Debit card": 0,
        "Digital wallet": 0
    };

    for (const sale of sales) {
        counts[sale.paymentMethod]++;
    }

    return counts;
}

// Función para calcular el ticket promedio de ventas en una moneda específica.
export function calculateAverageTicket(
    sales: SaleTransaction[],
    currency: "USD" | "COP"
): number {
    if (sales.length === 0) return 0;

    const total = sales.reduce(
        (sum, sale) => sum + sale.totalPrice[currency],
        0
    );

    return Number((total / sales.length).toFixed(2));
}

// Función para encontrar los productos más vendidos.
export function findTopSellingItems(
    sales: SaleTransaction[],
    menuItems: MenuItem[],
    topN: number
): { item: MenuItem; totalSold: number }[] {
    const totals = new Map<string, number>();

    for (const sale of sales) {
        const currentTotal = totals.get(sale.itemId) ?? 0;
        totals.set(sale.itemId, currentTotal + sale.quantity);
    }

    const result: { item: MenuItem; totalSold: number }[] = [];

    for (const [itemId, totalSold] of totals) {
        const item = menuItems.find(item => item.id === itemId);

        if (item) {
            result.push({ item, totalSold });
        }
    }

    return result
        .sort((a, b) => b.totalSold - a.totalSold)
        .slice(0, topN);
}


// Función para agrupar los desperdicios por razón.
export function groupWasteByReason(
    wasteRecords: WasteRecord[]
): Record<WasteReason, number> {
    const counts: Record<WasteReason, number> = {
        "Expired": 0,
        "Cooking error": 0,
        "Customer return": 0,
        "Damage": 0,
        "Other": 0
    };

    for (const record of wasteRecords) {
        counts[record.reason]++;
    }

    return counts;
}


// Función para calcular la comparación de métricas entre países.
export function calculateCountryComparison(
    sales: SaleTransaction[],
    locations: Location[],
    menuItems: MenuItem[]
): { Colombia: CountryMetrics; USA: CountryMetrics } {

    const result: Record<Country, CountryMetrics> = {
        Colombia: {
            totalLocations: 0,
            totalRevenue: { USD: 0, COP: 0 },
            averageRevenuePerLocation: { USD: 0, COP: 0 },
            totalSales: 0
        },
        USA: {
            totalLocations: 0,
            totalRevenue: { USD: 0, COP: 0 },
            averageRevenuePerLocation: { USD: 0, COP: 0 },
            totalSales: 0
        }
    };

    const locationCountries = new Map(
        locations.map(location => [location.id, location.country])
    );

    for (const location of locations) {
        result[location.country].totalLocations++;
    }

    for (const sale of sales) {
        const country = locationCountries.get(sale.locationId);

        if (!country) continue;

        result[country].totalRevenue.USD += sale.totalPrice.USD;
        result[country].totalRevenue.COP += sale.totalPrice.COP;
        result[country].totalSales++;
    }

    for (const country of ["Colombia", "USA"] as const) {
        const metrics = result[country];

        if (metrics.totalLocations > 0) {
            metrics.averageRevenuePerLocation.USD =
                Number((metrics.totalRevenue.USD / metrics.totalLocations).toFixed(2));

            metrics.averageRevenuePerLocation.COP =
                Number((metrics.totalRevenue.COP / metrics.totalLocations).toFixed(2));
        }
    }

    return result;
}