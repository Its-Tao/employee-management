package com.example.employee_management.security;

/**
 * Minimal RFC 4648 Base32 decoder.
 * <p>
 * The JDK on this build does not expose {@code java.util.Base32}, so this
 * utility decodes Base32-encoded strings (with or without {@code =} padding)
 * into raw bytes. Used to decode the JWT signing secret.
 */
public final class Base32Util {

    private static final char[] ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".toCharArray();
    private static final int[] INDEX = new int[128];

    static {
        for (int i = 0; i < INDEX.length; i++) {
            INDEX[i] = -1;
        }
        for (int i = 0; i < ALPHABET.length; i++) {
            INDEX[ALPHABET[i]] = i;
        }
    }

    private Base32Util() {
    }

    /**
     * Decode a Base32 string into bytes. Padding ({@code =}) is ignored.
     *
     * @param base32 the Base32-encoded string
     * @return the decoded bytes
     * @throws IllegalArgumentException if an invalid Base32 character is present
     */
    public static byte[] decode(String base32) {
        String s = base32.replace("=", "").trim().toUpperCase();
        int byteCount = (s.length() * 5) / 8;
        byte[] out = new byte[byteCount];

        int buffer = 0;
        int bitsInBuffer = 0;
        int outIdx = 0;

        for (int i = 0; i < s.length(); i++) {
            int val = INDEX[s.charAt(i)];
            if (val < 0) {
                throw new IllegalArgumentException("Invalid Base32 character: " + s.charAt(i));
            }
            buffer = (buffer << 5) | val;
            bitsInBuffer += 5;
            if (bitsInBuffer >= 8) {
                bitsInBuffer -= 8;
                out[outIdx++] = (byte) ((buffer >> bitsInBuffer) & 0xFF);
            }
        }
        return out;
    }
}
