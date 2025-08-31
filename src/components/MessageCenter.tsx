import { useState, useEffect } from 'react';
import { Send, Lock, Unlock, MessageCircle, Copy, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  from: string;
  to: string;
  encryptedContent: string;
  timestamp: number;
  isDecrypted?: boolean;
  decryptedContent?: string;
}

interface MessageCenterProps {
  currentUser: string;
}

export const MessageCenter = ({ currentUser }: MessageCenterProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [recipient, setRecipient] = useState('');
  const [sharedKey, setSharedKey] = useState('mysecretkey');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = () => {
    const stored = localStorage.getItem('trustme_messages');
    if (stored) {
      setMessages(JSON.parse(stored));
    }
  };

  // Simple XOR encryption for demonstration
  const encrypt = (text: string, key: string): string => {
    let encrypted = '';
    for (let i = 0; i < text.length; i++) {
      encrypted += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return btoa(encrypted);
  };

  const decrypt = (encryptedText: string, key: string): string => {
    try {
      const decoded = atob(encryptedText);
      let decrypted = '';
      for (let i = 0; i < decoded.length; i++) {
        decrypted += String.fromCharCode(decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length));
      }
      return decrypted;
    } catch (error) {
      return '[DECRYPTION FAILED - Invalid Key]';
    }
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !recipient.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter both message and recipient",
        variant: "destructive"
      });
      return;
    }

    const encryptedContent = encrypt(newMessage, sharedKey);
    const message: Message = {
      id: Date.now().toString(),
      from: currentUser,
      to: recipient,
      encryptedContent,
      timestamp: Date.now()
    };

    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);
    localStorage.setItem('trustme_messages', JSON.stringify(updatedMessages));
    localStorage.setItem('trustme_last_activity', new Date().toISOString());

    toast({
      title: "Message Sent",
      description: `Encrypted message sent to ${recipient}`
    });

    setNewMessage('');
    setRecipient('');
  };

  const decryptMessage = (messageId: string) => {
    const message = messages.find(m => m.id === messageId);
    if (!message) return;

    const decryptedContent = decrypt(message.encryptedContent, sharedKey);
    const updatedMessages = messages.map(m => 
      m.id === messageId 
        ? { ...m, isDecrypted: true, decryptedContent }
        : m
    );
    
    setMessages(updatedMessages);
    
    toast({
      title: "Message Decrypted",
      description: decryptedContent.includes('[DECRYPTION FAILED') 
        ? "Failed to decrypt - check your key" 
        : "Message successfully decrypted"
    });
  };

  const copyToClipboard = (text: string, messageId: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(messageId);
      setTimeout(() => setCopiedId(null), 2000);
      toast({
        title: "Copied!",
        description: "Message copied to clipboard"
      });
    });
  };

  const userMessages = messages.filter(m => m.from === currentUser || m.to === currentUser);
  const users = JSON.parse(localStorage.getItem('trustme_users') || '[]').map((u: any) => u.username);

  return (
    <div className="space-y-6">
      {/* Send Message Section */}
      <Card className="terminal-window cyber-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="w-5 h-5 text-primary" />
            Send Encrypted Message
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="recipient" className="text-primary font-semibold">
                Recipient Username
              </Label>
              <Input
                id="recipient"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Enter recipient username"
                className="bg-input/50 border-border focus:border-primary"
              />
              {users.length > 0 && (
                <div className="text-xs text-muted-foreground">
                  Available users: {users.filter(u => u !== currentUser).join(', ')}
                </div>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="sharedKey" className="text-primary font-semibold">
                Shared Secret Key
              </Label>
              <Input
                id="sharedKey"
                value={sharedKey}
                onChange={(e) => setSharedKey(e.target.value)}
                placeholder="Enter encryption key"
                className="bg-input/50 border-border focus:border-primary font-mono"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message" className="text-primary font-semibold">
              Message Content
            </Label>
            <Textarea
              id="message"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your secret message here..."
              rows={4}
              className="bg-input/50 border-border focus:border-primary resize-none"
            />
          </div>

          <Button
            onClick={sendMessage}
            disabled={!newMessage.trim() || !recipient.trim()}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground cyber-glow"
          >
            <Send className="w-4 h-4 mr-2" />
            Encrypt & Send Message
          </Button>
        </CardContent>
      </Card>

      {/* Messages Section */}
      <Card className="terminal-window">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-accent" />
            Encrypted Messages ({userMessages.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {userMessages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No messages yet. Send your first encrypted message!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {userMessages.map((message) => (
                <div
                  key={message.id}
                  className={`p-4 rounded-lg border ${
                    message.from === currentUser
                      ? 'bg-primary/10 border-primary/30 ml-8'
                      : 'bg-accent/10 border-accent/30 mr-8'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      {message.from === currentUser ? (
                        <div className="text-sm text-primary font-semibold">
                          You → {message.to}
                        </div>
                      ) : (
                        <div className="text-sm text-accent font-semibold">
                          {message.from} → You
                        </div>
                      )}
                      {message.isDecrypted ? (
                        <Unlock className="w-4 h-4 text-primary" />
                      ) : (
                        <Lock className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(message.timestamp).toLocaleString()}
                    </div>
                  </div>

                  {message.isDecrypted && message.decryptedContent ? (
                    <div className="space-y-2">
                      <div className="p-3 bg-background/50 rounded border">
                        <p className="text-sm whitespace-pre-wrap">
                          {message.decryptedContent}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(message.decryptedContent!, message.id)}
                          className="text-xs"
                        >
                          {copiedId === message.id ? (
                            <CheckCircle className="w-3 h-3 mr-1" />
                          ) : (
                            <Copy className="w-3 h-3 mr-1" />
                          )}
                          {copiedId === message.id ? 'Copied!' : 'Copy'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="p-3 bg-muted/30 rounded border font-mono text-xs break-all">
                        <span className="encrypted-text">
                          {message.encryptedContent}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => decryptMessage(message.id)}
                        className="bg-accent hover:bg-accent/90 text-accent-foreground"
                      >
                        <Unlock className="w-3 h-3 mr-1" />
                        Decrypt Message
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Notice */}
      <Card className="terminal-window bg-gradient-to-br from-accent/5 to-primary/5 border-accent/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-accent mt-0.5 pulse-secure" />
            <div>
              <p className="text-sm font-semibold text-accent mb-1">
                Encryption Notice
              </p>
              <p className="text-xs text-muted-foreground">
                Messages are encrypted using XOR cipher for demonstration. In production, use AES or Fernet encryption.
                Both sender and recipient must use the same shared key to decrypt messages.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};