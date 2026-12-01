#include <stdio.h>
#include <string.h>
#include <ctype.h>

#define MAX_LEN 1000

void encrypt(char text[], int shift, char result[]) {
    int i;
    int len = strlen(text);

    shift = shift % 26;
    if (shift < 0) {
        shift += 26;
    }

    for (i = 0; i < len; i++) {
        char ch = text[i];

        if (isupper(ch)) {
            result[i] = (char)(((ch - 'A') + shift) % 26 + 'A');
        }
        else if (islower(ch)) {
            result[i] = (char)(((ch - 'a') + shift) % 26 + 'a');
        }
        else {
            result[i] = ch;
        }
    }
    result[len] = '\0';
}

void decrypt(char text[], int shift, char result[]) {
    encrypt(text, -shift, result);
}

int main() {
    char plainText[MAX_LEN];
    char cipherText[MAX_LEN];
    char decryptedText[MAX_LEN];
    int choice;
    int shift;

   
    printf("   CAESAR CIPHER & MODIFIED CAESAR CIPHER\n");
    printf("----------------------------------------------\n\n");

    printf("Enter the plain text: ");
    fgets(plainText, MAX_LEN, stdin);

    plainText[strcspn(plainText, "\n")] = '\0';

    printf("\nChoose the technique:\n");
    printf("1. Standard Caesar Cipher (fixed shift = 3)\n");
    printf("2. Modified Caesar Cipher (custom shift, 1-25)\n");
    printf("Enter your choice (1 or 2): ");
    scanf("%d", &choice);

    if (choice == 1) {
        shift = 3;
        printf("\nUsing Standard Caesar Cipher with shift = 3\n");
    }
    else if (choice == 2) {
        printf("Enter the shift value (1-25): ");
        scanf("%d", &shift);

        if (shift < 1 || shift > 25) {
            printf("Invalid shift value! Using default shift = 5 instead.\n");
            shift = 5;
        }
        printf("\nUsing Modified Caesar Cipher with shift = %d\n", shift);
    }
    else {
        printf("Invalid choice! Exiting program.\n");
        return 1;
    }

    encrypt(plainText, shift, cipherText);
    decrypt(cipherText, shift, decryptedText);

    printf("\n----------- RESULT -----------\n");
    printf("Plain  Text  : %s\n", plainText);
    printf("Cipher Text  : %s\n", cipherText);
    printf("Decrypted    : %s (verification)\n", decryptedText);
    printf("-------------------------------\n");

    return 0;
}