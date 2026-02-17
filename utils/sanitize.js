/**
 * Input sanitization utilities.
 * Strips dangerous characters like < > / ( ) { } from user input.
 */

// For name fields and note fields — allows letters, numbers, spaces, commas, periods, hyphens, apostrophes
const UNSAFE_NAME_CHARS = /[<>\/(){}]/g;

// For password fields — allows most characters but strips < > { } to prevent injection
const UNSAFE_PASSWORD_CHARS = /[<>{}]/g;

/**
 * Sanitize a name or note input string.
 * Removes: < > / ( ) { }
 */
export const sanitizeName = (text) => {
    return text.replace(UNSAFE_NAME_CHARS, "");
};

/**
 * Sanitize a password input string.
 * Removes: < > { }
 * Allows: / ( ) since they're valid password characters
 */
export const sanitizePassword = (text) => {
    return text.replace(UNSAFE_PASSWORD_CHARS, "");
};
