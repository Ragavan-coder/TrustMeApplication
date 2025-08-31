import { Shield, Users, MessageCircle, Lock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useEffect, useState } from 'react';

export const SecurityStats = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    encryptedMessages: 0,
    lastActivity: 'Never'
  });

  useEffect(() => {
    const updateStats = () => {
      const users = JSON.parse(localStorage.getItem('trustme_users') || '[]');
      const messages = JSON.parse(localStorage.getItem('trustme_messages') || '[]');
      const lastActivity = localStorage.getItem('trustme_last_activity') || 'Never';
      
      setStats({
        totalUsers: users.length,
        encryptedMessages: messages.length,
        lastActivity: lastActivity === 'Never' ? 'Never' : new Date(lastActivity).toLocaleString()
      });
    };

    updateStats();
    const interval = setInterval(updateStats, 1000);
    return () => clearInterval(interval);
  }, []);

  const statCards = [
    {
      title: 'Registered Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-primary'
    },
    {
      title: 'Encrypted Messages',
      value: stats.encryptedMessages,
      icon: MessageCircle,
      color: 'text-accent'
    }
  ];

  return (
    <div className="space-y-4">
      <Card className="terminal-window">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Shield className="w-5 h-5 text-primary" />
            Security Statistics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {statCards.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </div>
                <div className="text-xs text-muted-foreground">
                  {stat.title}
                </div>
              </div>
            ))}
          </div>
          
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Last Activity:</span>
              <span className="text-primary font-mono text-xs">
                {stats.lastActivity}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="terminal-window bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-primary mt-0.5 pulse-secure" />
            <div>
              <p className="text-sm font-semibold text-primary mb-1">
                End-to-End Security
              </p>
              <p className="text-xs text-muted-foreground">
                All data is encrypted locally. Your messages and credentials never leave your device in plain text.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};