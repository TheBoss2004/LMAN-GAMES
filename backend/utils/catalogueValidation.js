// Validation shared by the Games and Products controllers.
export function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}

export function integer(value, name, minimum = 1) {
  if ((typeof value !== "number" && typeof value !== "string") ||
      (typeof value === "string" && !/^\d+$/.test(value))) {
    badRequest(name + " must be an integer");
  }
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < minimum || number > 2147483647) {
    badRequest(name + " is out of range");
  }
  return number;
}

export function requiredText(value, name, maxLength = Infinity) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
    badRequest("Invalid " + name);
  }
  return value.trim();
}

export function optionalText(value, name) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") badRequest("Invalid " + name);
  return value;
}

export function optionalDate(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) badRequest("Invalid release_date");
  const date = new Date(value + "T00:00:00.000Z");
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) badRequest("Invalid release_date");
  return value;
}

export function price(value) {
  if ((typeof value !== "number" && typeof value !== "string") ||
      !/^\d+(\.\d{1,2})?$/.test(String(value)) ||
      Number(value) > 99999999.99) badRequest("Invalid price");
  return Number(value);
}

export function duration(value) {
  const days = integer(value, "duration_days");
  if (![7, 14, 28].includes(days)) badRequest("Rental duration must be 7, 14 or 28 days");
  return days;
}

export function sendError(res, error) {
  if (error.status === 400) return res.status(400).json({ message: error.message });
  if (error.code === "23505") return res.status(409).json({ message: "Record already exists" });
  if (error.code === "23503") return res.status(409).json({ message: "Related record is missing or this record is still in use" });
  if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
    return res.status(400).json({ message: "Invalid data" });
  }
  console.error(error);
  return res.status(500).json({ message: "Internal server error" });
}

export function notFound(res, message) {
  return res.status(404).json({ message });
}
