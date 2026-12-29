// Simple checks used before sending data to PostgreSQL.
// These functions return true or false; the controller chooses the status code.
export function validId(value) {
  if (typeof value !== "number" && typeof value !== "string") {
    return false;
  }
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= 2147483647;
}

// Tjek at prisen er et gyldigt tal med højst to decimaler.
export function validPrice(value) {
  if (typeof value !== "number" && typeof value !== "string") {
    return false;
  }
  if (String(value).trim() === "") {
    return false;
  }
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 && price <= 99999999.99
    && price === Number(price.toFixed(2));
}

// Tjek datoens format og om datoen findes.
export function validDate(date) {
  if (date === null || date === undefined) {
    return true;
  }
  if (typeof date !== "string" || date.length !== 10) {
    return false;
  }
  const parsedDate = new Date(date + "T00:00:00Z");
  if (isNaN(parsedDate.getTime())) {
    return false;
  }
  return parsedDate.toISOString().slice(0, 10) === date;
}
