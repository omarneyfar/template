import * as bcrypt from 'bcrypt';

/**
 * Hash Utility
 * Password hashing and comparison using bcrypt
 */
export class HashUtil {
    private static readonly SALT_ROUNDS = 10;

    /**
     * Hash a password
     */
    static async hash(password: string): Promise<string> {
        return bcrypt.hash(password, this.SALT_ROUNDS);
    }

    /**
     * Compare password with hash
     */
    static async compare(password: string, hash: string): Promise<boolean> {
        return bcrypt.compare(password, hash);
    }

    /**
     * Generate a random salt
     */
    static async generateSalt(): Promise<string> {
        return bcrypt.genSalt(this.SALT_ROUNDS);
    }
}
