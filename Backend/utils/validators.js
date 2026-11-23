// Small helper functions used to check user input before it reaches the database.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isString = (value) => typeof value === "string";

// "  Test@Mail.COM " -> "test@mail.com"
export const normalizeEmail = (email) => email.trim().toLowerCase();

export const isValidEmail = (email) =>
    email.length <= 254 && EMAIL_REGEX.test(email);

// bcrypt only uses the first 72 bytes of a password, so we cap the length there.
export const isValidPassword = (password) =>
    password.length >= 8 && Buffer.byteLength(password) <= 72;

export const isValidName = (name) => {
    const trimmed = name.trim();
    return trimmed.length >= 2 && trimmed.length <= 60;
};

// Escapes characters that have a special meaning inside a regular expression,
// so a search text such as "(" cannot break (or abuse) the search query.
export const escapeRegex = (text) =>
    text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
