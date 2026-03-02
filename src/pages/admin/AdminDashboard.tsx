import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/dashboard/StatCard';
import { useJob } from '@/context/JobContext';
import { useToast } from '@/hooks/use-toast';
import {
  Users,
  Briefcase,
  CheckCircle,
  DollarSign,
  AlertTriangle,
  UserX,
  TrendingUp,
  Clock,
  Eye,
  Ban,
  ShieldCheck,
  Activity,
} from 'lucide-react';

export default function AdminDashboard() {
  const { jobs, applications, payments } = useJob();
  const { toast } = useToast();

  // Calculate real statistics from the data
  const totalJobs = jobs.length;
  const activeJobs = jobs.filter(j => j.status === 'open' || j.status === 'in-progress').length;
  const completedJobs = jobs.filter(j => j.status === 'completed').length;
  const totalPayouts = payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
  const pendingPayouts = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
  
  // Mock data for reports (since we don't have a reports system yet)
  const mockReports = [
    {
      id: '1',
      type: 'inappropriate_listing',
      reportedBy: 'user123',
      targetId: 'job456',
      targetType: 'job',
      reason: 'Misleading job description',
      status: 'pending',
      createdAt: new Date('2024-01-28'),
    },
    {
      id: '2',
      type: 'user_behavior',
      reportedBy: 'user789',
      targetId: 'user456',
      targetType: 'user',
      reason: 'Did not complete agreed work',
      status: 'pending',
      createdAt: new Date('2024-01-27'),
    },
  ];

  const handleResolveReport = (reportId: string) => {
    toast({
      title: 'Report Resolved',
      description: 'The report has been marked as resolved.',
    });
  };

  const handleDismissReport = (reportId: string) => {
    toast({
      title: 'Report Dismissed',
      description: 'The report has been dismissed.',
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground">
              Platform overview and moderation tools
            </p>
          </div>
        </div>

        {/* Privacy Notice */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h3 className="font-medium text-foreground">Privacy Protected Access</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  As an admin, you can only view aggregated statistics. You cannot access user passwords, 
                  private messages, or personal payment details (bank numbers, e-wallet credentials).
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Aggregated Stats - Admin can ONLY see these */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StatCard
            icon={<Users className="h-6 w-6" />}
            title="Total Users"
            value={456}
            subtitle="320 workers, 136 providers"
            variant="default"
          />
          <StatCard
            icon={<Briefcase className="h-6 w-6" />}
            title="Total Jobs"
            value={totalJobs}
            subtitle={`${activeJobs} active`}
            variant="success"
          />
          <StatCard
            icon={<CheckCircle className="h-6 w-6" />}
            title="Completed Jobs"
            value={completedJobs}
            subtitle="Successfully finished"
            variant="warning"
          />
          <StatCard
            icon={<DollarSign className="h-6 w-6" />}
            title={`Total Payouts`}
            value={`$${totalPayouts.toLocaleString()}`}
            subtitle={`$${pendingPayouts.toLocaleString()} pending`}
            variant="accent"
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Pending Reports */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Pending Reports
                <Badge variant="destructive" className="ml-2">
                  {mockReports.filter((r) => r.status === 'pending').length}
                </Badge>
              </CardTitle>
              <CardDescription>
                Review and resolve user reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              {mockReports.filter((r) => r.status === 'pending').length > 0 ? (
                <div className="space-y-4">
                  {mockReports
                    .filter((r) => r.status === 'pending')
                    .map((report) => (
                      <div
                        key={report.id}
                        className="p-4 rounded-lg border border-destructive/20 bg-destructive/5"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">
                                {report.targetType === 'job' ? 'Job Report' : 'User Report'}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {report.createdAt.toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-foreground">
                              {report.reason}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Type: {report.type.replace('_', ' ')}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDismissReport(report.id)}
                            >
                              Dismiss
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleResolveReport(report.id)}
                            >
                              Resolve
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-success mx-auto mb-3" />
                  <p className="text-muted-foreground">No pending reports</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Platform Health
              </CardTitle>
              <CardDescription>
                Key metrics at a glance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-warning" />
                  <span className="text-sm text-foreground">Pending Reports</span>
                </div>
                <Badge variant="secondary">{mockReports.filter(r => r.status === 'pending').length}</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <UserX className="h-5 w-5 text-destructive" />
                  <span className="text-sm text-foreground">Suspended Accounts</span>
                </div>
                <Badge variant="destructive">3</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-accent" />
                  <span className="text-sm text-foreground">Active Jobs</span>
                </div>
                <Badge variant="secondary">{activeJobs}</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-5 w-5 text-success" />
                  <span className="text-sm text-foreground">Completion Rate</span>
                </div>
                <Badge className="bg-success text-primary-foreground">
                  {totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 0}%
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Job Listings for Moderation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Recent Job Listings
            </CardTitle>
            <CardDescription>
              Review and moderate job postings (moderation only - no private details shown)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                      Job Title
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                      Category
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.slice(0, 5).map((job) => (
                    <tr key={job.id} className="border-b border-border last:border-0">
                      <td className="py-3 px-4">
                        <p className="font-medium text-foreground">{job.title}</p>
                        <p className="text-sm text-muted-foreground">{job.location}</p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline">{job.category}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            job.status === 'open'
                              ? 'default'
                              : job.status === 'completed'
                              ? 'secondary'
                              : 'outline'
                          }
                        >
                          {job.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                            <Ban className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
