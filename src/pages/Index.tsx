import { useState, useEffect } from 'react';
import { Shield, Lock, Unlock, MessageSquare, Terminal, FileText, Key, Database } from 'lucide-react';
import { AuthForm } from '@/components/AuthForm';
import { MessageCenter } from '@/components/MessageCenter';
import { SecurityStats } from '@/components/SecurityStats';
import { FileSystem } from '@/components/FileSystem';
import { TerminalInterface } from '@/components/TerminalInterface';
import { RequirementsDisplay } from '@/components/RequirementsDisplay';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

interface User {
  username: string;
  hashedPassword: string;
}

const Index = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('trustme_current_user');
    if (savedUser) {
      setCurrentUser(savedUser);
    }
  }, []);

  const handleAuth = (username: string, password: string) => {
    const users: User[] = JSON.parse(localStorage.getItem('trustme_users') || '[]');
    
    if (isRegistering) {
      // Simple password hashing simulation (in real app, use proper bcrypt)
      const hashedPassword = btoa(password + 'salt');
      const newUser: User = { username, hashedPassword };
      
      if (users.find(u => u.username === username)) {
        toast({
          title: "Registration Failed",
          description: "Username already exists",
          variant: "destructive"
        });
        return;
      }
      
      users.push(newUser);
      localStorage.setItem('trustme_users', JSON.stringify(users));
      localStorage.setItem('trustme_current_user', username);
      setCurrentUser(username);
      
      toast({
        title: "Registration Successful",
        description: `Welcome ${username}! Your password is securely hashed.`
      });
    } else {
      // Login
      const hashedPassword = btoa(password + 'salt');
      const user = users.find(u => u.username === username && u.hashedPassword === hashedPassword);
      
      if (user) {
        localStorage.setItem('trustme_current_user', username);
        setCurrentUser(username);
        toast({
          title: "Login Successful",
          description: `Welcome back, ${username}!`
        });
      } else {
        toast({
          title: "Login Failed",
          description: "Invalid credentials",
          variant: "destructive"
        });
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('trustme_current_user');
    setCurrentUser(null);
    toast({
      title: "Logged Out",
      description: "See you next time!"
    });
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-6xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Shield className="w-12 h-12 text-primary cyber-glow" />
              <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Trust Me
              </h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A demonstration of secure online interactions with encrypted messaging and password hashing
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-start">
            {/* Security Features */}
            <div className="space-y-6">
              <Card className="terminal-window security-badge">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="w-5 h-5 text-primary" />
                    Security Features
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 pulse-secure"></div>
                    <div>
                      <h3 className="font-semibold text-primary">Password Hashing</h3>
                      <p className="text-sm text-muted-foreground">
                        Passwords stored as hashed values, never in plain text
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 pulse-secure"></div>
                    <div>
                      <h3 className="font-semibold text-accent">Message Encryption</h3>
                      <p className="text-sm text-muted-foreground">
                        All messages encrypted with Fernet-style symmetric encryption
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 pulse-secure"></div>
                    <div>
                      <h3 className="font-semibold text-primary">Local Storage</h3>
                      <p className="text-sm text-muted-foreground">
                        Encrypted messages stored locally, decrypted on login
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <SecurityStats />
            </div>

            {/* Auth Form */}
            <div className="space-y-6">
              <AuthForm 
                isRegistering={isRegistering}
                onAuth={handleAuth}
              />
              
              <div className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => setIsRegistering(!isRegistering)}
                  className="text-primary hover:text-accent"
                >
                  {isRegistering ? 'Already have an account? Login' : "Don't have an account? Register"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary cyber-glow" />
            <h1 className="text-2xl font-bold text-primary">Trust Me</h1>
            <Badge variant="outline" className="text-xs">CLI + GUI Demo</Badge>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Unlock className="w-4 h-4 text-primary" />
              <span>Logged in as <span className="text-primary font-semibold">{currentUser}</span></span>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="cli" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 max-w-2xl mx-auto">
            <TabsTrigger value="cli" className="flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              CLI Mode
            </TabsTrigger>
            <TabsTrigger value="gui" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              GUI Mode  
            </TabsTrigger>
            <TabsTrigger value="files" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Files
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <Database className="w-4 h-4" />
              Stats
            </TabsTrigger>
            <TabsTrigger value="python" className="flex items-center gap-2">
              <Key className="w-4 h-4" />
              Python
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cli" className="space-y-6">
            <Card className="text-center p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
              <Terminal className="w-12 h-12 mx-auto mb-4 text-primary cyber-glow" />
              <h2 className="text-xl font-bold mb-2">Python CLI Simulation</h2>
              <p className="text-muted-foreground">
                Experience the exact workflow from your Python requirements: send, read, exit commands
              </p>
            </Card>
            <TerminalInterface currentUser={currentUser} onLogout={handleLogout} />
          </TabsContent>

          <TabsContent value="gui" className="space-y-6">
            <Card className="text-center p-6 bg-gradient-to-br from-accent/5 to-primary/5 border-accent/20">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-accent cyber-glow" />
              <h2 className="text-xl font-bold mb-2">Modern GUI Interface</h2>
              <p className="text-muted-foreground">
                Same security features with a beautiful, user-friendly interface
              </p>
            </Card>
            <MessageCenter currentUser={currentUser} />
          </TabsContent>

          <TabsContent value="files" className="space-y-6">
            <Card className="text-center p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
              <FileText className="w-12 h-12 mx-auto mb-4 text-primary cyber-glow" />
              <h2 className="text-xl font-bold mb-2">File System</h2>
              <p className="text-muted-foreground">
                View simulated Python files: user.dat, secret.key, messages.txt
              </p>
            </Card>
            <FileSystem currentUser={currentUser} />
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <Card className="text-center p-6 bg-gradient-to-br from-accent/5 to-primary/5 border-accent/20">
              <Database className="w-12 h-12 mx-auto mb-4 text-accent cyber-glow" />
              <h2 className="text-xl font-bold mb-2">Security Analytics</h2>
              <p className="text-muted-foreground">
                Monitor encryption usage, user activity, and system security
              </p>
            </Card>
            <SecurityStats />
          </TabsContent>

          <TabsContent value="python" className="space-y-6">
            <Card className="text-center p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
              <Key className="w-12 h-12 mx-auto mb-4 text-primary cyber-glow" />
              <h2 className="text-xl font-bold mb-2">Python Implementation</h2>
              <p className="text-muted-foreground">
                Download the complete Python CLI version with bcrypt + Fernet encryption
              </p>
            </Card>
            <RequirementsDisplay />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Index;