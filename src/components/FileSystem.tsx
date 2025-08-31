import { useState, useEffect } from 'react';
import { FileText, Key, Database, Eye, EyeOff, Download } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface FileSystemProps {
  currentUser: string;
}

export const FileSystem = ({ currentUser }: FileSystemProps) => {
  const [showUserData, setShowUserData] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [showMessages, setShowMessages] = useState(false);

  const files = [
    {
      name: 'user.dat',
      icon: Database,
      description: 'Stores hashed passwords (bcrypt simulation)',
      type: 'binary',
      size: '256 bytes',
      content: () => {
        const users = JSON.parse(localStorage.getItem('trustme_users') || '[]');
        return users.map((u: any) => `${u.username}:${u.hashedPassword}`).join('\n');
      },
      visible: showUserData,
      setVisible: setShowUserData
    },
    {
      name: 'secret.key', 
      icon: Key,
      description: 'Fernet encryption key for message security',
      type: 'key',
      size: '32 bytes',
      content: () => 'gAAAAABhZ2Z1dGVkX2Zlcm5ldF9rZXlfc2ltdWxhdGlvbl9kZW1v',
      visible: showSecretKey,
      setVisible: setShowSecretKey
    },
    {
      name: 'messages.txt',
      icon: FileText, 
      description: 'Encrypted messages storage',
      type: 'encrypted',
      size: () => {
        const messages = JSON.parse(localStorage.getItem('trustme_messages') || '[]');
        return `${messages.length * 64} bytes`;
      },
      content: () => {
        const messages = JSON.parse(localStorage.getItem('trustme_messages') || '[]');
        return messages.map((m: any, i: number) => 
          `[${new Date(m.timestamp).toISOString()}] ${m.from}->${m.to}: ${m.encryptedContent}`
        ).join('\n');
      },
      visible: showMessages,
      setVisible: setShowMessages
    }
  ];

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
    <Card className="terminal-window">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-accent" />
          File System Simulation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground mb-4">
          Simulating Python CLI file structure with localStorage backend
        </div>
        
        {files.map((file, index) => {
          const Icon = file.icon;
          const fileSize = typeof file.size === 'function' ? file.size() : file.size;
          const fileContent = file.content();
          
          return (
            <div key={index} className="border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${
                    file.type === 'binary' ? 'text-primary' :
                    file.type === 'key' ? 'text-accent' : 'text-foreground'
                  }`} />
                  <div>
                    <div className="font-mono text-sm font-semibold">{file.name}</div>
                    <div className="text-xs text-muted-foreground">{file.description}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {fileSize}
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => file.setVisible(!file.visible)}
                  >
                    {file.visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => downloadFile(file.name, fileContent)}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              {file.visible && (
                <div className="bg-muted/30 rounded p-3 font-mono text-xs overflow-hidden">
                  <div className="text-muted-foreground mb-2">File Contents:</div>
                  <div className="whitespace-pre-wrap break-all max-h-32 overflow-y-auto">
                    {fileContent || '<empty file>'}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        
        <div className="mt-4 p-3 bg-accent/10 border border-accent/20 rounded-lg">
          <p className="text-xs text-accent font-semibold mb-1">File System Notes:</p>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• user.dat: Contains bcrypt-style hashed passwords</li>
            <li>• secret.key: Fernet encryption key (base64 encoded)</li>
            <li>• messages.txt: Encrypted message storage with timestamps</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};