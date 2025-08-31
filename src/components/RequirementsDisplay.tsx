import { FileText, Download } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const RequirementsDisplay = () => {
  const pythonCode = `#!/usr/bin/env python3
"""
Trust Me - Secure Messaging CLI Application
Demonstrates password hashing and message encryption
"""

import os
import getpass
import bcrypt
from cryptography.fernet import Fernet

class TrustMe:
    def __init__(self):
        self.user_file = "user.dat"
        self.key_file = "secret.key" 
        self.messages_file = "messages.txt"
        self.setup_encryption()
    
    def setup_encryption(self):
        """Generate or load encryption key"""
        if not os.path.exists(self.key_file):
            key = Fernet.generate_key()
            with open(self.key_file, 'wb') as f:
                f.write(key)
        
        with open(self.key_file, 'rb') as f:
            self.key = f.read()
        self.fernet = Fernet(self.key)
    
    def register_user(self, username, password):
        """Register new user with hashed password"""
        hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt())
        
        with open(self.user_file, 'wb') as f:
            f.write(f"{username}:{hashed.decode()}\\n".encode())
        
        print(f"User {username} registered successfully!")
    
    def login_user(self, username, password):
        """Verify user credentials"""
        if not os.path.exists(self.user_file):
            return False
            
        with open(self.user_file, 'r') as f:
            stored = f.read().strip()
            stored_user, stored_hash = stored.split(':')
            
        if stored_user == username:
            return bcrypt.checkpw(password.encode(), stored_hash.encode())
        return False
    
    def send_message(self, message):
        """Encrypt and store message"""
        encrypted = self.fernet.encrypt(message.encode())
        
        with open(self.messages_file, 'ab') as f:
            f.write(encrypted + b'\\n')
        
        print("Message encrypted and stored!")
    
    def read_messages(self):
        """Decrypt and display all messages"""
        if not os.path.exists(self.messages_file):
            print("No messages found.")
            return
            
        with open(self.messages_file, 'rb') as f:
            lines = f.readlines()
        
        print("\\nDecrypted Messages:")
        print("-" * 40)
        
        for i, line in enumerate(lines, 1):
            if line.strip():
                try:
                    decrypted = self.fernet.decrypt(line.strip())
                    print(f"[{i}] {decrypted.decode()}")
                except Exception as e:
                    print(f"[{i}] [DECRYPTION FAILED]")
    
    def main_menu(self):
        """Main application loop"""
        while True:
            print("\\n" + "="*50)
            print("TRUST ME - Secure Messaging")
            print("="*50)
            print("1. send - Send encrypted message")
            print("2. read - Read decrypted messages") 
            print("3. exit - Quit application")
            print("-"*50)
            
            choice = input("trustme@secure:~$ ").lower().strip()
            
            if choice == "send":
                message = input("Enter message: ")
                if message:
                    self.send_message(message)
            
            elif choice == "read":
                self.read_messages()
            
            elif choice == "exit":
                print("Goodbye!")
                break
            
            else:
                print("Invalid command. Use: send, read, exit")

def main():
    app = TrustMe()
    
    print("Welcome to Trust Me - Secure Messaging!")
    
    # Check if user exists
    if not os.path.exists(app.user_file):
        print("\\nFirst time setup - Create account")
        username = input("Username: ")
        password = getpass.getpass("Password: ")
        app.register_user(username, password)
    else:
        print("\\nLogin required")
        username = input("Username: ")
        password = getpass.getpass("Password: ")
        
        if not app.login_user(username, password):
            print("Invalid credentials!")
            return
    
    print(f"\\nWelcome {username}!")
    app.main_menu()

if __name__ == "__main__":
    main()
`;

  const requirementsTxt = `# Trust Me - Secure Messaging Requirements
cryptography==41.0.7
bcrypt==4.1.2
`;

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card className="terminal-window">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Python Implementation
            </div>
            <Badge variant="outline">trustme.py</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Complete Python CLI implementation matching your exact requirements
          </p>
          
          <div className="bg-terminal-bg border border-border rounded-lg p-4 max-h-96 overflow-y-auto">
            <pre className="text-xs font-mono text-foreground whitespace-pre-wrap">
              {pythonCode}
            </pre>
          </div>
          
          <Button 
            onClick={() => downloadFile('trustme.py', pythonCode)}
            className="w-full bg-primary hover:bg-primary/90"
          >
            <Download className="w-4 h-4 mr-2" />
            Download trustme.py
          </Button>
        </CardContent>
      </Card>

      <Card className="terminal-window">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-accent" />
              Requirements File
            </div>
            <Badge variant="outline">requirements.txt</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-terminal-bg border border-border rounded-lg p-4">
            <pre className="text-sm font-mono text-foreground whitespace-pre-wrap">
              {requirementsTxt}
            </pre>
          </div>
          
          <Button 
            onClick={() => downloadFile('requirements.txt', requirementsTxt)}
            variant="outline"
            className="w-full"
          >
            <Download className="w-4 h-4 mr-2" />
            Download requirements.txt
          </Button>
        </CardContent>
      </Card>

      <Card className="terminal-window bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <CardContent className="p-4">
          <div className="space-y-3">
            <h3 className="font-semibold text-primary">Installation & Usage</h3>
            <div className="space-y-2 text-sm text-muted-foreground font-mono">
              <div>$ pip install -r requirements.txt</div>
              <div>$ python trustme.py</div>
            </div>
            <p className="text-xs text-muted-foreground">
              The Python version creates actual files (user.dat, secret.key, messages.txt) and uses real bcrypt + Fernet encryption.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};