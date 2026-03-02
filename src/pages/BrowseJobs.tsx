import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { JobCard } from '@/components/dashboard/JobCard';
import { useJob } from '@/context/JobContext';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, X, MapPin, DollarSign, Calendar, Briefcase } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const categories = ['All', 'Painting', 'Gardening', 'Assembly', 'Plumbing', 'Cleaning', 'Moving', 'Other'];
const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'payment-high', label: 'Highest Payment' },
  { value: 'payment-low', label: 'Lowest Payment' },
];

export default function BrowseJobs() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const { jobs, applyToJob } = useJob();
  const { user } = useAuth();
  const { toast } = useToast();

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || job.category === selectedCategory;
    const matchesPriceMin = !priceRange.min || job.payment >= parseFloat(priceRange.min);
    const matchesPriceMax = !priceRange.max || job.payment <= parseFloat(priceRange.max);
    return job.status === 'open' && matchesSearch && matchesCategory && matchesPriceMin && matchesPriceMax;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'payment-high':
        return b.payment - a.payment;
      case 'payment-low':
        return a.payment - b.payment;
      default:
        return 0;
    }
  });

  const handleApply = (jobId: string) => {
    if (!user) {
      toast({
        title: 'Login Required',
        description: 'Please login to apply for jobs.',
        variant: 'destructive',
      });
      return;
    }

    if (user.role !== 'worker') {
      toast({
        title: 'Worker Account Required',
        description: 'Only workers can apply for jobs.',
        variant: 'destructive',
      });
      return;
    }

    const job = jobs.find(j => j.id === jobId);
    if (!job) return;

    applyToJob({
      jobId,
      jobTitle: job.title,
      workerId: user.id,
      workerName: user.name,
      workerRating: user.rating,
      status: 'pending',
    });

    toast({
      title: 'Application submitted!',
      description: 'The job provider will review your application soon.',
    });
  };

  const handleViewJob = (jobId: string) => {
    toast({
      title: 'Coming soon',
      description: 'Detailed job view will be available soon.',
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Browse All Jobs
          </h1>
          <p className="text-muted-foreground">
            Find opportunities that match your skills from all job providers
          </p>
        </div>

        {/* Enhanced Search and Filters Navbar */}
        <div className="bg-card rounded-2xl p-4 md:p-6 shadow-soft border border-border">
          <div className="space-y-4">
            {/* Main Search Bar */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search jobs by title, description, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 pr-12"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Advanced Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Category</label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Sort By</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range Min */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Min Price ($)</label>
                <Input
                  type="number"
                  placeholder="0"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                  className="h-10"
                />
              </div>

              {/* Price Range Max */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Max Price ($)</label>
                <Input
                  type="number"
                  placeholder="1000"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                  className="h-10"
                />
              </div>
            </div>

            {/* Quick Filter Tags */}
            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSortBy('newest');
                  setPriceRange({ min: '', max: '' });
                }}
                className="text-xs"
              >
                <X className="h-3 w-3 mr-1" />
                Clear All Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <p className="text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{filteredJobs.length}</span> open jobs
            {searchQuery && ` for "${searchQuery}"`}
            {selectedCategory !== 'All' && ` in ${selectedCategory}`}
          </p>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {filteredJobs.length} total
            </Badge>
          </div>
        </div>

        {/* Jobs Grid */}
        {filteredJobs.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredJobs.map(job => (
              <JobCard
                key={job.id}
                job={job}
                onApply={handleApply}
                onView={handleViewJob}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
              <Search className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-3">No jobs found</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              Try adjusting your search terms, filters, or price range to find more opportunities.
            </p>
            <div className="flex justify-center gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setPriceRange({ min: '', max: '' });
                }}
              >
                Clear Filters
              </Button>
              <Button variant="accent" asChild>
                <a href="/dashboard">Back to Dashboard</a>
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
