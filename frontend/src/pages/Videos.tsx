import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getVideos, createVideo, deleteVideo, getUploadUrl, uploadFileToS3 } from '../api';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"

export default function Videos() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [userId, setUserId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const { data: videos, isLoading } = useQuery({ queryKey: ['videos'], queryFn: getVideos });

  const createMutation = useMutation({
    mutationFn: createVideo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      setTitle('');
      setDescription('');
      setUserId('');
      setFile(null);
      setUploading(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteVideo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return alert('Please select a file');

    try {
      setUploading(true);

      const { uploadUrl } = await getUploadUrl(file.name);
      await uploadFileToS3(uploadUrl, file);
      const fileUrl = uploadUrl.split('?')[0];

      createMutation.mutate({
        title,
        description,
        url: fileUrl,
        userId: Number(userId)
      });

    } catch (error) {
      console.error('Error uploading video:', error);
      alert('Failed to upload video');
      setUploading(false);
    }
  };

  if (isLoading) return <div className="p-4 text-center">Loading videos...</div>;

  return (
    <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle>Upload Video</CardTitle>
          <CardDescription>Upload a new video to the platform.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="My Awesome Stream"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Highlights from the session..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="userId">User ID</Label>
              <Input
                id="userId"
                type="number"
                placeholder="1"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="file">Video File</Label>
              <Input
                id="file"
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={uploading || createMutation.isPending}>
              {uploading ? 'Uploading...' : 'Add Video'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="col-span-1 md:col-span-2">
        <CardHeader>
          <CardTitle>Video Library</CardTitle>
          <CardDescription>Manage your uploaded videos.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
            {videos?.map((v: any) => (
              <Card key={v.id} className="overflow-hidden bg-muted/20">
                <CardHeader className="p-4">
                  <CardTitle className="text-lg">{v.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{v.description || 'No description provided.'}</CardDescription>
                </CardHeader>
                <CardFooter className="p-4 pt-0 flex justify-between gap-2">
                  <Button variant="secondary" size="sm" asChild>
                    <a href={v.url} target="_blank" rel="noreferrer">Watch</a>
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteMutation.mutate(v.id)}
                    disabled={deleteMutation.isPending}
                  >
                    Delete
                  </Button>
                </CardFooter>
              </Card>
            ))}
            {!videos?.length && (
              <div className="col-span-2 text-center py-12 text-muted-foreground border rounded-lg border-dashed">
                No videos found. Upload one to get started.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
