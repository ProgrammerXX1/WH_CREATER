import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Copy, Trash2, Key, Eye, EyeOff, Shield, Activity, Clock, CheckCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { motion } from 'motion/react';

import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Alert, AlertDescription } from '../components/ui/alert';
import { ScrollToBottom } from '../components/ui/scroll-to-bottom';

import { api } from '../lib/api';
import type { ApiKey } from '../types';

export function ApiKeysPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newApiKey, setNewApiKey] = useState<string | null>(null);
  const [showNewKey, setShowNewKey] = useState(false);

  const queryClient = useQueryClient();

  // Fetch API keys
  const { data: apiKeys, isLoading } = useQuery({
    queryKey: ['apiKeys'],
    queryFn: api.getApiKeys,
  });

  // Create API key mutation
  const createApiKeyMutation = useMutation({
    mutationFn: api.createApiKey,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
      setNewApiKey(response.key);
      setShowNewKey(true);
      setIsCreateDialogOpen(false);
      toast.success('API key created successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create API key');
    },
  });

  // Delete API key mutation
  const deleteApiKeyMutation = useMutation({
    mutationFn: api.deleteApiKey,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
      toast.success('API key deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete API key');
    },
  });

  const handleCreateApiKey = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get('name') as string;

    createApiKeyMutation.mutate({ name });
  };

  const handleDeleteApiKey = (id: string) => {
    if (confirm('Are you sure you want to delete this API key? This action cannot be undone.')) {
      deleteApiKeyMutation.mutate(id);
    }
  };

  const copyApiKey = (key: string) => {
    navigator.clipboard.writeText(key);
    toast.success('API key copied to clipboard');
  };

  const getStatusBadge = (status: ApiKey['status']) => {
    const variants = {
      active: 'default',
      inactive: 'secondary',
    } as const;

    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const maskApiKey = (key: string) => {
    if (key.length <= 8) return key;
    return `${key.substring(0, 4)}${'•'.repeat(key.length - 8)}${key.substring(key.length - 4)}`;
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
          <h1 className="flex items-center gap-2">
            <Shield className="h-6 w-6" />
            API Keys
          </h1>
          <p className="text-muted-foreground">
            Manage API keys for accessing your data programmatically
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create API Key
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreateApiKey}>
              <DialogHeader>
                <DialogTitle>Create New API Key</DialogTitle>
                <DialogDescription>
                  Create a new API key for programmatic access. Make sure to copy it as it will only be shown once.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g., Production API, Mobile App"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Give your API key a descriptive name to remember its purpose
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="submit"
                  disabled={createApiKeyMutation.isPending}
                >
                  {createApiKeyMutation.isPending ? 'Creating...' : 'Create API Key'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Show new API key */}
      {newApiKey && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
        <Alert>
          <Key className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-3">
              <p>Your new API key has been created. Make sure to copy it now as it won't be shown again:</p>
              <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                <code className="flex-1 font-mono text-sm">
                  {showNewKey ? newApiKey : maskApiKey(newApiKey)}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowNewKey(!showNewKey)}
                >
                  {showNewKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyApiKey(newApiKey)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setNewApiKey(null)}
              >
                I've saved the key
              </Button>
            </div>
          </AlertDescription>
        </Alert>
        </motion.div>
      )}

      {/* Stats Cards */}
      {apiKeys && apiKeys.length > 0 && (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total API Keys</p>
                  <p className="text-2xl font-bold">{apiKeys.length}</p>
                </div>
                <Key className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Keys</p>
                  <p className="text-2xl font-bold">{apiKeys.filter(k => k.status === 'active').length}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Usage</p>
                  <p className="text-2xl font-bold">{apiKeys.reduce((sum, k) => sum + (k.usage_count || 0), 0).toLocaleString()}</p>
                </div>
                <Activity className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <motion.div 
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        {/* API Keys List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Your API Keys</CardTitle>
              <CardDescription>
                Manage your active API keys
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!apiKeys || apiKeys.length === 0 ? (
                <div className="text-center py-12">
                  <Key className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg">No API keys found</h3>
                  <p className="text-muted-foreground">
                    Create your first API key to get started
                  </p>
                </div>
              ) : (
                <div className="max-h-[calc(100vh-350px)] min-h-[300px] overflow-y-auto">
                  <Table>
                    <TableHeader className="sticky top-0 bg-background z-10">
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Last Used</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {apiKeys.map((apiKey: ApiKey, index: number) => (
                        <motion.tr 
                          key={apiKey.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1, duration: 0.3 }}
                          className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                        >
                          <TableCell>
                            <div className="font-medium flex items-center gap-2">
                              <Key className="h-4 w-4 text-muted-foreground" />
                              {apiKey.name}
                            </div>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(apiKey.status)}
                          </TableCell>
                          <TableCell>
                            {new Date(apiKey.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {apiKey.last_used_at
                              ? new Date(apiKey.last_used_at).toLocaleDateString()
                              : 'Never'
                            }
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeleteApiKey(apiKey.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* API Documentation */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
            <Card>
              <CardHeader>
                <CardTitle>API Usage</CardTitle>
                <CardDescription>
                  How to use your API keys
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Authentication</h4>
                <div className="bg-muted p-3 rounded text-sm font-mono">
                  Authorization: Bearer YOUR_API_KEY
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Base URL</h4>
                <div className="bg-muted p-3 rounded text-sm font-mono">
                  {import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Example Usage</h4>
                <div className="bg-muted p-3 rounded text-sm">
                  <pre className="whitespace-pre-wrap">
{`curl -X POST \\
  ${import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'}/chat \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "dataset_id": "dataset_id",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'`}
                  </pre>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Rate Limits</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• 1000 requests per hour</li>
                  <li>• 100 requests per minute</li>
                  <li>• 10 concurrent requests</li>
                </ul>
              </div>
            </CardContent>
          </Card>
          </div>
        </motion.div>
      </motion.div>
      
      {/* Scroll to bottom button */}
      <ScrollToBottom />
    </motion.div>
  );
}