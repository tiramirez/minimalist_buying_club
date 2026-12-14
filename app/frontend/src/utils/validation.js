export const isValidEmail = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/g;
export const isValidPhone = /^(\+1\s?)?(\(?\d{3}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}$/g;
export const isNumeric = /^\$?([1-9]?\d{1,4}(\.\d{1,2})?)$/g;

export function isValidAmount(value, max) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max;
}
