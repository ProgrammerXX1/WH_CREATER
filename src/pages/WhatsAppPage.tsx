import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, Copy, Send, ExternalLink, Plus, Phone, Activity, Settings, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { motion } from 'motion/react';

import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';

import { api } from '../lib/api';
import type { Dataset, Bot } from '../types';

const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export function WhatsAppPage() {
  const [selectedDataset, setSelectedDataset] = useState<string>('');
  const [testMessage, setTestMessage] = useState('');
  const [isCreateBotDialogOpen, setIsCreateBotDialogOpen] = useState(false);

  const queryClient = useQueryClient();

  // Fetch datasets and bots
  const { data: datasets } = useQuery({
    queryKey: ['datasets'],
    queryFn: api.getDatasets,
  });

  const { data: bots, isLoading: botsLoading } = useQuery({
    queryKey: ['bots'],
    queryFn: api.getBots,
  });

  // Create bot mutation
  const createBotMutation = useMutation({
    mutationFn: api.createBot,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bots'] });
      setIsCreateBotDialogOpen(false);
      toast.success('WhatsApp bot created successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create bot');
    },
  });

  // Test chat mutation
  const testChatMutation = useMutation({
    mutationFn: api.chat,
    onSuccess: () => {
      toast.success('Test message sent to chat successfully');
      setTestMessage('');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to send test message');
    },
  });

  const webhookUrl = `${API_BASE_URL}/wa/incoming?token=•••`;

  const copyWebhookUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    toast.success('Webhook URL copied to clipboard');
  };

  const handleCreateBot = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const wa_number = formData.get('wa_number') as string;
    const wa_provider = formData.get('wa_provider') as string;
    const dataset_id = formData.get('dataset_id') as string;

    createBotMutation.mutate({
      wa_number,
      wa_provider,
      dataset_id,
    });
  };

  const handleTestMessage = () => {
    if (!selectedDataset || !testMessage.trim()) {
      toast.error('Please select a dataset and enter a test message');
      return;
    }

    testChatMutation.mutate({
      dataset_id: selectedDataset,
      messages: [{ role: 'user', content: testMessage.trim() }],
    });
  };

  const getStatusBadge = (status: Bot['status']) => {
    const variants = {
      active: 'default',
      inactive: 'secondary',
      error: 'destructive',
    } as const;

    const icons = {
      active: <CheckCircle className="h-3 w-3 mr-1" />,
      inactive: <Activity className="h-3 w-3 mr-1" />,
      error: <AlertCircle className="h-3 w-3 mr-1" />,
    };

    return (
      <Badge variant={variants[status]} className="flex items-center">
        {icons[status]}
        {status}
      </Badge>
    );
  };

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div 
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
      >
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold">
            <div className="relative">
              <Phone className="h-8 w-8 text-green-500" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
            </div>
            <span className="text-gradient">WhatsApp Боты</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Автоматизируйте WhatsApp с помощью ИИ
          </p>
        </div>
        <Dialog open={isCreateBotDialogOpen} onOpenChange={setIsCreateBotDialogOpen}>
          <DialogTrigger asChild>
            <Button className="hover-lift hover-gradient bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              Создать бота
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreateBot}>
              <DialogHeader>
                <DialogTitle>Create WhatsApp Bot</DialogTitle>
                <DialogDescription>
                  Connect a WhatsApp number to a dataset for automated responses.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="wa_provider">Provider</Label>
                  <Select name="wa_provider" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select provider" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="twilio">Twilio</SelectItem>
                      <SelectItem value="whatsapp-business">WhatsApp Business</SelectItem>
                      <SelectItem value="meta">Meta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="wa_number">WhatsApp Number</Label>
                  <Input
                    id="wa_number"
                    name="wa_number"
                    placeholder="+1234567890"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="dataset_id">Dataset</Label>
                  <Select name="dataset_id" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select dataset" />
                    </SelectTrigger>
                    <SelectContent>
                      {datasets?.map((dataset: Dataset) => (
                        <SelectItem key={dataset.id} value={dataset.id}>
                          {dataset.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="submit"
                  disabled={createBotMutation.isPending}
                >
                  {createBotMutation.isPending ? 'Creating...' : 'Create Bot'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        {/* Configuration */}
        <motion.div 
          className="space-y-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Webhook Configuration
              </CardTitle>
              <CardDescription>
                Configure your webhook URL for receiving WhatsApp messages
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Webhook URL</Label>
                <div className="flex gap-2 mt-1">
                  <Input value={webhookUrl} readOnly className="font-mono text-sm" />
                  <Button size="icon" variant="outline" onClick={copyWebhookUrl}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Use this URL in your WhatsApp provider's webhook configuration
                </p>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Setup Instructions</h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>1. Copy the webhook URL above</p>
                  <p>2. Configure it in your WhatsApp provider (Twilio, Meta, etc.)</p>
                  <p>3. Create a bot below to map numbers to datasets</p>
                  <p>4. Test the integration with the test feature</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Test Integration</CardTitle>
              <CardDescription>
                Send a test message to verify your dataset integration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Dataset</Label>
                <Select value={selectedDataset} onValueChange={setSelectedDataset}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select dataset for testing" />
                  </SelectTrigger>
                  <SelectContent>
                    {datasets?.map((dataset: Dataset) => (
                      <SelectItem key={dataset.id} value={dataset.id}>
                        {dataset.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Test Message</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={testMessage}
                    onChange={(e) => setTestMessage(e.target.value)}
                    placeholder="Enter a test message..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleTestMessage();
                      }
                    }}
                  />
                  <Button
                    onClick={handleTestMessage}
                    disabled={testChatMutation.isPending || !selectedDataset || !testMessage.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Button 
                variant="outline" 
                onClick={() => {
                  if (selectedDataset && testMessage.trim()) {
                    // Store the test message and dataset for chat
                    sessionStorage.setItem('chatTestMessage', testMessage);
                    sessionStorage.setItem('chatTestDataset', selectedDataset);
                    window.location.href = '/chat';
                  } else {
                    toast.error('Please select a dataset and enter a test message first');
                  }
                }}
                className="w-full"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View in Chat
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Active Bots */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Active WhatsApp Bots</CardTitle>
              <CardDescription>
                WhatsApp numbers connected to your datasets
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!bots || bots.length === 0 ? (
                <div className="text-center py-12">
                  <MessageCircle className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg">No bots configured</h3>
                  <p className="text-muted-foreground">
                    Create your first WhatsApp bot to get started
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Number</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Dataset</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bots.map((bot: Bot, index: number) => {
                      const dataset = datasets?.find((d: Dataset) => d.id === bot.dataset_id);
                      return (
                        <motion.tr 
                          key={bot.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1, duration: 0.3 }}
                          className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                        >
                          <TableCell className="font-mono">{bot.wa_number}</TableCell>
                          <TableCell className="capitalize">{bot.wa_provider}</TableCell>
                          <TableCell>
                            {dataset ? dataset.name : 'Unknown Dataset'}
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(bot.status)}
                          </TableCell>
                        </motion.tr>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}