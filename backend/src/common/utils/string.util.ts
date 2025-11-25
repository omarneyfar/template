/**
 * String Utility
 * Helper functions for string manipulation
 */
export class StringUtil {
    /**
     * Generate a random string
     */
    static generateRandomString(length: number): string {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }

    /**
     * Generate a random alphanumeric code
     */
    static generateCode(length: number = 6): string {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }

    /**
     * Slugify a string (convert to URL-friendly format)
     */
    static slugify(text: string): string {
        return text
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    /**
     * Capitalize first letter
     */
    static capitalize(text: string): string {
        if (!text) return text;
        return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    }

    /**
     * Truncate string with ellipsis
     */
    static truncate(text: string, maxLength: number): string {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength - 3) + '...';
    }

    /**
     * Mask email (show only first 2 chars and domain)
     */
    static maskEmail(email: string): string {
        const [username, domain] = email.split('@');
        if (username.length <= 2) return email;
        return `${username.substring(0, 2)}***@${domain}`;
    }

    /**
     * Mask phone number (show only last 4 digits)
     */
    static maskPhone(phone: string): string {
        if (phone.length <= 4) return phone;
        return '*'.repeat(phone.length - 4) + phone.slice(-4);
    }

    /**
     * Check if string is valid email
     */
    static isEmail(text: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(text);
    }

    /**
     * Remove special characters
     */
    static removeSpecialChars(text: string): string {
        return text.replace(/[^a-zA-Z0-9]/g, '');
    }
}
