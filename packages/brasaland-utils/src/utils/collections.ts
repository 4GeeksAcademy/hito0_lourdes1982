import type {
    SaleTransaction,
    MenuItem,
    MenuCategory,
    Location
} from "../types/models.js";

// Retorna todas las ventas de la locación especificada
export function filterSalesByLocation(sales: SaleTransaction[], locationId: string): SaleTransaction[] {
    return sales.filter(sale => sale.locationId === locationId);
}

// Retorna todas las ventas dentro del rango de fechas especificado
export function filterSalesByDateRange(sales: SaleTransaction[], startDate: Date, endDate: Date): SaleTransaction[]{
    return sales.filter(sale => sale.timestamp >= startDate && sale.timestamp <= endDate);
}

// Retorna todos los ítems de menú que pertenecen a la categoría especificada
export function filterMenuItemsByCategory(items: MenuItem[], category: MenuCategory): MenuItem[]{
    return items.filter(item => item.category === category);
}


// Retorna todas las locaciones activas
export function filterActiveLocations(locations: Location[]): Location[]{
    return locations.filter(location => location.status === "Active");
}

// Retorna locaciones con estado "Active"
export function sortLocationsByCapacity(locations: Location[], order: "asc" | "desc"): Location[] {
    return [...locations].sort((a, b) =>
        order === "asc"
            ? a.seatingCapacity - b.seatingCapacity
            : b.seatingCapacity - a.seatingCapacity
    );
}

// Retorna los ítems de menú ordenados por precio
export function sortMenuItemsByPrice(items: MenuItem[], currency: "USD" | "COP", order: "asc" | "desc"): MenuItem[] {
    return [...items].sort((a, b) => {
        const priceA = currency === "USD" ? a.basePrice.USD : a.basePrice.COP;
        const priceB = currency === "USD" ? b.basePrice.USD : b.basePrice.COP;

        return order === "asc" ? priceA - priceB : priceB - priceA;
    });
}
