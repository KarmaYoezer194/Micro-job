import { useAuth } from '@/context/AuthContext';
import { useJob } from '@/context/JobContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { WalkthroughModal } from '@/components/walkthrough/WalkthroughModal';
import { StatCard } from '@/components/dashboard/StatCard';
import { JobCard } from '@/components/dashboard/JobCard';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { 
  Briefcase, 
  FileText, 
  DollarSign, 
  Clock, 
  Plus,
  Search,
  Users,
  CheckCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const { jobs, applications, payments, applyToJob } = useJob();
  const { toast } = useToast();

  const handleApply = (jobId: string) => {
    if (!user) return;
    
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
      description: 'The job provider will review your application.',
    });
  };

  const handleViewJob = (jobId: string) => {
    toast({
      title: 'Coming soon',
      description: 'Job details page will be available soon.',
    });
  };

  if (user?.role === 'worker') {
    const availableJobs = jobs.filter(j => j.status === 'open');
    const appliedJobs = applications.filter(a => a.workerId === user.id).length;
    const completedJobs = jobs.filter(j => j.status === 'completed' && j.workerId === user.id).length;
    const pendingPayments = payments.filter(p => p.status === 'pending' && p.workerId === user.id).length;

    return (
      <DashboardLayout>
        <WalkthroughModal />
        
        <div className="space-y-8">
          {/* Welcome Section */}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              Welcome back, {user.name.split(' ')[0]}! 👋
            </h1>
            <p className="text-muted-foreground">
              Here's what's happening with your job search today.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <StatCard
              icon={<Search className="h-6 w-6" />}
              title="Available Jobs"
              value={availableJobs.length}
              subtitle="Jobs you can apply for"
              variant="success"
            />
            <StatCard
              icon={<FileText className="h-6 w-6" />}
              title="Applications"
              value={appliedJobs}
              subtitle="Pending review"
              variant="warning"
            />
            <StatCard
              icon={<CheckCircle className="h-6 w-6" />}
              title="Completed"
              value={completedJobs}
              subtitle="Jobs finished"
              variant="default"
            />
            <StatCard
              icon={<DollarSign className="h-6 w-6" />}
              title="Pending Payment"
              value={pendingPayments}
              subtitle="Awaiting payment"
              variant="accent"
            />
          </div>

          {/* Recent Jobs */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">Recent Job Opportunities</h2>
              <Button variant="outline" asChild>
                <Link to="/dashboard/jobs">View All Jobs</Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {availableJobs.length > 0 ? (
                availableJobs.slice(0, 6).map(job => (
                  <JobCard 
                    key={job.id} 
                    job={job} 
                    onApply={handleApply}
                    onView={handleViewJob}
                  />
                ))
              ) : (
                <div className="col-span-2 text-center py-12">
                  <p className="text-muted-foreground">No available jobs at the moment.</p>
                  <p className="text-sm text-muted-foreground mt-2">Check back later for new opportunities!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (user?.role === 'provider') {
    const myJobs = jobs.filter(j => j.providerId === user.id);
    const openJobs = myJobs.filter(j => j.status === 'open').length;
    const inProgressJobs = myJobs.filter(j => j.status === 'in-progress').length;
    const pendingApplications = applications.filter(a => a.status === 'pending' && myJobs.some(job => job.id === a.jobId)).length;
    const pendingPayments = payments.filter(p => p.status === 'pending' && p.providerId === user.id).length;

    return (
      <DashboardLayout>
        <WalkthroughModal />
        
        <div className="space-y-8">
          {/* Welcome Section */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                Welcome back, {user.name.split(' ')[0]}! 👋
              </h1>
              <p className="text-muted-foreground">
                Manage your jobs and find the right workers.
              </p>
            </div>
            <Button variant="accent" size="lg" asChild>
              <Link to="/dashboard/post-job">
                <Plus className="mr-2 h-5 w-5" />
                Post New Job
              </Link>
            </Button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <StatCard
              icon={<Briefcase className="h-6 w-6" />}
              title="Open Jobs"
              value={openJobs}
              subtitle="Looking for workers"
              variant="success"
            />
            <StatCard
              icon={<Clock className="h-6 w-6" />}
              title="In Progress"
              value={inProgressJobs}
              subtitle="Currently being worked"
              variant="warning"
            />
            <StatCard
              icon={<Users className="h-6 w-6" />}
              title="Applications"
              value={pendingApplications}
              subtitle="Waiting for review"
              variant="default"
            />
            <StatCard
              icon={<DollarSign className="h-6 w-6" />}
              title="Pending Payments"
              value={pendingPayments}
              subtitle="To be paid"
              variant="accent"
            />
          </div>

          {/* My Jobs */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">Your Posted Jobs</h2>
              <Button variant="outline" asChild>
                <Link to="/dashboard/my-jobs">View All Jobs</Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {myJobs.length > 0 ? (
                myJobs.slice(0, 6).map(job => (
                  <JobCard 
                    key={job.id} 
                    job={job} 
                    showApply={false}
                    showProvider={false}
                    onView={handleViewJob}
                  />
                ))
              ) : (
                <div className="col-span-2 text-center py-12">
                  <p className="text-muted-foreground">You haven't posted any jobs yet.</p>
                  <Button variant="accent" className="mt-4" asChild>
                    <Link to="/dashboard/post-job">
                      Post Your First Job
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Admin dashboard
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage users, jobs, and platform statistics.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StatCard
            icon={<Users className="h-6 w-6" />}
            title="Total Users"
            value={456}
            variant="default"
          />
          <StatCard
            icon={<Briefcase className="h-6 w-6" />}
            title="Total Jobs"
            value={1247}
            variant="success"
          />
          <StatCard
            icon={<CheckCircle className="h-6 w-6" />}
            title="Completed Jobs"
            value={892}
            variant="warning"
          />
          <StatCard
            icon={<DollarSign className="h-6 w-6" />}
            title="Total Payments"
            value="$89,500"
            variant="accent"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
