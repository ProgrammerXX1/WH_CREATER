import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Upload, Trash2, Eye, FileText, Database, Clock, CheckCircle, AlertCircle, Loader2, Activity, Sparkles } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { motion } from 'motion/react';

import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Progress } from '../components/ui/progress';
import { Skeleton } from '../components/ui/skeleton';
import { ScrollToBottom } from '../components/ui/scroll-to-bottom';

import { api } from '../lib/api';
import type { Dataset } from '../types';

export function DatasetsPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);

  const queryClient = useQueryClient();

  // Fetch datasets
  const { data: datasets, isLoading } = useQuery({
    queryKey: ['datasets'],
    queryFn: api.getDatasets,
  });

  // Create dataset mutation
  const createDatasetMutation = useMutation({
    mutationFn: api.createDataset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['datasets'] });
      setIsCreateDialogOpen(false);
      toast.success('Набор данных успешно создан');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Ошибка создания набора данных');
    },
  });

  // Upload files mutation
  const uploadFilesMutation = useMutation({
    mutationFn: ({ datasetId, files }: { datasetId: string; files: FileList }) =>
      api.uploadFiles(datasetId, files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['datasets'] });
      setIsUploadDialogOpen(false);
      setSelectedDatasetId(null);
      setIsUploading(false);
      setUploadProgress(0);
      toast.success('Файлы успешно загружены');
    },
    onError: (error: any) => {
      setIsUploading(false);
      setUploadProgress(0);
      toast.error(error.message || 'Ошибка загрузки файлов');
    },
  });

  // Delete dataset mutation
  const deleteDatasetMutation = useMutation({
    mutationFn: api.deleteDataset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['datasets'] });
      toast.success('Набор данных успешно удалён');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Ошибка удаления набора данных');
    },
  });

  const handleCreateDataset = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;

    createDatasetMutation.mutate({ name, description });
  };

  const handleFileUpload = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedDatasetId) return;

    const formData = new FormData(event.currentTarget);
    const files = formData.get('files') as FileList;

    if (!files || files.length === 0) {
      toast.error('Пожалуйста, выберите файлы для загрузки');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate progress (in real app, you'd track actual upload progress)
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        const currentValue = typeof prev === 'number' && !isNaN(prev) ? prev : 0;
        if (currentValue >= 90) {
          clearInterval(interval);
          return currentValue;
        }
        return currentValue + 10;
      });
    }, 200);

    uploadFilesMutation.mutate({ datasetId: selectedDatasetId, files });
  };

  const getStatusBadge = (status: Dataset['status']) => {
    const statusConfig = {
      queued: {
        label: 'В очереди',
        icon: <Clock className="h-3 w-3 mr-1" />,
        className: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20 hover:bg-yellow-500/20'
      },
      parsing: {
        label: 'Обработка',
        icon: <Loader2 className="h-3 w-3 mr-1 animate-spin" />,
        className: 'bg-blue-500/10 text-blue-600 border-blue-500/20 hover:bg-blue-500/20'
      },
      embedding: {
        label: 'Индексация',
        icon: <Sparkles className="h-3 w-3 mr-1 animate-pulse" />,
        className: 'bg-purple-500/10 text-purple-600 border-purple-500/20 hover:bg-purple-500/20'
      },
      done: {
        label: 'Готов',
        icon: <CheckCircle className="h-3 w-3 mr-1" />,
        className: 'bg-green-500/10 text-green-600 border-green-500/20 hover:bg-green-500/20'
      },
      error: {
        label: 'Ошибка',
        icon: <AlertCircle className="h-3 w-3 mr-1" />,
        className: 'bg-red-500/10 text-red-600 border-red-500/20 hover:bg-red-500/20'
      },
    };

    const config = statusConfig[status];
    
    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <Badge 
          className={`flex items-center glass-effect border transition-all duration-300 ${config.className}`}
        >
          {config.icon}
          {config.label}
        </Badge>
      </motion.div>
    );
  };

  const handleDeleteDataset = (id: string) => {
    if (confirm('Вы уверены, что хотите удалить этот набор данных?')) {
      deleteDatasetMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-lg animate-pulse" />
              <Skeleton className="h-8 w-48 bg-gradient-to-r from-gray-300 to-gray-400 animate-shimmer" />
            </div>
            <Skeleton className="h-4 w-64 bg-gradient-to-r from-gray-300 to-gray-400 animate-shimmer" />
          </div>
          <Skeleton className="h-12 w-36 bg-gradient-to-r from-blue-400 to-indigo-400 animate-shimmer rounded-lg" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="glass-effect rounded-xl p-6 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-3">
                  <div className="w-24 h-4 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
                  <div className="w-16 h-8 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-400 rounded-xl animate-pulse" />
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="glass-effect rounded-xl overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-blue-500/5 to-indigo-500/5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-lg animate-pulse" />
              <Skeleton className="h-6 w-40 bg-gradient-to-r from-gray-300 to-gray-400 animate-shimmer" />
            </div>
            <Skeleton className="h-4 w-56 bg-gradient-to-r from-gray-300 to-gray-400 animate-shimmer" />
          </div>
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1, duration: 0.3 }}
                className="flex items-center justify-between py-4 border-b border-gray-200/20"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-gray-300 to-gray-400 rounded-lg animate-shimmer" />
                  <div className="space-y-2">
                    <div className="w-32 h-4 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
                    <div className="w-24 h-3 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
                  <div className="w-8 h-8 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      className="space-y-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div 
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
      >
        <div className="space-y-1">
          <h1 className="flex items-center gap-3 text-3xl font-bold">
            <div className="relative">
              <Database className="h-8 w-8 text-green-500" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
            </div>
            <span className="text-gradient">Наборы данных</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Управляйте коллекциями документов для RAG-чата
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="hover-lift hover-gradient bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              Создать набор
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-effect border-0 backdrop-blur-xl max-w-md">
            <form onSubmit={handleCreateDataset}>
              <DialogHeader className="text-center pb-6">
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mb-4">
                  <Plus className="h-8 w-8 text-white" />
                </div>
                <DialogTitle className="text-2xl font-bold text-gradient">Создать новый набор</DialogTitle>
                <DialogDescription className="text-base text-muted-foreground">
                  Создайте новый набор данных для организации ваших документов
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-semibold">Название</Label>
                  <Input 
                    id="name" 
                    name="name" 
                    placeholder="Мой набор данных" 
                    required 
                    className="glass-effect border-0 focus:ring-2 focus:ring-green-500/50 transition-all duration-300"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm font-semibold">Описание</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Описание этого набора данных..."
                    className="glass-effect border-0 focus:ring-2 focus:ring-green-500/50 transition-all duration-300 min-h-[100px]"
                  />
                </div>
              </div>
              <DialogFooter className="pt-6">
                <Button
                  type="submit"
                  disabled={createDatasetMutation.isPending}
                  className="w-full hover-lift bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {createDatasetMutation.isPending ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Создание...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      Создать
                    </div>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Stats Cards */}
      {datasets && datasets.length > 0 && (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-4 gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <motion.div 
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Card className="hover-lift glass-effect border-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Всего наборов</p>
                    <p className="text-3xl font-bold text-green-600">{datasets.length}</p>
                  </div>
                  <div className="p-3 bg-green-500/20 rounded-xl">
                    <Database className="h-8 w-8 text-green-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div 
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Card className="hover-lift glass-effect border-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Всего документов</p>
                    <p className="text-3xl font-bold text-blue-600">{datasets.reduce((sum, d) => sum + d.doc_count, 0)}</p>
                  </div>
                  <div className="p-3 bg-blue-500/20 rounded-xl">
                    <FileText className="h-8 w-8 text-blue-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div 
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Card className="hover-lift glass-effect border-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Всего фрагментов</p>
                    <p className="text-3xl font-bold text-purple-600">{datasets.reduce((sum, d) => sum + d.token_count, 0).toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-purple-500/20 rounded-xl">
                    <Activity className="h-8 w-8 text-purple-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div 
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Card className="hover-lift glass-effect border-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 backdrop-blur-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Активных наборов</p>
                    <p className="text-3xl font-bold text-emerald-600">{datasets.filter(d => d.status === 'done').length}</p>
                  </div>
                  <div className="p-3 bg-emerald-500/20 rounded-xl">
                    <CheckCircle className="h-8 w-8 text-emerald-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <Card className="glass-effect border-0 backdrop-blur-lg shadow-xl">
        <CardHeader className="bg-gradient-to-r from-green-500/5 to-emerald-500/5 rounded-t-lg">
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Database className="h-5 w-5 text-green-500" />
            </div>
            Все наборы данных
          </CardTitle>
          <CardDescription className="text-base">
            Ваши коллекции документов для RAG-диалогов
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!datasets || datasets.length === 0 ? (
            <motion.div 
              className="text-center py-16"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="relative mb-6">
                <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-full flex items-center justify-center">
                  <FileText className="h-12 w-12 text-green-500" />
                </div>
                <Sparkles className="absolute top-2 right-1/3 h-6 w-6 text-yellow-400 animate-bounce" />
              </div>
              <h3 className="text-2xl font-bold text-gradient mb-2">Наборы данных не найдены</h3>
              <p className="text-muted-foreground text-lg mb-6 max-w-md mx-auto">
                Создайте свой первый набор данных, чтобы начать работу с документами
              </p>
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                className="hover-lift bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-lg"
              >
                <Plus className="mr-2 h-4 w-4" />
                Создать первый набор
              </Button>
            </motion.div>
          ) : (
            <div className="overflow-hidden rounded-lg">
              <div className="max-h-[320px] overflow-y-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-background z-10">
                    <TableRow className="bg-gradient-to-r from-green-500/5 to-emerald-500/5 border-0">
                      <TableHead className="font-semibold text-foreground">Название</TableHead>
                      <TableHead className="font-semibold text-foreground">Статус</TableHead>
                      <TableHead className="font-semibold text-foreground">Документы</TableHead>
                      <TableHead className="font-semibold text-foreground">Фрагменты</TableHead>
                      <TableHead className="font-semibold text-foreground">Создан</TableHead>
                      <TableHead className="font-semibold text-foreground">Действия</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {datasets.map((dataset: Dataset, index: number) => (
                      <motion.tr 
                        key={dataset.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.3 }}
                        whileHover={{ 
                          backgroundColor: 'rgba(59, 130, 246, 0.05)',
                          scale: 1.005
                        }}
                        className="border-b border-border/50 transition-all duration-300 hover:shadow-md cursor-pointer group"
                      >
                        <TableCell className="py-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                              <Database className="h-5 w-5 text-green-500" />
                            </div>
                            <div>
                              <div className="font-semibold text-foreground group-hover:text-green-600 transition-colors duration-300">
                                {dataset.name}
                              </div>
                              {dataset.description && (
                                <div className="text-sm text-muted-foreground mt-1 max-w-xs truncate">
                                  {dataset.description}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-6">
                          {getStatusBadge(dataset.status)}
                        </TableCell>
                        <TableCell className="py-6">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-green-500" />
                            <span className="font-medium">{dataset.doc_count}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-6">
                          <div className="flex items-center gap-2">
                            <Activity className="h-4 w-4 text-purple-500" />
                            <span className="font-medium">{dataset.token_count.toLocaleString()}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-6">
                          <div className="text-sm text-muted-foreground">
                            {new Date(dataset.created_at).toLocaleDateString('ru-RU', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </div>
                        </TableCell>
                        <TableCell className="py-6">
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedDatasetId(dataset.id);
                                setIsUploadDialogOpen(true);
                              }}
                              disabled={dataset.status === 'parsing' || dataset.status === 'embedding'}
                              className="hover-lift glass-effect border-0 bg-green-500/10 hover:bg-green-500/20 text-green-600 transition-all duration-300"
                            >
                              <Upload className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeleteDataset(dataset.id)}
                              className="hover-lift glass-effect border-0 bg-red-500/10 hover:bg-red-500/20 text-red-600 transition-all duration-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                    </motion.tr>
                  ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      </motion.div>

      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="glass-effect border-0 backdrop-blur-xl max-w-lg">
          <form onSubmit={handleFileUpload}>
            <DialogHeader className="text-center pb-6">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mb-4">
                <Upload className="h-8 w-8 text-white" />
              </div>
              <DialogTitle className="text-2xl font-bold text-gradient">Загрузить документы</DialogTitle>
              <DialogDescription className="text-base text-muted-foreground">
                Выберите файлы для добавления в набор данных
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label htmlFor="files" className="text-sm font-semibold">Файлы</Label>
                <Input
                  id="files"
                  name="files"
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.txt,.md"
                  disabled={isUploading}
                  className="glass-effect border-0 focus:ring-2 focus:ring-green-500/50 transition-all duration-300 file:bg-gradient-to-r file:from-green-500 file:to-emerald-600 file:text-white file:border-0 file:rounded-lg file:px-4 file:py-2 file:mr-4"
                />
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                    <span className="text-xs text-muted-foreground">PDF</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-xs text-muted-foreground">DOC/DOCX</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-purple-500 rounded-full" />
                    <span className="text-xs text-muted-foreground">TXT/MD</span>
                  </div>
                </div>
              </div>
              {isUploading && (
                <motion.div 
                  className="space-y-3 p-4 bg-gradient-to-r from-green-500/5 to-emerald-500/5 rounded-lg border border-green-500/20"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Loader2 className="h-4 w-4 text-green-500" />
                      </motion.div>
                      <span className="font-medium">Загрузка файлов...</span>
                    </div>
                    <span className="font-bold text-green-600">{Math.round(uploadProgress || 0)}%</span>
                  </div>
                  <div className="relative">
                    <Progress 
                      value={uploadProgress || 0} 
                      className="h-2 bg-green-500/20"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full animate-shimmer" 
                         style={{ width: `${Math.round(uploadProgress || 0)}%` }} />
                  </div>
                </motion.div>
              )}
            </div>
            <DialogFooter className="pt-6">
              <Button
                type="submit"
                disabled={isUploading}
                className="w-full hover-lift bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                {isUploading ? (
                  <div className="flex items-center gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <Loader2 className="h-4 w-4" />
                    </motion.div>
                    Загружается...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Загрузить файлы
                  </div>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Scroll to bottom button */}
      <ScrollToBottom />
    </motion.div>
  );
}