import { useState } from 'react';
import { Eye, EyeOff, User, Lock, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface AuthFormProps {
  isRegistering: boolean;
  onAuth: (username: string, password: string) => void;
}

export const AuthForm = ({ isRegistering, onAuth }: AuthFormProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    
    setIsLoading(true);
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 500));
    onAuth(username.trim(), password);
    setIsLoading(false);
  };

  const getPasswordStrength = (pass: string) => {
    let strength = 0;
    if (pass.length >= 8) strength++;
    if (/[A-Z]/.test(pass)) strength++;
    if (/[0-9]/.test(pass)) strength++;
    if (/[^A-Za-z0-9]/.test(pass)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(password);
  const strengthColors = ['bg-destructive', 'bg-warning', 'bg-accent', 'bg-primary'];
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];

  return (
    <Card className="terminal-window cyber-glow">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2 text-2xl">
          {isRegistering ? (
            <>
              <UserPlus className="w-6 h-6 text-primary" />
              Register Account
            </>
          ) : (
            <>
              <Lock className="w-6 h-6 text-primary" />
              Secure Login
            </>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username" className="text-primary font-semibold">
              Username
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="pl-10 bg-input/50 border-border focus:border-primary"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-primary font-semibold">
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="pl-10 pr-10 bg-input/50 border-border focus:border-primary"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            
            {isRegistering && password && (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">Password Strength:</span>
                  <span className={`font-semibold ${passwordStrength >= 3 ? 'text-primary' : passwordStrength >= 2 ? 'text-accent' : 'text-destructive'}`}>
                    {strengthLabels[passwordStrength] || 'Very Weak'}
                  </span>
                </div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`h-1 flex-1 rounded-full ${
                        level <= passwordStrength 
                          ? strengthColors[passwordStrength - 1] || 'bg-muted'
                          : 'bg-muted'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={isLoading || !username.trim() || !password.trim()}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground cyber-glow"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Processing...
              </div>
            ) : (
              <>
                {isRegistering ? 'Create Account' : 'Login'}
              </>
            )}
          </Button>
        </form>

        {isRegistering && (
          <div className="mt-4 p-3 bg-accent/10 border border-accent/20 rounded-lg">
            <p className="text-xs text-accent font-semibold mb-1">Security Note:</p>
            <p className="text-xs text-muted-foreground">
              Your password will be hashed using bcrypt-style encryption before storage. 
              It cannot be recovered, only reset.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};