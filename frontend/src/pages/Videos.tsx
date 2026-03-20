import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getVideos, createVideo, deleteVideo, getUploadUrl, uploadFileToS3 } from '../api';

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

      // 1. Get presigned URL from backend
      const { uploadUrl } = await getUploadUrl(file.name);

      // 2. Upload file directly to S3/R2
      await uploadFileToS3(uploadUrl, file);

      // The public URL depends on your R2 setup, this is just a placeholder example
      const fileUrl = uploadUrl.split('?')[0];

      // 3. Save video metadata to database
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

  if (isLoading) return <div>Loading videos...</div>;

  return (
    <div>
      <h2>Videos</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          type="number"
          placeholder="User ID"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          required
        />
        <input
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          required
        />
        <button type="submit" disabled={uploading || createMutation.isPending}>
          {uploading ? 'Uploading...' : 'Add Video'}
        </button>
      </form>

      <ul>
        {videos?.map((v: any) => (
          <li key={v.id}>
            <strong>{v.title}</strong> - {v.description}
            <br />
            <a href={v.url} target="_blank" rel="noreferrer">Watch Video</a>
            <button onClick={() => deleteMutation.mutate(v.id)} disabled={deleteMutation.isPending}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
