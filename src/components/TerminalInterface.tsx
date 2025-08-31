import { useState, useRef, useEffect } from 'react';
import { Terminal, Send, Book, LogOut, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface TerminalInterfaceProps {
  currentUser: string;
  onLogout: () => void;
}

interface TerminalCommand {
  command: string;
  output: string[];
  timestamp: Date;
}

export const TerminalInterface = ({ currentUser, onLogout }: TerminalInterfaceProps) => {
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState<TerminalCommand[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Welcome message
    if (history.length === 0) {
      setHistory([
        {
          command: 'init',
          output: [
            '╔══════════════════════════════════════════════╗',
            '║             TRUST ME CLI v1.0                ║',
            '║        Secure Messaging Terminal             ║',
            '╚══════════════════════════════════════════════╝',
            '',
            `Welcome ${currentUser}! Type 'help' to see available commands.`,
            ''
          ],
          timestamp: new Date()
        }
      ]);
    }
  }, [currentUser]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);

  // Simple XOR encryption for demo
  const encrypt = (text: string, key: string = 'secretkey'): string => {
    let encrypted = '';
    for (let i = 0; i < text.length; i++) {
      encrypted += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return btoa(encrypted);
  };

  const decrypt = (encryptedText: string, key: string = 'secretkey'): string => {
    try {
      const decoded = atob(encryptedText);
      let decrypted = '';
      for (let i = 0; i < decoded.length; i++) {
        decrypted += String.fromCharCode(decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length));
      }
      return decrypted;
    } catch {
      return '[DECRYPTION FAILED]';
    }
  };

  const processCommand = async (cmd: string) => {
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate processing

    const [action, ...args] = cmd.trim().toLowerCase().split(' ');
    let output: string[] = [];

    switch (action) {
      case 'help':
        output = [
          'Available commands:',
          '  send <message>  - Encrypt and store a message',
          '  read           - Decrypt and display all messages', 
          '  list           - Show encrypted message list',
          '  clear          - Clear terminal history',
          '  exit           - Logout and exit',
          '  help           - Show this help message',
          ''
        ];
        break;

      case 'send':
        if (args.length === 0) {
          output = ['Error: Please provide a message to send.', 'Usage: send <your message>'];
        } else {
          const message = args.join(' ');
          const encrypted = encrypt(message);
          const messages = JSON.parse(localStorage.getItem('trustme_messages') || '[]');
          
          const newMessage = {
            id: Date.now().toString(),
            from: currentUser,
            to: 'system',
            encryptedContent: encrypted,
            timestamp: Date.now()
          };
          
          messages.push(newMessage);
          localStorage.setItem('trustme_messages', JSON.stringify(messages));
          localStorage.setItem('trustme_last_activity', new Date().toISOString());
          
          output = [
            `Message encrypted and stored successfully.`,
            `Encrypted content: ${encrypted.substring(0, 50)}...`,
            `Saved to messages.txt`,
            ''
          ];
          
          toast({
            title: "Message Sent",
            description: "Message encrypted and stored successfully"
          });
        }
        break;

      case 'read':
        const messages = JSON.parse(localStorage.getItem('trustme_messages') || '[]');
        const userMessages = messages.filter((m: any) => m.from === currentUser);
        
        if (userMessages.length === 0) {
          output = ['No messages found.'];
        } else {
          output = ['Decrypted Messages:', ''];
          userMessages.forEach((msg: any, index: number) => {
            const decrypted = decrypt(msg.encryptedContent);
            const timestamp = new Date(msg.timestamp).toLocaleString();
            output.push(`[${index + 1}] ${timestamp}`);
            output.push(`    ${decrypted}`);
            output.push('');
          });
        }
        break;

      case 'list':
        const allMessages = JSON.parse(localStorage.getItem('trustme_messages') || '[]');
        const myMessages = allMessages.filter((m: any) => m.from === currentUser);
        
        if (myMessages.length === 0) {
          output = ['No encrypted messages found.'];
        } else {
          output = ['Encrypted Messages:', ''];
          myMessages.forEach((msg: any, index: number) => {
            const timestamp = new Date(msg.timestamp).toLocaleString();
            output.push(`[${index + 1}] ${timestamp} - ${msg.encryptedContent.substring(0, 40)}...`);
          });
          output.push('');
          output.push('Use "read" command to decrypt messages.');
        }
        break;

      case 'clear':
        setHistory([]);
        setIsProcessing(false);
        return;

      case 'exit':
        output = ['Logging out... Goodbye!'];
        setTimeout(() => {
          onLogout();
        }, 1000);
        break;

      default:
        output = [
          `Unknown command: ${action}`,
          'Type "help" for available commands.',
          ''
        ];
    }

    const newCommand: TerminalCommand = {
      command: cmd,
      output,
      timestamp: new Date()
    };

    setHistory(prev => [...prev, newCommand]);
    setIsProcessing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim() || isProcessing) return;
    
    processCommand(command);
    setCommand('');
  };

  const quickCommands = [
    { label: 'Help', cmd: 'help', icon: Book },
    { label: 'Send', cmd: 'send Hello World!', icon: Send },
    { label: 'Read', cmd: 'read', icon: Book },
    { label: 'Exit', cmd: 'exit', icon: LogOut }
  ];

  return (
    <Card className="terminal-window h-[600px] flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-primary" />
          Terminal Interface (CLI Simulation)
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col gap-4">
        {/* Terminal Output */}
        <div 
          ref={terminalRef}
          className="flex-1 bg-terminal-bg border border-border rounded p-4 font-mono text-sm overflow-y-auto"
        >
          {history.map((entry, index) => (
            <div key={index} className="mb-4">
              {entry.command !== 'init' && (
                <div className="flex items-center gap-2 text-primary mb-1">
                  <span className="text-accent">trustme@secure:~$</span>
                  <span>{entry.command}</span>
                </div>
              )}
              {entry.output.map((line, lineIndex) => (
                <div key={lineIndex} className="text-foreground whitespace-pre-wrap">
                  {line}
                </div>
              ))}
            </div>
          ))}
          
          {isProcessing && (
            <div className="flex items-center gap-2 text-accent">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              Processing...
            </div>
          )}
        </div>

        {/* Command Input */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="flex-1 flex items-center gap-2 bg-terminal-bg border border-border rounded px-3 py-2">
            <span className="text-accent font-mono text-sm">trustme@secure:~$</span>
            <Input
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="Enter command..."
              className="flex-1 bg-transparent border-none p-0 font-mono text-sm focus-visible:ring-0"
              disabled={isProcessing}
            />
          </div>
          <Button 
            type="submit" 
            disabled={!command.trim() || isProcessing}
            className="bg-primary hover:bg-primary/90"
          >
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        {/* Quick Commands */}
        <div className="flex gap-2 flex-wrap">
          {quickCommands.map((qcmd, index) => {
            const Icon = qcmd.icon;
            return (
              <Button
                key={index}
                size="sm"
                variant="outline"
                onClick={() => setCommand(qcmd.cmd)}
                className="text-xs"
                disabled={isProcessing}
              >
                <Icon className="w-3 h-3 mr-1" />
                {qcmd.label}
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};