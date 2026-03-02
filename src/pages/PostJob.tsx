import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ArrowLeft, CheckCircle, Upload, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { useJob } from '@/context/JobContext';

const categories = ['Painting', 'Gardening', 'Assembly', 'Plumbing', 'Cleaning', 'Moving', 'Other'];

export default function PostJob() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    payment: '',
    deadline: '',
    location: '',
  });
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { addJob } = useJob();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: 'File too large',
          description: 'Please select an image under 5MB.',
          variant: 'destructive',
        });
        return;
      }

      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || user.role !== 'provider') {
      toast({
        title: 'Error',
        description: 'Only providers can post jobs.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      // Generate image URL - use selected image or a default placeholder
      let imageUrl = selectedImage;
      if (!imageUrl) {
        // Use a random placeholder image based on category
        const categoryImages = {
          'Painting': 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=800',
          'Gardening': 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800',
          'Assembly': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
          'Plumbing': 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=800',
          'Cleaning': 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800',
          'Moving': 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800',
          'Other': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800'
        };
        imageUrl = categoryImages[formData.category as keyof typeof categoryImages] || categoryImages.Other;
      }

      addJob({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        payment: parseFloat(formData.payment),
        deadline: formData.deadline,
        location: formData.location,
        status: 'open',
        providerId: user.id,
        providerName: user.name,
        providerRating: user.rating,
        image: imageUrl,
      });

      toast({
        title: 'Job posted successfully!',
        description: 'Workers can now apply to your job.',
      });

      // Reset form
      setFormData({
        title: '',
        description: '',
        category: '',
        payment: '',
        deadline: '',
        location: '',
      });
      setSelectedImage(null);
      setImageFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      navigate('/dashboard');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to post job. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Post a New Job
          </h1>
          <p className="text-muted-foreground">
            Create a job listing to find the right worker for your task.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-card rounded-2xl p-6 md:p-8 shadow-soft border border-border">
            <div className="space-y-6">
              {/* Image Upload Section */}
              <div className="space-y-2">
                <Label>Job Image (Optional)</Label>
                <div className="flex items-center gap-4">
                  {selectedImage ? (
                    <div className="relative w-32 h-32 rounded-lg overflow-hidden border-2 border-border">
                      <img 
                        src={selectedImage} 
                        alt="Job preview" 
                        className="w-full h-full object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={handleRemoveImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div 
                      className="w-32 h-32 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors"
                      onClick={triggerFileInput}
                    >
                      <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                      <span className="text-sm text-muted-foreground">Add Image</span>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Upload an image to help workers understand the job better (Max 5MB)
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Job Title</Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="e.g., House Painting - 3 Bedroom Apartment"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Describe what you need done, any requirements, and other important details..."
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className="w-full h-12 px-4 rounded-lg border border-input bg-background text-foreground"
                  >
                    <option value="">Select a category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment">Payment Amount ($)</Label>
                  <Input
                    id="payment"
                    name="payment"
                    type="number"
                    placeholder="150"
                    value={formData.payment}
                    onChange={handleChange}
                    required
                    min="1"
                    className="h-12"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="deadline">Deadline</Label>
                  <Input
                    id="deadline"
                    name="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={handleChange}
                    required
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    name="location"
                    placeholder="e.g., Downtown City"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    className="h-12"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-success/5 border border-success/20 rounded-2xl p-6">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" />
              Tips for a Great Job Posting
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Be specific about what you need done</li>
              <li>• Mention any tools or materials you'll provide</li>
              <li>• Set a realistic deadline</li>
              <li>• Offer fair payment for the work required</li>
            </ul>
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Posting...
                </>
              ) : (
                'Post Job'
              )}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
