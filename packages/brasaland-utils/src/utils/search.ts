import type { Location, MenuItem } from "../types/models.js";

// Funciones de búsqueda para locaciones e ítems de menú
export function findLocationById(locations: Location[], id: string): Location | null{
    for (const location of locations) {
        if (location.id === id) {
            return location;
        }
    }
    return null;
}

// Función de búsqueda lineal para ítems de menú por nombre
export function findMenuItemByName(items: MenuItem[], name: string): MenuItem | null{
    for (const item of items) {
        if (item.name.toLowerCase() === name.toLowerCase()) {
            return item;
        }
    }
    return null;
}


// Función de búsqueda binaria para locaciones por capacidad de asientos
export function binarySearchLocationByCapacity(sortedLocations: Location[], targetCapacity: number): number{
    let left = 0;
    let right = sortedLocations.length - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        const midLocation = sortedLocations[mid];
        if (midLocation === undefined) {
            return -1;
        }
        const midCapacity = midLocation.seatingCapacity;

        if (midCapacity === targetCapacity) {
            return mid;
        } else if (midCapacity < targetCapacity) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;  
}     
