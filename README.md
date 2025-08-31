# 🛡️ Trust Me Application (Easy Level)

## Description  
The **Trust Me Application** is a beginner-friendly Python project that demonstrates **secure communication** with **encryption, decryption, and user authentication**.  

Users can register and log in with a password (stored securely as a hash) and then **send and read encrypted messages**. Messages are stored locally in encrypted form, ensuring privacy and security.  

This project introduces essential **cybersecurity concepts** in a simple way:  
- 🔑 Password hashing with `bcrypt`  
- 🔒 Encryption & decryption with `cryptography` (Fernet)  
- 🗂️ Secure message storage in local files  

---

## Features  
- 📝 **User Registration & Login** (hashed password storage)  
- 🔒 **Encrypt & Decrypt Messages** automatically  
- 📨 **Send & Save Encrypted Messages** to a local file  
- 📖 **Read Decrypted Messages** securely after login  
- ⚡ Beginner-friendly **Command-Line Interface (CLI)**  

---

## Tech Stack  
- **Python 3.x**  
- **cryptography** (Fernet AES-based encryption)  
- **bcrypt** (password hashing)  

---

## Files Used  
- `trustme.py` → main program  
- `requirements.txt` → dependencies  
- `user.dat` → stores hashed password  
- `secret.key` → stores encryption key  
- `messages.txt` → stores encrypted messages  

---


