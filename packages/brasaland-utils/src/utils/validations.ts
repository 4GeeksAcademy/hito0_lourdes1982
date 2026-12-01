// Funciones de validación que comprueban las reglas de negocio
// de productos, transacciones de venta y locaciones,
// devolviendo los errores encontrados antes de procesar los datos.

import type {
    MenuItem,
    SaleTransaction,
    Location
} from "../types/models.js";

// Valida los datos de un ítem del menú
export function validateMenuItem(item: MenuItem): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (item.basePrice.USD <= 0 || item.basePrice.COP <= 0) {
        errors.push("El precio debe ser mayor que cero en ambas monedas.");
    }

    if (item.ingredientCost.USD <= 0 || item.ingredientCost.COP <= 0) {
        errors.push("El coste de ingredientes debe ser mayor que cero en ambas monedas.");
    }

    if (item.prepTimeMinutes <= 0 || item.prepTimeMinutes > 60) {
        errors.push("El tiempo de preparación debe ser mayor que cero y no superar los 60 minutos.");
    }

    if (item.name.trim() === "") {
        errors.push("El nombre del producto no puede estar vacío.");
    }

    if (!item.isAvailableInColombia && !item.isAvailableInUSA) {
        errors.push("El producto debe estar disponible en al menos un país.");
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

// Valida los datos de una transacción de venta
export function validateSaleTransaction(sale: SaleTransaction): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (sale.quantity <= 0) {
        errors.push("La cantidad vendida debe ser mayor que cero.");
    }

    if (sale.totalPrice.USD <= 0 || sale.totalPrice.COP <= 0) {
        errors.push("El importe total debe ser mayor que cero en ambas monedas.");
    }

    if (sale.waiterName.trim() === "") {
        errors.push("El nombre del camarero no puede estar vacío.");
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

// Valida los datos de una locación
export function validateLocation(location: Location): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const currentYear = new Date().getFullYear();

    if (location.openingYear < 2008 || location.openingYear > currentYear) {
        errors.push(`El año de apertura debe estar entre 2008 y ${currentYear}.`);
    }

    if (location.seatingCapacity <= 0) {
        errors.push("La capacidad de asientos debe ser mayor que cero.");
    }

    if (location.staffCount <= 0) {
        errors.push("El número de empleados debe ser mayor que cero.");
    }

    if (
        location.monthlyRentCost.USD <= 0 ||
        location.monthlyRentCost.COP <= 0
    ) {
        errors.push("El alquiler mensual debe ser mayor que cero en ambas monedas.");
    }

    if (
        location.averageMonthlyUtilities.USD <= 0 ||
        location.averageMonthlyUtilities.COP <= 0
    ) {
        errors.push("Los gastos mensuales de servicios deben ser mayores que cero en ambas monedas.");
    }

    return {
        valid: errors.length === 0,
        errors
    };
}